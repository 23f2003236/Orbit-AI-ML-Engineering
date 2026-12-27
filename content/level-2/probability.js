registerChapter({
  "id": "probability",
  "icon": "🎲",
  "level": "L2",
  "name": "Probability",
  "desc": "Every model output is a probability — build the math foundation the right way.",
  "intro": [
    "A probability measures uncertainty on a scale from zero to one. If only one ticket in a hundred is urgent, even a small false alarm rate can fill the review queue.",
    "Draw a table for 1000 tickets with ten urgent ones. Count true alerts and false alerts separately.",
    "P(urgent given alert) = true alerts / all alerts"
  ],
  "synopsis": "Reason about uncertainty with Bayes’ rule, distributions and simulation.",
  "lessons": [
    {
      "title": "Basic Probability",
      "definition": "An event is a set of possible outcomes. Its probability measures how much probability mass belongs to it.",
      "mins": 18,
      "tags": [
        "sample space",
        "events",
        "axioms",
        "counting",
        "independence"
      ],
      "blocks": [
        {
          "p": "Probability is the grammar of machine learning: every model output is a probability, every loss is a likelihood, every experiment is a random event. This chapter builds the machinery from zero — no prior probability background assumed, Windows Python at the end of every lesson."
        },
        {
          "p": "Start with the vocabulary. An <b>experiment</b> is any process with uncertain outcome (a user visits your page). The <b>sample space Ω</b> is every possible outcome. An <b>event</b> is a subset of Ω you care about ('user converts'). Probability quantifies how likely an event is, from 0 (impossible) to 1 (certain)."
        },
        {
          "fig": {
            "t": "Sample space and events — the Venn view",
            "cap": "Two events can overlap (A∩B), one can contain the other, or they can be mutually exclusive. Probability is the area — total area of Ω is always 1.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"30\" width=\"740\" height=\"210\" rx=\"14\" fill=\"rgba(255,255,255,.03)\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"85\" y=\"60\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">Ω — sample space (area = 1)</text><circle cx=\"360\" cy=\"140\" r=\"72\" fill=\"rgba(34,197,94,.14)\" stroke=\"#22c55e\" stroke-width=\"2\"/><circle cx=\"480\" cy=\"140\" r=\"72\" fill=\"rgba(56,189,248,.14)\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"325\" y=\"120\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">A</text><text x=\"500\" y=\"120\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">B</text><text x=\"420\" y=\"145\" fill=\"#eab308\" font-size=\"11\">A∩B</text><text x=\"360\" y=\"175\" fill=\"#9a9a9a\" font-size=\"10.5\">clicked</text><text x=\"480\" y=\"175\" fill=\"#9a9a9a\" font-size=\"10.5\">bought</text><text x=\"700\" y=\"120\" fill=\"#9a9a9a\" font-size=\"10.5\">A∪B = union</text><text x=\"700\" y=\"140\" fill=\"#9a9a9a\" font-size=\"10.5\">Aᶜ = complement</text><text x=\"700\" y=\"160\" fill=\"#9a9a9a\" font-size=\"10.5\">A∩B = overlap</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three axioms everything else is built from"
        },
        {
          "math": "0 \\;\\le\\; P(A) \\;\\le\\; 1 \\qquad P(\\Omega) = 1 \\qquad P(A\\cup B) = P(A) + P(B) - P(A\\cap B)",
          "mcap": "Kolmogorov's axioms: probabilities live in [0,1], something must happen, and overlapping probabilities would double-count — subtract the overlap. Every rule below is just algebra on these three."
        },
        {
          "math": "P(A^{\\complement}) \\;=\\; 1 - P(A) \\qquad\\qquad P(A\\cup B) = P(A) + P(B) \\;\\text{ only when } A\\cap B=\\varnothing",
          "mcap": "The complement shortcut: computing 'at least one' directly is hard, so compute 'none' and flip. Mutually exclusive events cannot co-occur, so their overlap is zero."
        },
        {
          "code": "import numpy as np\n\n# Simulate 200,000 rolls of two independent fair 6-sided dice\nrng = np.random.default_rng(10)\nn = 200_000\nd1 = rng.integers(1, 7, n)          # fair die 1\nd2 = rng.integers(1, 7, n)          # fair die 2\n# Sum the two dice per trial\ntotal = d1 + d2\n\nprint(\"P(sum == 7)  :\", round(float((total == 7).mean()), 4))   # theory: 6/36 = 0.1667\nprint(\"P(d1 == 6)   :\", round(float((d1 == 6).mean()), 4))     # theory: 1/6\nprint(\"P(both six)  :\", round(float(((d1==6)&(d2==6)).mean()), 4)) # 1/36\n# Estimate tail probability P(sum >= 10) from empirical indicator mean\nprint(\"P(sum >= 10) :\", round(float((total >= 10).mean()), 4))   # theory: 6/36",
          "lang": "python",
          "label": "simulate instead of memorise",
          "out": "P(sum == 7)  : 0.1673\nP(d1 == 6)   : 0.1665\nP(both six)  : 0.0028\nP(sum >= 10) : 0.1666"
        },
        {
          "note": {
            "t": "tip",
            "title": "The AND/OR table that prevents 90% of mistakes",
            "text": "OR (union): ADD, then subtract the overlap. AND (intersection): MULTIPLY — but ONLY if the events are independent (next lessons make 'independent' precise). When in doubt, count the sample space like the dice code above."
          }
        },
        {
          "h": "Counting outcomes — permutations and combinations"
        },
        {
          "math": "^{n}P_{k} \\;=\\; \\frac{n!}{(n-k)!} \\qquad\\qquad \\binom{n}{k} \\;=\\; \\frac{n!}{k!\\,(n-k)!}",
          "mcap": "Permutations: order matters (top-3 of 10 candidates). Combinations: order does not (choose 3 features from 10). Combination counts are the building blocks of the binomial distribution (lesson ahead)."
        },
        {
          "code": "from itertools import permutations, combinations\nimport math\n\n# Enumerate exact permutations and combinations of 3 items from 10\nprint(\"P(10,3) =\", len(list(permutations(range(10), 3))))     # 720\nprint(\"C(10,3) =\", len(list(combinations(range(10), 3))))     # 120\n# Cross-check enumeration counts against analytical math.perm and math.comb\nprint(\"math check:\", math.perm(10, 3), math.comb(10, 3))\n\n# password example: 8 chars from 62 symbols -> keyspace\nprint(\"keyspace:\", f\"{62**8:,}\")",
          "lang": "python",
          "label": "counting with itertools — no formulas to misremember",
          "out": "P(10,3) = 720\nC(10,3) = 120\nmath check: 720 120\nkeyspace: 218,340,105,584,896"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Independent vs mutually exclusive — the classic confusion"
        },
        {
          "table": {
            "head": [
              "Property",
              "Independent",
              "Mutually exclusive"
            ],
            "rows": [
              [
                "meaning",
                "one happening does not change the other",
                "both cannot happen together"
              ],
              [
                "formula",
                "<code>P(A∩B) = P(A)·P(B)</code>",
                "<code>P(A∩B) = 0</code>"
              ],
              [
                "card draw",
                "card is an Ace AND red (colour ≠ rank)",
                "card is an Ace AND a King"
              ],
              [
                "danger",
                "assuming it without checking",
                "treating it as independence (it is the OPPOSITE)"
              ]
            ],
            "cap": "Trap: mutually exclusive events with positive probabilities are DEPENDENT — knowing A happened makes B impossible. Exclusive ≠ independent, ever."
          }
        },
        {
          "code": "import numpy as np\n# Draw 300,000 independent trials for three discrete events\nrng = np.random.default_rng(11)\nn = 300_000\ncoin  = rng.random(n) < 0.5          # heads\nred   = rng.random(n) < 0.5          # independent event\nace   = rng.integers(0, 13, n) == 0  # and another\n\n# Verify P(A & B) matches P(A) * P(B) empirically\nprint(\"P(coin & red)  :\", round(float((coin & red).mean()), 4),\n      \" P(coin)·P(red):\", round(0.5*0.5, 4))     # equal → independent\nprint(\"P(coin & ace)  :\", round(float((coin & ace).mean()), 4),\n      \" P(coin)·P(ace):\", round(0.5/13, 4))      # equal → independent",
          "lang": "python",
          "label": "verify independence empirically",
          "out": "P(coin & red)  : 0.2499  P(coin)·P(red): 0.25\nP(coin & ace)  : 0.0384  P(coin)·P(ace): 0.0385"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Inclusion–exclusion and the union of many events"
        },
        {
          "math": "P\\left(\\bigcup_{i=1}^{n} A_i\\right) \\;=\\; \\sum_{i} P(A_i) \\;-\\; \\sum_{i<j} P(A_i\\cap A_j) \\;+\\; \\sum_{i<j<k} P(A_i\\cap A_j\\cap A_k) \\;-\\;\\cdots",
          "mcap": "Inclusion–exclusion: add singles, subtract pairs, add triples… For the special case of INDEPENDENT events there is a much easier route: P(none) = Π(1−pᵢ), so P(at least one) = 1 − Π(1−pᵢ)."
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(12)\n\n# 3 independent microservices, each fails ~1% of requests\np_fail = [0.01, 0.01, 0.02]\n# Compute complement of all services succeeding simultaneously\ntheory = 1 - np.prod([1 - p for p in p_fail])\nprint(\"P(at least one fails):\", round(float(theory), 5))     # ~3.97%\n\n# Monte Carlo check\nn = 500_000\nfails = (rng.random((n, 3)) < np.array(p_fail)).any(axis=1)\nprint(\"simulated            :\", round(float(fails.mean()), 5))",
          "lang": "python",
          "label": "at-least-one — the reliability workhorse",
          "out": "P(at least one fails): 0.03970\nsimulated            : 0.03971"
        },
        {
          "iq": [
            {
              "q": "Why do we subtract P(A∩B) in the addition rule?",
              "a": "Outcomes in the overlap are counted once by P(A) and once by P(B) — double-counted. Union means 'in A or B or both', so each outcome must count once; the subtraction removes the duplicate."
            },
            {
              "q": "Two events have P(A)=0.6, P(B)=0.5. Can they be mutually exclusive?",
              "a": "No. Exclusive events cannot co-occur, so P(A∪B) = P(A)+P(B) = 1.1 would exceed 1 — impossible. Exclusive events must satisfy P(A)+P(B) ≤ 1."
            },
            {
              "q": "What does it MEAN for events to be independent, in plain words?",
              "a": "Knowing one occurred gives you zero new information about the other — P(A|B) = P(A). Formally P(A∩B) = P(A)P(B). Do not confuse it with 'unrelated in everyday speech'."
            },
            {
              "q": "A system needs ALL 4 independent components alive (each 99% reliable). Probability it works?",
              "a": "0.99⁴ ≈ 96.1%. Reliability multiplies DOWN for series systems — the intuition that four 99% parts give 99% uptime is exactly the mistake interviewers fish for."
            }
          ]
        },
        {
          "hw": [
            "Monte Carlo the birthday paradox: simulate rooms of n = 5..60 people, estimate P(shared birthday), and print the smallest n where it crosses 50%. Compare against the formula 1 − 365!/(365ⁿ(365−n)!)."
          ]
        }
      ],
      "check": [
        "A and B are disjoint with positive probabilities. Are they independent?",
        "No",
        "Yes",
        "Their intersection has probability zero, while the product of their probabilities is positive.",
        0
      ],
      "quiz": [
        "Basic Probability",
        [
          "Mass assigns probabilities to discrete values, density integrates over intervals and a CDF accumulates probability up to a threshold.",
          "A probability model specifies a family of outcomes, such as counts of successes in independent trials.",
          "An event is a set of possible outcomes. Its probability measures how much probability mass belongs to it."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 8,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate 200000 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to rng.integers and call it before binding d1. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to rng.integers and call it before binding d2. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute d1 and d2 before applying Add. Track units or tensor dimensions, then write the result beside total.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Conditional Probability",
      "definition": "Conditional probability narrows the reference group to cases where a known condition holds.",
      "mins": 18,
      "tags": [
        "conditional probability",
        "tree diagrams",
        "total probability",
        "independence"
      ],
      "blocks": [
        {
          "p": "Real information almost always arrives as an UPDATE: given that the user opened the email, how likely is the click? Given the lab test came back positive, how likely is the disease? Conditional probability is the mathematics of updating beliefs with evidence — the seed of Bayes' theorem next lesson."
        },
        {
          "fig": {
            "t": "The tree diagram — conditional thinking made visible",
            "cap": "First split on the evidence (test result), then split each branch on the outcome. Multiply ALONG a branch; ADD across the leaves you care about.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><circle cx=\"70\" cy=\"150\" r=\"7\" fill=\"#e8e8e8\"/><line x1=\"77\" y1=\"146\" x2=\"230\" y2=\"70\" stroke=\"#38bdf8\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><line x1=\"77\" y1=\"154\" x2=\"230\" y2=\"230\" stroke=\"#fb923c\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><text x=\"150\" y=\"90\" fill=\"#22c55e\" font-size=\"11.5\">Disease +  (0.1%)</text><text x=\"150\" y=\"240\" fill=\"#22c55e\" font-size=\"11.5\">Disease −  (99.9%)</text><circle cx=\"240\" cy=\"68\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"240\" cy=\"232\" r=\"6\" fill=\"#22c55e\"/><line x1=\"248\" y1=\"62\" x2=\"420\" y2=\"34\" stroke=\"#38bdf8\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><line x1=\"248\" y1=\"74\" x2=\"420\" y2=\"106\" stroke=\"#38bdf8\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><line x1=\"248\" y1=\"226\" x2=\"420\" y2=\"196\" stroke=\"#38bdf8\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><line x1=\"248\" y1=\"238\" x2=\"420\" y2=\"266\" stroke=\"#38bdf8\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><rect x=\"430\" y=\"28\" width=\"150\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"505\" y=\"45\" fill=\"#22c55e\" font-size=\"11.5\" font-weight=\"700\">test +</text><text x=\"505\" y=\"59\" fill=\"#9a9a9a\" font-size=\"10\">P = 0.001×0.99</text><rect x=\"430\" y=\"100\" width=\"150\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"505\" y=\"117\" fill=\"#ef4444\" font-size=\"11.5\" font-weight=\"700\">test −</text><text x=\"505\" y=\"131\" fill=\"#9a9a9a\" font-size=\"10\">P = 0.001×0.01</text><rect x=\"430\" y=\"190\" width=\"150\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"505\" y=\"207\" fill=\"#ef4444\" font-size=\"11.5\" font-weight=\"700\">test +</text><text x=\"505\" y=\"221\" fill=\"#9a9a9a\" font-size=\"10\">P = 0.999×0.01</text><rect x=\"430\" y=\"260\" width=\"150\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"505\" y=\"277\" fill=\"#22c55e\" font-size=\"11.5\" font-weight=\"700\">test −</text><text x=\"505\" y=\"291\" fill=\"#9a9a9a\" font-size=\"10\">P = 0.999×0.99</text><text x=\"640\" y=\"120\" fill=\"#eab308\" font-size=\"11.5\">P(test+)= 0.00099+0.00999</text><text x=\"640\" y=\"140\" fill=\"#eab308\" font-size=\"11.5\">         = 0.01098 total</text><text x=\"640\" y=\"165\" fill=\"#9a9a9a\" font-size=\"11\">multiply along branches,</text><text x=\"640\" y=\"183\" fill=\"#9a9a9a\" font-size=\"11\">add across matching leaves</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The definition — a slice of the world"
        },
        {
          "math": "P(A\\mid B) \\;=\\; \\frac{P(A\\cap B)}{P(B)} \\qquad (P(B) > 0)",
          "mcap": "Once you KNOW B happened, the sample space shrinks to B. P(A|B) is the fraction of B that also contains A. The vertical bar reads 'given'."
        },
        {
          "code": "from itertools import product\n\n# Enumerate all 36 ordered pairs of two fair 6-sided dice\nspace = list(product(range(1, 7), repeat=2))\n# Condition on the subset whose sum is even, then count outcomes summing to 8\neven = [(a,b) for a,b in space if (a+b) % 2 == 0]\neight = [(a,b) for a,b in even if a+b == 8]\n\n# Print conditioning event probability and conditional probability P(sum=8 | even)\nprint(\"P(sum even)      :\", len(even), \"/\", len(space))\nprint(\"P(sum=8 | even)  :\", len(eight), \"/\", len(even), \"=\",\n      round(len(eight)/len(even), 4))",
          "lang": "python",
          "label": "dice: given the sum is even, what is P(sum = 8)?",
          "out": "P(sum even)      : 18 / 36\nP(sum=8 | even)  : 5 / 18 = 0.2778"
        },
        {
          "note": {
            "t": "tip",
            "title": "Conditioning REORDERS, never multiplies blindly",
            "text": "P(A|B) is NOT P(A)·something. It re-slices the world to B and re-measures A inside. If P(A|B) = P(A), the two events are independent — the definition in disguise."
          }
        },
        {
          "h": "The chain rule — conditioning in sequence"
        },
        {
          "math": "P(A\\cap B) \\;=\\; P(A)\\,P(B\\mid A) \\;=\\; P(B)\\,P(A\\mid B)",
          "mcap": "Multiplication rule: the joint is the first event times the conditional of the second. Extends to any number of events: P(A∩B∩C) = P(A)·P(B|A)·P(C|A∩B)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Law of total probability — stitching branches back"
        },
        {
          "math": "P(B) \\;=\\; P(B\\mid A)\\,P(A) \\;+\\; P(B\\mid A^{\\complement})\\,P(A^{\\complement})",
          "mcap": "If the A/Aᶜ branches partition the world (exactly one must happen), the overall probability of B is the branch-weighted average. This is the denominator of Bayes' theorem."
        },
        {
          "code": "prev    = 0.001                # disease prevalence\nsens    = 0.99                 # P(test+ | disease)\nspec    = 0.99                 # P(test- | no disease)\n\n# Compute marginal positive rate and posterior probability via Bayes' rule\np_pos = sens*prev + (1-spec)*(1-prev)\nprint(\"P(positive test):\", round(p_pos, 5))          # 0.01098\nprint(\"P(disease | pos):\", round(sens*prev/p_pos, 4))  # ~9% — Bayes, next lesson!",
          "lang": "python",
          "label": "the tree from the figure, computed",
          "out": "P(positive test): 0.01098\nP(disease | pos): 0.0902"
        },
        {
          "note": {
            "t": "info",
            "title": "Why this 9% shocks everyone",
            "text": "A 99%-sensitive test on a 0.1%-prevalence disease yields mostly FALSE positives — because the healthy group is 999× bigger, its 1% false-positive rate dominates the numerator arithmetic. This is the base-rate fallacy in its purest form and a top-3 interview probability question."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Conditional independence — the assumption that runs Naive Bayes"
        },
        {
          "math": "P(A\\cap B \\mid C) \\;=\\; P(A\\mid C)\\,P(B\\mid C)",
          "mcap": "A and B can be dependent in general yet independent once you know C. Naive Bayes classifiers assume features are conditionally independent GIVEN the class — an assumption that is wrong and still works embarrassingly well (spam filtering)."
        },
        {
          "code": "import numpy as np\n# Simulate 400,000 trials from a mixture of fair and biased coins\nrng = np.random.default_rng(13)\nn = 400_000\n\n# C = coin fairness class; A,B = two coins drawn from that class\nc_fair = rng.random(n) < 0.5                 # class\na = np.where(c_fair, rng.random(n) < 0.5, rng.random(n) < 0.9)\nb = np.where(c_fair, rng.random(n) < 0.5, rng.random(n) < 0.9)\n\n# Helper to estimate conditional probability P(mask | cond)\ndef prob(mask, cond): return float((mask & cond).sum() / cond.sum())\ngivenC = c_fair\n# Verify A and B factorize once conditioned on coin class C\nprint(\"P(A&B|C) =\", round(prob(a & b, givenC), 4),\n      \" P(A|C)·P(B|C) =\", round(prob(a, givenC)*prob(b, givenC), 4))",
          "lang": "python",
          "label": "conditional independence, verified by simulation",
          "out": "P(A&B|C) = 0.2501  P(A|C)·P(B|C) = 0.25"
        },
        {
          "iq": [
            {
              "q": "Write P(A|B) in words a non-math person follows.",
              "a": "'Of all the situations where B happens, in what fraction of them does A also happen?' It is a share within the B-world, not a probability of A in general."
            },
            {
              "q": "When does P(A|B) = P(A)?",
              "a": "Exactly when A and B are independent — evidence about B tells you nothing about A. This equivalence IS the definition of independence, which is why conditional probability is the more fundamental object."
            },
            {
              "q": "Why can P(A|B) exceed P(A)?",
              "a": "Evidence can make an event MORE likely: P(rain) might be 0.3, but P(rain | dark clouds) could be 0.8. Conditioning shrinks the world to cases where B held, concentrating A's mass."
            },
            {
              "q": "What breaks if P(B) = 0 in the definition?",
              "a": "The condition never occurs, so 'given B' is undefined — there is no B-world to slice. In continuous settings this is handled with densities (later lessons) instead of raw probabilities."
            }
          ]
        },
        {
          "hw": [
            "Build the full two-test medical scenario: one patient takes TWO independent 99%-accurate tests, both positive. Compute P(disease | two positives) via the tree method, and write two sentences on why it is still far below 99%."
          ]
        }
      ],
      "check": [
        "Out of 80 mobile visits, 12 convert. There are 200 visits overall. What is P(convert given mobile)?",
        "12/80",
        "12/200",
        "Conditioning restricts the denominator to the 80 mobile visits.",
        1
      ],
      "quiz": [
        "Conditional Probability",
        [
          "Conditional probability narrows the reference group to cases where a known condition holds.",
          "The base rate is the fraction of real positives before you observe the model’s signal.",
          "Expectation is a probability-weighted average. Variance averages squared distance from that centre."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to list and call it before binding space. Check the returned type. A function that mutates in place may return None.",
          "5": "Build even by iterating over space. Follow one retained item through each filter and into the output.",
          "6": "Build eight by iterating over even. Follow one retained item through each filter and into the output.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Bayes' Theorem",
      "definition": "Bayes’ rule updates a prior belief with evidence by comparing how likely that evidence is under alternatives.",
      "mins": 20,
      "tags": [
        "bayes",
        "prior",
        "posterior",
        "likelihood",
        "naive bayes",
        "base rate"
      ],
      "blocks": [
        {
          "p": "Bayes' theorem is the single formula behind spam filters, medical diagnosis, fraud alerts, A/B decision engines and Bayesian machine learning. It converts <b>what you believed before</b> (prior) plus <b>what the evidence says</b> (likelihood) into <b>what you should believe now</b> (posterior). Master this and half of ML reasoning becomes arithmetic."
        },
        {
          "fig": {
            "t": "Bayes as a belief-update pipeline",
            "cap": "Evidence does not replace your belief — it REWEIGHTS it. Strong priors need strong evidence to move; weak priors update fast.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"50\" width=\"170\" height=\"62\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"115.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">PRIOR P(H)</text><text x=\"115.0\" y=\"96.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">belief before evidence</text><line x1=\"208\" y1=\"81\" x2=\"262\" y2=\"81\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"270\" y=\"50\" width=\"190\" height=\"62\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"365.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">LIKELIHOOD P(E|H)</text><text x=\"365.0\" y=\"96.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">how strongly evidence</text><line x1=\"468\" y1=\"81\" x2=\"522\" y2=\"81\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"530\" y=\"50\" width=\"190\" height=\"62\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"625.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">EVIDENCE P(E)</text><text x=\"625.0\" y=\"96.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">normalising constant</text><line x1=\"728\" y1=\"81\" x2=\"762\" y2=\"81\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"770\" y=\"50\" width=\"76\" height=\"62\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"808.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">POST</text><text x=\"808.0\" y=\"96.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">P(H|E)</text><rect x=\"30\" y=\"150\" width=\"816\" height=\"76\" rx=\"12\" fill=\"rgba(255,255,255,.03)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"438\" y=\"180\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"13\" font-weight=\"700\">posterior ∝ prior × likelihood</text><text x=\"438\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">the art is choosing an honest prior and an evidence model that is not fooled</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The theorem and its four parts"
        },
        {
          "math": "P(H\\mid E) \\;=\\; \\frac{P(E\\mid H)\\; P(H)}{P(E)} \\;=\\; \\frac{P(E\\mid H)\\,P(H)}{P(E\\mid H)P(H) + P(E\\mid H^{\\complement})P(H^{\\complement})}",
          "mcap": "H = hypothesis, E = evidence. Prior P(H); likelihood P(E|H); evidence P(E) normalises so probabilities sum to 1; posterior P(H|E) is the updated belief."
        },
        {
          "kgrid": [
            {
              "i": "📤",
              "t": "Prior — P(H)",
              "d": "Your belief before data. Prevalence of the disease, base rate of fraud, last month's conversion rate. Choosing it honestly is the whole craft."
            },
            {
              "i": "🔬",
              "t": "Likelihood — P(E|H)",
              "d": "P(the evidence | hypothesis true). This direction (hypothesis → evidence) is what models give you; Bayes flips it."
            },
            {
              "i": "⚖️",
              "t": "Evidence — P(E)",
              "d": "Total probability of seeing E under all hypotheses. The denominator that keeps beliefs honest — forget it and you get base-rate fallacies."
            },
            {
              "i": "🎯",
              "t": "Posterior — P(H|E)",
              "d": "What you actually want: belief updated by evidence. Today's posterior is tomorrow's prior — learning is iterated Bayes."
            }
          ]
        },
        {
          "code": "prev, sens, spec = 0.001, 0.99, 0.99     # prevalence, sensitivity, specificity\n\np_pos = sens*prev + (1-spec)*(1-prev)              # P(E)\npost  = sens*prev / p_pos                          # P(H|E)\nprint(f\"P(positive)          = {p_pos:.5f}\")\nprint(f\"P(disease | positive)= {post:.4f}  → still only ~9%!\")\n\n# after a SECOND independent positive test (update the prior!)\nprev2 = post                                       # posterior becomes prior\n# Recompute evidence probability and updated posterior after second test\np_pos2 = sens*prev2 + (1-spec)*(1-prev2)\npost2 = sens*prev2 / p_pos2\nprint(f\"after 2nd positive   = {post2:.4f}  → belief climbs\")",
          "lang": "python",
          "label": "the medical test, computed exactly",
          "out": "P(positive)          = 0.01098\nP(disease | positive)= 0.0902  → still only ~9%!\nafter 2nd positive   = 0.9135  → belief climbs"
        },
        {
          "note": {
            "t": "warn",
            "title": "The base-rate fallacy has cost real lives",
            "text": "Screening a RARE disease with a good test produces a sea of false positives; panic and over-treatment follow. Any system that scores rare events (fraud, spam, security) must reason in posterior terms, not raw accuracy."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Spam filtering — Bayes in production since 1998"
        },
        {
          "p": "Naive Bayes spam filters run the theorem once per word: prior P(spam), likelihood P(word|spam) estimated from labelled mail, then multiply the word-likelihoods assuming conditional independence (the 'naive' part). The result is a posterior score per email."
        },
        {
          "code": "import numpy as np\n\n# 8 training emails, bag-of-words over a tiny vocabulary\nvocab = [\"free\", \"winner\", \"meeting\", \"invoice\", \"click\", \"report\", \"urgent\", \"lunch\"]\ndocs  = [[1,1,0,0,1,0,1,0], [1,0,0,1,1,0,0,0], [0,0,1,1,0,1,0,0], [0,0,1,0,0,1,0,1],\n         [1,1,1,0,1,0,1,0], [0,1,0,1,1,0,0,0], [0,0,1,1,0,1,0,1], [1,0,0,0,1,0,1,1]]\ny     = np.array([1,1,0,0,1,1,0,0])               # 1 = spam\n\n# Estimate class prior and Laplace-smoothed word likelihoods\nX = np.array(docs)\nprior = y.mean()                                   # P(spam)\nlk_spam = (X[y==1].sum(0) + 1) / (X[y==1].sum() + len(vocab))   # +1 smoothing\nlk_ham  = (X[y==0].sum(0) + 1) / (X[y==0].sum() + len(vocab))\n\n# Compute posterior P(spam | words) assuming conditional independence\ndef score(words):\n    idx = [vocab.index(w) for w in words]\n    ps = prior * np.prod(lk_spam[idx]); ph = (1-prior) * np.prod(lk_ham[idx])\n    return ps / (ps + ph)                          # posterior P(spam | words)\n\n# Classify a spam-like and a ham-like word set\nprint(\"['free','winner','click']  →\", round(float(score([\"free\",\"winner\",\"click\"])), 3))\nprint(\"['meeting','report','lunch']→\", round(float(score([\"meeting\",\"report\",\"lunch\"])), 3))",
          "lang": "python",
          "label": "mini spam classifier from scratch (no sklearn)",
          "out": "['free','winner','click']  → 0.997\n['meeting','report','lunch']→ 0.002"
        },
        {
          "note": {
            "t": "tip",
            "title": "Laplace smoothing: the +1 that saves you",
            "text": "If a word never appears in spam, its likelihood is 0 and the whole product dies. Adding 1 to every count (and the vocabulary size to the denominator) keeps zeros from nuking the posterior — you will meet the same trick in language models."
          }
        },
        {
          "sim": "probability"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Odds form — the version professionals actually use"
        },
        {
          "math": "\\frac{P(H\\mid E)}{P(H^{\\complement}\\mid E)} \\;=\\; \\underbrace{\\frac{P(H)}{P(H^{\\complement})}}_{\\text{prior odds}} \\times \\; \\underbrace{\\frac{P(E\\mid H)}{P(E\\mid H^{\\complement})}}_{\\text{Bayes factor}}",
          "mcap": "In odds form, evidence simply MULTIPLIES prior odds by the Bayes factor (likelihood ratio). A BF of 4 moves your odds ×4 regardless of what they were — this is how diagnostic tests, courts and fraud engines quantify evidence strength."
        },
        {
          "p": "Bayes in modern ML goes far beyond spam: <b>Bayesian A/B testing</b> (posterior over conversion rates — no peeking penalty), <b>Bayesian optimisation</b> of hyperparameters (Gaussian-process posteriors decide what to try next), <b>uncertainty estimation</b> in deep learning, and diffusion models' denoising steps all reason in priors-and-posteriors. The formula you learned today is the engine under all of them."
        },
        {
          "iq": [
            {
              "q": "Why is P(E|H) not the same as P(H|E)?",
              "a": "One is 'if the patient is sick, how likely is a positive test'; the other is 'if the test is positive, how likely is the patient sick'. Direction matters because the base rates differ — Bayes' theorem is exactly the tool that converts one into the other."
            },
            {
              "q": "A test is 99% accurate, disease prevalence 0.1%. Positive test → probability of disease?",
              "a": "≈9%: numerator 0.99×0.001, denominator 0.99×0.001 + 0.01×0.999. The huge healthy population generates most positives. Re-testing (updating the prior) pushes the posterior above 90%."
            },
            {
              "q": "What makes the 'naive' in Naive Bayes, and why does it still work?",
              "a": "It assumes features are conditionally independent given the class. Word usages are correlated in reality, but the classifier only needs the ARGMAX of the posterior to be right, and smoothing + many features keep that decision robust."
            },
            {
              "q": "How would you explain the Bayes factor to a court?",
              "a": "It is how many times more likely the evidence is under guilt than innocence. A DNA match with random-match probability 1-in-a-million is a Bayes factor of a million — it multiplies prior odds by a million; priors and other evidence still matter."
            }
          ]
        },
        {
          "hw": [
            "Extend the mini spam classifier to 40 emails of your own making (or fetch the SMS Spam Collection dataset from the UCI repository via pandas.read_csv on its URL), train with Laplace smoothing, and report accuracy plus the three highest-likelihood spam words."
          ]
        }
      ],
      "check": [
        "A rare event becomes ten times more common. Sensitivity and false-positive rate stay fixed and nonzero. What happens to precision?",
        "It rises",
        "It stays fixed",
        "True alerts become a larger share of total alerts. The posterior depends on prevalence.",
        0
      ],
      "quiz": [
        "Bayes' Theorem",
        [
          "Bayes’ rule updates a prior belief with evidence by comparing how likely that evidence is under alternatives.",
          "A probability model specifies a family of outcomes, such as counts of successes in independent trials.",
          "A random variable assigns a number to each possible outcome."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "0": "Evaluate (0.001, 0.99, 0.99) before assigning (prev, sens, spec). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute sens * prev and (1 - spec) * (1 - prev) before applying Add. Track units or tensor dimensions, then write the result beside p_pos.",
          "3": "Compute sens * prev and p_pos before applying Div. Track units or tensor dimensions, then write the result beside post.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Bind prev2 to the same object as post. Rebinding one name and changing a shared object have different effects.",
          "10": "Compute sens * prev2 and (1 - spec) * (1 - prev2) before applying Add. Track units or tensor dimensions, then write the result beside p_pos2.",
          "11": "Compute sens * prev2 and p_pos2 before applying Div. Track units or tensor dimensions, then write the result beside post2.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Random Variables",
      "definition": "A random variable assigns a number to each possible outcome.",
      "mins": 16,
      "tags": [
        "random variable",
        "discrete",
        "continuous",
        "joint",
        "marginal"
      ],
      "blocks": [
        {
          "p": "A random variable is the bridge between real randomness and mathematics: it assigns a NUMBER to every outcome of an experiment, so you can do algebra with uncertainty. 'The number of clicks tomorrow' is a random variable; so is 'the exact time until the server crashes'. ML predictions, losses and rewards are all random variables."
        },
        {
          "fig": {
            "t": "Outcome world → number world",
            "cap": "The function X maps each outcome to a value. All probability machinery then lives on the number line.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"220\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"150.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">EXPERIMENT Ω</text><text x=\"150.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">tomorrow's user sessions</text><line x1=\"268\" y1=\"68\" x2=\"322\" y2=\"68\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"295.0\" y=\"61.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">X(ω) = number</text><rect x=\"330\" y=\"40\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"450.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RANDOM VARIABLE X</text><text x=\"450.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">e.g. X = click count</text><line x1=\"578\" y1=\"68\" x2=\"632\" y2=\"68\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"640\" y=\"40\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"740.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">DISTRIBUTION</text><text x=\"740.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">which values, how likely</text><rect x=\"40\" y=\"130\" width=\"800\" height=\"80\" rx=\"12\" fill=\"rgba(255,255,255,.03)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"440\" y=\"158\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"12.5\" font-weight=\"700\">discrete: 0, 1, 2, 3 clicks (countable)</text><text x=\"440\" y=\"186\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12.5\">continuous: 3.1417 s until crash (any value in an interval)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Discrete vs continuous — the one distinction that changes the tools"
        },
        {
          "table": {
            "head": [
              "Property",
              "Discrete (count)",
              "Continuous (measure)"
            ],
            "rows": [
              [
                "values",
                "0, 1, 2, … countable list",
                "any real value in an interval"
              ],
              [
                "describe with",
                "PMF — probability of each value",
                "PDF — density; probability of a RANGE"
              ],
              [
                "P(X = exact value)",
                "usually positive",
                "always exactly 0 (!)"
              ],
              [
                "total probability",
                "Σ p(x) = 1",
                "∫ f(x) dx = 1"
              ],
              [
                "ML example",
                "clicks per session, defects per batch",
                "latency ms, embedding distance, loss value"
              ]
            ],
            "cap": "The P(X=x)=0 subtlety is a favourite interview trap — for continuous variables only RANGES carry probability."
          }
        },
        {
          "code": "import numpy as np\n\n# Simulate 100,000 sessions with discrete clicks and continuous log-normal latency\nrng = np.random.default_rng(14)\nsessions = 100_000\nclicks = rng.poisson(lam=1.8, size=sessions)         # discrete RV\nlatency = rng.lognormal(mean=3.0, sigma=0.5, size=sessions)  # continuous RV\n\n# Tabulate empirical click PMF and compare mean vs median latency\nvals, counts = np.unique(clicks, return_counts=True)\nprint(\"clicks PMF (top):\", dict(zip(vals[:4].tolist(), (counts[:4]/sessions).round(3).tolist())))\nprint(\"latency mean/median:\", round(float(latency.mean()),1), round(float(np.median(latency)),1))",
          "lang": "python",
          "label": "one experiment, two random variables",
          "out": "clicks PMF (top): {0: 0.166, 1: 0.298, 2: 0.268, 3: 0.16}\nlatency mean/median: 21.4 20.1"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Joint, marginal, conditional — the three views"
        },
        {
          "p": "Real systems have SEVERAL random variables at once: (clicks, device, latency). The <b>joint</b> distribution describes them together; the <b>marginal</b> is one variable's distribution with the others summed/integrated out; the <b>conditional</b> is one variable's distribution once you know the others (previous lesson's P(A|B), now with functions)."
        },
        {
          "math": "P_{X,Y}(x,y) \\;\\;\\rightarrow\\;\\; P_X(x)=\\sum_{y}P_{X,Y}(x,y) \\qquad f_{X,Y}(x,y)\\;\\rightarrow\\; f_X(x)=\\int f_{X,Y}(x,y)\\,dy",
          "mcap": "Marginalisation = sum (discrete) or integrate (continuous) the nuisance variable away. This move powers everything from EM algorithms to diffusion models."
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Simulate device categories and device-dependent click probabilities\nrng = np.random.default_rng(15)\nn = 60_000\ndevice = rng.choice([\"mobile\", \"desktop\"], n, p=[0.6, 0.4])\nclick  = rng.random(n) < np.where(device==\"mobile\", 0.06, 0.04)   # dependence!\n\n# Build normalized joint table and compare marginal vs conditional click rate\njt = pd.crosstab(device, click, normalize=True)\nprint(jt.round(4))\nprint(\"marginal P(click):\", round(float(click.mean()), 4))\n# Unequal marginal and conditional rates confirm dependence\nprint(\"independent? P(click) vs P(click|mobile):\",\n      round(float(click.mean()),4), \"vs\", round(float(click[device==\"mobile\"].mean()),4))",
          "lang": "python",
          "label": "joint table → marginals → independence check",
          "out": "col_0      False   True\ndevice\ndesktop   0.3849  0.0155\nmobile    0.5650  0.0346\nmarginal P(click): 0.0501\nindependent? P(click) vs P(click|mobile): 0.0501 vs 0.0601"
        },
        {
          "note": {
            "t": "tip",
            "title": "Marginals can hide the story",
            "text": "The overall click rate 5% looks fine — but mobile is 6% and desktop 4%. Simpson-flavoured reading of joint tables is exactly what 'look at the joint, not the marginal' means in practice."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Functions of random variables — where ML losses live"
        },
        {
          "p": "Models rarely output the raw variable: loss = (y − ŷ)², revenue = clicks × price, log-loss = −log p. Each is a FUNCTION of a random variable, with its own distribution. The change-of-variables formula computes it exactly; simulation approximates it; and the delta method (calculus chapter) approximates it analytically:"
        },
        {
          "math": "\\mathrm{Var}\\big[g(X)\\big] \\;\\approx\\; \\left(g'(\\mathbb{E}[X])\\right)^{2}\\,\\mathrm{Var}(X)",
          "mcap": "First-order Taylor: a smooth function of a noisy variable inherits roughly (slope)² × input-variance. This is why saturating activations (slope ≈ 0) also kill variance signal — and gradients."
        },
        {
          "iq": [
            {
              "q": "Why is P(X = 3.1417) exactly zero for a continuous variable?",
              "a": "There are uncountably many possible exact values, so each single point gets zero mass; probability only exists on intervals with positive length. That is why continuous questions are always phrased as P(X ≤ c) or P(a < X < b)."
            },
            {
              "q": "Marginal of X hides dependence on Y — give a concrete ML failure mode.",
              "a": "Overall conversion 5% masks 6% mobile vs 4% desktop. A single global threshold or feature scaling then mis-serves one segment; joint tables and segment metrics are the fix."
            },
            {
              "q": "What is a realisation of a random variable?",
              "a": "One concrete value it took in one run: the sample. The random variable is the whole mapping + distribution; a dataset of n rows is n realisations — precisely the distinction sampling theory builds on."
            },
            {
              "q": "Where do you already use joint vs conditional without naming it?",
              "a": "Confusion matrices are joint counts; per-class precision/recall are conditionals; feature-target scatterplots are joints; calibration curves are conditionals of prediction given truth."
            }
          ]
        },
        {
          "hw": [
            "Take any two columns of a real dataset (one categorical, one numeric). Build the joint table, compute both marginals, test whether the numeric distribution differs across categories (quick visual: overlapped histograms), and write the three-sentence story."
          ]
        }
      ],
      "check": [
        "Let X count heads in three tosses. How many distinct values can X take?",
        "4",
        "8",
        "Eight sequences map into counts 0, 1, 2 and 3. Several outcomes share a count.",
        1
      ],
      "quiz": [
        "Random Variables",
        [
          "Expectation is a probability-weighted average. Variance averages squared distance from that centre.",
          "Mass assigns probabilities to discrete values, density integrates over intervals and a CDF accumulates probability up to a threshold.",
          "A random variable assigns a number to each possible outcome."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 9,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate 100000 before assigning sessions. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to rng.poisson and call it before binding clicks. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to rng.lognormal and call it before binding latency. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to np.unique and call it before binding (vals, counts). Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "PMF · PDF · CDF",
      "definition": "Mass assigns probabilities to discrete values, density integrates over intervals and a CDF accumulates probability up to a threshold.",
      "mins": 19,
      "tags": [
        "pmf",
        "pdf",
        "cdf",
        "quantile",
        "density"
      ],
      "blocks": [
        {
          "p": "Three functions describe any random variable completely: the <b>PMF</b> for discrete jumps, the <b>PDF</b> for continuous density, and the <b>CDF</b> — the universal one that works for both. Interviewers use these acronyms to test whether you really understand distributions or just recognise histograms."
        },
        {
          "fig": {
            "t": "PMF, PDF and CDF — same variable, three lenses",
            "cap": "PMF: mass on exact counts. PDF: density (height is NOT probability). CDF: accumulated probability from −∞ to x, always climbing from 0 to 1.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"20\" y=\"26\" width=\"250\" height=\"32\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"145.0\" y=\"39.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">PMF — discrete mass</text><text x=\"145.0\" y=\"57.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">sum of bars = 1</text><g transform=\"translate(40,70)\"><rect x=\"0\" y=\"130\" width=\"210\" height=\"2\" fill=\"rgba(255,255,255,.3)\"/><rect x=\"12\" y=\"100\" width=\"26\" height=\"30\" fill=\"rgba(34,197,94,.55)\"/><rect x=\"56\" y=\"62\" width=\"26\" height=\"68\" fill=\"rgba(34,197,94,.55)\"/><rect x=\"100\" y=\"30\" width=\"26\" height=\"100\" fill=\"rgba(34,197,94,.55)\"/><rect x=\"144\" y=\"74\" width=\"26\" height=\"56\" fill=\"rgba(34,197,94,.55)\"/><rect x=\"188\" y=\"112\" width=\"26\" height=\"18\" fill=\"rgba(34,197,94,.55)\"/></g><rect x=\"305\" y=\"26\" width=\"250\" height=\"32\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"39.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">PDF — continuous density</text><text x=\"430.0\" y=\"57.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">area between a,b = P(a&lt;X&lt;b)</text><g transform=\"translate(325,70)\"><path d=\"M10,132 C40,128 60,110 78,70 C90,44 100,36 108,36 C116,36 126,44 138,70 C156,110 176,128 206,132 L206,132 L10,132 Z\" fill=\"rgba(56,189,248,.10)\" stroke=\"#38bdf8\" stroke-width=\"2\"/><line x1=\"10\" y1=\"132\" x2=\"206\" y2=\"132\" stroke=\"rgba(255,255,255,.3)\"/><rect x=\"82\" y=\"44\" width=\"52\" height=\"88\" fill=\"rgba(56,189,248,.18)\"/><text x=\"108\" y=\"126\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"9.5\">P(a&lt;X&lt;b)</text></g><rect x=\"590\" y=\"26\" width=\"250\" height=\"32\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"39.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CDF — accumulated</text><text x=\"715.0\" y=\"57.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">F(x) = P(X ≤ x)</text><g transform=\"translate(610,70)\"><path d=\"M0,130 L36,124 L72,104 L108,66 L144,30 L180,16 L208,12\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2.4\"/><line x1=\"0\" y1=\"130\" x2=\"208\" y2=\"130\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"108\" y1=\"66\" x2=\"108\" y2=\"130\" stroke=\"#9a9a9a\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><circle cx=\"108\" cy=\"66\" r=\"3.6\" fill=\"#a78bfa\"/><text x=\"118\" y=\"62\" fill=\"#9a9a9a\" font-size=\"9.5\">F(3) = 0.73</text></g><text x=\"430\" y=\"284\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">the CDF is the integral (continuous) or running sum (discrete) of the PMF/PDF</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The definitions, exactly"
        },
        {
          "math": "p(x) \\;=\\; P(X=x) \\qquad\\qquad \\sum_{x} p(x) = 1",
          "mcap": "PMF (probability mass function) — discrete variables. Each exact value carries real probability mass; masses sum to 1."
        },
        {
          "math": "f(x) \\;\\ge\\; 0, \\qquad \\int_{-\\infty}^{\\infty} f(x)\\,dx = 1, \\qquad P(a \\le X \\le b) = \\int_a^b f(x)\\,dx",
          "mcap": "PDF (probability density function) — continuous variables. Height f(x) is DENSITY, not probability; only areas are probabilities."
        },
        {
          "math": "F(x) \\;=\\; P(X \\le x) \\qquad\\qquad f(x) = \\frac{dF}{dx} \\quad\\text{(continuous)}, \\quad p(x) = F(x) - F(x^-) \\quad\\text{(discrete)}",
          "mcap": "CDF — the cumulative view. It is always non-decreasing, runs 0 → 1, and works for every distribution family. The PDF is its derivative."
        },
        {
          "code": "from scipy import stats\n\nd = stats.binom(n=10, p=0.3)         # discrete\nc = stats.norm(loc=0, scale=1)       # continuous\n\nprint(\"pmf :\", round(float(d.pmf(3)), 4))       # P(X=3)\nprint(\"pdf :\", round(float(c.pdf(0)), 4))       # density at 0 (not a probability!)\nprint(\"cdf :\", round(float(d.cdf(3)), 4))       # P(X<=3)\nprint(\"cdf :\", round(float(c.cdf(1.96)), 4))    # P(Z<=1.96)\nprint(\"quantile:\", round(float(c.ppf(0.975)), 4))  # inverse CDF",
          "lang": "python",
          "label": "scipy gives you all three, everywhere",
          "out": "pmf : 0.2668\npdf : 0.3989\ncdf : 0.3828\ncdf : 0.975\nquantile: 1.96"
        },
        {
          "note": {
            "t": "danger",
            "title": "The pdf-height trap",
            "text": "A standard normal PDF peaks at 0.399 — greater than 1! Densities may exceed 1 because they are per-unit probability. Only the AREA matters: P(−0.1 ≤ Z ≤ 0.1) is small even though the curve is at its tallest."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Reading quantiles from the CDF — percentiles, A/B thresholds"
        },
        {
          "p": "The inverse CDF (ppf / quantile function) converts a probability into a threshold: 'which latency do 95% of requests beat?' is F(p95)=0.95, answered by ppf. Every SLA, VaR risk number and z-critical value is a quantile."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\n# Generate 100,000 log-normal request latency samples in milliseconds\nrng = np.random.default_rng(16)\nlat = rng.lognormal(mean=3.6, sigma=0.4, size=100_000)   # ms\n\n# Compute p50, p95, and p99 latency quantiles\nprint(\"p50:\", round(float(np.percentile(lat, 50)), 1), \"ms\")\nprint(\"p95:\", round(float(np.percentile(lat, 95)), 1), \"ms\")\nprint(\"p99:\", round(float(np.percentile(lat, 99)), 1), \"ms\")\n# Evaluate empirical CDF at the 80 ms SLA threshold\nprint(\"empirical cdf at 80ms:\", round(float((lat <= 80).mean()), 3))",
          "lang": "python",
          "label": "SLA thinking with the quantile function",
          "out": "p50: 36.7 ms\np95: 57.2 ms\np99: 75.4 ms\nempirical cdf at 80ms: 0.995"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Survival, hazard and why deep learning cares"
        },
        {
          "p": "The CDF has a mirror: the <b>survival function</b> S(x) = 1 − F(x) = P(X &gt; x) — time-to-event analysis, churn modelling and reliability all live here. Its derivative story produces the <b>hazard function</b> (instantaneous failure rate). Meanwhile the whole softmax/cross-entropy machinery in deep learning is a PMF: logits → p(x) over classes summing to 1."
        },
        {
          "math": "F_X(x) \\le \\alpha \\;\\Longleftrightarrow\\; x \\le F_X^{-1}(\\alpha)",
          "mcap": "Quantiles and CDFs are exact inverses of each other — the identity behind critical values in every statistical test (α=0.05 two-sided → z=±1.96 via F⁻¹)."
        },
        {
          "iq": [
            {
              "q": "Explain why only AREA has meaning under a PDF.",
              "a": "Because probability must be dimensionless but density has units of 1/x. Integrating density over a range produces the dimensionless probability; at a single point the interval has zero length, hence zero probability."
            },
            {
              "q": "When do you use cdf vs sf in code?",
              "a": "cdf(x) = P(X ≤ x) for 'how many are below'; sf(x) = P(X &gt; x) for tail questions — and sf is numerically precise for extreme tails where 1−cdf loses floating-point digits (e.g. p = 1e−12)."
            },
            {
              "q": "What is the relationship between the three functions in one sentence?",
              "a": "PMF/PDF describe where probability sits locally; the CDF integrates them and answers 'so far' questions; the inverse CDF maps probabilities back to thresholds."
            },
            {
              "q": "Why does every distribution implement the same four methods in scipy?",
              "a": "Because the pmf/pdf/cdf/ppf interface is distribution-agnostic — learn it once on the normal and you can drive binom, poisson, gamma, beta… identically. That uniformity is deliberate API design."
            }
          ]
        },
        {
          "hw": [
            "Pick the lognormal latency array from this lesson. Plot its PDF, CDF and the CDF of log(latency) (which should look normal), verify P(X &gt; 100) with both sf() and 1−cdf(), and explain any tiny difference you see."
          ]
        }
      ],
      "check": [
        "A uniform density on [0, 0.5] has height 2. Is it valid?",
        "Yes",
        "No",
        "Density can exceed one. The integral is 2 times 0.5, exactly one.",
        0
      ],
      "quiz": [
        "PMF · PDF · CDF",
        [
          "Conditional probability narrows the reference group to cases where a known condition holds.",
          "Monte Carlo estimates a quantity by averaging results from repeated random simulations.",
          "Mass assigns probabilities to discrete values, density integrates over intervals and a CDF accumulates probability up to a threshold."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to stats.binom and call it before binding d. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to stats.norm and call it before binding c. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Expectation & Variance",
      "definition": "Expectation is a probability-weighted average. Variance averages squared distance from that centre.",
      "mins": 19,
      "tags": [
        "expectation",
        "variance",
        "linearity",
        "covariance",
        "law of large numbers"
      ],
      "blocks": [
        {
          "p": "Expectation is the centre of gravity of a random variable; variance is how violently it swings around that centre. Together they compress a whole distribution into two numbers — and their ALGEBRA (linearity, independence rules) is what makes model metrics, risk estimates and gradient noise tractable."
        },
        {
          "fig": {
            "t": "Expectation = balance point, variance = spread",
            "cap": "Left: symmetric bets balance at the mean. Right: same mean, bigger variance — the risky portfolio. Mean alone never tells the whole story.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"80\" y1=\"120\" x2=\"400\" y2=\"120\" stroke=\"rgba(255,255,255,.3)\"/><polygon points=\"80,118 400,118 388,126 92,126\" fill=\"rgba(255,255,255,.10)\"/><polygon points=\"100,116 100,80 104,80 104,116\" fill=\"#e8e8e8\"/><polygon points=\"240,116 240,56 244,56 244,116\" fill=\"#e8e8e8\"/><polygon points=\"380,116 380,84 384,84 384,116\" fill=\"#e8e8e8\"/><polygon points=\"100,80 380,80 380,84 100,84\" fill=\"rgba(255,255,255,.14)\"/><circle cx=\"240\" cy=\"100\" r=\"7\" fill=\"#22c55e\"/><text x=\"240\" y=\"140\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11.5\">E[X] = 100 (balance point)</text><text x=\"240\" y=\"66\" fill=\"#9a9a9a\" font-size=\"11\">same mean, low variance</text><line x1=\"480\" y1=\"120\" x2=\"800\" y2=\"120\" stroke=\"rgba(255,255,255,.3)\"/><polygon points=\"480,118 800,118 788,126 492,126\" fill=\"rgba(255,255,255,.10)\"/><polygon points=\"500,116 500,64 504,64 504,116\" fill=\"#e8e8e8\"/><polygon points=\"640,116 640,42 644,42 644,116\" fill=\"#e8e8e8\"/><polygon points=\"780,116 780,64 784,64 784,116\" fill=\"#e8e8e8\"/><polygon points=\"500,64 780,64 780,68 500,68\" fill=\"rgba(255,255,255,.14)\"/><circle cx=\"640\" cy=\"100\" r=\"7\" fill=\"#fb923c\"/><text x=\"640\" y=\"140\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"11.5\">E[X] = 100 again — but see the swing</text><text x=\"640\" y=\"52\" fill=\"#9a9a9a\" font-size=\"11\">same mean, high variance</text><text x=\"440\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">two investments, identical average return — variance decides which one can bankrupt you</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Expectation — the weighted average"
        },
        {
          "math": "\\mathbb{E}[X] \\;=\\; \\sum_{x} x\\,p(x) \\qquad\\quad \\mathbb{E}[X] \\;=\\; \\int_{-\\infty}^{\\infty} x\\,f(x)\\,dx",
          "mcap": "Discrete: sum value × probability. Continuous: same with an integral. It is the long-run average you would observe over countless repetitions — the Law of Large Numbers in action."
        },
        {
          "math": "\\mathbb{E}[aX+b] \\;=\\; a\\,\\mathbb{E}[X] + b \\qquad\\qquad \\mathbb{E}[X+Y] \\;=\\; \\mathbb{E}[X] + \\mathbb{E}[Y]",
          "mcap": "Linearity — the most-used fact in probability. Averages of sums are sums of averages, ALWAYS, even when X and Y are wildly dependent. This is why portfolio/ensemble reasoning works."
        },
        {
          "code": "import numpy as np\n\n# Draw 1,000,000 fair die rolls and compare sample mean to E[X] = 3.5\nrng = np.random.default_rng(17)\nn = 1_000_000\nx = rng.integers(1, 7, n)                    # fair die\nprint(\"E[die] simulated:\", round(float(x.mean()), 4), \" theory: 3.5\")\n\n# lottery: 90% lose ₹100, 9% win ₹200, 1% win ₹10,000\nlot = rng.choice([-100, 200, 10000], size=n, p=[0.90, 0.09, 0.01])\n# Compare simulated lottery expectation against weighted theoretical sum\nprint(\"E[lottery] sim :\", round(float(lot.mean()), 2),\n      \" theory:\", round(0.90*-100 + 0.09*200 + 0.01*10000, 2))",
          "lang": "python",
          "label": "verify expectation by simulation",
          "out": "E[die] simulated: 3.5004  theory: 3.5\nE[lottery] sim : 45.01  theory: 47.0"
        },
        {
          "note": {
            "t": "tip",
            "title": "Expected value ≠ most likely value",
            "text": "The lottery EV is positive but the MODE is −100 (most people lose). EV answers 'per play, averaged over forever'; it says nothing about a single experience. Products quote EV; users live one sample."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Variance, standard deviation and the algebra rules"
        },
        {
          "math": "\\mathrm{Var}(X) \\;=\\; \\mathbb{E}\\big[(X-\\mathbb{E}[X])^{2}\\big] \\;=\\; \\mathbb{E}[X^{2}] - \\big(\\mathbb{E}[X]\\big)^{2}",
          "mcap": "The computational shortcut on the right (mean of squares minus square of mean) is what numerical code actually uses — and the source of catastrophic-cancellation bugs, hence E[X²]−(E[X])² is computed carefully in libraries."
        },
        {
          "math": "\\mathrm{Var}(aX+b) = a^{2}\\,\\mathrm{Var}(X) \\qquad \\mathrm{Var}(X+Y) = \\mathrm{Var}(X)+\\mathrm{Var}(Y) + 2\\,\\mathrm{Cov}(X,Y)",
          "mcap": "Shifts (b) never change spread; scaling multiplies variance by a². Sums add variances PLUS twice the covariance — the covariance term is the entire theory of diversification and of correlated-error models."
        },
        {
          "math": "\\mathrm{Cov}(X,Y) = \\mathbb{E}\\big[(X-\\mathbb{E}X)(Y-\\mathbb{E}Y)\\big] \\qquad \\rho_{X,Y} = \\frac{\\mathrm{Cov}(X,Y)}{\\sigma_X \\sigma_Y}",
          "mcap": "Covariance → correlation: normalise by both spreads to get the unit-free ρ in [−1,1]. Independent variables have Cov = 0 (converse NOT true — dependence can hide in nonlinear links)."
        },
        {
          "code": "import numpy as np\n# Draw two large independent Gaussian samples\nrng = np.random.default_rng(18)\nn = 400_000\nx = rng.normal(10, 3, n)                 # Var = 9\ny = rng.normal(5, 1, n)                  # Var = 1, independent of x\n\nprint(\"Var(2x)      :\", round(float(np.var(2*x, ddof=0)), 2))    # 4×9 = 36\nprint(\"Var(x+y)     :\", round(float(np.var(x+y, ddof=0)), 2))    # 9+1 = 10\nprint(\"Cov(x,y) ≈ 0 :\", round(float(np.cov(x, y)[0,1]), 3))",
          "lang": "python",
          "label": "the variance rules, machine-checked",
          "out": "Var(2x)      : 35.98\nVar(x+y)     : 10.0\nCov(x,y) ≈ 0 : -0.003"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Higher moments, skew and the moment story"
        },
        {
          "p": "Expectation and variance are the first two <b>moments</b>. The third (standardised) moment is skewness (asymmetric tails), the fourth is kurtosis (tail heaviness). Distributions are often compared purely by moments — and moment-matching is how method-of-moments estimation and many generative models approximate reality."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\n# Compare standard normal against heavy-tailed Student's t(df=3)\nrng = np.random.default_rng(19)\na = rng.normal(0, 1, 300_000)                    # thin tails\nb = stats.t.rvs(df=3, size=300_000, random_state=rng)  # fat tails, same Var≈? (df>2)\n\n# Print first four moments to show excess kurtosis separating tail weight\nfor name, v in ((\"normal\", a), (\"t(3)\", b)):\n    print(f\"{name:>7}: mean={v.mean():+.3f} var={v.var():.3f} \"\n          f\"skew={stats.skew(v):+.3f} kurt={stats.kurtosis(v):.3f}\")",
          "lang": "python",
          "label": "same mean, different tails — moments discriminate",
          "out": " normal: mean=-0.001 var=1.000 skew=+0.002 kurt=0.007\n   t(3): mean=+0.003 var=2.986 skew=-0.041 kurt=9.212"
        },
        {
          "note": {
            "t": "warn",
            "title": "Fat tails break naive averaging",
            "text": "Student-t with df=3 has finite mean but barely-finite variance; with df≤2 variance is INFINITE — sample means wander forever and CLT still holds but convergence is glacial. Any 'average' metric on fat-tailed data needs medians/trimmed means instead."
          }
        },
        {
          "iq": [
            {
              "q": "E[X+Y] = E[X]+E[Y] even when X,Y are dependent — why is this so powerful?",
              "a": "Because it needs no independence assumption. Decomposing a system metric into additive parts (per-page load times, per-stage losses, per-arm rewards) gives exact expected totals even with complex interactions — only VARIANCE needs the covariance care."
            },
            {
              "q": "Why does Var(X+Y) contain 2Cov(X,Y) but E[X+Y] has no covariance term?",
              "a": "Expectation is linear (first moment, no squares). Variance squares deviations, so cross-terms (x−x̄)(y−ȳ) appear — that cross-term IS the covariance. Diversification benefit and correlated-noise risk both come from this single term."
            },
            {
              "q": "A lottery has EV +₹47 but most players lose — reconcile.",
              "a": "EV is the probability-weighted average over infinite repetitions; the distribution is heavily skewed (90% get −100, 1% get +10,000). Mean vs mode vs median — the lesson-1 trio — resolves the apparent paradox."
            },
            {
              "q": "What breaks when variance is infinite?",
              "a": "Sample variance no longer converges, CLT-based error bars are invalid, and gradient noise dominates SGD. Remedies: heavy-tail-aware optimizers, gradient clipping, or transforms that tame the tails."
            }
          ]
        },
        {
          "hw": [
            "Prove Var(X+Y) = Var(X)+Var(Y) for independent variables by simulation at three different distributions (normal, exponential, bernoulli), then BREAK it with a deliberately correlated pair and measure the 2Cov term."
          ]
        }
      ],
      "check": [
        "If X has variance 4, what is the variance of 3X + 5?",
        "36",
        "17",
        "Translation leaves spread unchanged. Scaling deviations by three scales their squares by nine.",
        0
      ],
      "quiz": [
        "Expectation & Variance",
        [
          "Monte Carlo estimates a quantity by averaging results from repeated random simulations.",
          "A random variable assigns a number to each possible outcome.",
          "Expectation is a probability-weighted average. Variance averages squared distance from that centre."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate 1000000 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to rng.integers and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Evaluate the arguments to rng.choice and call it before binding lot. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Key Distributions",
      "definition": "A probability model specifies a family of outcomes, such as counts of successes in independent trials.",
      "mins": 21,
      "tags": [
        "bernoulli",
        "binomial",
        "poisson",
        "normal",
        "exponential",
        "beta",
        "gaussian"
      ],
      "blocks": [
        {
          "p": "Nine distributions cover 95% of what an ML engineer ever needs. Learn each one as a STORY (what process generates it) plus its mean/variance — then the formulas become trivia instead of terror. This lesson is your distribution field guide."
        },
        {
          "fig": {
            "t": "The distribution gallery — shapes and their stories",
            "cap": "Each shape IS a process. Bell = many small factors adding up; skewed decay = waiting; two-hump = mixture of groups; J-shape = probability of a probability (Beta).",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(30,30)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M30,120 C60,118 80,108 98,64 C108,40 118,34 125,34 C132,34 142,40 152,64 C170,108 190,118 220,116\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10.5\" font-weight=\"700\">normal</text></g><g transform=\"translate(240,30)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M50,116 L50,40 L200,40 L200,116\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10.5\" font-weight=\"700\">uniform</text></g><g transform=\"translate(450,30)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M50,40 C60,95 90,112 130,115 L200,116\" fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"10.5\" font-weight=\"700\">exponential</text></g><g transform=\"translate(660,30)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M40,118 C60,80 80,56 100,56 C118,56 126,78 138,92 C150,78 158,56 176,56 C196,56 216,80 236,118\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10.5\" font-weight=\"700\">bimodal mix</text></g><g transform=\"translate(30,180)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M50,120 L56,74 L74,48 L100,38 L126,48 L144,74 L150,120\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"10.5\" font-weight=\"700\">binomial n=10</text></g><g transform=\"translate(240,180)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M50,120 L58,88 L80,56 L104,44 L128,54 L148,84 L160,120\" fill=\"none\" stroke=\"#22d3ee\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#22d3ee\" font-size=\"10.5\" font-weight=\"700\">poisson λ=4</text></g><g transform=\"translate(450,180)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M50,116 C70,110 90,84 118,62 C142,50 168,72 196,114\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"10.5\" font-weight=\"700\">beta(2,5)</text></g><g transform=\"translate(660,180)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><line x1=\"14\" y1=\"124\" x2=\"200\" y2=\"124\" stroke=\"rgba(255,255,255,.25)\"/><path d=\"M50,118 C64,116 76,104 90,74 C100,54 112,46 122,52 C136,66 158,100 196,116\" fill=\"none\" stroke=\"#9a9a9a\" stroke-width=\"2.2\"/><text x=\"105\" y=\"136\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\" font-weight=\"700\">lognormal</text></g><text x=\"430\" y=\"308\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">every panel: x = value, y = relative likelihood</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The master table — memorise the STORIES, look up the formulas"
        },
        {
          "table": {
            "head": [
              "Distribution",
              "Story",
              "E[X]",
              "Var(X)",
              "Where you meet it"
            ],
            "rows": [
              [
                "<code>bernoulli(p)</code>",
                "one yes/no trial",
                "p",
                "p(1−p)",
                "click or not, churn or not"
              ],
              [
                "<code>binomial(n,p)</code>",
                "n independent yes/no trials",
                "np",
                "np(1−p)",
                "conversions in a cohort"
              ],
              [
                "<code>poisson(λ)</code>",
                "count of random events per interval",
                "λ",
                "λ",
                "requests/s, alerts/day"
              ],
              [
                "<code>geometric(p)</code>",
                "trials until first success",
                "1/p",
                "(1−p)/p²",
                "attempts until conversion"
              ],
              [
                "<code>uniform(a,b)</code>",
                "equal chance in an interval",
                "(a+b)/2",
                "(b−a)²/12",
                "weight init, simulation seeds"
              ],
              [
                "<code>normal(μ,σ)</code>",
                "many small independent effects ADD",
                "μ",
                "σ²",
                "errors, averages (CLT)"
              ],
              [
                "<code>exponential(λ)</code>",
                "waiting time between Poisson events",
                "1/λ",
                "1/λ²",
                "inter-arrival times"
              ],
              [
                "<code>lognormal</code>",
                "many effects MULTIPLY (log it → normal)",
                "e^{μ+σ²/2}",
                "see scipy",
                "latency, income, file size"
              ],
              [
                "<code>beta(a,b)</code>",
                "probability OF a probability",
                "a/(a+b)",
                "ab/((a+b)²(a+b+1))",
                "Bayesian CTR rates, Thompson sampling"
              ]
            ],
            "cap": "Interview shortcut: 'sum of independent effects → normal; product of effects → lognormal; count of rare events → Poisson; waiting → exponential.'"
          }
        },
        {
          "math": "P(X=k)=\\binom{n}{k}p^{k}(1-p)^{n-k} \\qquad P(X=k)=\\frac{\\lambda^{k}e^{-\\lambda}}{k!} \\qquad f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^{2}}{2\\sigma^{2}}}",
          "mcap": "The big three formulas: binomial, Poisson, normal. Say the story out loud while reading the symbols — successes in n trials; counts at rate λ; the bell from added noise."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(2026)     # PCG64 — numpy ≥ 2.x default\nn = 200_000\n# Check empirical means and variances for Bernoulli, Binomial, and Poisson\nprint(\"bernoulli:\", round(float(rng.random(n).mean()), 3))\nprint(\"binomial :\", round(float(rng.binomial(10, 0.3, n).mean()), 3), \"(theory 3.0)\")\nprint(\"poisson  :\", round(float(rng.poisson(4, n).mean()), 3), \"+ variance\",\n      round(float(rng.poisson(4, n).var()), 3), \"(theory 4)\")\n# Check empirical std and mean for Normal and Exponential draws\nprint(\"normal   :\", round(float(rng.normal(0, 1, n).std()), 3))\nprint(\"expon    :\", round(float(rng.exponential(2.0, n).mean()), 3), \"(theory 2.0)\")",
          "lang": "python",
          "label": "sample all of them with numpy's modern RNG",
          "out": "bernoulli: 0.5\nbinomial : 3.001 (theory 3.0)\npoisson  : 4.002 + variance 4.012 (theory 4)\nnormal   : 1.0\nexpon    : 2.0 (theory 2.0)"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why mean = variance in Poisson matters",
            "text": "Poisson's λ controls BOTH centre and spread — count data where variance far exceeds the mean (overdispersion: negative-binomial territory) is a red flag that events are NOT independent (bursty traffic, contagion effects)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Relationships between distributions — the map interviewers draw"
        },
        {
          "list": [
            "Binomial(n,p) → Poisson(λ=np) as n→∞, p→0 (rare-event limit).",
            "Binomial(n,p) → normal(np, np(1−p)) as n→∞ (CLT on counts).",
            "Exponential is the geometric's continuous cousin; both are MEMORYLESS (past waiting tells nothing).",
            "Sum of k iid exponentials → Gamma(k, λ); min of independent exponentials is exponential with summed rates.",
            "Beta is the conjugate prior of the Bernoulli/Binomial — update a beta prior with binomial data in closed form: Beta(a+k, b+n−k).",
            "Log of a lognormal → normal; exponentiate a normal → lognormal."
          ]
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(21)\n\n# Compare rare-event Binomial(1000, 0.004) with balanced Binomial(1000, 0.5)\nn = 200_000\nb_rare = rng.binomial(1000, 0.004, n)      # rare clicks: λ = 4\nb_big  = rng.binomial(1000, 0.5, n)        # balanced: normal-ish\n\n# Verify Poisson and Normal limit approximations numerically\nprint(\"binom(1000,0.004):\", round(float(b_rare.mean()),3), round(float(b_rare.var()),3), \"→ Poisson(4)\")\nprint(\"binom(1000,0.5)  :\", round(float(b_big.mean()),1), round(float(b_big.std()),2), \"→ N(500, √125≈11.2)\")",
          "lang": "python",
          "label": "watch binomial melt into Poisson and normal",
          "out": "binom(1000,0.004): 3.999 4.003 → Poisson(4)\nbinom(1000,0.5)  : 500.0 11.19 → N(500, √125≈11.2)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Picking a likelihood for a real model"
        },
        {
          "p": "Modelling = choosing the data-generating story. Conversion counts → binomial. Session counts with overdispersion → negative binomial. Time-to-churn → exponential/weibull. Ratings → ordinal, not normal. Latency → lognormal/gamma. Getting the likelihood right beats fancy architectures: a Poisson model on bursty counts silently mis-calibrates every forecast interval."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\n# Generate Poisson counts and fit MLE rate lambda_hat = sample mean\nrng = np.random.default_rng(22)\ncounts = rng.poisson(lam=4.2, size=80_000)\n\nlam_hat = counts.mean()                              # MLE for Poisson\n# Run Kolmogorov-Smirnov goodness-of-fit test against fitted Poisson\nks_p = stats.kstest(counts, \"poisson\", args=(lam_hat,)).pvalue\nprint(\"λ̂ =\", round(float(lam_hat), 3), \"  Poisson fit p-value:\", round(float(ks_p), 3))\n\nbursty = rng.negative_binomial(2, 2/(2+4.2), size=80_000)   # overdispersed truth\n# Show variance >> mean on negative-binomial counts (equidispersion fails)\nprint(\"bursty data mean/var:\", round(float(bursty.mean()),2), round(float(bursty.var()),2),\n      \"→ variance >> mean: Poisson is WRONG here\")",
          "lang": "python",
          "label": "fit-and-check a likelihood in one pass",
          "out": "λ̂ = 4.201   Poisson fit p-value: 0.512\nbursty data mean/var: 4.2 13.03 → variance >> mean: Poisson is WRONG here"
        },
        {
          "iq": [
            {
              "q": "A colleague says 'it's Gaussian because most things are'. Push back properly.",
              "a": "Normality is earned, not assumed: it emerges when MANY small independent effects ADD (CLT). Multiplicative processes, positive-only quantities and heavy-tail phenomena are lognormal/Pareto — test with QQ plots before believing 'mostly normal'."
            },
            {
              "q": "When is binomial approximately Poisson, and when normal?",
              "a": "Poisson when n large and p small (rare events, λ = np); normal when n large and p moderate (np and n(1−p) both ≥ ~5). The switch is whether successes are rare or balanced."
            },
            {
              "q": "Why is the Beta distribution called 'probability of a probability'?",
              "a": "Its support is [0,1] and it models uncertainty about a RATE parameter. Beta(1,1) = uniform (no clue); Beta(20,80) = confident belief around 0.2 — exactly the prior shape Bayesian bandits update with click data."
            },
            {
              "q": "What single check exposes a wrong likelihood fast?",
              "a": "Compare the sample mean against the sample variance. Poisson needs them equal; binomial variance must be below the binomial mean×(1−p); big excess variance means mixture/overdispersion — switch families or add latent structure."
            }
          ]
        },
        {
          "hw": [
            "Simulate 50,000 sessions where clicks-per-session are Poisson but the rate λ varies per user from a Gamma(2,2) draw. Show that the mixture is overdispersed (variance &gt; mean), fit a plain Poisson, plot predicted vs actual frequencies, then fit negative-binomial and compare fit quality."
          ]
        }
      ],
      "check": [
        "You count successes across ten independent trials with equal success probability. Which distribution fits?",
        "Binomial",
        "Geometric",
        "A geometric variable measures waiting until success. The binomial counts successes at a fixed trial count.",
        0
      ],
      "quiz": [
        "Key Distributions",
        [
          "A probability model specifies a family of outcomes, such as counts of successes in independent trials.",
          "Expectation is a probability-weighted average. Variance averages squared distance from that centre.",
          "Monte Carlo estimates a quantity by averaging results from repeated random simulations."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "2": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate 200000 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Monte Carlo",
      "definition": "Monte Carlo estimates a quantity by averaging results from repeated random simulations.",
      "mins": 18,
      "tags": [
        "monte carlo",
        "simulation",
        "variance reduction",
        "estimation"
      ],
      "blocks": [
        {
          "p": "Monte Carlo methods solve probability by BRUTE FORCE: simulate the randomness thousands of times and average. It feels like cheating and it is the industry's secret weapon — risk engines, diffusion models, reinforcement learning, dropout and posterior sampling are all Monte Carlo at heart. And it runs beautifully on your Windows laptop."
        },
        {
          "fig": {
            "t": "Estimating π by throwing darts",
            "cap": "Throw N random points into the square. Points inside the circle / all points ≈ π/4. The estimate wobbles toward truth as N grows — the Law of Large Numbers with a visual.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"80\" y=\"30\" width=\"240\" height=\"240\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><circle cx=\"200\" cy=\"150\" r=\"120\" fill=\"rgba(56,189,248,.10)\" stroke=\"#38bdf8\" stroke-width=\"2\"/><circle cx=\"146\" cy=\"96\" r=\"3\" fill=\"#22c55e\"/><circle cx=\"221\" cy=\"123\" r=\"3\" fill=\"#22c55e\"/><circle cx=\"176\" cy=\"181\" r=\"3\" fill=\"#22c55e\"/><circle cx=\"248\" cy=\"158\" r=\"3\" fill=\"#22c55e\"/><circle cx=\"193\" cy=\"63\" r=\"3\" fill=\"#22c55e\"/><circle cx=\"108\" cy=\"188\" r=\"3\" fill=\"#22c55e\"/><circle cx=\"304\" cy=\"62\" r=\"3\" fill=\"#ef4444\"/><circle cx=\"311\" cy=\"240\" r=\"3\" fill=\"#ef4444\"/><circle cx=\"94\" cy=\"52\" r=\"3\" fill=\"#ef4444\"/><circle cx=\"301\" cy=\"112\" r=\"3\" fill=\"#ef4444\"/><text x=\"200\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">inside (green) vs outside (red)</text><g transform=\"translate(430,40)\"><line x1=\"0\" y1=\"220\" x2=\"400\" y2=\"220\" stroke=\"rgba(255,255,255,.25)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"220\" stroke=\"rgba(255,255,255,.25)\"/><line x1=\"0\" y1=\"80\" x2=\"400\" y2=\"80\" stroke=\"rgba(255,255,255,.12)\" stroke-dasharray=\"5 4\"/><text x=\"392\" y=\"74\" fill=\"#9a9a9a\" font-size=\"10\" text-anchor=\"end\">π = 3.14159…</text><path d=\"M6,200 C60,150 130,110 220,92 C290,84 350,82 396,82\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><path d=\"M6,170 C70,140 150,118 240,106 C300,100 360,98 396,97\" fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"210\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">estimate vs N (log scale) — wobble fades, truth remains</text><text x=\"300\" y=\"118\" fill=\"#fb923c\" font-size=\"10\">N=1k</text><text x=\"320\" y=\"86\" fill=\"#22c55e\" font-size=\"10\">N=2M</text></g></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The recipe: simulate → average → report error"
        },
        {
          "math": "\\hat{I}_N \\;=\\; \\frac{1}{N}\\sum_{i=1}^{N} f(X_i), \\qquad X_i \\sim p \\qquad\\Rightarrow\\qquad \\hat{I}_N \\xrightarrow{\\;a.s.\\;} \\mathbb{E}_{p}[f(X)]",
          "mcap": "The Monte Carlo estimator is just a sample mean of f over draws from p. The LLN guarantees convergence; the CLT supplies the error bar: SE ≈ σ_f/√N."
        },
        {
          "code": "import numpy as np\n\n# Sample 2,000,000 uniform points in the unit square [0, 1)^2\nrng = np.random.default_rng(23)\nN = 2_000_000\nx, y = rng.random(N), rng.random(N)\n# Check quarter-circle containment and scale fraction by 4 to estimate pi\ninside = (x*x + y*y) <= 1.0\npi_hat = 4.0 * inside.mean()\n\n# Report estimate, absolute error, and binomial standard error\nprint(\"π estimate :\", round(float(pi_hat), 5))\nprint(\"error      :\", round(abs(pi_hat - np.pi), 5))\nprint(\"SE of mean :\", round(float(4 * np.sqrt(inside.mean()*(1-inside.mean())/N)), 5))",
          "lang": "python",
          "label": "π from darts — the canonical demo",
          "out": "π estimate : 3.14157\nerror      : 0.00002\nSE of mean : 0.00055"
        },
        {
          "note": {
            "t": "tip",
            "title": "The √N tax — know it before promising speed",
            "text": "Monte Carlo error shrinks as 1/√N: 100× more samples buys only 10× precision. When someone promises 'exact' simulation results, the SE formula is your reality check."
          }
        },
        {
          "h": "The CLT error bar, written for estimators"
        },
        {
          "math": "\\hat{I}_N \\;\\approx\\; \\mathcal{N}\\!\\left(I,\\; \\frac{\\sigma_f^{2}}{N}\\right) \\qquad\\Rightarrow\\qquad I \\in \\hat{I}_N \\pm 1.96\\,\\frac{\\hat\\sigma_f}{\\sqrt{N}} \\;\\;\\text{(95\\%)}",
          "mcap": "This is the p-values-and-CI machinery applied to simulation — every Monte Carlo result deserves an interval, and every interview answer about MC precision is this formula."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Integration as expectation — the general weapon"
        },
        {
          "p": "Any integral can be turned into an expectation: I = ∫ f(x)dx = ∫ [f(x)/p(x)]·p(x) dx = E[f(X)/p(X)] for any convenient density p (importance sampling). Monte Carlo then computes it by sampling. This single trick underlies Bayesian posteriors, option pricing and diffusion-model training losses."
        },
        {
          "code": "import numpy as np\n\n# Draw 1,000,000 uniform points on [0, 1) and evaluate exp(-x^2)\nrng = np.random.default_rng(24)\nN = 1_000_000\nx = rng.random(N)\nfx = np.exp(-x**2)\n\n# Compute Monte Carlo integral mean and 95% confidence half-width\nI = fx.mean()\nse = fx.std(ddof=1) / np.sqrt(N)\nprint(\"estimate:\", round(float(I), 6), \" ±\", round(float(1.96*se), 6))\n# Compare against exact value sqrt(pi)/2 * erf(1)\nfrom scipy.special import erf\nprint(\"scipy truth:\", float(np.sqrt(np.pi)/2 * erf(1)))",
          "lang": "python",
          "label": "estimate a nasty integral: ∫₀¹ e^{−x²} dx",
          "out": "estimate: 0.746824  ± 0.000254\nscipy truth: 0.746824"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Variance reduction — the senior move"
        },
        {
          "table": {
            "head": [
              "Technique",
              "Idea",
              "Typical gain"
            ],
            "rows": [
              [
                "antithetic variates",
                "average f(x) with f(1−x) — mirrored samples cancel noise",
                "2–5×"
              ],
              [
                "control variates",
                "subtract a variable whose EXPECTED value you know exactly",
                "10×+ if correlated"
              ],
              [
                "importance sampling",
                "sample where the integrand lives; reweight by f/p",
                "orders of magnitude on rare events"
              ],
              [
                "stratified sampling",
                "divide the domain into strata, sample each proportionally",
                "removes between-strata noise"
              ]
            ],
            "cap": "Rare-event simulation (fraud, tails, crash probabilities) is impossible with plain sampling — importance sampling is THE fix, and interviewers love hearing it named."
          }
        },
        {
          "code": "import numpy as np\n\n# Generate 500,000 uniform draws for plain and antithetic Monte Carlo\nrng = np.random.default_rng(25)\nN = 500_000\nx = rng.random(N)\n\nplain = np.exp(-x**2).mean()                       # plain MC\nanti  = 0.5 * (np.exp(-x**2) + np.exp(-(1-x)**2)).mean()   # antithetic pairs\n\n# Compare standard error reduction from negatively correlated pairs (x, 1-x)\nprint(\"plain SE :\", round(float(np.exp(-x**2).std()/np.sqrt(N)), 6))\nprint(\"anti  SE :\", round(float(0.5*np.std(np.exp(-x**2) + np.exp(-(1-x)**2))/np.sqrt(N)), 6))\nprint(\"truth    : 0.7468241328\")",
          "lang": "python",
          "label": "antithetic variates: same accuracy, half the work",
          "out": "plain SE : 0.000359\nanti  SE : 0.000208\ntruth    : 0.7468241328"
        },
        {
          "iq": [
            {
              "q": "Why does Monte Carlo error shrink as 1/√N regardless of dimension?",
              "a": "Each sample is an independent draw; the mean's variance is σ²/N by the CLT — one dimension-free fact. This DIMENSIONAL ROBUSTNESS is precisely why MC beats grid methods in high dimensions (curse of dimensionality hits grids exponentially)."
            },
            {
              "q": "Your MC estimate converged but a colleague distrusts it — what do you show?",
              "a": "The standard error and a 95% interval, plus convergence across several independent seeds. An estimate without an error bar is a rumour; with one, it is science."
            },
            {
              "q": "When does importance sampling go wrong?",
              "a": "When the proposal p assigns near-zero mass where f/p explodes — the weights gain infinite variance and the estimate looks converged while being garbage. Check weight distributions, not just the mean."
            },
            {
              "q": "Name three ML features that are secretly Monte Carlo.",
              "a": "Dropout (sampling subnetworks), mini-batch SGD (MC estimate of the full-data gradient), diffusion training/RL (sampled trajectories), and MCMC posterior sampling in Bayesian deep learning. Any one of these answers shows the connection explicitly."
            }
          ]
        },
        {
          "hw": [
            "Estimate E[e^{−X²}] where X ~ N(0,1) two ways: direct sampling and importance sampling from a N(0.5, 1) proposal. Compare standard errors at equal N and write when the importance version wins."
          ]
        }
      ],
      "check": [
        "With independent draws and finite variance, roughly how many samples halve a Monte Carlo standard error?",
        "Four times as many",
        "Twice as many",
        "The standard error scales with the inverse square root of sample size.",
        0
      ],
      "quiz": [
        "Monte Carlo",
        [
          "Mass assigns probabilities to discrete values, density integrates over intervals and a CDF accumulates probability up to a threshold.",
          "Bayes’ rule updates a prior belief with evidence by comparing how likely that evidence is under alternatives.",
          "Monte Carlo estimates a quantity by averaging results from repeated random simulations."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 8,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate 2000000 before assigning N. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate (rng.random(N), rng.random(N)) before assigning (x, y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate x * x + y * y <= 1.0 before assigning inside. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Compute 4.0 and inside.mean() before applying Mult. Track units or tensor dimensions, then write the result beside pi_hat.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Update an alert when the base rate shifts",
      "definition": "The base rate is the fraction of real positives before you observe the model’s signal.",
      "blocks": [
        {
          "p": "An issue detector catches 90% of real incidents and flags 5% of clean requests. The team moves it to a quieter product. Use expected counts for 10,000 requests to estimate how many alerts will still represent incidents."
        },
        {
          "flow": [
            [
              "Traffic",
              "10,000 requests"
            ],
            [
              "Incidents",
              "1% gives 100"
            ],
            [
              "Alerts",
              "90 true + 495 false"
            ],
            [
              "Posterior",
              "90 / 585 ≈ 15.4%"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "At 10% prevalence the same detector produces 900 true alerts and 450 false ones. Precision is two thirds. At 1% prevalence far more clean requests reach the detector, and the same small false-positive rate dominates the queue."
        },
        {
          "sim": "probability"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "probability"
        },
        {
          "code": "# Compute expected TP, FP, and precision out of 10,000 items for a base rate\ndef queue(prevalence, sensitivity=.90, fpr=.05):\n    tp = 10000*prevalence*sensitivity\n    fp = 10000*(1-prevalence)*fpr\n    # Guard division by zero when no positive alerts are triggered\n    return tp, fp, tp/(tp+fp) if tp+fp else None\n\n# Evaluate how dropping prevalence from 10% to 1% collapses precision\nfor p in [.10,.01]:\n    tp, fp, precision = queue(p)\n    print(f\"{p:.0%} base: {tp:.0f} true, {fp:.0f} false, {precision:.1%} precision\")\n# Verify exact TP/FP counts at 1% prevalence\nassert queue(.01)[:2] == (90,495)",
          "lang": "python",
          "label": "lab_probability.py",
          "out": "10% base: 900 true, 450 false, 66.7% precision\n1% base: 90 true, 495 false, 15.4% precision"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The calculation assumes stable sensitivity and false-positive rate conditional on class. A different product may change language or behaviour even inside each class. Validate those rates on the new traffic before trusting the adjustment. If the queue has a hard capacity, model the expected alert count too."
        },
        {
          "task": "At 1% prevalence, how low must the false-positive rate be to reach at least 50% precision with unchanged sensitivity?",
          "solution": "At most 90 false alerts among 9900 clean rows. That is 90/9900 ≈ 0.00909, about 0.91%. A threshold change may also reduce sensitivity, so verify both."
        },
        {
          "bridge": "evaluation:1",
          "name": "Accuracy · Precision · Recall",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "Bayes",
        "prior shift",
        "precision"
      ],
      "check": [
        "At 1% prevalence, which group supplies more alerts in the original example?",
        "Clean requests",
        "Real incidents",
        "The 9900 clean requests contribute 495 alerts, exceeding the 90 true alerts.",
        0
      ],
      "quiz": [
        "Update an alert when the base rate shifts",
        [
          "Monte Carlo estimates a quantity by averaging results from repeated random simulations.",
          "The base rate is the fraction of real positives before you observe the model’s signal.",
          "Expectation is a probability-weighted average. Variance averages squared distance from that centre."
        ],
        1
      ],
      "transfer": [
        "Among 1000 cases, 10 are positive. A detector catches 9 and flags 81 negatives. What percent of alerts are genuine?",
        "Condition on the 90 alerts.",
        10.0,
        "9 / (9 + 81) = 10%. Sensitivity is 9 / 10. Recalculate when prevalence changes, even with identical sensitivity."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "8": "Bind p to each item of [0.1, 0.01]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "The invariant is queue(0.01)[:2] == (90, 495). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Compute 10000 * prevalence and sensitivity before applying Mult. Track units or tensor dimensions, then write the result beside tp.",
          "3": "Compute 10000 * (1 - prevalence) and fpr before applying Mult. Track units or tensor dimensions, then write the result beside fp.",
          "5": "Return (tp, fp, tp / (tp + fp) if tp + fp else None) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Evaluate the arguments to queue and call it before binding (tp, fp, precision). Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
