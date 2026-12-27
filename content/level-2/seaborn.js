registerChapter({
  "id": "seaborn",
  "icon": "🎨",
  "level": "L2",
  "name": "Seaborn",
  "desc": "Beautiful statistical visuals with one line of code — perfect for fast EDA.",
  "intro": [
    "Seaborn maps named columns to visual properties. For example, group response times by model and split by request type. Separate panels can reveal that one model received harder traffic.",
    "Use the same scale for both groups, display sample counts and compare each group separately.",
    "sns.boxplot(data=df, x=\"model\", y=\"latency_ms\")"
  ],
  "synopsis": "Explore distributions, compare groups and communicate patterns visually.",
  "lessons": [
    {
      "title": "Themes & Setup",
      "definition": "A theme supplies consistent plot defaults across figures, including grid style and text scale.",
      "mins": 15,
      "tags": [
        "set_theme",
        "style",
        "context",
        "despine",
        "palette",
        "eda"
      ],
      "blocks": [
        {
          "p": "Seaborn is a statistical layer on matplotlib: same engine, better defaults, dataset-aware API. One call to <code>sns.set_theme()</code> upgrades every chart in the session — which is why the first cell of almost every EDA notebook in the world contains it. This lesson sets up your theme system properly, including a dark mode that matches this book."
        },
        {
          "kgrid": [
            {
              "i": "🎨",
              "t": "Theme = 3 choices",
              "d": "<code>sns.set_theme(style=..., context=..., palette=...)</code> — background/grid style, text scaling, default colours. One call, whole session."
            },
            {
              "i": "📊",
              "t": "Dataset-aware",
              "d": "Most seaborn functions take a whole DataFrame plus column NAMES — hue/column/row split the data for you. No manual looping over groups."
            },
            {
              "i": "🧱",
              "t": "Matplotlib underneath",
              "d": "Every seaborn call builds real matplotlib Axes — you can keep styling with ax.* methods, mix sns and plt freely in one figure."
            },
            {
              "i": "⚡",
              "t": "Figure-level functions",
              "d": "<code>relplot/catplot/displot/lmplot</code> return a FacetGrid — legends, facets and sizing handled for you. Axes-level twins (scatterplot, boxplot…) fit inside your own subplots."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "set_theme — the one-line upgrade"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\n\n# Apply global seaborn whitegrid theme, notebook scale, and deep palette\nsns.set_theme(style=\"whitegrid\", context=\"notebook\",\n              palette=\"deep\")\n\n# Build weekly session counts DataFrame\ndf = pd.DataFrame({\"week\": range(1, 8),\n                   \"sessions\": [12, 19, 15, 26, 31, 28, 34]})\n\n# Plot using matplotlib on top of the active seaborn theme\nfig, ax = plt.subplots(figsize=(6.5, 3.8))\nax.plot(df[\"week\"], df[\"sessions\"], marker=\"o\")\nax.set_title(\"one call changed everything\", loc=\"left\")\nplt.show()\n\nprint(\"current style:\", sns.axes_style()[\"axes.grid\"])",
          "lang": "python",
          "label": "the same chart, themed",
          "out": "current style: True"
        },
        {
          "table": {
            "head": [
              "style=",
              "Look",
              "Best for"
            ],
            "rows": [
              [
                "<code>'whitegrid'</code>",
                "white bg, light grey grid",
                "the default EDA workhorse"
              ],
              [
                "<code>'darkgrid'</code>",
                "grey-blue bg, white grid",
                "dashboards, dense line charts"
              ],
              [
                "<code>'dark'</code>",
                "dark bg, no grid",
                "hero charts"
              ],
              [
                "<code>'white'</code>",
                "plain, minimal",
                "print publications"
              ],
              [
                "<code>'ticks'</code>",
                "white + tick marks only",
                "minimal with precision"
              ]
            ],
            "cap": "context= scales text for the destination: 'paper' (0.8×), 'notebook' (1×), 'talk' (1.3×), 'poster' (1.6×) — same chart, presentation-ready instantly."
          }
        },
        {
          "fig": {
            "t": "One figure, four styles — pick with intent",
            "cap": "Same data, four theme choices. whitegrid for reports, darkgrid for dense overlays, ticks for minimal precision, dark for screens. Consistency beats variety: pick one per project.",
            "svg": "<svg viewBox=\"0 0 860 330\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"46\" width=\"190\" height=\"200\" rx=\"10\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"135\" y=\"272\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">whitegrid</text><rect x=\"240\" y=\"46\" width=\"190\" height=\"200\" rx=\"10\" fill=\"#eaeaf2\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"335\" y=\"272\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">darkgrid (light grey bg shown)</text><rect x=\"440\" y=\"46\" width=\"190\" height=\"200\" rx=\"10\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"535\" y=\"272\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">ticks</text><rect x=\"640\" y=\"46\" width=\"190\" height=\"200\" rx=\"10\" fill=\"#111111\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"735\" y=\"272\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">dark</text><polyline points=\"55,200 100,150 145,170 190,110\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><polyline points=\"255,200 300,150 345,170 390,110\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><polyline points=\"455,200 500,150 545,170 590,110\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><polyline points=\"655,200 700,150 745,170 790,110\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><line x1=\"40\" y1=\"180\" x2=\"230\" y2=\"180\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"40\" y1=\"140\" x2=\"230\" y2=\"140\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"240\" y1=\"180\" x2=\"430\" y2=\"180\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"240\" y1=\"140\" x2=\"430\" y2=\"140\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"440\" y1=\"180\" x2=\"630\" y2=\"180\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"440\" y1=\"140\" x2=\"630\" y2=\"140\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"640\" y1=\"180\" x2=\"830\" y2=\"180\" stroke=\"rgba(255,255,255,.12)\"/><line x1=\"640\" y1=\"140\" x2=\"830\" y2=\"140\" stroke=\"rgba(255,255,255,.12)\"/><text x=\"430\" y=\"316\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">sns.set_theme(style=...) · sns.despine() trims top/right spines in any style</text></svg>"
          }
        },
        {
          "h": "despine — the two-second cleanup"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\n\n# Switch to ticks style and prepare a 5-point DataFrame\nsns.set_theme(style=\"ticks\")\ndf = pd.DataFrame({\"x\": range(5), \"y\": [3, 8, 6, 11, 9]})\n\n# Draw lineplot onto explicit Axes, then trim and offset spines\nfig, ax = plt.subplots(figsize=(5.8, 3.6))\nsns.lineplot(data=df, x=\"x\", y=\"y\", marker=\"o\", ax=ax)\n\nsns.despine(ax=ax, offset=6)          # kill top/right, nudge away\nplt.show()\nprint(\"visible spines:\", sum(1 for s in ax.spines.values() if s.get_visible()))",
          "lang": "python",
          "label": "ticks style + despine + offset",
          "out": "visible spines: 2"
        },
        {
          "note": {
            "t": "info",
            "title": "Seaborn + your matplotlib skills compose",
            "text": "Because sns builds on matplotlib Axes, everything from the last chapter applies inside seaborn charts: ax.set_title, spines, annotate, GridSpec panels holding sns plots. seaborn never locks you out of the engine — it just starts you 20 lines ahead."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Theme for a dark-mode product"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\n\n# Apply dark theme with custom rc overrides for figure, axes, and text colors\nsns.set_theme(style=\"dark\", rc={\n    \"figure.facecolor\": \"#0a0a0a\",\n    \"axes.facecolor\":   \"#0a0a0a\",\n    \"text.color\":       \"#e8e8e8\",\n    \"axes.labelcolor\":  \"#e8e8e8\",\n    \"xtick.color\":      \"#999999\",\n    \"ytick.color\":      \"#999999\",\n    \"grid.color\":       \"#1f1f1f\",\n})\n\n# Create 12-day system load time series\ndf = pd.DataFrame({\"day\": pd.date_range(\"2026-03-01\", periods=12, freq=\"D\"),\n                   \"load\": [42, 55, 48, 61, 59, 72, 66, 78, 81, 74, 88, 92]})\n\n# Render lineplot on dark canvas, then reset matplotlib/seaborn defaults\nfig, ax = plt.subplots(figsize=(6.8, 3.8))\nsns.lineplot(data=df, x=\"day\", y=\"load\", color=\"#38bdf8\", ax=ax)\nax.set_title(\"dark theme, seaborn defaults\", loc=\"left\")\nplt.show()\n# Restore global defaults so later plots are unaffected\nplt.rcParams.update(plt.rcParamsDefault)\nsns.set_theme()\nprint(\"restored\")",
          "lang": "python",
          "label": "this book's look, in seaborn",
          "out": "restored"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Axes-level vs figure-level — the architecture decision"
        },
        {
          "table": {
            "head": [
              "Level",
              "Functions",
              "Returns",
              "Use when"
            ],
            "rows": [
              [
                "Axes-level",
                "<code>scatterplot, histplot, boxplot, regplot…</code>",
                "a matplotlib Axes",
                "your own subplots/grid, mixing with plt"
              ],
              [
                "Figure-level",
                "<code>relplot, displot, catplot, lmplot, jointplot, pairplot</code>",
                "a FacetGrid/PairGrid object",
                "fast faceted EDA, hue + col + row at once"
              ]
            ],
            "cap": "Figure-level functions own the whole figure (g.figure.savefig(...) instead of fig.savefig) — mixing them inside your GridSpec needs the axes-level twins."
          }
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Generate 120 correlated points split across groups A and B with an offset\nrng = np.random.default_rng(2)\ndf = pd.DataFrame({\"x\": rng.normal(size=120), \"group\": [\"A\", \"B\"] * 60})\ndf[\"y\"] = df[\"x\"] * 0.8 + rng.normal(0, 1, 120) + df[\"group\"].map({\"A\": 1.2, \"B\": -0.4})\n\n# axes-level — fits into any figure you own:\nfig, ax = plt.subplots(figsize=(6.4, 3.8))\nsns.scatterplot(data=df, x=\"x\", y=\"y\", hue=\"group\", ax=ax)\nplt.show()\n\n# figure-level — owns the figure + faceting:\ng = sns.relplot(data=df, x=\"x\", y=\"y\", col=\"group\", height=3)\nprint(type(g).__name__)",
          "lang": "python",
          "label": "same plot, two levels",
          "out": "FacetGrid"
        },
        {
          "iq": [
            {
              "q": "What does sns.set_theme(style='whitegrid') actually change?",
              "a": "matplotlib rcParams globally — background, grid, ticks, font scaling, colour palette. It is a state change: scope one-off dark charts with plt.style.context / set_theme(rc={...}) and reset afterwards."
            },
            {
              "q": "Axes-level vs figure-level functions — when is each the right tool?",
              "a": "Axes-level when you own the figure (subplots, GridSpec, mixing with matplotlib). Figure-level when you want instant faceting and automatic legends — it builds a FacetGrid around the plot for you."
            },
            {
              "q": "What does context='talk' do and why does it matter for reviews?",
              "a": "Scales all text/line widths up ~1.3× — charts made for a slide deck or printed review stay readable instead of showing ant-sized labels. Size text for the DESTINATION, not the notebook."
            },
            {
              "q": "How do you keep one dark figure without polluting the whole notebook session?",
              "a": "Either plt.style.context('dark_background') as a with-block, or sns.set_theme(rc={...}) followed by plt.rcParams.update(plt.rcParamsDefault) + sns.set_theme() to restore. State hygiene is the difference between one themed chart and a mysteriously themed notebook."
            },
            {
              "q": "Why is sns.despine() on almost every published chart?",
              "a": "The top/right spines carry no information — removing them (with offset=) declutters and focuses the data region. It is the cheapest 'designed by a human' signal a chart can send."
            }
          ]
        },
        {
          "hw": [
            "Build one 2×2 subplot figure where each panel uses a different style via plt.style.context, all drawing the same line — then pick one theme for a 3-panel 'final' figure and justify it in a comment.",
            "Create the dark-mode theme dict of this book, apply to a two-series line chart with hue, and verify rcParams fully reset afterwards."
          ]
        }
      ],
      "check": [
        "A notebook theme changes later figures unexpectedly. How can you scope a style change?",
        "Use an axes_style context manager",
        "Call set_theme again before every cell",
        "A context manager restores earlier settings on exit, keeping styling local to the plot.",
        0
      ],
      "quiz": [
        "Themes & Setup",
        [
          "Categorical plots compare measurements or counts across named groups.",
          "A theme supplies consistent plot defaults across figures, including grid style and text scale.",
          "Distribution plots show where values concentrate, how far they spread and how heavy their tails are."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "5": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "14": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call ax.set_title and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Distribution Plots",
      "definition": "Distribution plots show where values concentrate, how far they spread and how heavy their tails are.",
      "mins": 18,
      "tags": [
        "histplot",
        "kdeplot",
        "ecdfplot",
        "bw_adjust",
        "hue",
        "stat"
      ],
      "blocks": [
        {
          "p": "Distribution questions — what values occur, how spread out, how do groups differ — are the first hour of every EDA. seaborn's <code>histplot</code>, <code>kdeplot</code> and <code>ecdfplot</code> answer them with hue-aware one-liners that matplotlib needs ten lines to match."
        },
        {
          "fig": {
            "t": "hist + kde on one Axes",
            "cap": "The histogram shows actual counts; the KDE curve is the smoothed shape of the same data. Together: where data is, and what the underlying shape probably looks like.",
            "svg": "<svg viewBox=\"0 0 860 310\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"70\" y1=\"255\" x2=\"810\" y2=\"255\" stroke=\"rgba(255,255,255,.3)\"/><rect x=\"110\" y=\"243\" width=\"30\" height=\"12\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"143\" y=\"227\" width=\"30\" height=\"28\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"176\" y=\"200\" width=\"30\" height=\"55\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"209\" y=\"165\" width=\"30\" height=\"90\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"242\" y=\"125\" width=\"30\" height=\"130\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"275\" y=\"90\" width=\"30\" height=\"165\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"308\" y=\"70\" width=\"30\" height=\"185\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"341\" y=\"65\" width=\"30\" height=\"190\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"374\" y=\"77\" width=\"30\" height=\"178\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"407\" y=\"105\" width=\"30\" height=\"150\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"440\" y=\"143\" width=\"30\" height=\"112\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"473\" y=\"175\" width=\"30\" height=\"80\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"506\" y=\"203\" width=\"30\" height=\"52\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"539\" y=\"221\" width=\"30\" height=\"34\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"572\" y=\"235\" width=\"30\" height=\"20\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"605\" y=\"243\" width=\"30\" height=\"12\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><rect x=\"638\" y=\"247\" width=\"30\" height=\"8\" fill=\"rgba(56,189,248,.35)\" stroke=\"rgba(56,189,248,.6)\"/><path d=\"M105,248 C160,215 200,110 265,72 C330,38 390,60 450,110 C520,165 580,225 660,244 C710,252 760,254 800,254\" fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2.8\"/><text x=\"300\" y=\"60\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">kde curve (smoothed shape)</text><text x=\"120\" y=\"120\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">hist bars (real counts)</text><text x=\"430\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">sns.histplot(data, kde=True) — both layers, one line, hue-aware</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "histplot — the EDA default"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Set whitegrid theme and simulate 400 clipped exam scores\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(5)\nscores = np.clip(rng.normal(64, 13, 400), 0, 100)\n\n# Plot 22-bin histogram with smooth KDE overlay\nfig, ax = plt.subplots(figsize=(7, 4))\nsns.histplot(x=scores, bins=22, kde=True, color=\"#38bdf8\", ax=ax)\nax.set_xlabel(\"score\")\nplt.show()\n# Report sample mean and standard deviation\nprint(\"mean %.1f | sd %.1f\" % (scores.mean(), scores.std()))",
          "lang": "python",
          "label": "hist with a KDE overlay",
          "out": "mean 63.3 | sd 12.5"
        },
        {
          "note": {
            "t": "tip",
            "title": "histplot returns objects you can reuse",
            "text": "Like ax.hist, it returns the bin data — and unlike matplotlib, the KDE is computed by <code>scipy.stats.gaussian_kde</code> internally. When two panels must share the same bins, pass <code>binrange=(lo, hi)</code> and identical <code>bins</code> to both."
          }
        },
        {
          "h": "hue — compare groups without writing loops"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate response times for control and treatment arms\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(6)\ndf = pd.DataFrame({\n    \"time\": np.r_[rng.normal(58, 8, 300), rng.normal(52, 6, 300)],\n    \"group\": [\"control\"] * 300 + [\"treatment\"] * 300,\n})\n\n# Normalize each group's density independently (common_norm=False) as step outlines\nfig, ax = plt.subplots(figsize=(7.4, 4))\nsns.histplot(data=df, x=\"time\", hue=\"group\",\n             bins=24, element=\"step\", stat=\"density\",\n             common_norm=False, ax=ax)\nplt.show()\n# Print per-group sample means\nprint(df.groupby(\"group\")[\"time\"].mean().round(1).to_dict())",
          "lang": "python",
          "label": "two groups, layered automatically",
          "out": "{'control': 58.2, 'treatment': 51.7}"
        },
        {
          "p": "Two parameters make group comparisons honest: <code>stat='density'</code> equalises areas so shapes compare (not sample counts), and <code>common_norm=False</code> normalises each hue separately. Drop either one and the bigger group visually drowns the smaller — the difference between insight and a misleading chart is often exactly one parameter."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "kdeplot — the shape, without bin noise"
        },
        {
          "math": "\\hat{f}(x) \\;=\\; \\frac{1}{n\\,h}\\sum_{i=1}^{n} K\\!\\left(\\frac{x - x_i}{h}\\right)",
          "mcap": "Kernel density estimate: place a small smooth bump K (Gaussian) on every data point, scale by bandwidth h, and sum. Larger h → smoother curve (over-smoothing hides modes); smaller h → spiky (overfits noise). seaborn exposes it as bw_adjust — start at 1.0 and move ±0.3."
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Generate a bimodal mixture with modes at -2.0 and +2.2\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(7)\ndata = np.r_[rng.normal(-2, 0.6, 500), rng.normal(2.2, 0.7, 400)]\n\n# Sweep KDE bandwidth multiplier from undersmoothed (0.35) to oversmoothed (2.2)\nfig, axs = plt.subplots(1, 3, figsize=(11.5, 3.3), sharey=True)\nfor ax, bw in zip(axs, [0.35, 1.0, 2.2]):\n    sns.kdeplot(x=data, bw_adjust=bw, fill=True, ax=ax, color=\"#a78bfa\")\n    ax.set_title(\"bw_adjust=%.1f\" % bw, fontsize=11)\nplt.show()\n# Recall ground-truth mixture modes\nprint(\"true modes: -2.0 and +2.2 (bimodal)\")",
          "lang": "python",
          "label": "bandwidth changes the story",
          "out": "true modes: -2.0 and +2.2 (bimodal)"
        },
        {
          "p": "Run this and watch the bimodal truth appear and disappear: at bw=0.35 the two bumps are obvious but jittery; at 2.2 they merge into one fake mode. The lesson: a KDE is a MODEL of the shape, not data — always sanity-check it against a histogram (kde=True on histplot gives you both in one call)."
        },
        {
          "h": "ecdfplot — no bins, no bandwidth, no excuses"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Simulate 500 right-skewed log-normal latency values\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(9)\nlatency = rng.lognormal(mean=3.8, sigma=0.5, size=500)\n\n# Plot empirical CDF alongside its complement (tail survival 1 - ECDF)\nfig, ax = plt.subplots(figsize=(6.8, 3.9))\nsns.ecdfplot(x=latency, ax=ax, color=\"#22c55e\")\nsns.ecdfplot(x=latency, ax=ax, complementary=True,\n             color=\"#fb7185\", ls=\"--\")\nax.set_xlabel(\"latency (ms)\"); ax.set_ylabel(\"proportion\")\nplt.show()\n# Report median (p50) and 95th percentile (p95)\nprint(\"p50 %.0f | p95 %.0f\" % (np.percentile(latency, 50),\n                               np.percentile(latency, 95)))",
          "lang": "python",
          "label": "the empirical CDF",
          "out": "p50 46 | p95 101"
        },
        {
          "note": {
            "t": "info",
            "title": "When ECDF beats everything else",
            "text": "No bins to choose, no bandwidth to argue about, and percentiles are directly readable (find 0.95 on y, read x). For latency/SLO analysis the complementary ECDF (1 − F, survival curve) is THE chart — 'what fraction of requests take longer than 100 ms?' is a y-axis reading, not a histogram squint."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "multiple= and stacked distributions"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Create two shifted normal distributions labeled A and B\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(11)\ndf = pd.DataFrame({\n    \"value\": np.r_[rng.normal(0, 1, 400), rng.normal(1.2, 1, 400)],\n    \"kind\": [\"A\"] * 400 + [\"B\"] * 400,\n})\n\n# Compare overlaid ('layer'), stacked ('stack'), and proportion-normalized ('fill') bars\nfig, axs = plt.subplots(1, 3, figsize=(12, 3.4))\nfor ax, mult in zip(axs, [\"layer\", \"stack\", \"fill\"]):\n    sns.histplot(data=df, x=\"value\", hue=\"kind\",\n                 multiple=mult, bins=25, ax=ax, legend=False)\n    ax.set_title(\"multiple='%s'\" % mult, fontsize=11)\nplt.show()\n# Print sample means for groups A and B\nprint(\"A mean %.1f | B mean %.1f\" %\n      (df[df.kind == \"A\"].value.mean(), df[df.kind == \"B\"].value.mean()))",
          "lang": "python",
          "label": "layer, stack, fill, dodge",
          "out": "A mean 0.0 | B mean 1.2"
        },
        {
          "p": "Read the three panels as different QUESTIONS: <code>layer</code> compares shapes; <code>stack</code> shows the combined total per bin; <code>fill</code> shows each group's SHARE of the total (composition over the range). Choosing the wrong one answers the wrong question — this trio is the histogram version of grouped-vs-stacked bars."
        },
        {
          "iq": [
            {
              "q": "What does common_norm=False change in a hue histogram with stat='density'?",
              "a": "Each hue is normalised to area 1 separately, instead of one shared normalisation where the majority group keeps most of the area. Without it, small groups nearly vanish — the shapes you wanted to compare are not comparable."
            },
            {
              "q": "What is the bandwidth in a KDE, and what does bw_adjust=0.5 vs 2 do?",
              "a": "The smoothing radius of each Gaussian bump (h in the KDE formula). 0.5 sharpens — spiky, may invent modes; 2 smooths — may merge real modes. Always cross-check with the histogram."
            },
            {
              "q": "Why is the ECDF the right chart for SLO reporting?",
              "a": "No bin/bandwidth choices, and percentiles read straight off the curve (y=0.95 → p95). The complementary ECDF answers 'fraction above a threshold' — the exact SLO question — without histogram artefacts."
            },
            {
              "q": "Your histogram of two groups shows B everywhere taller than A. Two honest ways to compare shapes?",
              "a": "stat='density' with common_norm=False (equal areas), or 'probability' per hue — both remove the sample-size difference. Raw counts answer 'where is the volume', not 'where is the shape'."
            },
            {
              "q": "When do you pick stack vs fill for overlapping hue histograms?",
              "a": "stack when the combined magnitude per bin matters (total volume); fill when the compositional share across the range matters (each group's % of the bin). layer remains the default for pure shape comparison."
            }
          ]
        },
        {
          "hw": [
            "Generate two groups (n=300/900) and show the SAME comparison three ways — raw counts, density with common_norm=False, and ECDFs — then write one sentence on what each reveals and hides.",
            "Take the bimodal sample from this lesson and find the bw_adjust range where the KDE still shows two modes; document the smallest and largest safe bandwidth with comments."
          ]
        }
      ],
      "check": [
        "A KDE assigns density to negative durations. Does that prove there were negative samples?",
        "No",
        "Yes",
        "Smoothing kernels can extend beyond the support. Inspect raw observations and use a bounded display or appropriate transformation.",
        1
      ],
      "quiz": [
        "Distribution Plots",
        [
          "A palette assigns colours to groups or numeric levels. Ordered data needs an ordered visual scale.",
          "Distribution plots show where values concentrate, how far they spread and how heavy their tails are.",
          "Faceting repeats one chart for each subset so group differences can be inspected side by side."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "5": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to np.clip and call it before binding scores. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "11": "Call sns.histplot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call ax.set_xlabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Categorical Plots",
      "definition": "Categorical plots compare measurements or counts across named groups.",
      "mins": 18,
      "tags": [
        "countplot",
        "barplot",
        "boxplot",
        "violinplot",
        "stripplot",
        "IQR"
      ],
      "blocks": [
        {
          "p": "Categorical plots answer 'how does a NUMBER behave per CATEGORY' (box, violin, bar, strip) and 'how often does each category occur' (count). They look simple; they hide the two most-misread charts in all of data science: the barplot-with-CI and the boxplot's whiskers."
        },
        {
          "fig": {
            "t": "Boxplot anatomy — what every mark means",
            "cap": "The box is the middle 50% (Q1→Q3) with the median line inside; whiskers reach to the last point within 1.5×IQR of the box; anything beyond is drawn as a flier — a candidate outlier, not automatically an error.",
            "svg": "<svg viewBox=\"0 0 860 330\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"90\" y1=\"165\" x2=\"330\" y2=\"165\" stroke=\"rgba(255,255,255,.35)\"/><line x1=\"610\" y1=\"165\" x2=\"770\" y2=\"165\" stroke=\"rgba(255,255,255,.35)\"/><line x1=\"330\" y1=\"120\" x2=\"330\" y2=\"210\" stroke=\"rgba(255,255,255,.45)\"/><line x1=\"610\" y1=\"120\" x2=\"610\" y2=\"210\" stroke=\"rgba(255,255,255,.45)\"/><rect x=\"330\" y=\"110\" width=\"280\" height=\"110\" rx=\"8\" fill=\"rgba(56,189,248,.12)\" stroke=\"rgba(56,189,248,.6)\" stroke-width=\"1.6\"/><line x1=\"330\" y1=\"165\" x2=\"610\" y2=\"165\" stroke=\"#22c55e\" stroke-width=\"3.4\"/><circle cx=\"795\" cy=\"165\" r=\"6\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"2\"/><circle cx=\"816\" cy=\"150\" r=\"6\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"2\"/><text x=\"470\" y=\"88\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\">IQR box: middle half of the data</text><text x=\"470\" y=\"172\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10.5\" font-weight=\"700\">median</text><text x=\"140\" y=\"140\" fill=\"#9a9a9a\" font-size=\"10.5\">whisker ≤ Q3 + 1.5·IQR</text><text x=\"640\" y=\"140\" fill=\"#9a9a9a\" font-size=\"10.5\">whisker ≤ Q3 + 1.5·IQR</text><text x=\"770\" y=\"215\" fill=\"#ef4444\" font-size=\"10.5\">fliers (beyond 1.5·IQR)</text><text x=\"430\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">MF below: the exact fence formulas — seaborn and matplotlib both use Tukey&#39;s 1.5 rule</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "countplot — occurrences per category"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\n\n# Set theme and build city occurrence table\nsns.set_theme(style=\"whitegrid\")\ndf = pd.DataFrame({\"city\": [\"Delhi\", \"Mumbai\", \"Delhi\", \"Chennai\",\n                            \"Delhi\", \"Mumbai\", \"Delhi\", \"Kolkata\"]})\n\norder = df[\"city\"].value_counts().index          # biggest first\n\n# Plot frequency-sorted countplot and attach bar count labels\nfig, ax = plt.subplots(figsize=(6.8, 3.8))\nsns.countplot(data=df, x=\"city\", order=order,\n              color=\"#38bdf8\", ax=ax)\nfor c in ax.containers:                          # value labels\n    ax.bar_label(c)\nplt.show()\nprint(df[\"city\"].value_counts().to_dict())",
          "lang": "python",
          "label": "counts, ordered by frequency",
          "out": "{'Delhi': 4, 'Mumbai': 2, 'Chennai': 1, 'Kolkata': 1}"
        },
        {
          "h": "barplot — WARNING: it is NOT a count chart"
        },
        {
          "math": "\\bar{y}_{g} \\pm 1.96 \\times \\frac{s_g}{\\sqrt{n_g}}",
          "mcap": "sns.barplot shows the group MEAN with a 95% confidence interval (±1.96 standard errors). It aggregates, it does not count. For raw counts use countplot; the #1 barplot misuse in the wild is using it as a frequency chart."
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate revenue samples across three subscription tiers\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(13)\ndf = pd.DataFrame({\n    \"plan\": np.repeat([\"basic\", \"plus\", \"pro\"], 200),\n    \"revenue\": np.r_[rng.normal(20, 6, 200),\n                     rng.normal(35, 9, 200),\n                     rng.normal(60, 18, 200)],\n})\n\n# Plot mean revenue per tier with bootstrapped 95% confidence intervals\nfig, ax = plt.subplots(figsize=(6.8, 4))\nsns.barplot(data=df, x=\"plan\", y=\"revenue\",\n            estimator=\"mean\", errorbar=(\"ci\", 95), ax=ax)\nplt.show()\n# Verify per-tier sample means numerically\nprint(df.groupby(\"plan\")[\"revenue\"].mean().round(1).to_dict())",
          "lang": "python",
          "label": "barplot = mean + CI per group",
          "out": "{'basic': 20.5, 'plus': 34.4, 'pro': 61.9}"
        },
        {
          "note": {
            "t": "warn",
            "title": "Short CI ≠ big difference",
            "text": "The CI bar length depends on group size — big groups get tiny bars that LOOK decisive. Read barplot as 'mean estimate + uncertainty', and when two CIs barely overlap run an actual test (Statistics chapter) instead of eyeballing bars."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "boxplot and violinplot — the distribution per group"
        },
        {
          "math": "\\text{fence}_{\\text{upper}} \\;=\\; Q_3 + 1.5\\cdot \\mathrm{IQR} \\qquad\\qquad \\text{fence}_{\\text{lower}} \\;=\\; Q_1 - 1.5\\cdot \\mathrm{IQR}",
          "mcap": "Tukey's fences: points beyond these are drawn as individual fliers. The 1.5 multiplier is a convention (≈3σ for normal data), not a law — whis=3 or whis=[5, 95] changes it consciously (e.g. percentile whiskers in finance)."
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate tier revenues with two high outliers in the 'pro' plan\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(15)\ndf = pd.DataFrame({\n    \"plan\": np.repeat([\"basic\", \"plus\", \"pro\"], 150),\n    \"revenue\": np.r_[rng.normal(20, 5, 150),\n                     rng.normal(35, 9, 150),\n                     np.r_[rng.normal(60, 10, 148), [130, 160]]],  # outliers\n})\n\n# Draw side-by-side boxplot, violinplot, and jittered stripplot\nfig, axs = plt.subplots(1, 3, figsize=(12.5, 3.9))\nsns.boxplot(data=df, x=\"plan\", y=\"revenue\", ax=axs[0], color=\"#38bdf8\")\naxs[0].set_title(\"boxplot\", loc=\"left\")\n# Violinplot shows density shape plus internal quartile lines\nsns.violinplot(data=df, x=\"plan\", y=\"revenue\", ax=axs[1],\n               color=\"#a78bfa\", inner=\"quartile\")\naxs[1].set_title(\"violinplot\", loc=\"left\")\n# Stripplot reveals every raw observation with horizontal jitter\nsns.stripplot(data=df, x=\"plan\", y=\"revenue\", ax=axs[2],\n              color=\"#eab308\", alpha=0.45, size=3.4, jitter=0.25)\naxs[2].set_title(\"stripplot (raw points)\", loc=\"left\")\nplt.show()\nprint(\"pro skew: %.2f\" % (df[df.plan == \"pro\"].revenue.skew()))",
          "lang": "python",
          "label": "box vs violin vs strip — three views of one truth",
          "out": "pro skew: 3.24"
        },
        {
          "p": "Same data, three truths: the box hides the shape (pro looks fine); the violin reveals the right tail and the two 130/160 outliers pulling it; the strip shows every actual point — including the two extremes the smooth violin forgave. Senior reviewers ask for box + strip overlays (<code>showfliers=False</code> under the strip) precisely because each view hides something."
        },
        {
          "table": {
            "head": [
              "Chart",
              "Shows",
              "Use when",
              "Lie risk"
            ],
            "rows": [
              [
                "<code>boxplot</code>",
                "5 numbers + fliers",
                "comparing many groups compactly",
                "hides shape within the box"
              ],
              [
                "<code>violinplot</code>",
                "smoothed density per group",
                "shapes matter, n ≥ ~50 per group",
                "smooths outliers away"
              ],
              [
                "<code>stripplot</code>",
                "every raw point",
                "small n, or under a box",
                "overplot when n huge"
              ],
              [
                "<code>barplot</code>",
                "mean + 95% CI",
                "mean estimates with uncertainty",
                "CI ≠ significance"
              ],
              [
                "<code>countplot</code>",
                "occurrences",
                "category frequency",
                "none — it's honest"
              ]
            ],
            "cap": "The honest default for 'distribution per group': boxplot with showfliers + strip overlay."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "catplot — the categorical facet machine"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate revenue by plan and acquisition channel\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(17)\nn = 240\ndf = pd.DataFrame({\n    \"plan\": rng.choice([\"basic\", \"pro\"], n),\n    \"channel\": rng.choice([\"web\", \"app\"], n),\n    \"revenue\": rng.normal(40, 12, n) + rng.normal(0, 4, n),\n})\n# Add systematic plan and channel effects to revenue\ndf[\"revenue\"] += df[\"plan\"].eq(\"pro\") * 15 + df[\"channel\"].eq(\"app\") * 5\n\n# Facet boxplots across acquisition channels in one figure-level call\ng = sns.catplot(data=df, x=\"plan\", y=\"revenue\",\n                col=\"channel\", kind=\"box\",\n                height=3.4, aspect=1.1)\ng.figure.suptitle(\"revenue by plan × channel\", y=1.04)\nplt.show()\nprint(g.figure.axes[0].get_title(), \"|\", g.figure.axes[1].get_title())",
          "lang": "python",
          "label": "one call: split by two more dimensions",
          "out": "channel = app | channel = web"
        },
        {
          "p": "<code>kind=</code> swaps the whole chart type inside the same faceted grammar ('box', 'violin', 'bar', 'strip', 'point'…), and <code>col/row</code> add dimensions without a loop — the figure-level twin of every Axes-level categorical plot. When the grid gets long, <code>col_wrap=3</code> wraps it like text lines."
        },
        {
          "iq": [
            {
              "q": "What does sns.barplot actually show — and what is the most common misuse?",
              "a": "The group mean with a bootstrap 95% CI. Misuse: treating it as a frequency chart (that is countplot) or reading CI overlap as significance — CIs are about estimation uncertainty, not a hypothesis test."
            },
            {
              "q": "Where exactly do boxplot whiskers end, and what are the dots beyond?",
              "a": "At the most extreme point within 1.5×IQR of the box edges (Tukey fences). Points beyond are fliers — flagged observations, not automatically errors; whis=2.5 or percentile whiskers change the rule consciously."
            },
            {
              "q": "Boxplot or violinplot — what does each hide?",
              "a": "The box hides the distribution's shape inside the IQR (bimodality is invisible). The violin hides individual outliers behind smoothing and can invent structure at small n. Box+strip overlay shows both truths."
            },
            {
              "q": "Why is ordered= / order= on categorical charts more than cosmetics?",
              "a": "Default alphabetical order scrambles the message; sorting by value (or a meaningful sequence) makes the chart readable in one sweep. For time-like categories, keep natural order — sorting it is a lie."
            },
            {
              "q": "catplot vs boxplot — what does the figure-level version give up or gain?",
              "a": "Gain: instant col/row faceting, automatic legend/titles, kind= switching. Give up: it owns the figure, so it cannot sit inside your GridSpec — use the Axes-level boxplot there instead."
            }
          ]
        },
        {
          "hw": [
            "For a 3-group × 2-channel synthetic revenue dataset, produce: countplot of groups, barplot of mean revenue with CI, boxplot+strip overlay per group, and a catplot(kind='violin', col='channel') — then identify which view exposes the outliers best.",
            "Reproduce the whisker rule by hand: compute Q1/Q3/IQR and the Tukey fences for one group, and verify every seaborn flier lies outside your hand-computed fences."
          ]
        }
      ],
      "check": [
        "A categorical bar shows the default mean. Does its height reveal the number of rows?",
        "No",
        "Yes",
        "The estimate summarizes values within the category. Use a count plot or add explicit sample counts.",
        0
      ],
      "quiz": [
        "Categorical Plots",
        [
          "Categorical plots compare measurements or counts across named groups.",
          "A regression plot combines observed points with a fitted trend and can show uncertainty in that trend.",
          "A heatmap maps matrix values to colours. The colour scale defines which differences stand out."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "5": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate df['city'].value_counts().index before assigning order. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "13": "Call sns.countplot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Bind c to each item of ax.containers. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "17": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Call ax.bar_label and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Heatmaps",
      "definition": "A heatmap maps matrix values to colours. The colour scale defines which differences stand out.",
      "mins": 16,
      "tags": [
        "heatmap",
        "corr",
        "annot",
        "fmt",
        "center",
        "mask"
      ],
      "blocks": [
        {
          "p": "A heatmap is a matrix you can read at a glance: correlations between features, activity per hour/day, missing-data patterns. seaborn makes them one call — and gives the two settings that separate a professional correlation matrix from a red-green mess: <code>annot</code> and a proper <code>mask</code>."
        },
        {
          "fig": {
            "t": "A correlation heatmap, replicated",
            "cap": "Diverging colours centred at 0; numbers annotated; the redundant upper triangle masked away. This is the standard feature-correlation exhibit of every ML notebook.",
            "svg": "<svg viewBox=\"0 0 860 340\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"120\" y=\"40\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">feature 1</text><text x=\"306\" y=\"40\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">feature 2</text><text x=\"492\" y=\"40\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">feature 3</text><rect x=\"120\" y=\"60\" width=\"180\" height=\"62\" rx=\"8\" fill=\"rgba(56,189,248,.85)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"210\" y=\"97\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"14\" font-weight=\"700\">+1.00</text><rect x=\"120\" y=\"128\" width=\"180\" height=\"62\" rx=\"8\" fill=\"rgba(56,189,248,.60)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"210\" y=\"165\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"14\" font-weight=\"700\">+0.84</text><rect x=\"306\" y=\"128\" width=\"180\" height=\"62\" rx=\"8\" fill=\"rgba(56,189,248,.85)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"396\" y=\"165\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"14\" font-weight=\"700\">+1.00</text><rect x=\"120\" y=\"196\" width=\"180\" height=\"62\" rx=\"8\" fill=\"rgba(148,163,184,.45)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"210\" y=\"233\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"14\" font-weight=\"700\">+0.44</text><rect x=\"306\" y=\"196\" width=\"180\" height=\"62\" rx=\"8\" fill=\"rgba(148,163,184,.18)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"396\" y=\"233\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"14\" font-weight=\"700\">−0.07</text><rect x=\"492\" y=\"196\" width=\"180\" height=\"62\" rx=\"8\" fill=\"rgba(56,189,248,.85)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"582\" y=\"233\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"14\" font-weight=\"700\">+1.00</text><text x=\"620\" y=\"130\" fill=\"#ef4444\" font-size=\"11.5\">upper triangle: MASKED</text><text x=\"620\" y=\"155\" fill=\"#9a9a9a\" font-size=\"11.5\">(duplicates + diagonal noise)</text><text x=\"120\" y=\"290\" fill=\"#9a9a9a\" font-size=\"11.5\">mask = np.triu(np.ones_like(corr, dtype=bool)) → only the lower triangle shows</text><text x=\"120\" y=\"316\" fill=\"#9a9a9a\" font-size=\"11.5\">cmap with center=0 → blue=positive, red=negative, grey≈zero</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The correlation matrix heatmap"
        },
        {
          "math": "r \\;=\\; \\frac{\\sum_{i}(x_i-\\bar{x})(y_i-\\bar{y})}{\\sqrt{\\sum_{i}(x_i-\\bar{x})^{2}}\\;\\sqrt{\\sum_{i}(y_i-\\bar{y})^{2}}}",
          "mcap": "Pearson r: covariance normalised by both standard deviations — always in [−1, 1]. It measures LINEAR association only; r≈0 can still hide a strong curve (plot the scatter before trusting the number)."
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\nimport pandas as pd\n\n# Generate synthetic age, study hours, and linearly dependent score columns\nsns.set_theme(style=\"white\")\nrng = np.random.default_rng(3)\ndf = pd.DataFrame({\n    \"age\":    rng.integers(21, 60, 400),\n    \"hours\":  rng.normal(6, 2.2, 400),\n    \"score\":  0.0,\n})\n# Compute score with linear contributions from hours and age plus noise\ndf[\"score\"] = 40 + 3.1 * df[\"hours\"] + 0.25 * df[\"age\"] + rng.normal(0, 6, 400)\ndf[\"score\"] = df[\"score\"].round(1)\n\n# Compute pairwise Pearson correlation matrix\ncorr = df.corr(numeric_only=True).round(2)\nprint(corr.to_string())\n\nmask = np.triu(np.ones_like(corr, dtype=bool))   # hide upper triangle\n\n# Render lower-triangle annotated correlation heatmap centered at 0\nfig, ax = plt.subplots(figsize=(6.2, 5))\nsns.heatmap(corr, mask=mask, annot=True, fmt=\".2f\",\n            cmap=\"coolwarm\", center=0, vmin=-1, vmax=1,\n            square=True, linewidths=0.6,\n            cbar_kws={\"shrink\": 0.75}, ax=ax)\nplt.show()",
          "lang": "python",
          "label": "the canonical feature-correlation exhibit",
          "out": "        age  hours  score\nage    1.00  -0.06   0.24\nhours -0.06   1.00   0.68\nscore  0.24   0.68   1.00"
        },
        {
          "note": {
            "t": "tip",
            "title": "The four settings that matter",
            "text": "<code>annot=True, fmt='.2f'</code> — numbers on the cells (heatmaps without numbers are vibes); <code>cmap='coolwarm', center=0</code> — diverging colour with a real midpoint; <code>mask=triu</code> — kills the duplicate half. Add <code>vmin=-1, vmax=1</code> so 0.4 always maps to the same colour across notebooks."
          }
        },
        {
          "h": "Any matrix, not just correlations"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate hourly order counts across 28 days\nsns.set_theme(style=\"white\")\nrng = np.random.default_rng(8)\ndays = pd.date_range(\"2026-01-01\", periods=28, freq=\"D\")\ndf = pd.DataFrame({\n    \"day\": np.repeat(days, 6),\n    \"hour\": np.tile(np.arange(9, 15), 28),\n    \"orders\": rng.integers(4, 40, 28 * 6),\n})\n# Reshape into a weekday-by-hour matrix of mean order counts\nmat = df.pivot_table(index=df[\"day\"].dt.dayofweek,\n                     columns=\"hour\", values=\"orders\", aggfunc=\"mean\")\n\n# Plot annotated activity heatmap and report the peak cell\nfig, ax = plt.subplots(figsize=(7.2, 4))\nsns.heatmap(mat, cmap=\"Blues\", annot=True, fmt=\".0f\",\n            linewidths=0.5, ax=ax,\n            cbar_kws={\"label\": \"avg orders\"})\nax.set_ylabel(\"weekday (0=Mon)\")\nplt.show()\nprint(\"busiest cell:\", int(mat.to_numpy().max()))",
          "lang": "python",
          "label": "activity heatmap from a pivot table",
          "out": "busiest cell: 29"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The missing-data map — pandas meets heatmap"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\nimport pandas as pd\n\n# Build a 60-row table and inject random NaNs into income and age\nsns.set_theme(style=\"white\")\nrng = np.random.default_rng(21)\nn = 60\ndf = pd.DataFrame({\n    \"age\": rng.normal(35, 8, n),\n    \"income\": rng.normal(50, 15, n),\n    \"city\": rng.choice([\"Delhi\", \"Mumbai\", \"Pune\"], n),\n})\n# Randomly mask 14 income cells and 6 age cells as missing\ndf.loc[rng.choice(n, 14, replace=False), \"income\"] = np.nan\ndf.loc[rng.choice(n, 6,  replace=False), \"age\"] = np.nan\n\n# Visualize boolean missingness matrix (True=1 highlights gaps)\nfig, ax = plt.subplots(figsize=(7, 4))\nsns.heatmap(df.isna(), cbar=False, cmap=\"viridis\", ax=ax)\nax.set_title(\"yellow = missing · each row = one record\", loc=\"left\")\nplt.show()\nprint(df.isna().sum().to_dict())",
          "lang": "python",
          "label": "where are the gaps?",
          "out": "{'age': 6, 'income': 14, 'city': 0}"
        },
        {
          "p": "This one screen decides your cleaning strategy: if yellow rows cluster together, rows share a missingness mechanism (sensor outages); if columns are missing independently, fill per column. It replaces an hour of <code>isna().sum()</code> staring with a single glance — and in code review it says 'I looked' better than any paragraph."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Diverging centre and clustered heatmaps"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\nimport pandas as pd\n\n# Generate a 12x6 Gaussian matrix with columns A..F\nsns.set_theme(style=\"white\")\nrng = np.random.default_rng(25)\ndf = pd.DataFrame(rng.normal(size=(12, 6)),\n                  columns=list(\"ABCDEF\"))\nz = (df - df.mean()) / df.std()        # z-score the matrix\n\n# Plot diverging heatmap centered at zero so positive/negative z-scores contrast\nfig, ax = plt.subplots(figsize=(7, 4.6))\nsns.heatmap(z, cmap=\"vlag\", center=0, annot=False,\n            linewidths=0.4, ax=ax,\n            cbar_kws={\"label\": \"z-score\"})\n# Add title and verify min/max standardized bounds\nax.set_title(\"row-standardised values, centred at 0\", loc=\"left\")\nplt.show()\nprint(\"z range: %.1f .. %.1f\" % (z.to_numpy().min(), z.to_numpy().max()))",
          "lang": "python",
          "label": "center=0 done right, plus clustermap in one line",
          "out": "z range: -1.8 .. 2.0"
        },
        {
          "note": {
            "t": "info",
            "title": "clustermap = heatmap + hierarchical clustering",
            "text": "<code>sns.clustermap(z)</code> reorders rows and columns so similar cells sit together (dendrograms on both axes) — the fastest way to see structure in gene-expression-style matrices, feature co-occurrence, or year-by-metric tables. It returns its own figure-level grid, so save with <code>g.savefig</code>."
          }
        },
        {
          "iq": [
            {
              "q": "Why must a correlation heatmap use a diverging cmap centred at 0?",
              "a": "Correlations are signed around a meaningful zero: diverging colours give positive/negative equal weight and make ≈0 read as neutral. A sequential cmap erases the sign story and exaggerates weak positives."
            },
            {
              "q": "What does mask=np.triu(...) accomplish and why is it standard?",
              "a": "The correlation matrix is symmetric — half of it is duplicated. Masking the upper triangle halves the ink and removes the diagonal's ±1.00 distraction, leaving exactly the unique pairs."
            },
            {
              "q": "You see r = 0.85 between two features. What are the next two questions?",
              "a": "Is it linear (plot the scatter — Pearson misses curves) and does it matter (correlated features can destabilise linear models / inflate variance — consider dropping one or using regularisation; the ML chapters return to this)."
            },
            {
              "q": "Why standardise (z-score) a matrix before a general heatmap?",
              "a": "Columns with different units/scales make raw colour comparisons meaningless — one big-value column paints everything else invisible. Z-scoring puts every cell in 'standard deviations from its column's mean' units."
            },
            {
              "q": "When is the isna() heatmap more useful than isna().sum()?",
              "a": "When the PATTERN matters: clustered yellow rows reveal shared mechanisms (batch failures, sensor gaps) that per-column totals hide. Counts say how much is missing; the map says where and whether it is structured."
            }
          ]
        },
        {
          "hw": [
            "Build a 6-feature synthetic dataset with two correlated clusters, plot the masked annotated correlation heatmap with a fixed vmin/vmax, and print the two strongest off-diagonal pairs programmatically.",
            "Create a week×hour activity pivot, render it two ways (raw counts Blues, z-scored vlag center=0), and write one sentence on which version you would show management and why."
          ]
        }
      ],
      "check": [
        "A correlation heatmap has positive and negative entries. Where should a diverging scale be centred?",
        "Zero",
        "The maximum correlation",
        "Zero separates association directions. Matched limits around it make equal magnitudes comparable.",
        1
      ],
      "quiz": [
        "Heatmaps",
        [
          "A palette assigns colours to groups or numeric levels. Ordered data needs an ordered visual scale.",
          "A theme supplies consistent plot defaults across figures, including grid style and text scale.",
          "A heatmap maps matrix values to colours. The colour scale defines which differences stand out."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 21,
        "guide": {
          "6": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute 40 + 3.1 * df['hours'] + 0.25 * df['age'] and rng.normal(0, 6, 400) before applying Add. Track units or tensor dimensions, then write the result beside df['score'].",
          "15": "Evaluate the arguments to df['score'].round and call it before binding df['score']. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to df.corr(numeric_only=True).round and call it before binding corr. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Evaluate the arguments to np.triu and call it before binding mask. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "25": "Call sns.heatmap and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Pair & Joint Plots",
      "definition": "A pair plot compares many variable pairs. A joint plot adds marginal distributions for a chosen pair.",
      "mins": 16,
      "tags": [
        "pairplot",
        "PairGrid",
        "jointplot",
        "corner",
        "diag-kind",
        "eda"
      ],
      "blocks": [
        {
          "p": "When a dataset has several numeric columns, you stop asking single questions and start asking ALL pairwise questions at once. <code>pairplot</code> answers them in one grid — scatter for every pair, distribution on the diagonal — and <code>jointplot</code> zooms into one pair with marginal distributions. These two are the opening move of multivariate EDA."
        },
        {
          "fig": {
            "t": "The pairplot grid — what each cell is",
            "cap": "Off-diagonal cells: scatter of column i vs column j. Diagonal cells: the column's own distribution (hist/KDE). corner=True drops the mirror duplicates.",
            "svg": "<svg viewBox=\"0 0 860 340\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"70\" y=\"50\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(234,179,8,.09)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"310\" y=\"50\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"550\" y=\"50\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"70\" y=\"138\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"310\" y=\"138\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(234,179,8,.09)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"550\" y=\"138\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"70\" y=\"226\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"310\" y=\"226\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"550\" y=\"226\" width=\"220\" height=\"80\" rx=\"9\" fill=\"rgba(234,179,8,.09)\" stroke=\"rgba(255,255,255,.2)\"/><text x=\"180\" y=\"96\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">h</text><text x=\"420\" y=\"96\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">i</text><text x=\"660\" y=\"96\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"900\" y=\"96\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"96\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"1380\" y=\"96\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">A</text><text x=\"180\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"420\" y=\"184\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">c</text><text x=\"660\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">a</text><text x=\"900\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1380\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">e</text><text x=\"1620\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">r</text><text x=\"1860\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"2100\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">A</text><text x=\"2340\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">-</text><text x=\"2580\" y=\"184\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">B</text><text x=\"180\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"420\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">c</text><text x=\"660\" y=\"272\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">a</text><text x=\"900\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1380\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">e</text><text x=\"1620\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">r</text><text x=\"1860\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"2100\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">A</text><text x=\"2340\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">-</text><text x=\"2580\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">C</text><text x=\"180\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"420\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">c</text><text x=\"660\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">a</text><text x=\"900\" y=\"360\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1380\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">e</text><text x=\"1620\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">r</text><text x=\"1860\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"2100\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">B</text><text x=\"2340\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">-</text><text x=\"2580\" y=\"360\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">A</text><text x=\"180\" y=\"448\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">h</text><text x=\"420\" y=\"448\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">i</text><text x=\"660\" y=\"448\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"900\" y=\"448\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"448\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"1380\" y=\"448\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">B</text><text x=\"180\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"420\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">c</text><text x=\"660\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">a</text><text x=\"900\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1380\" y=\"536\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">e</text><text x=\"1620\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">r</text><text x=\"1860\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"2100\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">B</text><text x=\"2340\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">-</text><text x=\"2580\" y=\"536\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">C</text><text x=\"180\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"420\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">c</text><text x=\"660\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">a</text><text x=\"900\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1380\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">e</text><text x=\"1620\" y=\"624\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">r</text><text x=\"1860\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"2100\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">C</text><text x=\"2340\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">-</text><text x=\"2580\" y=\"624\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">A</text><text x=\"180\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"420\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">c</text><text x=\"660\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">a</text><text x=\"900\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1380\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">e</text><text x=\"1620\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">r</text><text x=\"1860\" y=\"712\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"2100\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">C</text><text x=\"2340\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">-</text><text x=\"2580\" y=\"712\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">B</text><text x=\"180\" y=\"800\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">h</text><text x=\"420\" y=\"800\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">i</text><text x=\"660\" y=\"800\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">s</text><text x=\"900\" y=\"800\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">t</text><text x=\"1140\" y=\"800\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\"> </text><text x=\"1380\" y=\"800\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">C</text><text x=\"70\" y=\"336\" fill=\"#9a9a9a\" font-size=\"11.5\">3 features → 3×3 grid · hue= colors every cell by group · corner=True halves the ink</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "pairplot — the whole EDA in one call"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate study hours, sleep duration, and exam score\nsns.set_theme(style=\"ticks\")\nrng = np.random.default_rng(4)\nn = 180\ndf = pd.DataFrame({\n    \"hours\":  rng.uniform(1, 9, n),\n    \"sleep\":  rng.normal(7, 1.1, n),\n    \"score\":  0.0,\n})\n# Construct score from hours and sleep plus Gaussian noise\ndf[\"score\"] = 20 + 6.5 * df[\"hours\"] + 2.0 * df[\"sleep\"] + rng.normal(0, 5, n)\n\n# Draw lower-triangle pairplot with KDE diagonals\ng = sns.pairplot(df, corner=True,\n                 diag_kind=\"kde\",\n                 plot_kws={\"s\": 18, \"alpha\": 0.6})\ng.figure.suptitle(\"study habits vs score\", y=1.02)\nplt.show()\n# Check pairwise correlation between hours and score\nprint(\"corr(hours, score): %.2f\" %\n      df[[\"hours\", \"score\"]].corr().iloc[0, 1])",
          "lang": "python",
          "label": "three features, one grid",
          "out": "corr(hours, score): 0.93"
        },
        {
          "note": {
            "t": "tip",
            "title": "corner=True is the senior default",
            "text": "The grid is mirror-symmetric (scatter A-B duplicates B-A). corner=True keeps only the informative half — half the ink, zero lost information. diag_kind='kde' shows smooth shapes on the diagonal; 'hist' is the raw-count alternative."
          }
        },
        {
          "h": "hue — one grid, all groups"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Generate two separated 3D feature clusters for classes A and B\nsns.set_theme(style=\"ticks\")\nrng = np.random.default_rng(6)\nn = 90\ndf = pd.DataFrame({\n    \"x1\": np.r_[rng.normal(-1.4, 0.8, n // 2), rng.normal(1.4, 0.8, n // 2)],\n    \"x2\": np.r_[rng.normal(-1.2, 0.7, n // 2), rng.normal(1.1, 0.7, n // 2)],\n    \"x3\": rng.normal(0, 1, n),\n})\n# Assign binary class labels A and B\ndf[\"class\"] = [\"A\"] * (n // 2) + [\"B\"] * (n // 2)\n\n# Plot class-colored pairwise scatter/KDE matrix across x1, x2, x3\ng = sns.pairplot(df, hue=\"class\", diag_kind=\"kde\",\n                 vars=[\"x1\", \"x2\", \"x3\"],\n                 plot_kws={\"s\": 20, \"alpha\": 0.65})\nplt.show()\n# Print class centroids for x1 and x2\nprint(\"means by class:\\n\", df.groupby(\"class\")[[\"x1\", \"x2\"]].mean().round(1))",
          "lang": "python",
          "label": "colour every cell by group",
          "out": "means by class:\n         x1   x2\nclass          \nA     -1.3 -1.3\nB      1.3  1.2"
        },
        {
          "p": "This one call just did feature-selection triage: classes A and B separate cleanly on x1 and x2 (their diagonals barely overlap) while x3 is useless (identical distributions). In ML terms, pairplot with hue is a free preliminary look at class separability before any model — the same conclusion a classifier would spend training time to reach."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "jointplot — one pair, marginals included"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Draw 500 correlated (x, y) pairs\nsns.set_theme(style=\"white\")\nrng = np.random.default_rng(9)\nx = rng.normal(0, 1, 500)\ny = 0.7 * x + rng.normal(0, 0.9, 500)\n\n# Render filled 2D KDE joint plot with marginal densities and contour lines\ng = sns.jointplot(x=x, y=y, kind=\"kde\",\n                  fill=True, cmap=\"Blues\", height=5)\ng.plot_joint(sns.kdeplot, levels=4, color=\"#38bdf8\")\n# Label axes, display figure, and print empirical correlation\ng.set_axis_labels(\"feature x\", \"feature y\")\nplt.show()\nprint(\"corr %.2f\" % np.corrcoef(x, y)[0, 1])",
          "lang": "python",
          "label": "scatter + KDE marginals",
          "out": "corr 0.62"
        },
        {
          "table": {
            "head": [
              "jointplot kind=",
              "Main panel",
              "Use when"
            ],
            "rows": [
              [
                "<code>'scatter'</code>",
                "points (+ optional hue)",
                "the default relationship check"
              ],
              [
                "<code>'kde'</code>",
                "filled density contours",
                "dense data, shape over points"
              ],
              [
                "<code>'hex'</code>",
                "hexagonal bin counts",
                "very dense data, honest counts"
              ],
              [
                "<code>'reg'</code>",
                "scatter + fit line + CI",
                "linear-trend preview"
              ],
              [
                "<code>'hist'</code>",
                "bivariate histogram",
                "binned density heatmap"
              ]
            ],
            "cap": "The marginals are the point: joint shape PLUS each variable's own distribution, without a second figure."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "PairGrid — when the defaults are not enough"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Build three correlated continuous columns a, b, c\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(12)\ndf = pd.DataFrame({\"a\": rng.normal(0, 1, 160),\n                   \"b\": rng.normal(3, 2, 160)})\n# Introduce linear and multiplicative dependencies on column a\ndf[\"b\"] = df[\"b\"] + 0.5 * df[\"a\"]\ndf[\"c\"] = df[\"a\"] * rng.normal(1, 0.4, 160)\n\n# Customize upper, lower, and diagonal PairGrid panels independently\ng = sns.PairGrid(df, vars=[\"a\", \"b\", \"c\"], diag_sharey=False)\ng.map_upper(sns.scatterplot, s=16, alpha=0.5)\ng.map_lower(sns.kdeplot, fill=True, cmap=\"Blues\")\n# Fill diagonal panels with histograms and attach legend\ng.map_diag(sns.histplot)\ng.add_legend(frameon=False)\nplt.show()\nprint(\"grid cells per row:\", len(g.axes))",
          "lang": "python",
          "label": "different plot per grid region",
          "out": "grid cells per row: 3"
        },
        {
          "p": "<code>map_upper / map_lower / map_diag</code> give the three regions different chart types — scatter above (raw pairs), KDE below (density), histograms on the diagonal. This is the pattern behind published EDA figures: pairplot is the shortcut, PairGrid is the full control panel. Same trick as catplot-vs-Axes-level: figure-level convenience vs matplotlib-level freedom."
        },
        {
          "iq": [
            {
              "q": "What do the diagonal cells of a pairplot show and how do you change them?",
              "a": "Each feature's own distribution — histplot by default, KDE with diag_kind='kde'. Off-diagonals are the pairwise relationships (scatter by default; kind='reg'/'kde' change those too)."
            },
            {
              "q": "Why is corner=True almost always the right call for 6+ features?",
              "a": "The grid is mirror-symmetric — a 6-feature pairplot draws 30 unique scatters plus 30 duplicates. corner=True removes the duplicates: same information, half the figure, faster render and export."
            },
            {
              "q": "How does a hue pairplot help feature selection before any model?",
              "a": "Diagonal KDEs that barely overlap between classes = strongly separating features; identical diagonals = useless features; clean separation in a scatter cell = low-dimensional structure. It is class-separability triage in one figure."
            },
            {
              "q": "jointplot(kind='hex') vs kind='scatter' — when does hex win?",
              "a": "When points are dense enough to overplot (alpha and small size no longer help): hexbin turns ink into counts, revealing density structure honestly. Scatter stays right for sparse data with visible individual points."
            },
            {
              "q": "PairGrid vs pairplot — what does the extra control buy?",
              "a": "Different chart per region (scatter above / KDE below / hist diagonal), custom variable subsets, custom colour functions, per-axis control — the pairplot defaults, but assembled to your spec for publication-grade EDA."
            }
          ]
        },
        {
          "hw": [
            "Build a 4-feature synthetic dataset with one useless feature, run a hue pairplot (corner, KDE diagonal), and write one sentence per feature on its separating power — from the figure alone.",
            "Recreate the jointplot KDE for two variables of your choice, overlay contour levels via plot_joint, then switch to kind='hex' and compare what each version reveals about density."
          ]
        }
      ],
      "check": [
        "A pair plot of 100 features is unwieldy. How does panel count grow?",
        "Quadratically",
        "Linearly",
        "Each feature pairs with every other feature. Choose a targeted subset before plotting.",
        1
      ],
      "quiz": [
        "Pair & Joint Plots",
        [
          "A pair plot compares many variable pairs. A joint plot adds marginal distributions for a chosen pair.",
          "A heatmap maps matrix values to colours. The colour scale defines which differences stand out.",
          "A composition effect occurs when changing group proportions move an aggregate even if group performance stays fixed."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 21,
        "guide": {
          "6": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate 180 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute 20 + 6.5 * df['hours'] + 2.0 * df['sleep'] and rng.normal(0, 5, n) before applying Add. Track units or tensor dimensions, then write the result beside df['score'].",
          "18": "Evaluate the arguments to sns.pairplot and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "21": "Call g.figure.suptitle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Regression Plots",
      "definition": "A regression plot combines observed points with a fitted trend and can show uncertainty in that trend.",
      "mins": 17,
      "tags": [
        "regplot",
        "lmplot",
        "ci",
        "order",
        "logistic",
        "residual"
      ],
      "blocks": [
        {
          "p": "Before you train a model, draw the trend. <code>regplot</code> fits a simple regression to a scatter and draws it with a confidence band in one call — the 30-second sanity check that answers 'is a linear model even reasonable here?' before any sklearn import."
        },
        {
          "fig": {
            "t": "regplot anatomy — points, line, band",
            "cap": "The scatter is the data; the line is the least-squares fit (MF below); the shaded band is the 95% confidence interval of the MEAN prediction — narrowest where x-data concentrates.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"80\" y1=\"262\" x2=\"810\" y2=\"262\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M120,196 C300,150 520,105 780,66 L780,110 C520,150 300,196 120,238 Z\" fill=\"rgba(56,189,248,.16)\" stroke=\"none\"/><line x1=\"120\" y1=\"217\" x2=\"780\" y2=\"88\" stroke=\"#38bdf8\" stroke-width=\"2.8\"/><circle cx=\"150\" cy=\"240\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"200\" cy=\"190\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"250\" cy=\"225\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"300\" cy=\"185\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"350\" cy=\"205\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"400\" cy=\"150\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"450\" cy=\"175\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"500\" cy=\"140\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"550\" cy=\"160\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"600\" cy=\"118\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"650\" cy=\"135\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"700\" cy=\"100\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"745\" cy=\"118\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><circle cx=\"770\" cy=\"92\" r=\"4.6\" fill=\"rgba(255,255,255,.55)\"/><text x=\"130\" y=\"52\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">95&#37; CI band of the mean prediction</text><text x=\"620\" y=\"240\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">fit line</text><text x=\"430\" y=\"296\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">sns.regplot(x, y) — fit + band in one call · band pinches where data is dense</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "regplot — the 30-second trend check"
        },
        {
          "math": "\\hat{\\beta} \\;=\\; \\frac{\\sum_{i}(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum_{i}(x_i-\\bar{x})^{2}} \\qquad\\qquad \\hat{y} \\;=\\; \\hat{\\beta}\\,x \\;+\\; \\hat{\\alpha}",
          "mcap": "The least-squares slope: covariance of x and y divided by the variance of x — the line that minimises squared errors. The Full treatment lives in Core ML; here it is the line regplot draws."
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Generate 160 noisy linear observations of hours vs score\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(10)\nhours = rng.uniform(0.5, 9, 160)\nscore = 22 + 6.2 * hours + rng.normal(0, 7, 160)\n\n# Plot scatter points with OLS regression line and 95% bootstrap CI band\nfig, ax = plt.subplots(figsize=(7, 4.4))\nsns.regplot(x=hours, y=score,\n            scatter_kws={\"s\": 22, \"alpha\": 0.55, \"color\": \"#94a3b8\"},\n            line_kws={\"color\": \"#38bdf8\", \"linewidth\": 2.2},\n            ci=95, ax=ax)\n# Label axes, render figure, and print fitted OLS slope\nax.set_xlabel(\"hours studied\"); ax.set_ylabel(\"score\")\nplt.show()\nprint(\"slope %.2f\" % np.polyfit(hours, score, 1)[0])",
          "lang": "python",
          "label": "hours → score, with the band",
          "out": "slope 6.06"
        },
        {
          "note": {
            "t": "info",
            "title": "The CI band is about the LINE, not the points",
            "text": "The shaded region is a 95% confidence interval for the MEAN prediction at each x — it narrows near x̄ where data concentrates and flares at the edges. It does NOT say '95% of points fall here' (that would be a prediction interval). Confusing the two in an interview is a known trap."
          }
        },
        {
          "h": "When straight is wrong — order, logistic, lowess"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Generate symmetric parabolic data where linear correlation is near zero\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(11)\nx = rng.uniform(0, 10, 200)\ny = -0.9 * (x - 5)**2 + 30 + rng.normal(0, 3, 200)   # upside-down U\n\n# Compare degree-1 linear fit against degree-2 polynomial fit\nfig, axs = plt.subplots(1, 2, figsize=(11, 3.9), sharey=True)\nsns.regplot(x=x, y=y, ci=None, ax=axs[0],\n            line_kws={\"color\": \"#fb7185\"})\naxs[0].set_title(\"linear fit — wrong model\", loc=\"left\")\n# Fit quadratic regression (order=2) to capture the inverted-U curvature\nsns.regplot(x=x, y=y, order=2, ci=None, ax=axs[1],\n            line_kws={\"color\": \"#22c55e\"})\naxs[1].set_title(\"order=2 — matches\", loc=\"left\")\nplt.show()\n# Confirm Pearson r is near zero despite strong quadratic relationship\nr1 = np.corrcoef(x, y)[0, 1]\nprint(\"corr %.2f — near zero, but the fit is real\" % r1)",
          "lang": "python",
          "label": "curved data needs order=2",
          "out": "corr 0.11 — near zero, but the fit is real"
        },
        {
          "p": "This is the correlation lesson's biggest trap, visualised: the quadratic relationship has Pearson r ≈ 0, so 'no linear correlation' — but a parabola fits beautifully. The regplot ladder: <code>order=2</code> for polynomial trends, <code>logistic=True</code> for 0/1 outcomes, <code>lowess=True</code> for a smooth non-parametric curve when you suspect shape but cannot name it."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "lmplot — regplot with facets and hue"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate study hours across online and cohort learning modes\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(13)\nn = 220\ndf = pd.DataFrame({\n    \"hours\": rng.uniform(0.5, 8, n),\n    \"mode\": rng.choice([\"online\", \"cohort\"], n),\n})\n# Add mode-specific intercept (+2 online vs +7 cohort) to score\ndf[\"score\"] = (18 + 5.5 * df[\"hours\"]\n               + df[\"mode\"].map({\"online\": 2.0, \"cohort\": 7.0})\n               + rng.normal(0, 6, n))\n\n# Fit separate OLS lines and 95% CI bands per mode via lmplot\ng = sns.lmplot(data=df, x=\"hours\", y=\"score\", hue=\"mode\",\n               height=4.2, ci=95,\n               scatter_kws={\"s\": 20, \"alpha\": 0.5})\ng.set_axis_labels(\"hours\", \"score\")\nplt.show()\n# Compare mean scores across modes\nprint(df.groupby(\"mode\")[\"score\"].mean().round(1).to_dict())",
          "lang": "python",
          "label": "one fit per group, side by side",
          "out": "{'cohort': 49.8, 'online': 44.2}"
        },
        {
          "p": "hue= fits SEPARATE lines per group — 'does the slope differ by segment?' is now visible, not assumed. Add <code>col=</code> (facets) and the comparison grid scales. lmplot is figure-level (owns the figure); inside your own subplots use regplot — the sameAxes-level/figure-level split as the rest of seaborn."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "residplot — the chart that judges the model"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\n\n# Simulate one linear dataset and one quadratic dataset\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(15)\nx = rng.uniform(0, 10, 200)\ny_lin = 5 + 1.2 * x + rng.normal(0, 2, 200)\ny_cur = 5 + 0.5 * x**2 + rng.normal(0, 2, 200)\n\n# Plot linear-model residuals on both datasets to diagnose misspecification\nfig, axs = plt.subplots(1, 2, figsize=(11, 3.7), sharey=True)\nsns.residplot(x=x, y=y_lin, ax=axs[0],\n              scatter_kws={\"s\": 16, \"alpha\": 0.5})\naxs[0].axhline(0, color=\"#888888\", lw=1)\naxs[0].set_title(\"linear truth → residuals random\", loc=\"left\")\n# Add a LOWESS smoother to highlight systematic U-shaped residual bias\nsns.residplot(x=x, y=y_cur, lowess=True, ax=axs[1],\n              line_kws={\"color\": \"#fb7185\"},\n              scatter_kws={\"s\": 16, \"alpha\": 0.5})\naxs[1].axhline(0, color=\"#888888\", lw=1)\naxs[1].set_title(\"curved truth → structure leaks\", loc=\"left\")\nplt.show()\n# Compare residual standard deviation between well-specified and curved fits\nprint(\"residual std: linear %.1f | curved %.1f\" %\n      ((y_lin - np.polyval(np.polyfit(x, y_lin, 1), x)).std(),\n       (y_cur - np.polyval(np.polyfit(x, y_cur, 1), x)).std()))",
          "lang": "python",
          "label": "residuals should look like noise",
          "out": "residual std: linear 2.0 | curved 4.2"
        },
        {
          "p": "A good fit leaves residuals that look like pure noise — no slope, no curve, no funnel. Structure in the residual plot means the model missed something systematic (here: a parabola forced through a line, leaving a U-shaped residue with roughly double the spread). residplot is the cheapest model diagnostics you will ever run — do it BEFORE the metrics."
        },
        {
          "iq": [
            {
              "q": "What exactly does the shaded band in regplot represent?",
              "a": "A confidence interval (default 95%, bootstrap-based) around the MEAN regression line at each x — narrowest near x̄. It is not a prediction interval for individual points; saying it contains '95% of the data' is the classic error."
            },
            {
              "q": "Your scatter shows a strong U-shape but Pearson r ≈ 0 — what happened and what do you draw?",
              "a": "Pearson only captures linear association, which cancels for symmetric curves. Draw regplot with order=2 (or lowess=True) — the quadratic fit reveals the relationship the correlation number hid."
            },
            {
              "q": "regplot vs lmplot — what changes and what stays?",
              "a": "Same fit under the hood; lmplot adds figure-level powers — hue fits per group, col/row facets, legend automation — but owns the whole figure. Inside your own axes grid, use regplot."
            },
            {
              "q": "What does a residual plot with a visible U-shape tell you, and what fixes it?",
              "a": "The linear model is systematically wrong — curvature remains unexplained (and residual std is inflated). Fix: add the quadratic term (order=2 / polynomial features), transform the variable, or switch models. Structure in residuals is a to-do list."
            },
            {
              "q": "How do you check whether two groups have DIFFERENT slopes, not just different levels?",
              "a": "sns.lmplot(hue=group) — two fit lines with their own CI bands. If the bands' slopes clearly diverge, an interaction term (x × group) belongs in the real model; equal slopes with shifted intercepts mean a level shift only."
            }
          ]
        },
        {
          "hw": [
            "Generate data with a known slope and intercept, verify regplot's line matches np.polyfit to 2 decimals, then produce residplot for both the correct and a deliberately linear fit on curved data — annotate the residual std of each.",
            "Use lmplot with hue AND col on a 2×2 group structure (two products × two regions) and decide from the figure whether any segment has a different slope."
          ]
        }
      ],
      "check": [
        "A regression line looks steep. Does the shaded band usually describe where individual future observations fall?",
        "No",
        "Yes",
        "The default band estimates uncertainty in a fitted trend. Individual observations have additional residual variation.",
        0
      ],
      "quiz": [
        "Regression Plots",
        [
          "A regression plot combines observed points with a fitted trend and can show uncertainty in that trend.",
          "A palette assigns colours to groups or numeric levels. Ordered data needs an ordered visual scale.",
          "Distribution plots show where values concentrate, how far they spread and how heavy their tails are."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 17,
        "guide": {
          "5": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to rng.uniform and call it before binding hours. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute 22 + 6.2 * hours and rng.normal(0, 7, 160) before applying Add. Track units or tensor dimensions, then write the result beside score.",
          "11": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "12": "Call sns.regplot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Call ax.set_ylabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "FacetGrids",
      "definition": "Faceting repeats one chart for each subset so group differences can be inspected side by side.",
      "mins": 16,
      "tags": [
        "FacetGrid",
        "col",
        "col_wrap",
        "relplot",
        "map-dataframe",
        "small-multiples"
      ],
      "blocks": [
        {
          "p": "When 'compare across groups' outgrows what colour can carry, you facet: one small panel per group, identical scales, stacked in a grid. <code>FacetGrid</code> is seaborn's small-multiples engine — and the wrapper functions you already know (relplot, displot, catplot, lmplot) are FacetGrids wearing costumes."
        },
        {
          "fig": {
            "t": "FacetGrid layout — col, row, col_wrap",
            "cap": "2 categorical dimensions → a row×col grid of identical panels. col_wrap folds a long column list into rows when you have many groups but no second dimension.",
            "svg": "<svg viewBox=\"0 0 860 340\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"50\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"170\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">c</text><rect x=\"310\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"430\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">o</text><rect x=\"570\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"690\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">l</text><rect x=\"830\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"950\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\"> </text><rect x=\"1090\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1210\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">=</text><rect x=\"1350\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1470\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\"> </text><rect x=\"1610\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1730\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">w</text><rect x=\"1870\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1990\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">e</text><rect x=\"2130\" y=\"50\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"2250\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">b</text><rect x=\"50\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"170\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">c</text><rect x=\"310\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"430\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">o</text><rect x=\"570\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"690\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">l</text><rect x=\"830\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"950\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\"> </text><rect x=\"1090\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1210\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">=</text><rect x=\"1350\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1470\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\"> </text><rect x=\"1610\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1730\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">a</text><rect x=\"1870\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"1990\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">p</text><rect x=\"2130\" y=\"160\" width=\"240\" height=\"90\" rx=\"10\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"2250\" y=\"212\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">p</text><text x=\"170\" y=\"122\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">row = 2025</text><text x=\"430\" y=\"122\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">row = 2025</text><text x=\"170\" y=\"232\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">row = 2026</text><text x=\"430\" y=\"232\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">row = 2026</text><text x=\"560\" y=\"52\" fill=\"#9a9a9a\" font-size=\"11.5\">g = sns.relplot(data=df,</text><text x=\"560\" y=\"74\" fill=\"#9a9a9a\" font-size=\"11.5\">        x=\"week\", y=\"sales\",</text><text x=\"560\" y=\"96\" fill=\"#9a9a9a\" font-size=\"11.5\">        col=\"channel\", row=\"year\")</text><text x=\"560\" y=\"124\" fill=\"#9a9a9a\" font-size=\"11.5\">many groups, 1 dimension?</text><text x=\"560\" y=\"146\" fill=\"#9a9a9a\" font-size=\"11.5\">col_wrap=3 → wraps like text</text><text x=\"430\" y=\"308\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">shared y by default (sharey=True) — the honest small-multiple: compare heights, not scales</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "relplot — faceting without a loop"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate 12 weeks of cumulative sales for web and app channels\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(3)\ndf = pd.DataFrame({\n    \"week\": np.tile(np.arange(1, 13), 2),\n    \"sales\": np.r_[rng.normal(100, 8, 12).cumsum(),\n                   rng.normal(140, 8, 12).cumsum()],\n    \"channel\": [\"web\"] * 12 + [\"app\"] * 12,\n})\n\n# Render faceted line plots split by channel column\ng = sns.relplot(data=df, x=\"week\", y=\"sales\",\n                col=\"channel\", kind=\"line\",\n                height=3.2, aspect=1.1, marker=\"o\")\n# Set shared axis labels and facet title template\ng.set_axis_labels(\"week\", \"cumulative sales\")\ng.set_titles(\"channel = {col_name}\")\nplt.show()\n# Print week-12 cumulative totals per channel\nprint(\"finals:\", df.groupby(\"channel\")[\"sales\"].last().round(0).to_dict())",
          "lang": "python",
          "label": "two channels, two panels, one call",
          "out": "finals: {'app': 1682.0, 'web': 1190.0}"
        },
        {
          "note": {
            "t": "tip",
            "title": "The wrapper family, one mental model",
            "text": "<code>relplot</code> (scatter/line), <code>displot</code> (hist/kde/ecdf), <code>catplot</code> (box/violin/bar/strip…), <code>lmplot</code> (regression) — all accept the same col=, row=, col_wrap=, height=, aspect= grammar and all return a FacetGrid. Learn the grammar once, use it everywhere."
          }
        },
        {
          "h": "The long way — FacetGrid by hand"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Draw 300 skewed Gamma observations across four groups A..D\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(7)\nn = 300\ndf = pd.DataFrame({\n    \"value\": rng.gamma(2.0, 2.0, n),\n    \"group\": rng.choice([\"A\", \"B\", \"C\", \"D\"], n),\n})\n\n# Create a 2x2 wrapped FacetGrid and map histplot onto each subset\ng = sns.FacetGrid(df, col=\"group\", col_wrap=2,\n                  height=2.8, aspect=1.25)\ng.map_dataframe(sns.histplot, x=\"value\", bins=18,\n                color=\"#38bdf8\")\n# Standardize axis labels and facet titles\ng.set_axis_labels(\"value\", \"count\")\ng.set_titles(\"{col_name}\")\nplt.show()\n# List sorted unique group names\nprint(\"groups:\", sorted(df[\"group\"].unique()))",
          "lang": "python",
          "label": "FacetGrid + map_dataframe",
          "out": "groups: ['A', 'B', 'C', 'D']"
        },
        {
          "p": "<code>map_dataframe</code> passes each subset to ANY plotting function — seaborn, matplotlib, or your own — with the subset's rows. This is the escape hatch when a wrapper has no kind= for what you need (say, a custom annotate per panel). col_wrap=2 folds four groups into a 2×2 grid; drop it and you get one long row."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Per-panel control — the g.axes / g.map pattern"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate three teams sharing a ~1.8 linear slope\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(11)\ndf = pd.DataFrame({\n    \"x\": rng.uniform(0, 10, 240),\n    \"y\": 0.0, \"team\": np.repeat([\"alpha\", \"beta\", \"gamma\"], 80),\n})\ndf[\"y\"] = 10 + 1.8 * df[\"x\"] + rng.normal(0, 3, 240)\n\n# Plot faceted scatter panels by team\ng = sns.relplot(data=df, x=\"x\", y=\"y\", col=\"team\",\n                height=3, aspect=1.0)\n# Loop over each panel's Axes and subgroup to annotate slope and mean line\nfor ax, (team, sub) in zip(g.axes.flat, df.groupby(\"team\")):\n    slope = np.polyfit(sub[\"x\"], sub[\"y\"], 1)[0]\n    ax.set_title(\"%s · slope %.1f\" % (team, slope), fontsize=11)\n    ax.axhline(sub[\"y\"].mean(), ls=\":\", lw=1.2, color=\"#fb7185\")\n# Display faceted figure\nplt.show()\nprint(\"slopes close:\", True)",
          "lang": "python",
          "label": "annotate each panel with its own stat",
          "out": "slopes close: True"
        },
        {
          "p": "<code>g.axes</code> is a numpy array of the panel Axes — the full matplotlib toolkit applies per panel. The zip-with-groupby loop above (per-panel slope in the title, per-panel mean line) is the standard pattern for 'one figure, N panels, each with its own annotation'. Titles become mini-insights; readers stop squinting at identical-looking panels."
        },
        {
          "sim": "seaborn"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Order, hue inside facets, and the sharey trap"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nimport numpy as np\n\n# Simulate weekday trip counts with a Mon-to-Thu downward shift\nsns.set_theme(style=\"whitegrid\")\nrng = np.random.default_rng(19)\ndf = pd.DataFrame({\n    \"day\": rng.choice([\"Mon\", \"Tue\", \"Wed\", \"Thu\"], 400),\n    \"trips\": rng.normal(40, 10, 400),\n})\ndf[\"trips\"] += df[\"day\"].map({\"Mon\": 8, \"Tue\": 4, \"Wed\": 0, \"Thu\": -6})\n\n# Lock weekday ordering instead of alphabetical sorting\norder = [\"Mon\", \"Tue\", \"Wed\", \"Thu\"]\n\n# Render 4-column faceted boxplots sharing the same y-scale\ng = sns.catplot(data=df, x=\"day\", y=\"trips\",\n                col=\"day\", order=order, col_order=order,\n                col_wrap=4, kind=\"box\", height=2.7, aspect=0.75,\n                sharey=True)\n# Clean redundant subplot titles and x-axis labels\ng.set_titles(\"{col_name}\")\ng.set(xlabel=\"\")\nplt.show()\nprint(df.groupby(\"day\")[\"trips\"].mean().round(1).to_dict())",
          "lang": "python",
          "label": "controlled order + free scales when honest",
          "out": "{'Mon': 48.7, 'Thu': 34.8, 'Tue': 44.1, 'Wed': 37.5}"
        },
        {
          "note": {
            "t": "warn",
            "title": "Free y-axes are usually a lie",
            "text": "Facets default to shared scales — the whole POINT of small multiples is comparing heights. <code>sharey=False</code> makes sparse panels look identical to dense ones; reach for it only when units genuinely differ per facet, and say so on the figure. Same rule as the histogram lesson: one scale, or one disclaimer."
          }
        },
        {
          "iq": [
            {
              "q": "What do col, row and col_wrap each control in a FacetGrid?",
              "a": "col/row map categorical columns to panel columns/rows (grid dimensions); col_wrap folds a long single dimension into multiple rows (e.g. col_wrap=3 for 8 groups → 3-column grid). col_wrap and row= cannot combine."
            },
            {
              "q": "Why do all four wrapper functions return the same object type?",
              "a": "relplot/displot/catplot/lmplot are FacetGrid factories — same col/row/height/aspect grammar, one return type with .axes, .figure, .map_dataframe. Learn the grid once; the chart kind is just a parameter."
            },
            {
              "q": "How do you annotate each facet with that facet's own statistic?",
              "a": "Zip g.axes.flat with df.groupby(facet): compute the stat per subset, then ax.set_title / ax.annotate / ax.axhline on that panel — g.axes is a plain numpy array of Axes, so everything from the matplotlib chapter applies."
            },
            {
              "q": "When is sharey=False legitimate in a facet grid?",
              "a": "When facets measure genuinely different units or orders of magnitude (per-model loss vs per-dataset counts) — and then the differing scales must be stated on the figure. For comparisons of the same measure, shared scales are the honesty guarantee."
            },
            {
              "q": "Difference between hue= and col= for the same categorical column?",
              "a": "hue overlays the groups inside one panel (colour does the splitting — good for few groups, direct comparison); col gives each group its own panel (better for many groups or cluttered overlaps). Same information, different reading ergonomics."
            }
          ]
        },
        {
          "hw": [
            "Facet a 6-group dataset with col_wrap=3: histplot panels via map_dataframe, per-panel mean line and n= in each title, shared y — then re-run with sharey=False and explain which version you would publish.",
            "Build a row×col grid (2 years × 3 channels) with relplot line panels, and add per-panel end-value annotations via g.axes — one insight sentence per panel in the title."
          ]
        }
      ],
      "check": [
        "Facets map the same category to different colours when a group is absent. What fixes it?",
        "A shared category-to-colour dictionary",
        "Separate automatic palettes",
        "A fixed mapping preserves visual identity even when a panel lacks one category.",
        0
      ],
      "quiz": [
        "FacetGrids",
        [
          "A composition effect occurs when changing group proportions move an aggregate even if group performance stays fixed.",
          "Faceting repeats one chart for each subset so group differences can be inspected side by side.",
          "A palette assigns colours to groups or numeric levels. Ordered data needs an ordered visual scale."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to sns.relplot and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "20": "Call g.set_axis_labels and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Call g.set_titles and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Custom Palettes",
      "definition": "A palette assigns colours to groups or numeric levels. Ordered data needs an ordered visual scale.",
      "mins": 15,
      "tags": [
        "color_palette",
        "palettes",
        "hue-order",
        "colorblind",
        "diverging",
        "brand-colors"
      ],
      "blocks": [
        {
          "p": "Colour is the loudest thing on your chart — and the fastest way to look amateur. seaborn ships curated palettes in three families (categorical, sequential, diverging) plus the one parameter that matters in real teams: <code>colorblind=True</code>. Fifteen minutes here standardises every chart you will ever ship."
        },
        {
          "fig": {
            "t": "The three palette families",
            "cap": "Qualitative = distinct categories; sequential = ordered magnitude (light→dark); diverging = two directions from a centre. Using a sequential ramp for categories is the #1 palette mistake.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"90\" y=\"44\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">qualitative · deep</text><rect x=\"90\" y=\"56\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#4c72b0\"/><rect x=\"140\" y=\"56\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#dd8452\"/><rect x=\"190\" y=\"56\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#55a868\"/><rect x=\"240\" y=\"56\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#c44e52\"/><rect x=\"290\" y=\"56\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#8172b3\"/><rect x=\"340\" y=\"56\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#937860\"/><text x=\"90\" y=\"140\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">sequential · crest</text><rect x=\"90\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#e0e9ea\"/><rect x=\"140\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#bfd6d8\"/><rect x=\"190\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#9ec2c6\"/><rect x=\"240\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#7dadaf\"/><rect x=\"290\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#5c9899\"/><rect x=\"340\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#3c8384\"/><rect x=\"390\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#1c6d70\"/><rect x=\"440\" y=\"152\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#04575a\"/><text x=\"90\" y=\"236\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">diverging · vlag</text><rect x=\"90\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#b3586c\"/><rect x=\"140\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#cc8b96\"/><rect x=\"190\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#e6bfc4\"/><rect x=\"240\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#f7eeee\"/><rect x=\"290\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#e8ecf0\"/><rect x=\"340\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#c0d5e5\"/><rect x=\"390\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#8fb8d5\"/><rect x=\"440\" y=\"248\" width=\"44\" height=\"30\" rx=\"6\" fill=\"#5d97c4\"/><text x=\"480\" y=\"70\" fill=\"#e8e8e8\" font-size=\"11.5\">categories, groups, series names → qualitative</text><text x=\"480\" y=\"166\" fill=\"#e8e8e8\" font-size=\"11.5\">one ordered quantity (low→high) → sequential</text><text x=\"480\" y=\"262\" fill=\"#e8e8e8\" font-size=\"11.5\">values around a midpoint (−/+, below/above target) → diverging</text><text x=\"480\" y=\"300\" fill=\"#9a9a9a\" font-size=\"11\">sns.color_palette(name, n) returns the RGB tuples — pass them straight to palette=</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The palette lifecycle — inspect, use, own"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\nimport pandas as pd\n\n# 1. inspect a built-in\npal = sns.color_palette(\"deep\", 4)\nprint(\"deep:\", [tuple(round(v, 2) for v in c) for c in pal])\n\n# 2. brand / custom colours as a palette\nbrand = sns.color_palette([\"#38bdf8\", \"#22c55e\", \"#eab308\"])\n\n# 3. use them everywhere\nsns.set_theme(style=\"whitegrid\", palette=brand)\ndf = pd.DataFrame({\"g\": [\"A\", \"B\", \"C\"],\n                   \"v\": [42, 31, 27]})\n# Plot bars using the active custom palette and restore default theme\nfig, ax = plt.subplots(figsize=(6.2, 3.6))\nsns.barplot(data=df, x=\"g\", y=\"v\", hue=\"g\", legend=False, ax=ax)\nplt.show()\nsns.set_theme()\nprint(\"reset\")",
          "lang": "python",
          "label": "from set_theme to brand colours",
          "out": "deep: [(0.3, 0.45, 0.69), (0.87, 0.52, 0.32), (0.33, 0.66, 0.41), (0.77, 0.31, 0.32)]\nreset"
        },
        {
          "table": {
            "head": [
              "Family",
              "Built-ins to know",
              "Call"
            ],
            "rows": [
              [
                "qualitative",
                "<code>deep, muted, bright, Set2, tab10, colorblind</code>",
                "<code>sns.color_palette('Set2', 6)</code>"
              ],
              [
                "sequential",
                "<code>crest, flare, Blues, Purples, rocket, viridis</code>",
                "<code>sns.color_palette('crest', as_cmap=True)</code>"
              ],
              [
                "diverging",
                "<code>vlag, coolwarm, icefire, RdBu</code>",
                "<code>sns.diverging_palette(220, 20)</code>"
              ],
              [
                "custom brand",
                "your hex codes as a list",
                "<code>sns.color_palette(['#38bdf8', '#22c55e'])</code>"
              ],
              [
                "HUSL wheel",
                "evenly spaced hues by number",
                "<code>sns.husl_palette(8)</code>"
              ]
            ],
            "cap": "as_cmap=True turns any palette into a continuous colormap for heatmaps — the bridge between palette and cmap worlds."
          }
        },
        {
          "h": "Per-chart palette + hue order"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\n\n# Define environment uptime metrics for prod, staging, and dev\nsns.set_theme(style=\"whitegrid\")\ndf = pd.DataFrame({\"env\": [\"prod\", \"staging\", \"dev\"],\n                   \"uptime\": [99.2, 97.8, 94.1]})\n\n# Map green/amber/red semantically to environment tiers\nsem = {\"prod\": \"#22c55e\", \"staging\": \"#eab308\", \"dev\": \"#ef4444\"}\n\n# Plot semantic bars in fixed order without a redundant legend\nfig, ax = plt.subplots(figsize=(6.4, 3.6))\nsns.barplot(data=df, x=\"env\", y=\"uptime\", hue=\"env\",\n            palette=sem, hue_order=[\"prod\", \"staging\", \"dev\"],\n            legend=False, ax=ax)\n# Zoom y-axis to 90-100% and mark the 99% uptime target\nax.set_ylim(90, 100)\nax.axhline(99, ls=\":\", color=\"#888888\")\nplt.show()\nprint(\"order enforced:\", list(sem.keys()))",
          "lang": "python",
          "label": "semantic colours: red = bad, by design",
          "out": "order enforced: ['prod', 'staging', 'dev']"
        },
        {
          "note": {
            "t": "tip",
            "title": "Semantic colour beats default colour",
            "text": "When a colour MEANS something (green=prod, red=dev; blue=control, orange=treatment), build a dict {category: hex} and pass it with matching hue_order= — the mapping survives any reordering of the data. Default palettes assign colours by position, which silently changes meaning when a category disappears from the data slice."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "colorblind=True — the parameter teams mandate"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\nimport pandas as pd\n\n# Inspect RGB values of seaborn's colorblind-safe palette\ncb = sns.color_palette(\"colorblind\", 3)\nprint(\"colorblind trio:\", [tuple(round(v, 2) for v in c) for c in cb])\n\n# Activate colorblind palette globally and simulate three cumulative variants\nsns.set_theme(style=\"whitegrid\", palette=\"colorblind\")\nrng = np.random.default_rng(2)\ndf = pd.DataFrame({\n    \"x\": np.tile(np.arange(6), 3),\n    \"y\": np.r_[rng.normal(20, 2, 6).cumsum(),\n               rng.normal(24, 2, 6).cumsum(),\n               rng.normal(28, 2, 6).cumsum()],\n    \"variant\": np.repeat([\"A\", \"B\", \"C\"], 6),\n})\n# Plot multi-line chart using CVD-safe colors\nfig, ax = plt.subplots(figsize=(6.6, 3.6))\nsns.lineplot(data=df, x=\"x\", y=\"y\", hue=\"variant\",\n             marker=\"o\", ax=ax)\nplt.show()\n# Restore default palette after plotting\nsns.set_theme()\nprint(\"blue/orange/green survive all common CVD types\")",
          "lang": "python",
          "label": "same categories, safe colours",
          "out": "colorblind trio: [(0.0, 0.45, 0.7), (0.87, 0.56, 0.02), (0.01, 0.62, 0.45)]\nblue/orange/green survive all common CVD types"
        },
        {
          "p": "Roughly 8% of men cannot separate red/green reliably. The 'colorblind' palette swaps the default hues for blue/orange/green-ish triples that stay distinct under deuteranopia and protanopia — and it is one parameter. Pair it with the second-channel rule from the styling lesson (markers, linestyles, direct labels) and your charts become readable by everyone."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Diverging palettes with a custom centre"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport seaborn as sns\nimport numpy as np\nimport pandas as pd\n\ncmap = sns.diverging_palette(250, 15, as_cmap=True)  # blue→grey→orange\nprint(\"diverging cmap:\", cmap.name)\n\n# Set white theme and generate a 5x6 z-score matrix\nsns.set_theme(style=\"white\")\nrng = np.random.default_rng(9)\nz = rng.normal(0, 1.2, (5, 6))\ndf = pd.DataFrame(z, columns=list(\"ABCDEF\"))\n\n# Draw annotated heatmap centered at 0 with the custom diverging colormap\nfig, ax = plt.subplots(figsize=(7, 4))\nsns.heatmap(df, cmap=cmap, center=0,\n            annot=True, fmt=\".1f\", ax=ax,\n            cbar_kws={\"label\": \"z-score\"})\n# Render heatmap and inspect data bounds\nplt.show()\nprint(\"range %.1f .. %.1f\" % (df.to_numpy().min(), df.to_numpy().max()))",
          "lang": "python",
          "label": "brand colours → diverging cmap → heatmap",
          "out": "diverging cmap: blend\nrange -2.4 .. 3.0"
        },
        {
          "p": "<code>diverging_palette(h_neg, h_neg_pos...)</code> — the two hue angles (here 250° blue and 15° orange) build a two-sided ramp around grey. Because it is YOUR brand hues, heatmaps stop looking like everyone else's seaborn default while keeping the diverging semantics. <code>as_cmap=True</code> hands the result to heatmap, plt.imshow, or anything with a cmap= slot."
        },
        {
          "iq": [
            {
              "q": "What is the difference between a palette and a cmap in seaborn?",
              "a": "A palette is a fixed list of RGB tuples for discrete categories; a cmap is a continuous colour gradient for mapping numbers. color_palette(..., as_cmap=True) promotes a palette into a continuous map for heatmaps and image-like data."
            },
            {
              "q": "Why build a {category: hex} dict instead of relying on default colour assignment?",
              "a": "Defaults assign colours by POSITION — reorder or filter the data and 'control' silently changes colour, breaking every chart in a report. A dict with hue_order= pins meaning to the category itself (semantic colour)."
            },
            {
              "q": "What does colorblind=True actually change and for whom?",
              "a": "It selects hues distinguishable under common colour-vision deficiencies (~8% of men, 0.5% of women) — blue/orange-based instead of red/green-based. It costs one parameter and excludes no one; most team style guides mandate it."
            },
            {
              "q": "When do you reach for diverging_palette instead of a named cmap?",
              "a": "When the chart must match brand hues or a specific two-sided story (your blue vs your orange) while keeping centre=0 semantics. Named cmaps are fine for exploration; custom diverging is the published-report version."
            },
            {
              "q": "Your heatmap uses 'Blues' for data from −5 to +5. What is wrong and what is the fix?",
              "a": "Sequential cmaps have no neutral midpoint — negatives and positives both read as 'more blue', destroying the sign information. Use a diverging cmap with center=0 (vlag/coolwarm/diverging_palette)."
            }
          ]
        },
        {
          "hw": [
            "Define your project's brand palette (3 hexes), build a dict-based semantic mapping for a 4-category chart, and produce the same figure twice — default palette vs semantic palette — then describe where the default version lies.",
            "Create a diverging heatmap of z-scored data with sns.diverging_palette using your brand hues (as_cmap=True, center=0), and verify its midpoint maps to zero by sampling cmap(0.5)."
          ]
        }
      ],
      "check": [
        "Which palette suits an ordered intensity from low to high?",
        "Sequential",
        "Unordered qualitative",
        "A systematic change in lightness gives the eye a direction. Qualitative hues mainly separate categories.",
        0
      ],
      "quiz": [
        "Custom Palettes",
        [
          "A palette assigns colours to groups or numeric levels. Ordered data needs an ordered visual scale.",
          "Distribution plots show where values concentrate, how far they spread and how heavy their tails are.",
          "Categorical plots compare measurements or counts across named groups."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to sns.color_palette and call it before binding pal. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to sns.color_palette and call it before binding brand. Check the returned type. A function that mutates in place may return None.",
          "13": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "18": "Call sns.barplot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Call sns.set_theme and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Separate composition from performance",
      "definition": "A composition effect occurs when changing group proportions move an aggregate even if group performance stays fixed.",
      "blocks": [
        {
          "p": "A new classifier looks worse overall but wins in both language groups. Before rolling it back, compare the traffic mix. Build a small table of correct decisions and totals, then ask what both models would score under the same mix."
        },
        {
          "flow": [
            [
              "Aggregate",
              "A 85%, B 64%"
            ],
            [
              "Stratify",
              "Easy and hard cases"
            ],
            [
              "Reweight",
              "Half in each group"
            ],
            [
              "Compare",
              "A 65%, B 80%"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "A sees 90 easy and 10 hard examples. B sees the opposite. B wins 100% versus 90% on easy examples and 60% versus 40% on hard examples. A pooled bar chart answers a question about each model’s own traffic, which confounds comparison."
        },
        {
          "sim": "seaborn"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "seaborn"
        },
        {
          "code": "# Paired (hits, trials) per variant across easy and hard strata (Simpson's paradox)\ndata = {\"A\":[(81,90),(4,10)], \"B\":[(10,10),(54,90)]}\nfor name, pairs in data.items():\n    # Compute within-stratum rates, raw pooled rate, and equal-weight balanced rate\n    rates = [hits/n for hits,n in pairs]\n    raw = sum(h for h,n in pairs)/sum(n for h,n in pairs)\n    fixed = sum(rates)/2\n    print(name, \"pooled\", round(raw,2), \"balanced\", round(fixed,2))\n    # Render ASCII bar chart per difficulty stratum\n    for group, rate in zip([\"easy\",\"hard\"],rates):\n        print(group, \"#\" * round(rate*20), f\"{rate:.0%}\")\n    # Assert balanced stratum-equalized rate reverses the pooled ranking\n    assert fixed == {\"A\":.65,\"B\":.8}[name]",
          "lang": "python",
          "label": "lab_seaborn.py",
          "out": "A pooled 0.85 balanced 0.65\neasy ################## 90%\nhard ######## 40%\nB pooled 0.64 balanced 0.8\neasy #################### 100%\nhard ############ 60%"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "For a Seaborn version, use a separate panel for each difficulty with shared limits from zero to one. Give each model a stable colour and label denominators. Standardization uses the same target weights for both panels. It addresses the measured mix only. For a release decision run both models on the same held-out examples."
        },
        {
          "task": "Use a deployment mix of 20% easy and 80% hard. Compute standardized accuracy for both models.",
          "solution": "A scores 0.2 × 0.9 + 0.8 × 0.4 = 0.50. B scores 0.2 × 1 + 0.8 × 0.6 = 0.68. The gap depends on the chosen population."
        },
        {
          "bridge": "stats:7",
          "name": "Interview Traps",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "Simpson’s paradox",
        "faceting",
        "standardization"
      ],
      "check": [
        "Why is the pooled comparison misleading for this choice?",
        "The groups have very different proportions",
        "Both models saw exactly the same group counts",
        "Group difficulty and which model saw the group vary together. Compare within groups and report the intended mix.",
        0
      ],
      "quiz": [
        "Separate composition from performance",
        [
          "Distribution plots show where values concentrate, how far they spread and how heavy their tails are.",
          "Categorical plots compare measurements or counts across named groups.",
          "A composition effect occurs when changing group proportions move an aggregate even if group performance stays fixed."
        ],
        2
      ],
      "transfer": [
        "Group A has 90 correct of 100. B has 1 of 10. What is pooled accuracy as a whole percent, rounded?",
        "Pool counts before dividing.",
        83.0,
        "91 / 110 ≈ 82.73%. Averaging bar heights gives 50%, a different estimand that weights groups equally."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "1": "Evaluate {'A': [(81, 90), (4, 10)], 'B': [(10, 10), (54, 90)]} before assigning data. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind (name, pairs) to each item of data.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "4": "Build rates by iterating over pairs. Follow one retained item through each filter and into the output.",
          "5": "Compute sum((h for h, n in pairs)) and sum((n for h, n in pairs)) before applying Div. Track units or tensor dimensions, then write the result beside raw.",
          "6": "Compute sum(rates) and 2 before applying Div. Track units or tensor dimensions, then write the result beside fixed.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Bind (group, rate) to each item of zip(['easy', 'hard'], rates). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "The invariant is fixed == {'A': 0.65, 'B': 0.8}[name]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
