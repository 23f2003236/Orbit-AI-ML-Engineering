registerChapter({
  "id": "matplotlib",
  "icon": "📊",
  "level": "L2",
  "name": "Matplotlib",
  "desc": "The foundation plotting library — turn numbers into charts that tell the story.",
  "intro": [
    "A figure is the page. An Axes is one plotting area on that page. Draw latency over time and the line can expose a spike that the daily mean hides.",
    "Label units, plot a baseline and inspect the worst point before exporting.",
    "fig, ax = plt.subplots() → ax.plot(time, latency_ms)"
  ],
  "synopsis": "Build precise plots and learn how to spot errors in a model’s predictions.",
  "lessons": [
    {
      "title": "Anatomy of a Plot",
      "definition": "A figure contains plotting areas, each with axes that map data coordinates to visual positions.",
      "mins": 17,
      "tags": [
        "figure",
        "axes",
        "pyplot",
        "oo-api",
        "savefig",
        "dpi"
      ],
      "blocks": [
        {
          "p": "Every matplotlib confusion traces back to two words: <b>Figure</b> (the whole canvas/window) and <b>Axes</b> (one plot area with its own x/y axis). A Figure can hold many Axes; an Axes holds the data. Learn this one distinction and the entire library — plt.subplots, GridSpec, seaborn, pandas .plot — suddenly makes sense."
        },
        {
          "fig": {
            "t": "Figure vs Axes — the mental model",
            "cap": "The Figure is the canvas; each Axes is one drawing area with its own title, x/y labels, ticks, spines and legend. This Figure holds 4 Axes.",
            "svg": "<svg viewBox=\"0 0 860 340\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"50\" y=\"30\" width=\"760\" height=\"290\" rx=\"12\" fill=\"none\" stroke=\"#9a9a9a\" stroke-width=\"2\" stroke-dasharray=\"7 5\"/><text x=\"66\" y=\"58\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Figure</text><text x=\"150\" y=\"58\" fill=\"#9a9a9a\" font-size=\"10.5\">(canvas · holds everything)</text><rect x=\"80\" y=\"78\" width=\"330\" height=\"110\" rx=\"8\" fill=\"rgba(56,189,248,.05)\" stroke=\"rgba(56,189,248,.55)\" stroke-width=\"1.6\"/><rect x=\"440\" y=\"78\" width=\"330\" height=\"110\" rx=\"8\" fill=\"rgba(56,189,248,.05)\" stroke=\"rgba(56,189,248,.55)\" stroke-width=\"1.6\"/><rect x=\"80\" y=\"208\" width=\"330\" height=\"110\" rx=\"8\" fill=\"rgba(56,189,248,.05)\" stroke=\"rgba(56,189,248,.55)\" stroke-width=\"1.6\"/><rect x=\"440\" y=\"208\" width=\"330\" height=\"110\" rx=\"8\" fill=\"rgba(56,189,248,.05)\" stroke=\"rgba(56,189,248,.55)\" stroke-width=\"1.6\"/><text x=\"245\" y=\"110\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">Axes 0</text><text x=\"605\" y=\"110\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">Axes 1</text><text x=\"245\" y=\"240\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"12\" font-weight=\"700\">Axes 2</text><text x=\"605\" y=\"240\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">Axes 3</text><line x1=\"105\" y1=\"170\" x2=\"380\" y2=\"170\" stroke=\"rgba(255,255,255,.35)\"/><line x1=\"105\" y1=\"170\" x2=\"105\" y2=\"130\" stroke=\"rgba(255,255,255,.35)\"/><text x=\"245\" y=\"196\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">title · xlabel · ylabel · ticks · spines · legend</text><text x=\"430\" y=\"320\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">fig, ax = plt.subplots(2, 2)  →  fig + a 2×2 array of Axes</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two APIs — pyplot vs the object way"
        },
        {
          "p": "pyplot (<code>plt</code>) keeps a hidden 'current figure' and mutates it — fine for 5-line scripts. The <b>object-oriented API</b> holds explicit <code>fig</code> and <code>ax</code> handles — the only sane way to write multi-panel figures, functions and reusable chart code. Every professional codebase and this book use the OO API."
        },
        {
          "code": "import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots(figsize=(7, 4))     # one Figure, one Axes\n\n# Plot quarterly revenue line with circular markers and legend label\nax.plot([1, 2, 3, 4], [10, 24, 18, 35],\n        marker=\"o\", label=\"revenue\")\n# Add descriptive title, axis labels, legend, and faint gridlines\nax.set_title(\"Quarterly revenue\")\nax.set_xlabel(\"Quarter\")\nax.set_ylabel(\"₹ lakh\")\nax.legend()\nax.grid(alpha=0.3)\n\nfig.savefig(\"revenue.png\", dpi=150)        # 7×4 inches × 150 dpi = 1050×600 px\n# Inspect saved canvas dimensions and Axes count on the Figure\nprint(\"saved:\", fig.get_size_inches(), \"inches\")\nprint(\"axes on fig:\", len(fig.axes))",
          "lang": "python",
          "label": "the OO pattern you will use forever",
          "out": "saved: [7. 4.] inches\naxes on fig: 1"
        },
        {
          "table": {
            "head": [
              "Job",
              "pyplot style",
              "OO style (preferred)"
            ],
            "rows": [
              [
                "title",
                "<code>plt.title()</code>",
                "<code>ax.set_title()</code>"
              ],
              [
                "x label",
                "<code>plt.xlabel()</code>",
                "<code>ax.set_xlabel()</code>"
              ],
              [
                "limits",
                "<code>plt.xlim(0, 10)</code>",
                "<code>ax.set_xlim(0, 10)</code>"
              ],
              [
                "new figure",
                "<code>plt.figure()</code>",
                "<code>fig, ax = plt.subplots()</code>"
              ],
              [
                "many panels",
                "<code>plt.subplot(2,2,3)</code>",
                "<code>fig, axs = plt.subplots(2, 2)</code>"
              ],
              [
                "save",
                "<code>plt.savefig()</code>",
                "<code>fig.savefig()</code>"
              ]
            ],
            "cap": "One setter to remember: ax.set(xlabel=..., title=..., xlim=...) — a dict-style batch call used a lot in production code."
          }
        },
        {
          "note": {
            "t": "win",
            "title": "Where did my plot go?",
            "text": "In a .py script run from PowerShell, <code>plt.show()</code> opens a window that blocks the terminal until closed. In Jupyter, plots render inline automatically (no show needed). For scripts that only save files — servers, CI, cron jobs — skip show() entirely and just call <code>fig.savefig()</code>."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "figsize × dpi — the math behind crisp images"
        },
        {
          "math": "\\text{pixels} \\;=\\; \\text{figsize (inches)} \\times \\text{dpi}",
          "mcap": "A 7×4 inch figure at 150 dpi exports as 1050×600 pixels. For reports use 150–200 dpi; for slides 200+; for retina screens 2× the display size. figsize controls SHAPE, dpi controls sharpness — confusing them is why charts look squashed."
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Create a 6x3-inch figure and plot a simple three-point series\nfig, ax = plt.subplots(figsize=(6, 3))\nax.plot([1, 2, 3], [3, 7, 5])\n\nfig.savefig(\"chart.png\", dpi=200)      # 1200×600 px raster\nfig.savefig(\"chart.svg\")               # vector — infinite zoom\nfig.savefig(\"chart.pdf\")               # print-ready vector\nprint(\"png px:\", int(6*200), \"x\", int(3*200))",
          "lang": "python",
          "label": "size, dpi and formats",
          "out": "png px: 1200 x 600"
        },
        {
          "note": {
            "t": "tip",
            "title": "SVG for the web, PNG for chat apps",
            "text": "Vector formats (SVG/PDF) stay razor-sharp at any zoom and are tiny for line charts; PNG is universal and safe everywhere. Rule of thumb: dashboards/docs → SVG; GitHub README, emails, Slack → PNG at dpi=150–200."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Anatomy surgery — spines, ticks and grid"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Create figure and plot annual adoption percentages\nfig, ax = plt.subplots(figsize=(6, 3.5))\nax.plot([2023, 2024, 2025, 2026], [42, 55, 48, 71], marker=\"o\")\n\nax.spines[\"top\"].set_visible(False)      # kill the box border\nax.spines[\"right\"].set_visible(False)\n# Mute remaining left and bottom spines to keep focus on the line\nax.spines[\"left\"].set_color(\"#888\")\nax.spines[\"bottom\"].set_color(\"#888\")\n\n# Simplify y-ticks, mute tick labels, and add subtle horizontal gridlines\nax.set_yticks([40, 60, 80])\nax.tick_params(colors=\"#999\", labelsize=10)\nax.grid(axis=\"y\", alpha=0.25)\n\n# Left-align bold title, export PNG, and confirm only two spines remain visible\nax.set_title(\"Adoption %\", loc=\"left\", fontsize=13, fontweight=\"bold\")\nfig.savefig(\"minimal.png\", dpi=150)\nprint(\"spines visible:\",\n      [k for k, v in ax.spines.items() if v.get_visible()])",
          "lang": "python",
          "label": "strip the chart down like a designer",
          "out": "spines visible: ['left', 'bottom']"
        },
        {
          "p": "The Economist/FT house style lives in these five lines: hide top/right spines, keep only the y grid, left-align the title. Because every visual element is a Python object, you can also write a <code>style_axes(ax)</code> helper once and apply it to every chart in a project — consistency for free."
        },
        {
          "iq": [
            {
              "q": "Explain the Figure/Axes distinction in one sentence each.",
              "a": "Figure = the whole canvas (window/file), which can contain several Axes. Axes = one plotting region with its own x/y axis, title, ticks and legend — the object all plotting methods are called on."
            },
            {
              "q": "Why does professional code avoid plt.* calls in functions?",
              "a": "plt.* mutates a hidden 'current figure' global — two calls from different functions can silently draw on the same figure. Passing fig/ax explicitly makes every function deterministic and composable."
            },
            {
              "q": "A figure is figsize=(5,4) at dpi=100 — pixel size? And which knob changes sharpness?",
              "a": "500×400 px. dpi changes sharpness (and file size) only; figsize sets the physical aspect — the two multiply to pixels."
            },
            {
              "q": "What are spines and the first thing designers do to them?",
              "a": "The four box borders around an Axes. Standard cleanup: hide top and right, leaving a clean L-shaped frame with the y-grid carrying the reading lines."
            },
            {
              "q": "When would you deliberately use plt.subplot instead of plt.subplots?",
              "a": "Rarely — incrementally adding axes one at a time in a long script (plt.subplot(2,2,3) selects the third cell). plt.subplots returns the full grid up front and is the maintainable choice; the singular form survives for quick REPL work."
            }
          ]
        },
        {
          "hw": [
            "Recreate the minimal style: a 2-line chart with hidden top/right spines, y-only grid, left-aligned bold title, saved at 150 dpi — and print the pixel dimensions you expect before checking the file.",
            "Write a style_axes(ax) helper (spines, ticks, grid, title) and apply it to a 1×3 subplot row of three different datasets, verifying each Axes inherits the style."
          ]
        }
      ],
      "check": [
        "Two panels need different titles. Which object should receive each set_title call?",
        "The corresponding Axes",
        "The shared Figure only",
        "The Figure owns the canvas. Each Axes owns its panel and labels.",
        1
      ],
      "quiz": [
        "Anatomy of a Plot",
        [
          "Subplots place multiple views on a common canvas. Shared scales support comparisons.",
          "A figure contains plotting areas, each with axes that map data coordinates to visual positions.",
          "A line connects ordered observations. Changing the order changes the story it tells."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "5": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Call ax.set_title and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Call ax.set_xlabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call ax.set_ylabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call ax.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call ax.grid and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call fig.savefig and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Line Plots",
      "definition": "A line connects ordered observations. Changing the order changes the story it tells.",
      "mins": 16,
      "tags": [
        "plot",
        "linestyle",
        "marker",
        "grid",
        "xlim",
        "multi-line"
      ],
      "blocks": [
        {
          "p": "<code>ax.plot()</code> is the workhorse: time series, trend lines, model loss curves, anything ordered. The craft is in three parameters — color, linestyle, marker — plus knowing when TWO lines on one Axes tell the story better than two separate charts."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The plot call and its style controls"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Initialize figure and weekly sessions series\nfig, ax = plt.subplots(figsize=(7, 4))\nx = [1, 2, 3, 4, 5, 6]\ny = [12, 19, 15, 26, 31, 28]\n\n# Plot dashed sky-blue line with circular markers\nax.plot(x, y,\n        color=\"#38bdf8\",        # hex, name, or 'C0'..'C9'\n        linestyle=\"--\",         # '-' '--' '-.' ':'\n        linewidth=2.5,\n        marker=\"o\",             # 'o' 's' '^' 'D' '.'\n        markersize=7,\n        label=\"sessions (k)\")\n\n# Label axes, enable legend and light grid, and render figure\nax.set_xlabel(\"week\"); ax.set_ylabel(\"sessions\")\nax.legend(); ax.grid(alpha=0.3)\nplt.show()",
          "lang": "python",
          "label": "one line, styled on purpose"
        },
        {
          "table": {
            "head": [
              "Piece",
              "Options that matter",
              "Effect"
            ],
            "rows": [
              [
                "<code>color</code>",
                "'C0'…'C9', named, '#38bdf8'",
                "cycle colours C0/C1 auto-rotate per line"
              ],
              [
                "<code>linestyle</code>",
                "<code>-</code> <code>--</code> <code>-.</code> <code>:</code>",
                "solid, dashed, dash-dot, dotted"
              ],
              [
                "<code>linewidth</code>",
                "1 (subtle) → 3 (hero line)",
                "emphasis without shouting"
              ],
              [
                "<code>marker</code>",
                "<code>o</code> <code>s</code> <code>^</code> <code>D</code>",
                "visible per-point for sparse data"
              ],
              [
                "<code>alpha</code>",
                "0.2–0.8",
                "de-clutter overlapping lines"
              ],
              [
                "<code>drawstyle</code>",
                "'steps-post'",
                "step charts for rates/events"
              ]
            ],
            "cap": "Shorthand exists — plt.plot(x, y, 'g--o') means green, dashed, circle markers — but explicit kwargs read better in teams."
          }
        },
        {
          "fig": {
            "t": "A styled line chart, replicated",
            "cap": "Two series with different colours and markers, one Axes, legend top-left. This is the default 'compare two metrics' chart of every ML report.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"80\" y1=\"260\" x2=\"800\" y2=\"260\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"80\" y1=\"260\" x2=\"80\" y2=\"40\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"80\" y1=\"200\" x2=\"800\" y2=\"200\" stroke=\"rgba(255,255,255,.07)\"/><line x1=\"80\" y1=\"140\" x2=\"800\" y2=\"140\" stroke=\"rgba(255,255,255,.07)\"/><line x1=\"80\" y1=\"80\" x2=\"800\" y2=\"80\" stroke=\"rgba(255,255,255,.07)\"/><polyline points=\"120,225 240,185 360,205 480,140 600,95 720,110\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.6\"/><polyline points=\"120,240 240,215 360,175 480,160 600,120 720,70\" fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2.6\" stroke-dasharray=\"7 5\"/><circle cx=\"120\" cy=\"225\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"240\" cy=\"185\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"360\" cy=\"205\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"480\" cy=\"140\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"600\" cy=\"95\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"720\" cy=\"110\" r=\"5\" fill=\"#38bdf8\"/><rect x=\"115\" y=\"236\" width=\"9\" height=\"9\" fill=\"#fb923c\"/><rect x=\"235\" y=\"211\" width=\"9\" height=\"9\" fill=\"#fb923c\"/><rect x=\"355\" y=\"171\" width=\"9\" height=\"9\" fill=\"#fb923c\"/><rect x=\"475\" y=\"156\" width=\"9\" height=\"9\" fill=\"#fb923c\"/><rect x=\"595\" y=\"116\" width=\"9\" height=\"9\" fill=\"#fb923c\"/><rect x=\"715\" y=\"66\" width=\"9\" height=\"9\" fill=\"#fb923c\"/><text x=\"130\" y=\"52\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">— train loss</text><text x=\"270\" y=\"52\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">-- val loss</text><text x=\"440\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">epoch →</text><text x=\"46\" y=\"150\" fill=\"#9a9a9a\" font-size=\"11\" transform=\"rotate(-90 46 150)\">loss</text></svg>"
          }
        },
        {
          "h": "Multiple lines — compare without lying"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Simulate decaying training and validation loss curves over 10 epochs\nrng = np.random.default_rng(1)\nepoch = np.arange(1, 11)\ntrain = 1.0 / (epoch + 1) + rng.normal(0, 0.02, 10)\nval = 1.2 / (epoch + 1) + rng.normal(0, 0.03, 10)\n\n# Plot both loss curves on the same Axes with distinct markers and linestyles\nfig, ax = plt.subplots(figsize=(7, 4))\nax.plot(epoch, train, marker=\"o\", label=\"train loss\")\nax.plot(epoch, val, marker=\"s\", linestyle=\"--\", label=\"val loss\")\n\n# Label axes, pin y-axis to 0..1.4, and display frameless legend\nax.set_xlabel(\"epoch\"); ax.set_ylabel(\"loss\")\nax.set_ylim(0, 1.4)                      # same scale = fair compare\nax.legend(frameon=False)\nplt.show()\n\n# Report minimum observed loss for train and validation curves\nprint(\"min train %.2f | min val %.2f\" % (train.min(), val.min()))",
          "lang": "python",
          "label": "two series, one frame, shared axes",
          "out": "min train 0.10 | min val 0.10"
        },
        {
          "note": {
            "t": "tip",
            "title": "Fix the y-limits or the comparison lies",
            "text": "Two lines starting at different scales can look identical or inverted depending on auto-limits. When the QUESTION is 'A vs B', set <code>ax.set_ylim</code> so the reader compares slopes honestly — the single most common chart correction in code review."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Dates on the x-axis"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport pandas as pd\nimport numpy as np\n\n# Generate a 60-day random-walk temperature series with DatetimeIndex\nrng = np.random.default_rng(5)\ndays = pd.date_range(\"2026-01-01\", periods=60, freq=\"D\")\ntemp = pd.Series(rng.normal(18, 4, 60).cumsum() * 0.2 + 18, index=days)\n\n# Plot daily temperature against calendar dates\nfig, ax = plt.subplots(figsize=(7, 3.6))\nax.plot(temp.index, temp.values, linewidth=1.8, color=\"#22c55e\")\n# Overlay dotted reference line at the 60-day mean temperature\nax.axhline(temp.mean(), color=\"#eab308\", linestyle=\":\", linewidth=1.5)\nax.set_title(\"60-day temperature\", loc=\"left\")\n\n# Print period mean and save figure to disk\nprint(\"mean %.1f\" % temp.mean())\nfig.savefig(\"temp.png\", dpi=150)",
          "lang": "python",
          "label": "pandas DatetimeIndex plots beautifully by default",
          "out": "mean 121.5"
        },
        {
          "note": {
            "t": "info",
            "title": "axhline / axvline — the reference lines",
            "text": "Horizontal/vertical guide lines turn a chart into an analysis: thresholds, targets, break-even points. <code>ax.axhline(y, ls=':')</code> plus a small text annotation is the cheapest 'insight' a chart can carry."
          }
        },
        {
          "sim": "matplotlib"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Fill between and the gap chart"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Compute damped sinusoidal signal and exponentially decaying uncertainty band\nrng = np.random.default_rng(9)\nx = np.linspace(0, 10, 60)\ny = np.sin(x) * np.exp(-x / 6)\nband = 0.12 * np.exp(-x / 9)\n\n# Plot central signal curve\nfig, ax = plt.subplots(figsize=(7, 3.8))\nax.plot(x, y, color=\"#38bdf8\", linewidth=2.2, label=\"signal\")\n# Shade symmetric +/- band around the signal with low alpha transparency\nax.fill_between(x, y - band, y + band,\n                color=\"#38bdf8\", alpha=0.18, label=\"±noise\")\n# Show legend and print peak uncertainty half-width\nax.legend(frameon=False)\nplt.show()\nprint(\"max band %.2f\" % band.max())",
          "lang": "python",
          "label": "confidence bands around a line",
          "out": "max band 0.12"
        },
        {
          "p": "<code>fill_between</code> is how uncertainty is drawn: model confidence intervals, forecast ranges, min–max envelopes. The recipe 'solid line + soft fill of the same colour at alpha≈0.2' is the standard visual grammar — you will meet it again in seaborn's regression plots."
        },
        {
          "iq": [
            {
              "q": "Why prefer the OO API (fig, ax) over pyplot for real projects?",
              "a": "Explicit handles are stateless — functions take/return ax without touching hidden global state, multi-panel figures stay manageable, and code becomes testable. plt.* is fine for one-off REPL charts."
            },
            {
              "q": "Your two-line comparison chart looks like the lines converge — what do you check?",
              "a": "The y-limits. Auto-scaling per-call or a shared-ylim difference can manufacture or hide convergence; set ax.set_ylim explicitly when the chart's message is a comparison."
            },
            {
              "q": "When are markers on a line plot essential?",
              "a": "When points are sparse and discrete (monthly numbers, per-epoch metrics) — markers show where data actually exists versus interpolated-looking segments. For dense smooth data, markers add noise."
            },
            {
              "q": "What does fill_between add that a line cannot?",
              "a": "A visual uncertainty/interval layer: confidence bands, forecast ranges, min–max envelopes. The line shows the estimate, the fill shows the trust you have in it."
            },
            {
              "q": "Difference between plt.show() and fig.savefig() workflows?",
              "a": "show() opens an interactive window (or renders inline in notebooks) — for humans looking now. savefig writes a file — for reports, CI, servers. A script that must run unattended should never depend on show()."
            }
          ]
        },
        {
          "hw": [
            "Plot train and val loss curves for 20 epochs with fixed rng seeds, shared y-limits, dashed val line, and a horizontal line at the best val loss — then save at dpi=200 and report the pixel size.",
            "Recreate the fill_between band chart for a rolling mean ± std of a random walk: compute both with pandas rolling, and verify the band widens where volatility rises."
          ]
        }
      ],
      "check": [
        "A trajectory zigzags across time. What should you inspect before smoothing?",
        "The order of timestamps",
        "The line thickness",
        "Line plots connect adjacent input points. Sort within each series and investigate duplicate timestamps.",
        1
      ],
      "quiz": [
        "Line Plots",
        [
          "A line connects ordered observations. Changing the order changes the story it tells.",
          "Subplots place multiple views on a common canvas. Shared scales support comparisons.",
          "A residual is observed value minus prediction. Structure in residuals can reveal systematic errors."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 11,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.arange and call it before binding epoch. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute 1.0 / (epoch + 1) and rng.normal(0, 0.02, 10) before applying Add. Track units or tensor dimensions, then write the result beside train.",
          "7": "Compute 1.2 / (epoch + 1) and rng.normal(0, 0.03, 10) before applying Add. Track units or tensor dimensions, then write the result beside val.",
          "10": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "11": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call ax.set_ylabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call ax.set_ylim and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Call ax.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Scatter & Bubble",
      "definition": "A scatter plot shows paired observations. Bubble area can encode a third quantity.",
      "mins": 16,
      "tags": [
        "scatter",
        "bubble",
        "cmap",
        "colorbar",
        "alpha",
        "overplotting"
      ],
      "blocks": [
        {
          "p": "Scatter plots answer the first question of every bivariate analysis: <b>are these two variables related?</b> Bubble charts stretch the form to encode a third (size) and fourth (colour) dimension — one chart, four variables — which is why they dominate EDA reports."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "scatter — the 2-D relationship test"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Simulate 60 students' study hours and noisy linear exam scores\nrng = np.random.default_rng(2)\nhours = rng.uniform(0, 10, 60)\nscore = 35 + 6.2 * hours + rng.normal(0, 8, 60)\n\n# Plot semi-transparent scatter points with crisp white edges\nfig, ax = plt.subplots(figsize=(6.5, 4))\nax.scatter(hours, score, s=42, alpha=0.75,\n           color=\"#38bdf8\", edgecolors=\"white\", linewidths=0.6)\n\n# Label axes, render plot, and print sample Pearson correlation\nax.set_xlabel(\"hours studied\")\nax.set_ylabel(\"score\")\nplt.show()\nprint(\"corr %.2f\" % np.corrcoef(hours, score)[0, 1])",
          "lang": "python",
          "label": "hours studied vs score",
          "out": "corr 0.90"
        },
        {
          "note": {
            "t": "tip",
            "title": "alpha is a licence for honesty",
            "text": "With alpha &lt; 1, overlapping points DARKEN instead of hiding — you can see where data actually concentrates. Solid markers on dense data show one dot where 200 points live, which quietly lies about density."
          }
        },
        {
          "h": "Bubble — two more dimensions for free"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\nrng = np.random.default_rng(6)\nn = 40\nx = rng.uniform(10, 90, n)              # ad spend\ny = 20 + 0.8 * x + rng.normal(0, 12, n) # conversions\nsize = rng.uniform(80, 900, n)          # revenue → bubble size\nregion = rng.integers(0, 3, n)          # 0/1/2 → colour\n\n# Map revenue to marker area (s) and region code to viridis colormap (c)\nfig, ax = plt.subplots(figsize=(7, 4.4))\nsc = ax.scatter(x, y, s=size, c=region, cmap=\"viridis\",\n                alpha=0.65, edgecolors=\"white\", linewidths=0.5)\nfig.colorbar(sc, ax=ax, label=\"region\", ticks=[0, 1, 2])\n\n# Label axes, display plot, and print bubble area bounds\nax.set_xlabel(\"ad spend (k)\")\nax.set_ylabel(\"conversions\")\nplt.show()\nprint(\"bubble sizes range: %d–%d pt²\" % (size.min().round(), size.max().round()))",
          "lang": "python",
          "label": "size = revenue, colour = region code",
          "out": "bubble sizes range: 129–897 pt²"
        },
        {
          "fig": {
            "t": "Bubble grammar — what each channel encodes",
            "cap": "x and y are data; SIZE is area-scaled (not diameter!); COLOUR maps a category or a scale via cmap; ALPHA keeps dense regions readable.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"80\" y1=\"250\" x2=\"800\" y2=\"250\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"80\" y1=\"250\" x2=\"80\" y2=\"40\" stroke=\"rgba(255,255,255,.3)\"/><circle cx=\"230\" cy=\"190\" r=\"34\" fill=\"rgba(56,189,248,.5)\" stroke=\"#38bdf8\"/><circle cx=\"360\" cy=\"150\" r=\"16\" fill=\"rgba(34,197,94,.5)\" stroke=\"#22c55e\"/><circle cx=\"500\" cy=\"120\" r=\"46\" fill=\"rgba(234,179,8,.45)\" stroke=\"#eab308\"/><circle cx=\"640\" cy=\"90\" r=\"24\" fill=\"rgba(251,113,133,.5)\" stroke=\"#fb7185\"/><text x=\"230\" y=\"196\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">big s</text><text x=\"360\" y=\"154\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">small s</text><text x=\"500\" y=\"126\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">colour 2</text><text x=\"640\" y=\"95\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">colour 0</text><text x=\"430\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">s is AREA in points² — doubling diameter means s ×4 · size legends prevent misreading</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Colormaps — choosing the right lens"
        },
        {
          "table": {
            "head": [
              "Type",
              "Examples",
              "Use for"
            ],
            "rows": [
              [
                "sequential",
                "<code>viridis</code>, <code>Blues</code>, <code>magma</code>",
                "one ordered quantity (low→high)"
              ],
              [
                "diverging",
                "<code>coolwarm</code>, <code>RdBu</code>, <code>PiYG</code>",
                "values around a centre (−error, +error)"
              ],
              [
                "qualitative",
                "<code>tab10</code>, <code>Set2</code>",
                "categories with no order"
              ],
              [
                "perceptual uniform",
                "<code>viridis</code> (default since v2.0)",
                "the safe default — colour-blind friendly, no fake bands"
              ]
            ],
            "cap": "Rule: never rainbow (jet) for ordered data — its luminance banding invents boundaries that are not in the data."
          }
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Generate correlated 2D Gaussian points and compute L1 distance from origin\nrng = np.random.default_rng(12)\nx = rng.normal(0, 1, 300)\ny = 0.7 * x + rng.normal(0, 1, 300)\ndensity_score = np.abs(x) + np.abs(y)     # 'distance from origin'\n\n# Color scatter markers by |x| + |y| using the magma colormap\nfig, ax = plt.subplots(figsize=(6.5, 4.2))\nsc = ax.scatter(x, y, c=density_score, cmap=\"magma\", s=26, alpha=0.85)\nfig.colorbar(sc, ax=ax, label=\"|x| + |y|\")\n\n# Label axes, render figure, and verify active colormap name\nax.set_xlabel(\"feature 1\"); ax.set_ylabel(\"feature 2\")\nplt.show()\nprint(\"cmap:\", sc.get_cmap().name)",
          "lang": "python",
          "label": "colour = a third numeric variable",
          "out": "cmap: magma"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Overplotting — the fixes in order of preference"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Generate 30,000 points from two overlapping Gaussian clusters\nrng = np.random.default_rng(21)\nx = np.r_[rng.normal(0, 1, 28_000), rng.normal(4, 0.6, 2_000)]\ny = x * 0.5 + rng.normal(0, 0.8, 30_000)\n\n# First fix: tiny markers with low alpha and rasterization for overplotting\nfig, ax = plt.subplots(figsize=(6.5, 4))\nax.scatter(x, y, s=8, alpha=0.08, rasterized=True)   # ink control\n\n# second fix: hexbin when even alpha is not enough\nfig2, ax2 = plt.subplots(figsize=(6.5, 4))\nhb = ax2.hexbin(x, y, gridsize=40, cmap=\"Blues\", mincnt=1)\n# Attach density colorbar and render both figures\nfig2.colorbar(hb, ax=ax2, label=\"count\")\nplt.show()\nprint(\"points drawn:\", len(x), \"| hexbin cells: 40×40 grid\")",
          "lang": "python",
          "label": "30k points: alpha, size, then decimate",
          "out": "points drawn: 30000 | hexbin cells: 40×40 grid"
        },
        {
          "p": "The ladder: (1) shrink markers and drop alpha — cheap and honest; (2) <code>hexbin</code> or <code>hist2d</code> when per-point ink collapses into mud — density becomes the colour; (3) random subsample for interactive exploration, but say so on the chart. rasterized=True keeps vector exports from becoming 50 MB files."
        },
        {
          "iq": [
            {
              "q": "Scatter or line plot — what decides it?",
              "a": "Line = ordered, continuous progression where between-values are meaningful (time, epochs). Scatter = paired observations where points are independent; connecting them implies an ordering that does not exist."
            },
            {
              "q": "What does the s parameter actually scale — and what is the common misreading?",
              "a": "Marker AREA in points² (not diameter). Readers compare widths, so a 4× value looks '2× bigger' — add a size legend with reference bubbles for anything beyond simple relative sizes."
            },
            {
              "q": "Which colormap family for correlations from −1 to 1, and why?",
              "a": "Diverging (RdBu/coolwarm) centred at 0 — symmetric data with a meaningful middle gets a colour story where both extremes are equally salient and the centre reads as 'nothing'."
            },
            {
              "q": "Your scatter of 30k points is one solid blob. What is the professional response order?",
              "a": "Reduce size + alpha; if still unreadable, hexbin/hist2d (density as colour); optionally subsample with a note. Never just 'try another colour'."
            },
            {
              "q": "Why is viridis the default and jet retired?",
              "a": "viridis is perceptually uniform (equal steps look equal) and colour-blind safe; jet's luminance spikes create fake edges and hide structure. The default changed in matplotlib 2.0 for exactly these reasons."
            }
          ]
        },
        {
          "hw": [
            "Bubble-chart a 4-variable dataset you invent (x, y, size, category): viridis colours, white marker edges, colourbar with named ticks — then justify each encoding choice in a comment.",
            "Compare 20k-point scatter with alpha=0.05 vs a 50-grid hexbin on the same data; export both and describe in one sentence each which density structure each version reveals."
          ]
        }
      ],
      "check": [
        "You want twice the marker area in scatter. What should happen to s?",
        "Double it",
        "Quadruple it",
        "The size argument is in squared points. Doubling a radius would quadruple area instead.",
        0
      ],
      "quiz": [
        "Scatter & Bubble",
        [
          "Subplots place multiple views on a common canvas. Shared scales support comparisons.",
          "A scatter plot shows paired observations. Bubble area can encode a third quantity.",
          "A figure contains plotting areas, each with axes that map data coordinates to visual positions."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 15,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to rng.uniform and call it before binding hours. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute 35 + 6.2 * hours and rng.normal(0, 8, 60) before applying Add. Track units or tensor dimensions, then write the result beside score.",
          "9": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "10": "Call ax.scatter and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call ax.set_xlabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call ax.set_ylabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Bar & Pie Charts",
      "definition": "Bars compare magnitudes against a baseline. Pie slices divide a meaningful whole.",
      "mins": 16,
      "tags": [
        "bar",
        "barh",
        "grouped-bars",
        "stacked-bar",
        "pie",
        "donut"
      ],
      "blocks": [
        {
          "p": "Bars compare quantities across categories; pies show parts of ONE whole. Between them sit the two patterns everyone gets wrong: grouped vs stacked bars, and when a pie is acceptable at all (few categories, parts summing to 100%, otherwise — bars)."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Bar charts — the comparison machine"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Define categorical city labels and sales figures\ncities = [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\"]\nsales = [430, 355, 210, 178]\n\n# Draw vertical bar chart with custom per-bar colors\nfig, ax = plt.subplots(figsize=(7, 4))\nbars = ax.bar(cities, sales,\n              color=[\"#38bdf8\", \"#22c55e\", \"#eab308\", \"#fb7185\"],\n              width=0.62, edgecolor=\"none\")\n\nax.bar_label(bars, fmt=\"%.0f\", padding=3, fontsize=10)   # values on top\nax.set_ylabel(\"sales (k)\")\nax.set_ylim(0, 480)                       # bars start at 0 — no lying\nplt.show()",
          "lang": "python",
          "label": "one line of bars, styled"
        },
        {
          "note": {
            "t": "danger",
            "title": "Bars must start at zero",
            "text": "A truncated y-axis inflates differences in length perception — with bars the reader compares AREAS/lengths, not positions (that is line-chart territory). matplotlib will happily draw bar charts starting at 90; you must not."
          }
        },
        {
          "h": "Grouped and stacked — the two multi-series patterns"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Define online and retail channel sales across three cities\ncities = [\"Delhi\", \"Mumbai\", \"Chennai\"]\nonline = np.array([260, 210, 140])\nretail = np.array([170, 145, 70])\n\n# GROUPED — compare components across categories\nx = np.arange(len(cities))\nw = 0.36\n# Offset bar x-positions by -w/2 and +w/2 for side-by-side placement\nfig, ax = plt.subplots(figsize=(7, 4))\nax.bar(x - w/2, online, w, label=\"online\", color=\"#38bdf8\")\nax.bar(x + w/2, retail, w, label=\"retail\", color=\"#fb923c\")\nax.set_xticks(x, cities); ax.legend(frameon=False)\n\n# STACKED — compare totals, read components\nfig2, ax2 = plt.subplots(figsize=(7, 4))\nax2.bar(cities, online, label=\"online\", color=\"#38bdf8\")\nax2.bar(cities, retail, bottom=online, label=\"retail\", color=\"#fb923c\")\n# Annotate each stacked bar with its combined total\nfor i, tot in enumerate(online + retail):\n    ax2.text(i, tot + 8, str(tot), ha=\"center\", fontsize=10)\nax2.legend(frameon=False)\nplt.show()\nprint(\"totals:\", (online + retail).tolist())",
          "lang": "python",
          "label": "side-by-side vs one-on-top-of-another",
          "out": "totals: [430, 355, 210]"
        },
        {
          "fig": {
            "t": "Grouped vs stacked — different questions answered",
            "cap": "Grouped bars answer 'which channel is bigger in each city?'; stacked bars answer 'which city is bigger in total?' — mixing them up is the classic chart-review complaint.",
            "svg": "<svg viewBox=\"0 0 860 310\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"70\" y1=\"250\" x2=\"420\" y2=\"250\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"70\" y1=\"250\" x2=\"70\" y2=\"40\" stroke=\"rgba(255,255,255,.3)\"/><text x=\"245\" y=\"34\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">GROUPED</text><rect x=\"90\" y=\"130\" width=\"26\" height=\"120\" fill=\"rgba(56,189,248,.75)\"/><rect x=\"120\" y=\"170\" width=\"26\" height=\"80\" fill=\"rgba(251,146,60,.75)\"/><rect x=\"200\" y=\"150\" width=\"26\" height=\"100\" fill=\"rgba(56,189,248,.75)\"/><rect x=\"230\" y=\"184\" width=\"26\" height=\"66\" fill=\"rgba(251,146,60,.75)\"/><rect x=\"310\" y=\"184\" width=\"26\" height=\"66\" fill=\"rgba(56,189,248,.75)\"/><rect x=\"340\" y=\"216\" width=\"26\" height=\"34\" fill=\"rgba(251,146,60,.75)\"/><line x1=\"500\" y1=\"250\" x2=\"850\" y2=\"250\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"500\" y1=\"250\" x2=\"500\" y2=\"40\" stroke=\"rgba(255,255,255,.3)\"/><text x=\"675\" y=\"34\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">STACKED</text><rect x=\"540\" y=\"130\" width=\"40\" height=\"120\" fill=\"rgba(56,189,248,.75)\"/><rect x=\"540\" y=\"50\" width=\"40\" height=\"80\" fill=\"rgba(251,146,60,.75)\"/><rect x=\"640\" y=\"150\" width=\"40\" height=\"100\" fill=\"rgba(56,189,248,.75)\"/><rect x=\"640\" y=\"84\" width=\"40\" height=\"66\" fill=\"rgba(251,146,60,.75)\"/><rect x=\"740\" y=\"184\" width=\"40\" height=\"66\" fill=\"rgba(56,189,248,.75)\"/><rect x=\"740\" y=\"150\" width=\"40\" height=\"34\" fill=\"rgba(251,146,60,.75)\"/><text x=\"245\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">compare segments across cities</text><text x=\"675\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">compare totals across cities</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "barh + sorted = the readable bar chart"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport pandas as pd\n\n# Sort skills ascending so barh places the highest demand at the top\ndf = pd.DataFrame({\n    \"lang\": [\"Python\", \"SQL\", \"PyTorch\", \"Spark\", \"Java\"],\n    \"demand\": [92, 84, 71, 58, 44],\n}).sort_values(\"demand\")\n\n# Render horizontal bars with direct value labels\nfig, ax = plt.subplots(figsize=(7, 3.8))\nax.barh(df[\"lang\"], df[\"demand\"], color=\"#22c55e\", height=0.6)\nax.bar_label(ax.containers[0], padding=3, fontsize=10)\n# Pad x-axis to 100 so bar labels fit cleanly inside the frame\nax.set_xlim(0, 100)\nax.set_title(\"Skill demand index\", loc=\"left\")\nplt.show()",
          "lang": "python",
          "label": "horizontal bars, biggest on top"
        },
        {
          "p": "Horizontal bars fit long category names and read naturally top-down. The sorting habit — <code>sort_values</code> before plotting — is what separates 'data got dumped into a chart' from an actual ranking visual. (Note the pattern <code>ax.containers[0]</code>: bar_label reads the bars back from the Axes.)"
        },
        {
          "h": "Pie — and its honest cousin, the donut"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Define category shares summing to 100% and their colors\nlabels = [\"Python\", \"SQL\", \"C++\", \"Other\"]\nshare = [52, 24, 15, 9]\ncolors = [\"#38bdf8\", \"#22c55e\", \"#eab308\", \"#6b7280\"]\n\n# Draw a donut chart by hollowing wedges with wedgeprops['width']\nfig, ax = plt.subplots(figsize=(5.2, 4.2))\nax.pie(share, labels=labels, colors=colors,\n       autopct=\"%.0f%%\", startangle=90,\n       wedgeprops={\"width\": 0.42, \"edgecolor\": \"#0a0a0a\"})\n# Place centered summary text inside the donut ring\nax.text(0, 0, \"2026\\nskills\", ha=\"center\", va=\"center\",\n        fontsize=13, fontweight=\"bold\")\nplt.show()\nprint(\"sum:\", sum(share))",
          "lang": "python",
          "label": "pie with autopct, and the donut variant",
          "out": "sum: 100"
        },
        {
          "note": {
            "t": "warn",
            "title": "Pie rules — or skip it",
            "text": "Pie/donut is legitimate only when: parts sum to 100%, you have ≤ 5 slices, and the message is rough proportions. If two slices are close (48% vs 52%), humans cannot compare wedge angles reliably — use a bar chart. Donut beats pie because the hole carries the headline number."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Beyond the basics — error bars and Pareto"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Sorted category means, standard errors, and cumulative percentage share\ncats = [\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"]\nmean = np.array([42, 31, 24, 15, 9, 5])\nerr = np.array([3.1, 2.8, 2.2, 1.9, 1.2, 0.8])\ncum = 100 * mean.cumsum() / mean.sum()\n\n# Plot bars with error caps on the primary left y-axis\nfig, ax = plt.subplots(figsize=(7.5, 4.2))\nax.bar(cats, mean, yerr=err, capsize=4, color=\"#38bdf8\",\n       error_kw={\"ecolor\": \"#ffffff66\"})\nax2 = ax.twinx()                       # secondary y-axis\nax2.plot(cats, cum, color=\"#eab308\", marker=\"o\")\nax2.set_ylim(0, 105); ax2.set_ylabel(\"cumulative %\", color=\"#eab308\")\n\n# Label primary axis, set Pareto title, and print top-3 cumulative share\nax.set_ylabel(\"count\")\nax.set_title(\"Pareto: 80% of impact from 3 of 6 causes\", loc=\"left\")\nplt.show()\nprint(\"top3 cumulative: %.0f%%\" % cum[2])",
          "lang": "python",
          "label": "bars with error bars, sorted descending, cumulative line",
          "out": "top3 cumulative: 77%"
        },
        {
          "p": "<code>twinx()</code> adds a second y-axis — legitimate for units of different scales (count vs %), dangerous when both axes are the same unit (then one is being exaggerated). The Pareto combo — sorted bars + cumulative line — is a staple of root-cause analysis decks and a favourite 'build this from raw data' interview task."
        },
        {
          "iq": [
            {
              "q": "Grouped or stacked — which for 'compare channel mix across cities'?",
              "a": "Grouped, when comparing one channel's size across cities is the question. Stacked answers 'which city has the bigger total'; comparing non-bottom segments inside stacks is notoriously hard."
            },
            {
              "q": "Why must bar charts start at zero while line charts need not?",
              "a": "Bars encode value as LENGTH — truncating the axis breaks the encoding and exaggerates differences. Lines encode position along a scale, so a zoomed y-range is honest as long as it is labelled."
            },
            {
              "q": "When is a pie defensible, and what do you use otherwise?",
              "a": "≤ 5 categories summing to 100% with a coarse-proportion message (donut preferred, headline in the hole). Otherwise — bar chart; humans compare lengths far better than angles."
            },
            {
              "q": "What does bar_label add and where does it read its numbers from?",
              "a": "Value annotations at bar ends; it reads from ax.containers (the drawn bar groups). Adding values removes 'chart-vs-table' cross-checking in reports."
            },
            {
              "q": "When is twinx() legitimate and when is it a red flag?",
              "a": "Legitimate: two different units (count vs cumulative %, ₹ vs units). Red flag: same unit twice — a dual axis exaggerates a weak trend by rescaling; that is a persuasion trick, not analysis."
            }
          ]
        },
        {
          "hw": [
            "Build a grouped + stacked pair from a 4-city × 3-channel revenue table: grouped comparing channels, stacked with total labels on top, y starting at 0, legend without a frame.",
            "Create a Pareto chart of defect causes from raw counts: sort descending, plot bars with error bars, add the cumulative % line on twinx, and print how many causes cover 80%."
          ]
        }
      ],
      "check": [
        "A bar chart starts at 98 and compares 99 with 100. What visual cue is distorted?",
        "The length ratio",
        "The category names",
        "Lengths encode magnitudes. A zero baseline or a clearly labelled dot plot avoids exaggerating the relative difference.",
        0
      ],
      "quiz": [
        "Bar & Pie Charts",
        [
          "Bars compare magnitudes against a baseline. Pie slices divide a meaningful whole.",
          "A legend decodes visual marks. An annotation explains one specific observation or event.",
          "A residual is observed value minus prediction. Structure in residuals can reveal systematic errors."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "4": "Evaluate ['Delhi', 'Mumbai', 'Chennai'] before assigning cities. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to np.array and call it before binding online. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.array and call it before binding retail. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to np.arange and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate 0.36 before assigning w. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "13": "Call ax.bar and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call ax.bar and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call ax.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Evaluate the arguments to plt.subplots and call it before binding (fig2, ax2). Check the returned type. A function that mutates in place may return None.",
          "19": "Call ax2.bar and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Call ax2.bar and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Bind (i, tot) to each item of enumerate(online + retail). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Call ax2.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Call ax2.text and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Histograms",
      "definition": "A histogram counts observations inside intervals. Bin edges affect the visible shape.",
      "mins": 17,
      "tags": [
        "hist",
        "bins",
        "density",
        "histtype",
        "bin-width",
        "area-normalisation"
      ],
      "blocks": [
        {
          "p": "The histogram is the first chart of every dataset: how are the values spread? But bins are a design decision, and the wrong bin count manufactures trends out of noise. This lesson covers bins, density normalisation (area = 1 — the bridge to probability), and the overlap recipes EDA lives on."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "hist — counts per bin"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\nrng = np.random.default_rng(4)\ndata = rng.normal(170, 9, 1000)          # heights in cm\n\n# Plot 20-bin histogram and capture bin counts, edges, and bar patches\nfig, ax = plt.subplots(figsize=(7, 4))\nn, edges, patches = ax.hist(data, bins=20,\n                            color=\"#38bdf8\", edgecolor=\"#0a0a0a\")\n\n# Label axes, verify total bin count equals 1000, and inspect bin width\nax.set_xlabel(\"height (cm)\"); ax.set_ylabel(\"count\")\nax.set_title(\"n=%d bins | total=%d\" % (len(edges) - 1, n.sum().astype(int)),\n             loc=\"left\")\nplt.show()\nprint(\"bin edges: %.1f → %.1f, width %.2f\" % (edges[0], edges[-1], edges[1] - edges[0]))",
          "lang": "python",
          "label": "the default vs a deliberate choice",
          "out": "bin edges: 140.6 → 195.2, width 2.73"
        },
        {
          "note": {
            "t": "tip",
            "title": "hist returns the data too",
            "text": "<code>n</code> (counts per bin), <code>edges</code> (bin boundaries, len = bins+1) and <code>patches</code> (the bars as artists) come back from every call — you can colour individual bars, or compute stats without a second pass. For just numbers, <code>np.histogram(data, bins=20)</code> skips the plot."
          }
        },
        {
          "h": "Bins are a decision, not a default"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Draw 1,000 normal height samples to test bin-count sensitivity\nrng = np.random.default_rng(4)\ndata = rng.normal(170, 9, 1000)\n\n# Render 5, 20, and 100 bins side by side with shared y-axis\nfig, axs = plt.subplots(1, 3, figsize=(11, 3.2), sharey=True)\nfor ax, bins in zip(axs, [5, 20, 100]):\n    ax.hist(data, bins=bins, color=\"#22c55e\", edgecolor=\"#0a0a0a\")\n    ax.set_title(\"bins=%d\" % bins, fontsize=11)\nplt.show()\n# Compute Freedman-Diaconis automatic bin count for comparison\nprint(\"auto (FD):\", int(np.histogram_bin_edges(data, bins=\"fd\").size) - 1)",
          "lang": "python",
          "label": "same data, three stories",
          "out": "auto (FD): 22"
        },
        {
          "table": {
            "head": [
              "bins strategy",
              "Idea",
              "Use when"
            ],
            "rows": [
              [
                "<code>bins=20</code> etc.",
                "you choose the count",
                "comparing two histograms — same bins!"
              ],
              [
                "<code>bins='auto'</code> / <code>'fd'</code>",
                "Freedman–Diaconis: robust width from IQR",
                "quick honest default"
              ],
              [
                "<code>bins='sturges'</code>",
                "log₂(n)+1 — smooth for normal-ish data",
                "small samples"
              ],
              [
                "<code>bins=edges</code>",
                "your own boundaries",
                "aligned ranges, e.g. ages 0/18/35/60"
              ]
            ],
            "cap": "Comparing distributions? Freeze ONE bins choice for every histogram in the comparison, or the shapes lie to you."
          }
        },
        {
          "fig": {
            "t": "Same data, three bin counts",
            "cap": "Too few bins (5) hides the shape; a sane count (20) reveals the bell; too many (100) shows noise and gaps. The data never changed — the bins did.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"150\" y=\"36\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">bins=5</text><rect x=\"70\" y=\"210\" width=\"60\" height=\"30\" fill=\"rgba(154,154,154,.35)\" stroke=\"rgba(255,255,255,.25)\"/><rect x=\"134\" y=\"150\" width=\"60\" height=\"90\" fill=\"rgba(154,154,154,.35)\" stroke=\"rgba(255,255,255,.25)\"/><rect x=\"198\" y=\"70\" width=\"60\" height=\"170\" fill=\"rgba(154,154,154,.35)\" stroke=\"rgba(255,255,255,.25)\"/><rect x=\"262\" y=\"140\" width=\"60\" height=\"100\" fill=\"rgba(154,154,154,.35)\" stroke=\"rgba(255,255,255,.25)\"/><rect x=\"326\" y=\"200\" width=\"60\" height=\"40\" fill=\"rgba(154,154,154,.35)\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"430\" y=\"36\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">bins=20</text><rect x=\"330\" y=\"232\" width=\"26\" height=\"8\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"358\" y=\"218\" width=\"26\" height=\"22\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"386\" y=\"195\" width=\"26\" height=\"45\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"414\" y=\"160\" width=\"26\" height=\"80\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"442\" y=\"120\" width=\"26\" height=\"120\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"470\" y=\"82\" width=\"26\" height=\"158\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"498\" y=\"55\" width=\"26\" height=\"185\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"526\" y=\"44\" width=\"26\" height=\"196\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"554\" y=\"52\" width=\"26\" height=\"188\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"582\" y=\"75\" width=\"26\" height=\"165\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"610\" y=\"110\" width=\"26\" height=\"130\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"638\" y=\"145\" width=\"26\" height=\"95\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"666\" y=\"178\" width=\"26\" height=\"62\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"694\" y=\"200\" width=\"26\" height=\"40\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"722\" y=\"216\" width=\"26\" height=\"24\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"750\" y=\"226\" width=\"26\" height=\"14\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"778\" y=\"232\" width=\"26\" height=\"8\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"806\" y=\"236\" width=\"26\" height=\"4\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"834\" y=\"237\" width=\"26\" height=\"3\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><rect x=\"862\" y=\"238\" width=\"26\" height=\"2\" fill=\"rgba(34,197,94,.55)\" stroke=\"rgba(255,255,255,.2)\"/><text x=\"740\" y=\"36\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">bins=100</text><rect x=\"660\" y=\"234\" width=\"6\" height=\"6\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"668\" y=\"222\" width=\"6\" height=\"18\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"676\" y=\"200\" width=\"6\" height=\"40\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"684\" y=\"152\" width=\"6\" height=\"88\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"692\" y=\"100\" width=\"6\" height=\"140\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"700\" y=\"65\" width=\"6\" height=\"175\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"708\" y=\"50\" width=\"6\" height=\"190\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"716\" y=\"62\" width=\"6\" height=\"178\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"724\" y=\"90\" width=\"6\" height=\"150\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"732\" y=\"132\" width=\"6\" height=\"108\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"740\" y=\"170\" width=\"6\" height=\"70\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"748\" y=\"148\" width=\"6\" height=\"92\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"756\" y=\"192\" width=\"6\" height=\"48\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"764\" y=\"210\" width=\"6\" height=\"30\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"772\" y=\"188\" width=\"6\" height=\"52\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"780\" y=\"218\" width=\"6\" height=\"22\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"788\" y=\"228\" width=\"6\" height=\"12\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"796\" y=\"222\" width=\"6\" height=\"18\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"804\" y=\"234\" width=\"6\" height=\"6\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"812\" y=\"230\" width=\"6\" height=\"10\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"820\" y=\"236\" width=\"6\" height=\"4\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"828\" y=\"240\" width=\"6\" height=\"0\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"836\" y=\"232\" width=\"6\" height=\"8\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"844\" y=\"240\" width=\"6\" height=\"0\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"852\" y=\"235\" width=\"6\" height=\"5\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"860\" y=\"240\" width=\"6\" height=\"0\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"868\" y=\"237\" width=\"6\" height=\"3\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"876\" y=\"240\" width=\"6\" height=\"0\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"884\" y=\"238\" width=\"6\" height=\"2\" fill=\"rgba(251,146,60,.6)\"/><rect x=\"892\" y=\"240\" width=\"6\" height=\"0\" fill=\"rgba(251,146,60,.6)\"/><line x1=\"60\" y1=\"240\" x2=\"820\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><text x=\"430\" y=\"284\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">the story lives at the bin count where shape is stable — ~20 here (FD said 23)</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "density=True — area becomes probability"
        },
        {
          "math": "\\sum_{k} \\left(\\text{bin}_k \\times \\text{width}_k\\right) \\;=\\; 1 \\qquad \\text{(density histograms)}",
          "mcap": "With density=True the y-axis is count / (n × bin-width), so the TOTAL AREA is exactly 1 — the histogram becomes an empirical probability density and can be compared with curves (KDE, normal pdf) and across datasets with different n or bin widths."
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Sample 1,000 normal heights\nrng = np.random.default_rng(4)\ndata = rng.normal(170, 9, 1000)\n\n# Compare raw frequency counts (left) with normalized probability density (right)\nfig, axs = plt.subplots(1, 2, figsize=(10, 3.4))\naxs[0].hist(data, bins=20, color=\"#38bdf8\", edgecolor=\"#0a0a0a\")\naxs[0].set_title(\"counts\", loc=\"left\")\n# density=True scales bar heights so total histogram area integrates to 1\naxs[1].hist(data, bins=20, density=True, color=\"#a78bfa\",\n            edgecolor=\"#0a0a0a\")\naxs[1].set_title(\"density (area = 1)\", loc=\"left\")\nplt.show()\n\n# Verify numerically that sum(height * bin_width) equals 1.0\nn, edges = np.histogram(data, bins=20, density=True)\narea = float((n * np.diff(edges)).sum())\nprint(\"total area under density hist: %.4f\" % area)",
          "lang": "python",
          "label": "counts vs density on the same data",
          "out": "total area under density hist: 1.0000"
        },
        {
          "note": {
            "t": "info",
            "title": "Why ML cares about density=True",
            "text": "Model scores, log-likelihoods, calibration plots — all read better as densities. And KDE (next chapter) is defined on the same scale: a density histogram + KDE curve overlay works ONLY when the histogram is normalised to area 1. Mixing counts and density on one axis is a classic silent bug."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Overlapping histograms and the step trick"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\nrng = np.random.default_rng(8)\nctrl = rng.normal(64, 10, 400)           # control response ms\ntreat = rng.normal(58, 7, 400)           # treatment response ms\n\n# Compute shared bin edges across pooled data for an apples-to-apples overlay\nedges = np.histogram_bin_edges(np.r_[ctrl, treat], bins=25)\n\n# Overlay semi-transparent histograms for control and treatment\nfig, ax = plt.subplots(figsize=(7.2, 4))\nax.hist(ctrl, bins=edges, alpha=0.55, label=\"control\",\n        color=\"#64748b\", edgecolor=\"#0a0a0a\")\nax.hist(treat, bins=edges, alpha=0.55, label=\"treatment\",\n        color=\"#22c55e\", edgecolor=\"#0a0a0a\")\n# Mark group medians with dotted vertical reference lines\nax.axvline(np.median(ctrl), color=\"#94a3b8\", ls=\":\", lw=1.5)\nax.axvline(np.median(treat), color=\"#4ade80\", ls=\":\", lw=1.5)\n# Display legend, axis label, and median improvement\nax.legend(frameon=False)\nax.set_xlabel(\"response time (ms)\")\nplt.show()\nprint(\"median shift: %.1f ms\" % (np.median(ctrl) - np.median(treat)))",
          "lang": "python",
          "label": "two groups, one frame, no lies",
          "out": "median shift: 5.1 ms"
        },
        {
          "p": "Two rules make overlaps honest: (1) SHARED bin edges — computed from the pooled data with <code>np.histogram_bin_edges(np.r_[a, b])</code> — otherwise each group gets its own grid and the shapes are not comparable; (2) alpha ≈ 0.5 with distinct hues. <code>histtype='step'</code> (outline only) is the fallback when three or more groups fight for the same space."
        },
        {
          "iq": [
            {
              "q": "Your histogram looks bimodal with bins=100 and smooth with bins=10 — what is the truth?",
              "a": "Check intermediate counts (~20–30, or Freedman–Diaconis). Bimodality that appears only at extreme bin counts is binning noise; a shape stable across several nearby counts is real. Report the bin rule alongside the chart."
            },
            {
              "q": "What exactly changes with density=True?",
              "a": "Only the y-axis: counts become counts/(n·bin-width) so total area equals 1. Shapes, bins and edges are untouched — it is a rescaling that makes histograms comparable across sample sizes and stackable with KDE/pdf curves."
            },
            {
              "q": "How do you overlay two histograms fairly?",
              "a": "Shared bin edges from the pooled data, alpha≈0.5, distinct colours, and a legend. Same bins guarantee the bars are on the same grid; different-bin overlays compare nothing."
            },
            {
              "q": "When is histtype='step' the right call?",
              "a": "Three or more overlapping groups, or when exact cumulative shapes matter — outline-only bars stop the fills from muddying each other while keeping the shapes readable."
            },
            {
              "q": "Difference between np.histogram and ax.hist?",
              "a": "np.histogram computes (counts, edges) with no drawing; ax.hist draws AND returns the same numbers. Use the numpy form for stats/pipelines, the Axes method when a chart is the product."
            }
          ]
        },
        {
          "hw": [
            "Plot a 2,000-sample lognormal latency distribution at bins 5/25/'fd', mark p50/p95/p99 with axvline, and state which bin choice you would ship to a report — with one sentence why.",
            "Overlay two product review-score distributions with pooled bin edges and density=True, then verify both areas sum to 1 and print the median gap."
          ]
        }
      ],
      "check": [
        "Compare histograms from samples of very different sizes. What helps compare distribution shape?",
        "Shared bin edges and normalized density",
        "Independent raw counts with different bins",
        "Shared edges align intervals. Density divides by total count and bin width so area carries probability.",
        1
      ],
      "quiz": [
        "Histograms",
        [
          "Style controls emphasis through contrast, spacing and colour. Use more than hue to distinguish series.",
          "A histogram counts observations inside intervals. Bin edges affect the visible shape.",
          "A legend decodes visual marks. An annotation explains one specific observation or event."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 13,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.normal and call it before binding data. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to ax.hist and call it before binding (n, edges, patches). Check the returned type. A function that mutates in place may return None.",
          "12": "Call ax.set_ylabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Call ax.set_title and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Subplots & Grids",
      "definition": "Subplots place multiple views on a common canvas. Shared scales support comparisons.",
      "mins": 16,
      "tags": [
        "subplots",
        "gridspec",
        "sharex",
        "constrained-layout",
        "dashboard"
      ],
      "blocks": [
        {
          "p": "Real analysis compares — across variables, groups, models. One chart per page does not survive contact with that. <code>plt.subplots</code> builds the grid in one call; <code>GridSpec</code> breaks the grid when panels need unequal space. This lesson builds an EDA dashboard in ~20 lines."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "plt.subplots — the grid in one call"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Simulate four feature arrays with distinct means and scales\nrng = np.random.default_rng(10)\ncols = {\"height\": rng.normal(170, 9, 500),\n        \"weight\": rng.normal(68, 12, 500),\n        \"bmi\":    rng.normal(23, 3.4, 500),\n        \"score\":  rng.normal(62, 14, 500)}\n\n# Create a 2x2 subplot grid with independent axis scales\nfig, axs = plt.subplots(2, 2, figsize=(9, 6),\n                        sharex=False, sharey=False)\n# Iterate over flattened Axes array to plot each feature's histogram\nfor ax, (name, data) in zip(axs.flat, cols.items()):\n    ax.hist(data, bins=25, color=\"#38bdf8\", edgecolor=\"#0a0a0a\")\n    ax.set_title(name, fontsize=11, loc=\"left\")\n\n# Add figure-level title, prevent label overlap, and render\nfig.suptitle(\"Feature distributions\", fontsize=14, fontweight=\"bold\")\nfig.tight_layout()\nplt.show()\nprint(\"grid shape:\", axs.shape)",
          "lang": "python",
          "label": "2×2, shared scales, loop over axs.flat",
          "out": "grid shape: (2, 2)"
        },
        {
          "note": {
            "t": "tip",
            "title": "axs.flat turns a grid into a loop",
            "text": "<code>plt.subplots(2, 3)</code> returns a 2×3 numpy array of Axes — indexing <code>axs[1, 2]</code> works, but for uniform treatment <code>axs.flat</code> (or <code>axs.ravel()</code>) zips cleanly with any list. For a 1×N grid you get a plain array, so <code>zip(axs, ...)</code> already works."
          }
        },
        {
          "h": "sharex/sharey and the layout engines"
        },
        {
          "table": {
            "head": [
              "Knob",
              "What it does",
              "When"
            ],
            "rows": [
              [
                "<code>sharex=True</code>",
                "one x-scale + hidden duplicate ticks",
                "aligned time panels, stacked shares"
              ],
              [
                "<code>sharey=True</code>",
                "one y-scale across panels",
                "comparing distributions fairly"
              ],
              [
                "<code>fig.tight_layout()</code>",
                "quick spacing fix after the fact",
                "fast notebooks"
              ],
              [
                "<code>constrained_layout=True</code>",
                "layout engine handles suptitle/colorbars",
                "production figures (preferred)"
              ],
              [
                "<code>gridspec_kw</code>",
                "pass GridSpec options inline",
                "unequal panel sizes in one call"
              ]
            ],
            "cap": "constrained_layout beats tight_layout when a figure also holds suptitles, colorbars or legends outside axes — it solves for them together."
          }
        },
        {
          "fig": {
            "t": "GridSpec — panels with unequal weight",
            "cap": "width_ratios give the histogram 2 units vs 1 for the box panel; a spanning bottom row uses the full width. The grid is the design.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"40\" width=\"470\" height=\"110\" rx=\"8\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.5)\"/><rect x=\"550\" y=\"40\" width=\"250\" height=\"110\" rx=\"8\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.5)\"/><rect x=\"60\" y=\"165\" width=\"740\" height=\"115\" rx=\"8\" fill=\"rgba(234,179,8,.06)\" stroke=\"rgba(234,179,8,.5)\"/><text x=\"295\" y=\"102\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">ax_hist (width 2)</text><text x=\"675\" y=\"102\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">ax_box (width 1)</text><text x=\"430\" y=\"230\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"12\" font-weight=\"700\">ax_scatter (row span = 2 columns)</text><text x=\"430\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">gs = GridSpec(2, 2, width_ratios=[2, 1]) · ax_scatter = fig.add_subplot(gs[1, :])</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "GridSpec — when the grid must break"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport matplotlib.gridspec as gridspec\nimport numpy as np\n\n# Generate correlated 2D synthetic features\nrng = np.random.default_rng(15)\nx = rng.normal(0, 1, 600)\ny = 0.6 * x + rng.normal(0, 1, 600)\n\n# Configure asymmetric 2x2 GridSpec with width ratios [2, 1] and height ratios [1, 2]\nfig = plt.figure(figsize=(8.5, 6.5), constrained_layout=True)\ngs = gridspec.GridSpec(2, 2, figure=fig, width_ratios=[2, 1],\n                       height_ratios=[1, 2])\n\n# Place histogram, boxplot, and full-width scatter across GridSpec cells\nax_hist = fig.add_subplot(gs[0, 0])\nax_box  = fig.add_subplot(gs[0, 1])\nax_sc   = fig.add_subplot(gs[1, :])\n\n# Populate each panel with its corresponding plot type\nax_hist.hist(x, bins=30, color=\"#38bdf8\", edgecolor=\"#0a0a0a\")\nax_box.boxplot(y, vert=True, tick_labels=[\"y\"])\nax_sc.scatter(x, y, s=14, alpha=0.55, color=\"#eab308\")\nax_sc.set_xlabel(\"x\"); ax_sc.set_ylabel(\"y\")\n\n# Add figure title and inspect total Axes count\nfig.suptitle(\"joint view: marginal + scatter\", fontweight=\"bold\")\nplt.show()\nprint(\"panels on figure:\", len(fig.axes))",
          "lang": "python",
          "label": "wide histogram + narrow box + full-width scatter",
          "out": "panels on figure: 3"
        },
        {
          "p": "This 'marginals + joint' layout is the hand-rolled version of seaborn's <code>jointplot</code> — worth knowing because GridSpec generalises to any dashboard: price vs demand with a month sidebar, ROC curves with a confusion-matrix panel, and so on. <code>gs[row, col]</code> slices accept spans (<code>gs[1, :]</code> = whole bottom row) exactly like numpy indexing."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Inset axes and per-panel styling at scale"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Construct an exponentially damped sine wave over t in [0, 10]\nrng = np.random.default_rng(19)\nt = np.linspace(0, 10, 800)\nsig = np.sin(3 * t) * np.exp(-t / 5)\n\n# Plot full-range signal on the primary Axes\nfig, ax = plt.subplots(figsize=(7.5, 4), constrained_layout=True)\nax.plot(t, sig, color=\"#38bdf8\")\nax.set_title(\"signal with zoom inset\", loc=\"left\")\n\naxins = ax.inset_axes([0.62, 0.55, 0.34, 0.4])   # x, y, w, h (axes coords)\naxins.plot(t, sig, color=\"#fb7185\")\n# Restrict inset limits to t in [4, 6] and draw zoom connector lines\naxins.set_xlim(4, 6); axins.set_ylim(-0.5, 0.5)\naxins.tick_params(labelsize=7)\nax.indicate_inset_zoom(axins, edgecolor=\"#fb7185\")\nplt.show()\nprint(\"inset zooms to t=%.0f..%.0f\" % tuple(axins.get_xlim()))",
          "lang": "python",
          "label": "zoom inset + a styling helper for every panel",
          "out": "inset zooms to t=4..6"
        },
        {
          "p": "Insets answer 'show me the detail' inside the same canvas — the zoom box + connector lines are automatic with <code>indicate_inset_zoom</code>. At dashboard scale, the pattern that keeps code sane: a <code>style(ax)</code> helper called in the loop over <code>axs.flat</code>, and one data-dict driving the whole grid — the figure becomes config, not 40 copy-pasted lines."
        },
        {
          "iq": [
            {
              "q": "plt.subplots(2, 3) returns what — and how do you loop it?",
              "a": "A (2, 3) numpy array of Axes (and the Figure). Loop with <code>for ax in axs.flat</code>, or index axs[row, col] directly; flatten for uniform styling, index when panels differ."
            },
            {
              "q": "When does tight_layout fail and constrained_layout succeed?",
              "a": "With suptitles, out-of-axes legends and colorbars: tight_layout solves only axes spacing and overlaps them; constrained_layout solves the whole figure including those artists. Prefer constrained_layout for anything nontrivial."
            },
            {
              "q": "How do you make one panel span two grid cells?",
              "a": "Slice the GridSpec: gs[1, :] spans the full bottom row; gs[:, 1] the full right column; gs[0:2, 0] both rows of the first column — numpy-style slicing on the grid."
            },
            {
              "q": "What do sharex=True/False change in a stacked time-series dashboard?",
              "a": "True aligns x-scales and suppresses duplicate tick labels, so stacked panels read as one timeline. False (default) lets each panel auto-scale — right when panels show different variables with different ranges."
            },
            {
              "q": "Difference between inset_axes and a second subplot for a zoom?",
              "a": "inset_axes lives INSIDE the parent Axes (data-region coordinates) and pairs with indicate_inset_zoom for the connector box — ideal for detail-on-detail. A separate subplot is independent — right when the zoom deserves its own title/space."
            }
          ]
        },
        {
          "hw": [
            "Build a 2×3 EDA grid for six numeric columns: histograms with shared y, one style helper for all panels, suptitle, constrained_layout — then save at dpi=150 and verify no titles overlap.",
            "Recreate the marginal+scatter GridSpec figure for a dataset of your own, adding a horizontal boxplot (vert=False) in the side panel and an inset zoom in the scatter."
          ]
        }
      ],
      "check": [
        "Two panels show the same quantity with different automatic limits. What aids direct magnitude comparison?",
        "Share the y scale",
        "Hide both y axes",
        "Shared limits make the same vertical distance represent the same change in both panels.",
        0
      ],
      "quiz": [
        "Subplots & Grids",
        [
          "A figure contains plotting areas, each with axes that map data coordinates to visual positions.",
          "Subplots place multiple views on a common canvas. Shared scales support comparisons.",
          "A scatter plot shows paired observations. Bubble area can encode a third quantity."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 5,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate {'height': rng.normal(170, 9, 500), 'weight': rng.normal(68, 12… before assigning cols. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to plt.subplots and call it before binding (fig, axs). Check the returned type. A function that mutates in place may return None.",
          "14": "Bind (ax, (name, data)) to each item of zip(axs.flat, cols.items()). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "19": "Call fig.suptitle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Call fig.tight_layout and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Call ax.hist and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call ax.set_title and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Styling & Colors",
      "definition": "Style controls emphasis through contrast, spacing and colour. Use more than hue to distinguish series.",
      "mins": 15,
      "tags": [
        "style",
        "rcparams",
        "colormap",
        "despine",
        "dark-theme",
        "colorblind"
      ],
      "blocks": [
        {
          "p": "Styling is not decoration — it is readability engineering. matplotlib ships full themes (<code>plt.style</code>), a global config (<code>rcParams</code>), and perceptual colour systems. Twenty minutes here buys you charts that look like a product instead of a homework, including one that matches THIS book's dark theme."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "plt.style — one line, whole theme"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# List selected built-in matplotlib style sheets available locally\nprint([s for s in plt.style.available\n       if s in (\"ggplot\", \"seaborn-v0_8-whitegrid\",\n                \"dark_background\", \"bmh\", \"fivethirtyeight\")])\n\nplt.style.use(\"ggplot\")            # set ONCE at the top of the script\n# Draw a quick line plot under the active ggplot theme\nfig, ax = plt.subplots(figsize=(6.5, 3.8))\nax.plot([1, 2, 3, 4], [10, 24, 18, 35], marker=\"o\")\nax.set_title(\"same data, ggplot theme\", loc=\"left\")\nplt.show()\n\nplt.style.use(\"default\")           # restore\nprint(\"style reset\")",
          "lang": "python",
          "label": "theme before data",
          "out": "['bmh', 'dark_background', 'fivethirtyeight', 'ggplot', 'seaborn-v0_8-whitegrid']\nstyle reset"
        },
        {
          "table": {
            "head": [
              "Style",
              "Personality",
              "Reach for it when"
            ],
            "rows": [
              [
                "<code>seaborn-v0_8-whitegrid</code>",
                "clean, light grid",
                "reports and business dashboards"
              ],
              [
                "<code>ggplot</code>",
                "thick grey grid, R-flavoured",
                "EDA with many panels"
              ],
              [
                "<code>dark_background</code>",
                "black canvas, light text",
                "dark-mode products — like this book"
              ],
              [
                "<code>bmh</code>",
                "beautiful, handmade feel",
                "blog posts"
              ],
              [
                "<code>fivethirtyeight</code>",
                "bold, newsy",
                "opinion charts"
              ]
            ],
            "cap": "Styles stack: plt.style.use(['dark_background', 'seaborn-v0_8-whitegrid']) merges them — dark canvas with a subtle grid."
          }
        },
        {
          "note": {
            "t": "tip",
            "title": "Style is process-global — scope it",
            "text": "<code>plt.style.use</code> mutates rcParams for EVERYTHING after it. For one dark figure inside a light notebook use the context manager: <code>with plt.style.context('dark_background'): ...</code> — settings revert automatically, zero leakage into other charts."
          }
        },
        {
          "h": "rcParams — the fine knobs"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Override global rcParams for a consistent dark-mode chart baseline\nplt.rcParams.update({\n    \"figure.facecolor\": \"#0a0a0a\",     # this book's black\n    \"axes.facecolor\":   \"#0a0a0a\",\n    \"axes.edgecolor\":   \"#555555\",\n    \"axes.labelcolor\":  \"#e8e8e8\",\n    \"text.color\":       \"#e8e8e8\",\n    \"xtick.color\":      \"#999999\",\n    \"ytick.color\":      \"#999999\",\n    \"grid.color\":       \"#222222\",\n    \"font.size\":        11.5,\n    \"axes.titlesize\":   13,\n})\n# Plot sample series using the updated dark rcParams\nfig, ax = plt.subplots(figsize=(6.5, 3.6))\nax.plot([1, 2, 3, 4], [12, 28, 22, 40], marker=\"o\", color=\"#38bdf8\")\n# Title, show grid, render, and restore default rcParams afterward\nax.set_title(\"dark-theme chart\", loc=\"left\")\nax.grid(alpha=0.6)\nplt.show()\nplt.rcParams.update(plt.rcParamsDefault)   # hand back the defaults\nprint(\"rcParams restored\")",
          "lang": "python",
          "label": "a project's font/size/colour baseline",
          "out": "rcParams restored"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Colormaps — sequential, diverging, qualitative"
        },
        {
          "fig": {
            "t": "The three colormap families",
            "cap": "Sequential = one ordered quantity (viridis, Blues). Diverging = values around a meaningful centre (coolwarm). Qualitative = unordered categories (tab10, Set2).",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"120\" y=\"40\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">sequential · viridis</text><rect x=\"34\" y=\"52\" width=\"18\" height=\"26\" fill=\"#440154\"/><rect x=\"53\" y=\"52\" width=\"18\" height=\"26\" fill=\"#46327e\"/><rect x=\"72\" y=\"52\" width=\"18\" height=\"26\" fill=\"#365c8d\"/><rect x=\"91\" y=\"52\" width=\"18\" height=\"26\" fill=\"#277f8e\"/><rect x=\"110\" y=\"52\" width=\"18\" height=\"26\" fill=\"#1fa187\"/><rect x=\"129\" y=\"52\" width=\"18\" height=\"26\" fill=\"#4ac16d\"/><rect x=\"148\" y=\"52\" width=\"18\" height=\"26\" fill=\"#a0da39\"/><rect x=\"167\" y=\"52\" width=\"18\" height=\"26\" fill=\"#fde725\"/><text x=\"450\" y=\"40\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">diverging · coolwarm</text><rect x=\"330\" y=\"52\" width=\"18\" height=\"26\" fill=\"#3b4cc0\"/><rect x=\"349\" y=\"52\" width=\"18\" height=\"26\" fill=\"#6e94ea\"/><rect x=\"368\" y=\"52\" width=\"18\" height=\"26\" fill=\"#a3c4ef\"/><rect x=\"387\" y=\"52\" width=\"18\" height=\"26\" fill=\"#dcdded\"/><rect x=\"406\" y=\"52\" width=\"18\" height=\"26\" fill=\"#f7b89a\"/><rect x=\"425\" y=\"52\" width=\"18\" height=\"26\" fill=\"#e9886b\"/><rect x=\"444\" y=\"52\" width=\"18\" height=\"26\" fill=\"#c13542\"/><text x=\"740\" y=\"40\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">qualitative · tab10</text><rect x=\"646\" y=\"52\" width=\"18\" height=\"26\" fill=\"#1f77b4\"/><rect x=\"665\" y=\"52\" width=\"18\" height=\"26\" fill=\"#ff7f0e\"/><rect x=\"684\" y=\"52\" width=\"18\" height=\"26\" fill=\"#2ca02c\"/><rect x=\"703\" y=\"52\" width=\"18\" height=\"26\" fill=\"#d62728\"/><rect x=\"722\" y=\"52\" width=\"18\" height=\"26\" fill=\"#9467bd\"/><rect x=\"741\" y=\"52\" width=\"18\" height=\"26\" fill=\"#8c564b\"/><rect x=\"760\" y=\"52\" width=\"18\" height=\"26\" fill=\"#e377c2\"/><text x=\"430\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">rule: ordered data → sequential or diverging · categories → qualitative · never jet/rainbow</text><rect x=\"80\" y=\"170\" width=\"700\" height=\"1.2\" fill=\"rgba(255,255,255,.18)\"/><text x=\"120\" y=\"205\" fill=\"#9a9a9a\" font-size=\"11.5\">viridis: perceptually uniform + colour-blind safe (matplotlib default since v2.0)</text><text x=\"120\" y=\"232\" fill=\"#9a9a9a\" font-size=\"11.5\">diverging needs a real midpoint — set vmin/vmax symmetric or center=0</text><text x=\"120\" y=\"259\" fill=\"#9a9a9a\" font-size=\"11.5\">≥ 8 categories? stop recolouring — facet or label directly instead</text></svg>"
          }
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Inspect sequential, diverging, and qualitative colormaps at midpoint 0.5\nfor name in (\"viridis\", \"coolwarm\", \"tab10\"):\n    cm = plt.get_cmap(name)\n    r, g, b = cm(0.5)[:3]\n    print(\"%-9s colours: %d | 0.5 → (%.2f, %.2f, %.2f)\" %\n          (name, cm.N, r, g, b))\n\n# Note that viridis is perceptually uniform across luminance\nprint(\"viridis is 'perceptual':\", \"yes\")",
          "lang": "python",
          "label": "get_cmap sanity checks",
          "out": "viridis   colours: 256 | 0.5 → (0.13, 0.57, 0.55)\ncoolwarm  colours: 256 | 0.5 → (0.87, 0.86, 0.86)\ntab10     colours: 10 | 0.5 → (0.55, 0.34, 0.29)\nviridis is 'perceptual': yes"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Despining, direct labelling and the accessibility pass"
        },
        {
          "code": "import matplotlib.pyplot as plt\n\n# Plot two annual quarterly trajectories with shared markers\nfig, ax = plt.subplots(figsize=(6.8, 3.8))\nx = [\"Q1\", \"Q2\", \"Q3\", \"Q4\"]\nfor yv, c, lbl in ([22, \"#38bdf8\", \"2025\"], [31, \"#22c55e\", \"2026\"]):\n    ax.plot(x, [yv, yv + 6, yv + 4, yv + 10], marker=\"o\",\n            color=c, label=lbl)\n\nax.spines[[\"top\", \"right\"]].set_visible(False)   # multi-key spine select\nax.grid(axis=\"y\", alpha=0.25)\n# Annotate the final 2026 data point and place frameless legend\nax.annotate(\"2026 ends at 41\", xy=(3, 41), xytext=(1.7, 44),\n            arrowprops={\"arrowstyle\": \"->\", \"color\": \"#999999\"})\nax.legend(frameon=False, loc=\"upper left\")\nplt.show()\nprint(\"visible spines:\", [k for k, v in ax.spines.items() if v.get_visible()])",
          "lang": "python",
          "label": "the senior polish, in eight lines",
          "out": "visible spines: ['left', 'bottom']"
        },
        {
          "p": "The accessibility pass in one breath: (1) prefer viridis-class cmaps (colour-blind safe); (2) never encode information in colour ALONE — add markers, linestyles or direct text labels; (3) check contrast on dark themes (grey-on-black text fails); (4) as a last filter, <code>plt.style.use('grayscale')</code> — if the chart still reads in grey, the design is honest."
        },
        {
          "iq": [
            {
              "q": "Difference between plt.style.use and rcParams.update?",
              "a": "style.use loads a curated theme wholesale (and stacks with a list); rcParams.update sets individual knobs. A professional baseline: one rcParams dict per project, styles only for temporary contexts via plt.style.context."
            },
            {
              "q": "Which colormap family for a −1→1 correlation heatmap and why?",
              "a": "Diverging (coolwarm/RdBu) centred at 0 — the meaningful midpoint gets neutral colour and both extremes stay equally visible; set center or symmetric vmin/vmax explicitly."
            },
            {
              "q": "Why did matplotlib retire jet as the default?",
              "a": "jet is not perceptually uniform: equal data steps look wildly unequal and its luminance banding draws false boundaries. viridis (default since 2.0) is uniform and colour-blind safe."
            },
            {
              "q": "Your chart uses red/green for good/bad — who does this exclude and what is the fix?",
              "a": "~8% of men (deuteranopia) cannot separate them. Fix: pair colour with a second channel — markers, line styles, or direct labels — and prefer colour-blind-safe pairs (blue/orange) for two-class charts."
            },
            {
              "q": "What does plt.style.context do that use cannot?",
              "a": "It scopes the theme to a with-block and restores rcParams automatically — dark figure inside a light notebook without global side effects. use() is global until you manually revert."
            }
          ]
        },
        {
          "hw": [
            "Build a dark_background version of a 4-panel EDA grid using plt.style.context (no global leakage), with a project rcParams dict for fonts and grid colours — verify rcParamsDefault afterwards.",
            "Take any two-variable chart you made earlier and run the accessibility pass: colour-blind-safe cmap, markers added, direct labels for the two series, grayscale style self-test."
          ]
        }
      ],
      "check": [
        "A plot must survive grayscale printing. Which encoding helps?",
        "Different line styles and markers",
        "Two hues with equal lightness",
        "Redundant shape cues remain visible when hue information disappears.",
        0
      ],
      "quiz": [
        "Styling & Colors",
        [
          "A scatter plot shows paired observations. Bubble area can encode a third quantity.",
          "Style controls emphasis through contrast, spacing and colour. Use more than hue to distinguish series.",
          "A histogram counts observations inside intervals. Bin edges affect the visible shape."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 9,
        "guide": {
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Call plt.style.use and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "10": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call ax.set_title and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call plt.style.use and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Legends & Annotations",
      "definition": "A legend decodes visual marks. An annotation explains one specific observation or event.",
      "mins": 15,
      "tags": [
        "legend",
        "annotate",
        "axvline",
        "axhspan",
        "direct-labeling"
      ],
      "blocks": [
        {
          "p": "A chart without context is a Rorschach test. Legends name the series; annotations explain the moment. The senior habit is direct labelling — text where the line ends — with legends as backup, and arrows only when words alone cannot point."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "legend — placement is a decision"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Plot weekly sessions and signups on a single Axes\nx = np.arange(1, 7)\nfig, ax = plt.subplots(figsize=(7, 4))\nax.plot(x, [12, 19, 15, 26, 31, 28], marker=\"o\", label=\"sessions\")\nax.plot(x, [8, 11, 9, 17, 22, 19], marker=\"s\", label=\"signups\")\n\n# Demonstrate updating legend placement (each call replaces the previous)\nax.legend(loc=\"upper left\", ncols=1, frameon=False)\nax.legend(loc=\"upper left\", frameon=False)   # final call wins\nax.set_xlabel(\"week\")\n\n# outside the axes (right side):\nax.legend(loc=\"center left\", bbox_to_anchor=(1.02, 0.5),\n          frameon=False)\n# Render plot and read back active legend entry labels\nplt.show()\nprint(\"labels:\", [t.get_text() for t in ax.get_legend().get_texts()])",
          "lang": "python",
          "label": "loc, ncols, frameon and the outside slot",
          "out": "labels: ['sessions', 'signups']"
        },
        {
          "note": {
            "t": "tip",
            "title": "loc vocabulary",
            "text": "Combos of upper/center/lower × left/center/right (plus <code>'best'</code>). With <code>bbox_to_anchor=(x, y)</code> the legend detaches: (1.02, 0.5) parks it right of the Axes, (0.5, -0.15) below — pair with constrained_layout so the figure grows to fit it. <code>ncols=2</code> flattens long legend walls."
          }
        },
        {
          "h": "annotate — the arrow that explains"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Evaluate damped oscillation y = exp(-x/3) * sin(3x)\nx = np.linspace(0, 10, 200)\ny = np.exp(-x / 3) * np.sin(3 * x)\n\nfig, ax = plt.subplots(figsize=(7.4, 4))\nax.plot(x, y, color=\"#38bdf8\", lw=2)\n\n# Locate global peak index and annotate it with a curved arrow\npeak_i = int(np.argmax(y))\nax.annotate(\"peak %.2f at t=%.1f\" % (y[peak_i], x[peak_i]),\n            xy=(x[peak_i], y[peak_i]),          # the data point\n            xytext=(x[peak_i] + 1.6, y[peak_i] + 0.18),  # the text\n            arrowprops={\"arrowstyle\": \"->\", \"color\": \"#999999\",\n                        \"connectionstyle\": \"arc3,rad=.25\"},\n            fontsize=10.5)\n\n# Add zero baseline, left-aligned title, and print peak amplitude\nax.axhline(0, color=\"#888888\", lw=0.8)\nax.set_title(\"damped oscillation\", loc=\"left\")\nplt.show()\nprint(\"peak value %.3f\" % y[peak_i])",
          "lang": "python",
          "label": "point, text, arrow — one call",
          "out": "peak value 0.844"
        },
        {
          "fig": {
            "t": "Annotation anatomy — xy vs xytext",
            "cap": "xy is in DATA coordinates (the point being described); xytext is where the words go; arrowprops draws the bridge. connectionstyle curves the arrow when space is tight.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"80\" y1=\"250\" x2=\"800\" y2=\"250\" stroke=\"rgba(255,255,255,.3)\"/><polyline points=\"90,120 180,60 270,160 380,205 490,150 600,235 700,180\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><circle cx=\"180\" cy=\"60\" r=\"6\" fill=\"#fb923c\"/><text x=\"440\" y=\"70\" fill=\"#22c55e\" font-size=\"12\">xytext → the words live here</text><path d=\"M436,78 C 360,95 300,80 195,64\" fill=\"none\" stroke=\"#9a9a9a\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"60\" y=\"46\" fill=\"#fb923c\" font-size=\"12\">xy → the point</text><text x=\"430\" y=\"284\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">ax.annotate(txt, xy=..., xytext=..., arrowprops={...}) · textcoords defaults to xy&#39;s data coords</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Reference lines and shaded regions"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Simulate 60 days of drifting p95 latency\nrng = np.random.default_rng(23)\nt = np.arange(60)\nmetric = 44 + 0.45 * t + rng.normal(0, 3, 60)\n\n# Plot latency time series\nfig, ax = plt.subplots(figsize=(7.6, 4))\nax.plot(t, metric, color=\"#38bdf8\", lw=1.8)\n\nax.axhline(70, color=\"#eab308\", ls=\"--\", lw=1.4)     # SLO target\nax.axhspan(70, 90, color=\"#eab308\", alpha=0.08)      # 'above SLO' band\nax.axvline(30, color=\"#fb7185\", ls=\":\", lw=1.4)      # deploy day\n# Place direct text labels near the deploy line and SLO threshold\nax.text(30.5, 42, \"deploy v2\", color=\"#fb7185\", fontsize=10)\nax.text(2, 71.5, \"SLO = 70\", color=\"#eab308\", fontsize=10)\n\nax.set_xlabel(\"days\"); ax.set_ylabel(\"latency p95 (ms)\")\nplt.show()\nprint(\"breach days:\", int((metric > 70).sum()))",
          "lang": "python",
          "label": "axvline / axhline / axhspan — the analyst's markup",
          "out": "breach days: 3"
        },
        {
          "p": "This markup grammar — target line, danger band, event marker with a label — turns a time series into a story: 'the deploy at day 30 was clean, but the upward trend finally crossed the SLO at day 57 — and the shaded band makes those 3 breach days impossible to miss'. It is the same visual language incident reports and A/B dashboards use, and it costs four lines."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Direct labelling — kill the legend when you can"
        },
        {
          "code": "import matplotlib.pyplot as plt\nimport numpy as np\n\n# Simulate two 10-week campaign growth trajectories\nx = np.arange(10)\nrng = np.random.default_rng(27)\na = 20 + 3.2 * x + rng.normal(0, 1.5, 10)\nb = 20 + 1.4 * x + rng.normal(0, 1.5, 10)\n\n# Plot each campaign and attach a direct label at the final point\nfig, ax = plt.subplots(figsize=(7.4, 4))\nfor series, c, name in ((a, \"#38bdf8\", \"campaign A\"),\n                        (b, \"#fb923c\", \"campaign B\")):\n    ax.plot(x, series, color=c, lw=2)\n    ax.text(x[-1] + 0.15, series[-1], name, color=c,\n            va=\"center\", fontsize=11, fontweight=\"bold\")\n\nax.set_xlim(0, 12.5)                       # room for the end labels\n# Label axes, title the figure, and report the final-week gap\nax.set_xlabel(\"week\"); ax.set_ylabel(\"installs (k)\")\nax.set_title(\"direct labels > legends\", loc=\"left\")\nplt.show()\nprint(\"final gap: %.1f k\" % (a[-1] - b[-1]))",
          "lang": "python",
          "label": "label at line end + smart annotations",
          "out": "final gap: 16.2 k"
        },
        {
          "note": {
            "t": "info",
            "title": "When a legend still wins",
            "text": "Many series with similar endpoints (they collide at the right edge), or series identified by categorical hues the reader must match repeatedly — use a legend, ncols=2, no frame. Direct labelling shines for 2–5 series with separated endpoints; mixing both is fine, but not for the same series."
          }
        },
        {
          "iq": [
            {
              "q": "xy vs xytext in annotate — coordinate systems and the classic mistake?",
              "a": "xy is the data point described (data coords); xytext is where the text sits (also data coords by default, or textcoords='axes fraction'). Classic mistake: both set to the same point — the arrow has zero length and the text covers the data."
            },
            {
              "q": "How do you place a legend outside the plot area and keep it visible?",
              "a": "bbox_to_anchor=(1.02, 0.5), loc='center left', and constrained_layout=True so the figure expands; without a layout engine it gets clipped on savefig."
            },
            {
              "q": "Difference between axvline and axhspan, and when do you reach for each?",
              "a": "axvline/axhline mark a single threshold (event, target); axhspan/axvspan shade an INTERVAL (danger zone, winner period). Lines annotate instants, spans annotate ranges — dashboards use both."
            },
            {
              "q": "What is direct labelling and when does it beat a legend?",
              "a": "Naming each series with text at its endpoint (ax.text at x[-1]+pad). 2–5 series with separated endpoints read instantly — no eye travel to a legend box. Legends win when endpoints collide or series are many."
            },
            {
              "q": "Why annotate peaks programmatically instead of hard-coding coordinates?",
              "a": "argmax/argmin find the point in DATA — the annotation then follows any data update (rerun, new sample) without hand-editing. Hard-coded annotation coordinates are the first thing to silently break in a report pipeline."
            }
          ]
        },
        {
          "hw": [
            "Chart a metric time series with an SLO axhline, danger axhspan, deploy axvline with label, and a programmatic annotate on the maximum breach — labels from data, not hardcoded.",
            "Rebuild a two-series comparison with direct end labels (x-limits padded, bold series names) and add an annotate arrow to the crossover week found with np.argmax(np.where(a > b)[0])."
          ]
        }
      ],
      "check": [
        "An annotation should point to a peak but its label should stay a fixed distance away on zoom. What units suit the offset?",
        "Points",
        "Data units",
        "Anchor the arrow in data coordinates and use offset points for the text. Screen spacing stays predictable.",
        1
      ],
      "quiz": [
        "Legends & Annotations",
        [
          "A legend decodes visual marks. An annotation explains one specific observation or event.",
          "A line connects ordered observations. Changing the order changes the story it tells.",
          "Bars compare magnitudes against a baseline. Pie slices divide a meaningful whole."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to np.arange and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "6": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call ax.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call ax.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call ax.set_xlabel and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call ax.legend and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Call plt.show and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Expose drift with a residual plot",
      "definition": "A residual is observed value minus prediction. Structure in residuals can reveal systematic errors.",
      "blocks": [
        {
          "p": "A demand model looks unbiased because its average error is zero. Plot residuals in time order to see whether a single summary hides a change in behaviour. Define residual as actual minus predicted, so positive points mean demand was underestimated."
        },
        {
          "flow": [
            [
              "Actuals",
              "8, 9, 10, 11, 12"
            ],
            [
              "Forecast",
              "Always 10"
            ],
            [
              "Subtract",
              "−2, −1, 0, 1, 2"
            ],
            [
              "Inspect",
              "Sign flips at day 3"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The first two days are overpredicted by an average of 1.5. The last two are underpredicted by 1.5. Opposite errors cancel in the mean while MAE remains 1.2 units. A horizontal zero reference gives each point a direction and distance."
        },
        {
          "sim": "matplotlib"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "matplotlib"
        },
        {
          "code": "import matplotlib\n# Select non-interactive Agg backend so PNG export works headlessly\nmatplotlib.use(\"Agg\")\nimport matplotlib.pyplot as plt\nfrom statistics import mean\n# Compute residuals (actual - constant forecast of 10) across 5 days\nactual = [8,9,10,11,12]\nresid = [y - 10 for y in actual]\n# Plot residuals with a dashed zero-error reference line\nfig, ax = plt.subplots(figsize=(6, 3))\nax.axhline(0, color=\"gray\", linestyle=\"--\")\nax.plot(range(1,6), resid, \"o-\", color=\"#087873\")\n# Label axes, adjust layout, save PNG, and close figure handle\nax.set(xlabel=\"Day\", ylabel=\"Actual − forecast (units)\",\n       title=\"Demand residuals cross zero\")\nfig.tight_layout()\nfig.savefig(\"residuals.png\", dpi=150)\nplt.close(fig)\n# Verify zero mean bias despite linear drift and report MAE\nassert mean(resid) == 0\nprint(\"MAE\", mean(map(abs, resid)), \"units\")",
          "lang": "python",
          "label": "lab_matplotlib.py",
          "out": "MAE 1.2 units"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "A run of same-sign residuals is a clue. Compare residuals by time, predicted magnitude and segment. A fan shape suggests changing spread, while a consistent bend suggests missing structure. Five curated points illustrate a pattern, they cannot establish a persistent drift process."
        },
        {
          "task": "Reverse the actuals. Which statistics stay fixed and which diagnostic changes?",
          "solution": "The mean and MAE stay at zero and 1.2 respectively. The slope of the time plot reverses. A histogram alone cannot show which error occurred first."
        },
        {
          "bridge": "supervised:0",
          "name": "Linear Regression",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "Matplotlib",
        "residual analysis",
        "signed error"
      ],
      "check": [
        "At day five, should the model have predicted higher or lower?",
        "Higher",
        "Lower",
        "Actual demand was 12 and the forecast was 10, giving a positive residual of two.",
        0
      ],
      "quiz": [
        "Expose drift with a residual plot",
        [
          "A histogram counts observations inside intervals. Bin edges affect the visible shape.",
          "Bars compare magnitudes against a baseline. Pie slices divide a meaningful whole.",
          "A residual is observed value minus prediction. Structure in residuals can reveal systematic errors."
        ],
        2
      ],
      "transfer": [
        "A plot changes from 96 to 98 with y limits 95 to 100. What percent of chart height does the change occupy?",
        "Divide the change by the displayed range.",
        40.0,
        "2 / 5 = 40%. Label the zoom. A zero-based companion view and raw counts help the reader judge materiality."
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "2": "Call matplotlib.use and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate [8, 9, 10, 11, 12] before assigning actual. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Build resid by iterating over actual. Follow one retained item through each filter and into the output.",
          "9": "Evaluate the arguments to plt.subplots and call it before binding (fig, ax). Check the returned type. A function that mutates in place may return None.",
          "10": "Call ax.axhline and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call ax.plot and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Call ax.set and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call fig.tight_layout and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call fig.savefig and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Call plt.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "The invariant is mean(resid) == 0. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
