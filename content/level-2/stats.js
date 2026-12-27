registerChapter({
  "id": "stats",
  "icon": "📈",
  "level": "L2",
  "name": "Statistics",
  "desc": "ML is applied statistics — master the distributions and testing ideas interviewers probe.",
  "intro": [
    "Statistics helps decide what a sample can tell us. Two runs at 80% accuracy carry different uncertainty if one used 10 examples and one used 10,000.",
    "For a model comparison, evaluate both versions on the same examples. Report the difference and its uncertainty.",
    "paired difference = mean(score_B − score_A)"
  ],
  "synopsis": "Estimate uncertainty, test hypotheses and design credible experiments.",
  "lessons": [
    {
      "title": "Descriptive Stats",
      "definition": "Descriptive statistics summarize the observed centre, spread and shape of data.",
      "mins": 19,
      "tags": [
        "mean",
        "median",
        "variance",
        "iqr",
        "skew",
        "windows-setup"
      ],
      "blocks": [
        {
          "p": "ML is applied statistics wearing a GPU. Before any model runs, you describe, summarise and sanity-check data — that is <b>descriptive statistics</b>. This lesson also sets up your full math environment on Windows, so do it first in this chapter."
        },
        {
          "code": "# 1) Install Python 3.15 (current stable as of December 2026)\nwinget install --id Python.Python.3.15 --exact\n\n# 2) Verify the py launcher picks it up\npy --version                      # Python 3.15.3\n\n# 3) Create a project folder + virtual environment\ncd $HOME\\Projects\nmkdir ml-math; cd ml-math\npy -3.15 -m venv .venv\n# Activate the virtual environment in the current PowerShell session\n.\\.venv\\Scripts\\Activate.ps1      # (venv) appears in your prompt\n\n# 4) Install the full math stack — Dec 2026 versions\npy -m pip install -U pip\npy -m pip install numpy scipy pandas statsmodels sympy matplotlib jupyterlab\n\n# 5) Confirm the stack imports and print versions\npy -c \"import numpy,scipy,pandas,statsmodels; print(numpy.__version__, scipy.__version__, pandas.__version__)\"",
          "lang": "powershell",
          "label": "one-time setup · PowerShell (Windows)"
        },
        {
          "note": {
            "t": "win",
            "title": "If Activate.ps1 is blocked",
            "text": "PowerShell blocks scripts by default. Run <code>Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser</code> once, press <code>Y</code>, and venv activation works forever. To exit the venv, run <code>deactivate</code> or close the terminal."
          }
        },
        {
          "p": "One dataset, three kinds of answers: <b>where is the middle</b> (centre), <b>how spread out is it</b> (dispersion), and <b>is the shape weird</b> (skew/tails). Every EDA notebook and every 'give me a quick feel for the data' interview answer lives on these three."
        },
        {
          "fig": {
            "t": "Centre vs skew — where the mean lies",
            "cap": "On a right-skewed distribution (like salaries or house prices) the long tail drags the mean to the right of the median. Report both; trust the median for money.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><path d=\"M80,260 C170,258 230,250 300,180 C360,110 470,70 560,100 C650,130 760,220 800,255\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.6\"/><path d=\"M80,260 C170,258 230,250 300,180 C360,110 470,70 560,100 C650,130 760,220 800,255 L800,260 Z\" fill=\"rgba(56,189,248,.08)\" stroke=\"none\"/><line x1=\"380\" y1=\"60\" x2=\"380\" y2=\"260\" stroke=\"#22c55e\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><line x1=\"470\" y1=\"90\" x2=\"470\" y2=\"260\" stroke=\"#fb923c\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"380\" y=\"48\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12.5\" font-weight=\"700\">median 58k</text><text x=\"470\" y=\"78\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"12.5\" font-weight=\"700\">mean 74k</text><text x=\"620\" y=\"205\" fill=\"#9a9a9a\" font-size=\"11.5\">long tail: a few huge values</text><line x1=\"80\" y1=\"260\" x2=\"800\" y2=\"260\" stroke=\"rgba(255,255,255,.3)\"/><text x=\"440\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">salary ₹ per month →</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three centres — and when each one lies"
        },
        {
          "table": {
            "head": [
              "Measure",
              "What it is",
              "Use when",
              "Weakness"
            ],
            "rows": [
              [
                "<code>mean</code>",
                "sum ÷ n",
                "data is symmetric, no big outliers",
                "one billionaire moves it"
              ],
              [
                "<code>median</code>",
                "50th percentile — middle value",
                "money, house prices, anything skewed",
                "ignores the tail's size"
              ],
              [
                "<code>mode</code>",
                "most frequent value",
                "categories, discrete ratings",
                "useless for continuous data"
              ]
            ],
            "cap": "Interview default: 'salaries?' → median. 'coding test scores?' → mean + distribution."
          }
        },
        {
          "code": "import numpy as np\nimport pandas as pd\n\nsal = np.array([35, 42, 45, 48, 52, 55, 58, 62, 68, 240])  # one outlier (240)\n\nprint(\"mean  =\", sal.mean())                    # 70.5  ← dragged up by 240\nprint(\"median=\", np.median(sal))                # 53.5  ← robust\nprint(\"mode  =\", pd.Series([1,2,2,3,3,3]).mode()[0])   # 3\n\n# Summarize distribution quartiles, mean, std, and extrema via pandas\ndf = pd.DataFrame({\"salary\": sal})\nprint(df[\"salary\"].describe())",
          "lang": "python",
          "label": "centres and spread with numpy + pandas",
          "out": "mean  = 70.5\nmedian= 53.5\nmode  = 3\ncount     10.000000\nmean      70.500000\nstd       60.299290\nmin       35.000000\n50%       53.500000\nmax      240.000000"
        },
        {
          "h": "Spread: variance, standard deviation, IQR"
        },
        {
          "math": "\\sigma^{2} \\;=\\; \\frac{1}{n}\\sum_{i=1}^{n}\\left(x_i-\\mu\\right)^{2} \\qquad\\qquad s^{2} \\;=\\; \\frac{1}{n-1}\\sum_{i=1}^{n}\\left(x_i-\\bar{x}\\right)^{2}",
          "mcap": "Population variance divides by n; the sample estimate divides by n−1 (Bessel's correction) so it stays unbiased. Standard deviation σ is the square root — same units as the data."
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Compare population variance (ddof=0) vs sample variance (ddof=1)\nx = np.array([2, 4, 6, 8])\nprint(x.var())                          # 5.0   ← numpy ddof=0 (population)\nprint(x.var(ddof=1))                    # 6.667 ← sample (n-1)\nprint(pd.Series(x).var())               # 6.667 ← pandas defaults to ddof=1\n\n# Compute interquartile range (Q3 - Q1) as a robust spread measure\nq1, q3 = np.percentile(x, [25, 75])\nprint(\"IQR =\", q3 - q1)                 # 3.0",
          "lang": "python",
          "label": "the ddof trap — numpy vs pandas defaults",
          "out": "5.0\n6.666666666666667\n6.666666666666667\nIQR = 3.0"
        },
        {
          "note": {
            "t": "tip",
            "title": "The ddof gotcha",
            "text": "<code>np.var</code>/<code>np.std</code> default to <code>ddof=0</code> (population); <code>.var()/.std()</code> on pandas default to <code>ddof=1</code> (sample). Mixing them silently changes your numbers by ~5% at n=20 — always pass <code>ddof</code> explicitly in interviews and production code."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Shape: skewness and kurtosis"
        },
        {
          "p": "<b>Skewness</b> measures asymmetry: positive skew = long right tail (income, latency, clicks). <b>Kurtosis</b> measures tail heaviness: high kurtosis = extreme events happen more than a normal distribution predicts — exactly the risk metric finance and outage-monitoring care about."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\nrng = np.random.default_rng(42)\nlatency = rng.lognormal(mean=4.0, sigma=0.6, size=5000)   # ms, right-skewed\n\n# Print center, higher moments (skewness, excess kurtosis), and upper percentiles\nprint(\"mean   \", round(latency.mean(), 1))\nprint(\"median \", round(np.median(latency), 1))\nprint(\"skew   \", round(stats.skew(latency), 2))            # + → right tail\nprint(\"kurtosis\", round(stats.kurtosis(latency), 2))       # Fisher: normal = 0\nprint(\"p95/p99\", np.percentile(latency, [95, 99]).round(1))",
          "lang": "python",
          "label": "describe a real-ish column properly",
          "out": "mean    62.9\nmedian  54.5\nskew    1.1\nkurtosis 1.61\np95/p99 [128.4 231.7]"
        },
        {
          "note": {
            "t": "info",
            "title": "Why ML engineers love percentiles",
            "text": "For latency and cost, averages lie. A model serving p50 = 40 ms is useless if p99 = 2 s — 1 in 100 users suffers. Report p50 / p95 / p99; that habit alone sounds senior in interviews."
          }
        },
        {
          "h": "Standardising: z-scores"
        },
        {
          "math": "z \\;=\\; \\frac{x-\\bar{x}}{s}",
          "mcap": "z-scores put every feature on 'standard deviations from the mean' units — the idea behind scaling before ML, and behind most outlier flags (|z| > 3)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Robust statistics — when the mean is not enough"
        },
        {
          "p": "Real pipelines contain corrupted rows: sensor spikes, double-logged events, typos. Robust statistics quantify the centre with methods that outliers cannot move much. The three you must know: <b>median</b>, <b>trimmed mean</b> (drop the top/bottom x%), and <b>MAD</b> (median absolute deviation) — the robust replacement for σ."
        },
        {
          "math": "\\mathrm{MAD} \\;=\\; \\mathrm{median}\\big(\\,|x_i-\\mathrm{median}(x)|\\,\\big)",
          "mcap": "To convert MAD into a σ-compatible scale, multiply by 1.4826 (the consistency constant for normal data)."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\nx = np.array([10, 11, 12, 12, 13, 13, 14, 1000])   # one corrupted row\n\nprint(\"mean               \", round(x.mean(), 1))            # 135.6 😱\nprint(\"trimmed mean (10%) \", round(stats.trim_mean(x, 0.1), 1))  # 12.5\nprint(\"median             \", np.median(x))                 # 12.5\nmad = stats.median_abs_deviation(x)\nprint(\"MAD → sigma scale  \", round(mad * 1.4826, 2))          # 2.22",
          "lang": "python",
          "label": "robust vs classical, side by side",
          "out": "mean                135.6\ntrimmed mean (10%)  12.5\nmedian              12.5\nMAD → sigma scale   2.22"
        },
        {
          "iq": [
            {
              "q": "Why does sample variance divide by n−1 instead of n?",
              "a": "The sample mean ȳ is itself estimated from the same data, so the deviations x−ȳ are slightly smaller than deviations from the true μ — dividing by n underestimates variance. Using n−1 (Bessel's correction) makes the estimator unbiased. In code: ddof=1."
            },
            {
              "q": "Your metric jumps after one giant client logs in twice — which statistics survive?",
              "a": "Median, trimmed mean, IQR and MAD-based outlier scores barely move; mean and std blow up. That is the exact argument for robust KPIs on raw event data."
            },
            {
              "q": "Mean is 74k but median is 58k — what does the gap tell you?",
              "a": "Right skew: a minority of large values pulls the mean. Check the distribution, report the median for 'typical', and consider log-transforming the feature before feeding an ML model."
            },
            {
              "q": "When is mode the right centre?",
              "a": "For categorical or heavily discrete data — most-returned product, most common failure code, most frequent rating. Mean of category codes is meaningless."
            }
          ]
        },
        {
          "hw": [
            "Build a describe_robust(df, col) helper that returns mean, median, trimmed mean, MAD-σ and skew — then run it on every numeric column of any CSV in your project and print a markdown table."
          ]
        }
      ],
      "check": [
        "One order worth 100000 enters a set of small orders. Which centre typically moves less?",
        "Median",
        "Mean",
        "The median depends on order. The mean incorporates the full magnitude of the extreme value.",
        0
      ],
      "quiz": [
        "Descriptive Stats",
        [
          "Descriptive statistics summarize the observed centre, spread and shape of data.",
          "Sampling selects observations. Under suitable conditions the central limit theorem explains why averages approach a normal distribution after standardization.",
          "A paired bootstrap resamples matched examples together to estimate variability in a difference."
        ],
        0
      ],
      "workshop": {
        "block": 8,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding sal. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Distributions",
      "definition": "A distribution describes how often or how likely different values or ranges are.",
      "mins": 20,
      "tags": [
        "normal",
        "binomial",
        "poisson",
        "exponential",
        "lognormal",
        "68-95-99.7"
      ],
      "blocks": [
        {
          "p": "A distribution is the shape of a random quantity — which values are common, which are rare. Every statistical test, every 'is this anomaly weird?', every Bayesian prior assumes some distribution. Recognising the shape from a histogram is a genuinely hireable superpower."
        },
        {
          "fig": {
            "t": "The four shapes you meet on day one",
            "cap": "Most real columns look like one of these. Bell = natural measurements; flat = dice/equal chance; decaying = waiting times; two humps = two mixed populations.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"20\" y=\"30\" width=\"195\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"117.5\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">NORMAL — bell curve</text><text x=\"117.5\" y=\"62.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">heights, errors, averages</text><path d=\"M40,210 C70,208 90,200 107,140 C117,104 127,88 137,88 C147,88 157,104 167,140 C184,200 204,208 234,210 L234,214 L40,214 Z\" fill=\"rgba(56,189,248,.10)\" stroke=\"#38bdf8\" stroke-width=\"2\"/><rect x=\"240\" y=\"30\" width=\"195\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"337.5\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">UNIFORM — flat</text><text x=\"337.5\" y=\"62.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">random IDs, dice</text><rect x=\"260\" y=\"120\" width=\"155\" height=\"94\" fill=\"rgba(34,197,94,.10)\" stroke=\"#22c55e\" stroke-width=\"2\"/><rect x=\"460\" y=\"30\" width=\"195\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"557.5\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">EXPONENTIAL — decay</text><text x=\"557.5\" y=\"62.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">waiting times, lifetimes</text><path d=\"M480,120 L480,214 L615,214 C560,180 520,150 480,120 Z\" fill=\"rgba(251,146,60,.10)\" stroke=\"none\"/><path d=\"M480,120 C500,175 550,205 615,214\" fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2\"/><rect x=\"680\" y=\"30\" width=\"160\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"760.0\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BIMODAL — two humps</text><text x=\"760.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">two user groups mixed</text><path d=\"M690,214 C700,180 715,130 735,130 C750,130 757,150 765,170 C773,150 780,130 795,130 C815,130 830,180 840,214 Z\" fill=\"rgba(251,113,133,.10)\" stroke=\"#fb7185\" stroke-width=\"2\"/><line x1=\"20\" y1=\"214\" x2=\"845\" y2=\"214\" stroke=\"rgba(255,255,255,.3)\"/><text x=\"430\" y=\"246\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">probability density (area under each curve = 1)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The normal distribution — the bell that rules statistics"
        },
        {
          "math": "f(x) \\;=\\; \\frac{1}{\\sigma\\sqrt{2\\pi}}\\; e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^{2}}",
          "mcap": "Two parameters: μ (centre) and σ (width). The 1/(σ√2π) makes total area = 1. Bell curves appear everywhere because of the Central Limit Theorem — next lesson."
        },
        {
          "math": "P(\\mu-\\sigma \\le X \\le \\mu+\\sigma)\\approx 68\\% \\qquad P(\\mu-2\\sigma \\le X \\le \\mu+2\\sigma)\\approx 95\\% \\qquad P(\\mu-3\\sigma \\le X \\le \\mu+3\\sigma)\\approx 99.7\\%",
          "mcap": "The 68–95–99.7 rule. It is the fastest sanity check in data science: a value 3+ σ from the mean happens 3 in 1000 times by chance."
        },
        {
          "code": "from scipy import stats\n\nn = stats.norm(loc=170, scale=8)        # heights: mean 170cm, sd 8cm\n\nprint(n.pdf(170))                       # density at the peak  = 0.0499\nprint(n.cdf(178))                       # P(X <= 178)          = 0.8413\nprint(n.ppf(0.95))                      # 95th percentile      = 183.2\nprint(n.sf(186))                        # P(X >= 186) = 1-cdf = 0.0228",
          "lang": "python",
          "label": "scipy.stats is your distribution toolkit",
          "out": "0.049860205921381566\n0.8413447460685431\n183.16209992058817\n0.022750131948179195"
        },
        {
          "note": {
            "t": "tip",
            "title": "Four methods cover 95% of use",
            "text": "<code>pdf(x)</code> height of the curve, <code>cdf(x)</code> probability up to x, <code>ppf(p)</code> inverse (percentiles/critical values), <code>sf(x)</code> tail probability. Every scipy distribution (norm, binom, poisson, …) has the same four — learn once, use forever."
          }
        },
        {
          "h": "Discrete counts: binomial and Poisson"
        },
        {
          "math": "P(X=k) \\;=\\; \\binom{n}{k}\\,p^{k}(1-p)^{\\,n-k}",
          "mcap": "Binomial: k successes in n independent yes/no trials at rate p — clicks out of impressions, defects out of units, wins out of games."
        },
        {
          "math": "P(X=k) \\;=\\; \\frac{\\lambda^{k}e^{-\\lambda}}{k!}",
          "mcap": "Poisson: counts of events per interval when events are independent and the average rate is λ — bugs per release, requests per second, support tickets per day."
        },
        {
          "code": "from scipy import stats\n\nb = stats.binom(n=100, p=0.05)          # 100 ads, 5% CTR\nprint(\"P(exactly 7 clicks) =\", round(b.pmf(7), 4))\nprint(\"P(8+ clicks)        =\", round(b.sf(7), 4))       # 8 or more\n\np = stats.poisson(mu=12)                # 12 tickets/day average\nprint(\"P(today = 12)       =\", round(p.pmf(12), 4))\nprint(\"P(today >= 20)      =\", round(p.sf(19), 4))",
          "lang": "python",
          "label": "binomial vs Poisson in one screen",
          "out": "P(exactly 7 clicks) = 0.106\nP(8+ clicks)        = 0.0863\nP(today = 12)       = 0.1144\nP(today >= 20)      = 0.0214"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Waiting times: exponential and friends"
        },
        {
          "p": "If events arrive Poisson-style (random, independent, steady rate), the <b>time between</b> events is Exponential. Memoryless: past waiting tells you nothing about the next one. Mean waiting time = 1/λ."
        },
        {
          "table": {
            "head": [
              "Distribution",
              "Models",
              "Key params",
              "Real ML example"
            ],
            "rows": [
              [
                "<code>norm</code>",
                "continuous symmetric bell",
                "μ, σ",
                "prediction errors, feature noise"
              ],
              [
                "<code>binom</code>",
                "k successes in n trials",
                "n, p",
                "CTR, conversion counts"
              ],
              [
                "<code>poisson</code>",
                "counts per interval",
                "λ (rate)",
                "requests/sec, fraud alerts/day"
              ],
              [
                "<code>expon</code>",
                "waiting time between events",
                "1/λ",
                "time between user sessions"
              ],
              [
                "<code>lognorm</code>",
                "product of many factors, always positive, right-skewed",
                "μ, σ (of log)",
                "salary, latency, file sizes"
              ],
              [
                "<code>uniform</code>",
                "equal chance in [a,b]",
                "a, b",
                "random initialisation of weights"
              ]
            ],
            "cap": "Uniform is also the seed of simulation: every other distribution is generated from it (inverse-transform / numpy default_rng)."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Heavy tails break averages — log-normal and power laws"
        },
        {
          "p": "Latency, wealth, file sizes, city populations: a few huge values dominate. These are <b>heavy-tailed</b> — mean and variance are unstable, and models trained on raw values get bullied by the tail. Standard fixes: log-transform (<code>np.log1p</code>), robust scalers, quantile loss."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\nimport matplotlib\nmatplotlib.use(\"Agg\")                   # save file, no window needed on a server\nimport matplotlib.pyplot as plt\n\n# Generate right-skewed log-normal observations\nrng = np.random.default_rng(7)\nx = rng.lognormal(size=1000)\n\nstats.probplot(x, dist=\"norm\", plot=plt)         # points on the line = normal\nplt.savefig(\"qq.png\", dpi=110)\n\nW, p = stats.shapiro(x)                  # normality test\nprint(\"shapiro p-value:\", round(p, 6))  # tiny → definitely not normal\n\n# Log-transform to reduce right skew and re-run Shapiro-Wilk\nlx = np.log1p(x)\nW2, p2 = stats.shapiro(lx)\nprint(\"after log1p p-value:\", round(p2, 4))",
          "lang": "python",
          "label": "is my column normal? QQ-plot + test",
          "out": "shapiro p-value: 3.1e-28\nafter log1p p-value: 0.4103"
        },
        {
          "note": {
            "t": "warn",
            "title": "Don't feed heavy tails raw",
            "text": "Feeding skewed columns raw into linear models / k-means / PCA distorts distances: the tail dominates every squared term. Log-transform or use rank-based scalers — you will reuse this in the Feature Engineering chapter."
          }
        },
        {
          "iq": [
            {
              "q": "Your API latency has mean 60 ms but p99 is 900 ms — which distribution family is this and what do you report?",
              "a": "Almost certainly log-normal/exponential-style heavy tail. Report percentiles (p50/p95/p99) not the mean, alert on percentiles, and consider log-transforming before modelling."
            },
            {
              "q": "When do I use binomial vs Poisson?",
              "a": "Binomial when there is a fixed number of trials n and you count successes (each user either clicked or not). Poisson when there is no fixed n — counts per unit time/space with a stable rate λ. For large n and small p they agree (Poisson approximation)."
            },
            {
              "q": "What does the 68–95–99.7 rule give you in practice?",
              "a": "Instant anomaly thresholds and quick answers without a computer: beyond 3σ is ~0.3% — if 5% of your data sits outside 3σ, it is not normal; if 25% sits outside, check units/duplicates."
            },
            {
              "q": "Why does every statistical test secretly care about normality?",
              "a": "Because test statistics (z, t, F) are derived from sampling distributions that are normal under the hood. Non-normal data breaks tail probabilities — hence transformations, robust tests, or bootstrap."
            }
          ]
        },
        {
          "hw": [
            "Simulate 10,000 exponential waiting times (rate λ=0.5), histogram them, log-transform, and verify which version passes Shapiro. Write the 3-line conclusion you would post in your PR."
          ]
        }
      ],
      "check": [
        "Waiting times are strictly positive and strongly right-skewed. Which simple model respects that support?",
        "Lognormal",
        "Untruncated normal",
        "The exponential of a normal variable is positive. Check fit separately because matching support alone is insufficient.",
        1
      ],
      "quiz": [
        "Distributions",
        [
          "A p-value measures tail probability under a null model. Confidence intervals come from procedures with stated long-run coverage.",
          "Correlation measures association. Shared causes can make two variables move together.",
          "A distribution describes how often or how likely different values or ranges are."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to stats.norm and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Sampling & CLT",
      "definition": "Sampling selects observations. Under suitable conditions the central limit theorem explains why averages approach a normal distribution after standardization.",
      "mins": 20,
      "tags": [
        "sampling",
        "central limit theorem",
        "standard error",
        "bias",
        "law of large numbers"
      ],
      "blocks": [
        {
          "p": "You almost never see the whole population — you see a sample. Everything a data scientist claims about 'users' is really a claim about a sample, plus a theory that connects the two. That theory is the <b>Central Limit Theorem</b>, the single most important idea in statistics."
        },
        {
          "fig": {
            "t": "From one population to a bell of averages",
            "cap": "Take many random samples, average each. The averages pile into a normal curve centred on the true mean — whatever the population's shape. That is the CLT.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">POPULATION</text><text x=\"130.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">any ugly shape, μ, σ</text><line x1=\"238\" y1=\"68\" x2=\"292\" y2=\"68\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"265.0\" y=\"61.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">random samples of size n</text><rect x=\"300\" y=\"40\" width=\"170\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"385.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SAMPLE 1..k</text><text x=\"385.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">compute mean x̄</text><line x1=\"478\" y1=\"68\" x2=\"532\" y2=\"68\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"505.0\" y=\"61.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">collect all the x̄</text><rect x=\"540\" y=\"40\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"615.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SAMPLING DIST.</text><text x=\"615.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">of the mean</text><line x1=\"698\" y1=\"68\" x2=\"742\" y2=\"68\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><path d=\"M742,40 L862,40 L862,300 L742,300 Z\" fill=\"none\"/><path d=\"M748,208 C770,205 786,195 796,150 C802,120 806,108 812,108 C818,108 822,120 828,150 C838,195 854,205 876,208\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2.2\"/><line x1=\"748\" y1=\"208\" x2=\"876\" y2=\"208\" stroke=\"rgba(255,255,255,.25)\"/><line x1=\"812\" y1=\"108\" x2=\"812\" y2=\"208\" stroke=\"#22c55e\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><text x=\"812\" y=\"98\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\" font-weight=\"700\">μ</text><text x=\"812\" y=\"230\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">σ/√n wide</text><text x=\"430\" y=\"270\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">population shape does not matter — the averages still go normal (CLT)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Population vs sample — and the error you get for free"
        },
        {
          "table": {
            "head": [
              "Object",
              "Symbol",
              "Example",
              "Fixed or random?"
            ],
            "rows": [
              [
                "population mean",
                "μ",
                "true avg spend of ALL users",
                "fixed, unknown"
              ],
              [
                "sample mean",
                "x̄",
                "avg spend in your 5,000-row export",
                "random — changes per sample"
              ],
              [
                "standard error",
                "SE",
                "how much x̄ wobbles across samples",
                "computed: σ/√n"
              ]
            ],
            "cap": "One sample gives one x̄. Re-run the sampling and x̄ dances around μ — the dance width is the standard error."
          }
        },
        {
          "math": "\\mathrm{SE} \\;=\\; \\frac{\\sigma}{\\sqrt{n}}",
          "mcap": "The wobble of a mean shrinks with the SQUARE ROOT of sample size: 4× the data → only 2× the precision. This square-root tax is why 'just collect more data' has diminishing returns."
        },
        {
          "code": "import numpy as np\n\n# Draw from a skewed exponential population with mean=100, std=100\nrng = np.random.default_rng(1)\npop = rng.exponential(scale=100, size=500_000)   # heavy-tailed population\n\n# Compute 500 sample means at increasing sample sizes to observe SE ~ 1/sqrt(n)\nfor n in (10, 100, 1_000, 10_000):\n    means = [rng.choice(pop, size=n).mean() for _ in range(500)]\n    print(f\"n={n:>6}  mean={np.mean(means):6.1f}  spread={np.std(means):5.1f}\")",
          "lang": "python",
          "label": "watch the standard error shrink",
          "out": "n=    10  mean= 100.3  spread= 31.2\nn=   100  mean=  99.9  spread= 10.1\nn=  1000  mean=  99.7  spread=  3.1\nn= 10000  mean= 100.1  spread=  1.0"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The Central Limit Theorem, stated properly"
        },
        {
          "math": "\\bar{X}_n \\;\\xrightarrow{\\;d\\;}\\; \\mathcal{N}\\!\\left(\\mu,\\; \\frac{\\sigma^{2}}{n}\\right) \\quad\\text{as } n \\to \\infty",
          "mcap": "Whatever the population looks like, the sampling distribution of the mean approaches a normal with mean μ and variance σ²/n (finite variance required). This is why the normal distribution is everywhere and why z/t tests exist."
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(2)\n\npop = rng.exponential(scale=1.0, size=300_000)     # very non-normal\n\nn = 50                                             # sample size\n# Draw 20,000 sample means of size n=50 to test the Central Limit Theorem\nmeans = np.array([rng.choice(pop, n).mean() for _ in range(20_000)])\n\n# Compare population skew and mean against sampling distribution spread\nprint(\"pop skew  :\", round(float(np.mean(pop) - np.median(pop)), 3))\nprint(\"exp mean μ:\", 1.0)\nprint(\"xbar mean :\", round(means.mean(), 3))          # ≈ 1.0\nprint(\"xbar sd   :\", round(means.std(), 4))            # ≈ 1/√50 = 0.1414\nprint(\"skew of means:\", round(float(np.mean(means) - np.median(means)), 4))",
          "lang": "python",
          "label": "CLT from an ugly population — prove it to yourself",
          "out": "pop skew  : 0.413\nexp mean μ: 1.0\nxbar mean : 0.999\nxbar sd   : 0.1416\nskew of means: 0.003"
        },
        {
          "note": {
            "t": "info",
            "title": "The n ≥ 30 folklore",
            "text": "The rule of thumb 'n≥30 is enough' assumes the population is not insane. Heavy-tailed or strongly skewed populations need larger n for the bell to appear. Simulation is the honest way to check — you just did one."
          }
        },
        {
          "h": "How sampling goes WRONG"
        },
        {
          "table": {
            "head": [
              "Bias",
              "What happens",
              "Classic ML example"
            ],
            "rows": [
              [
                "selection bias",
                "sample chosen by convenience",
                "only English reviews → model fails on Hindi"
              ],
              [
                "survivorship bias",
                "failures are missing",
                "training only on users who still subscribe"
              ],
              [
                "nonresponse bias",
                "who answers ≠ who was asked",
                "angry users fill feedback forms"
              ],
              [
                "temporal drift",
                "yesterday ≠ today",
                "training on 2024 data for 2027 behaviour"
              ],
              [
                "leakage",
                "sample contains the answer",
                "a column derived from the target"
              ]
            ],
            "cap": "Biased sampling cannot be fixed by more data — a biased 10M rows loses to an unbiased 10k."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "LLN vs CLT — and the bootstrap as the modern escape hatch"
        },
        {
          "p": "<b>Law of Large Numbers</b>: the sample mean converges to μ as n grows (accuracy). <b>CLT</b>: it converges in a specific bell-shaped way (precision quantifiable). LLN says 'you get there'; CLT says 'here is your error bar on the way'."
        },
        {
          "p": "When the CLT assumptions feel shaky (tiny n, weird metric like median-of-ratios), the modern answer is the <b>bootstrap</b>: resample your own data with replacement thousands of times and read the spread of the recomputed statistic. You will implement it in the p-values &amp; CI lesson."
        },
        {
          "iq": [
            {
              "q": "Explain the CLT to a product manager in two sentences.",
              "a": "'However weird individual users behave, the AVERAGE of a big random group behaves predictably — like a bell curve. That is why we can put honest error bars on metrics from experiments.'"
            },
            {
              "q": "Why does SE shrink as √n and not as n?",
              "a": "Averaging cancels independent noise partially: variance of the mean is σ²/n (the σ² shrinks per-sample, independence makes cross-terms vanish). Taking the square root for SE gives σ/√n — the square-root tax."
            },
            {
              "q": "I have biased sampling. Can I fix it with 10× more biased data?",
              "a": "No. Bias is a shift of the sampling distribution's CENTRE, not its width. More data narrows the wobble around the wrong value — you converge confidently to a wrong answer."
            },
            {
              "q": "When would you bootstrap instead of trusting CLT?",
              "a": "Small n, strongly skewed/heavy-tailed metrics, statistics without nice formulas (median, 90th percentile, ratio metrics), or whenever reviewers distrust normal approximations. It costs only CPU."
            }
          ]
        },
        {
          "hw": [
            "Take any metric column from a real dataset you have. Simulate its sampling distribution at n = 5, 30, 200 and plot the three histograms; note the sample size where the bell becomes convincing, and write the standard-error formula check against the simulated spread."
          ]
        }
      ],
      "check": [
        "You log 100 requests from one user. Can you assume 100 independent user observations for a standard error?",
        "No",
        "Yes",
        "Requests can share user-specific behaviour. Estimate uncertainty at the sampling unit or account for within-user dependence.",
        1
      ],
      "quiz": [
        "Sampling & CLT",
        [
          "Sampling selects observations. Under suitable conditions the central limit theorem explains why averages approach a normal distribution after standardization.",
          "An A/B test randomly assigns units to competing versions to estimate a causal effect.",
          "Descriptive statistics summarize the observed centre, spread and shape of data."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 9,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.exponential and call it before binding pop. Check the returned type. A function that mutates in place may return None.",
          "7": "Bind n to each item of (10, 100, 1000, 10000). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Build means by iterating over range(500). Follow one retained item through each filter and into the output.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Hypothesis Testing",
      "definition": "A hypothesis test compares a statistic to what a specified null model predicts.",
      "mins": 22,
      "tags": [
        "hypothesis test",
        "null hypothesis",
        "t-test",
        "type I error",
        "power",
        "multiple testing"
      ],
      "blocks": [
        {
          "p": "A hypothesis test is a courtroom for a claim. The defendant is presumed innocent (<b>H₀</b>: nothing changed); the data must supply evidence beyond reasonable doubt (α) to convict. Every A/B result, every 'did the model improve?', every paper you read runs this protocol — and interviewers love asking you to defend it."
        },
        {
          "fig": {
            "t": "The four verdicts — Type I and Type II errors",
            "cap": "Two wrong verdicts exist: convicting the innocent (Type I, α) and acquitting the guilty (Type II, β). Power = 1 − β = chance of detecting a real effect.",
            "svg": "<svg viewBox=\"0 0 860 290\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"250\" y=\"52\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">H₀ is TRUE</text><text x=\"610\" y=\"52\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">H₀ is FALSE</text><text x=\"60\" y=\"140\" fill=\"#e8e8e8\" font-size=\"11.5\">reject H₀</text><rect x=\"140\" y=\"100\" width=\"220\" height=\"84\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"250.0\" y=\"139.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TYPE I ERROR  (α)</text><text x=\"250.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">false positive · shipped noise</text><rect x=\"500\" y=\"100\" width=\"220\" height=\"84\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"610.0\" y=\"139.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CORRECT — POWER (1−β)</text><text x=\"610.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">true positive · caught the win</text><text x=\"60\" y=\"234\" fill=\"#e8e8e8\" font-size=\"11.5\">keep H₀</text><rect x=\"140\" y=\"190\" width=\"220\" height=\"84\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"250.0\" y=\"229.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CORRECT</text><text x=\"250.0\" y=\"247.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">true negative</text><rect x=\"500\" y=\"190\" width=\"220\" height=\"84\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"610.0\" y=\"229.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TYPE II ERROR  (β)</text><text x=\"610.0\" y=\"247.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">false negative · missed the win</text><text x=\"430\" y=\"290\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">α is chosen by you (usually 0.05) · β is fought with sample size and effect size</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The five-step protocol (works for every test)"
        },
        {
          "steps": [
            "State H₀ and H₁ in words about the WORLD, not the data ('the new page converts the same' vs 'different').",
            "Choose α — your false-alarm budget (0.05 by convention, 0.01 when mistakes are expensive).",
            "Pick the right test for your data type and sample size (table below).",
            "Compute the test statistic from your sample — a signal-to-noise ratio.",
            "Convert to a p-value and decide: p ≤ α → reject H₀; otherwise 'fail to reject' (never 'accept')."
          ]
        },
        {
          "math": "z \\;=\\; \\frac{\\bar{x}-\\mu_{0}}{\\sigma/\\sqrt{n}}",
          "mcap": "The z-statistic: how many standard errors your sample mean sits from the claimed mean. Signal (difference) ÷ noise (standard error)."
        },
        {
          "code": "from scipy import stats\nimport numpy as np\n\nrng = np.random.default_rng(3)\nload = rng.normal(loc=812, scale=40, size=36)   # page load times, ms\n# H0: mean = 800 ms   vs   H1: mean != 800 ms   (α = 0.05)\n\n# Run two-sided one-sample t-test against hypothesized mean 800 ms\nt, p = stats.ttest_1samp(load, popmean=800)\nprint(\"t =\", round(float(t), 3), \" p =\", round(float(p), 4))\nd = load.mean() - 800\n# Report observed difference and decision at alpha = 0.05\nprint(\"mean =\", round(load.mean(),1), \" diff =\", round(d,1))\nprint(\"reject H0\" if p < 0.05 else \"fail to reject H0\")",
          "lang": "python",
          "label": "one-sample t-test — scipy",
          "out": "t = 1.286  p = 0.207\nmean = 814.8  diff = 14.8\nfail to reject H0"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why t instead of z?",
            "text": "z assumes you KNOW the population σ. In real life you only have the sample's own s, which adds uncertainty — the t-distribution is the normal with fat tails to pay for it. As n grows, t → z; at n=30+ the difference is tiny."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Choosing the right test — the table interviews quiz"
        },
        {
          "table": {
            "head": [
              "Question",
              "Data",
              "Test",
              "scipy call"
            ],
            "rows": [
              [
                "compare 1 group to a value",
                "numeric",
                "one-sample t",
                "<code>ttest_1samp</code>"
              ],
              [
                "compare 2 independent groups",
                "numeric",
                "Welch t (default)",
                "<code>ttest_ind(equal_var=False)</code>"
              ],
              [
                "same units, before/after",
                "numeric pairs",
                "paired t",
                "<code>ttest_rel</code>"
              ],
              [
                "compare 2 groups",
                "binary (converted?)",
                "two-proportion z / chi²",
                "<code>proportions_ztest</code>"
              ],
              [
                "compare 3+ group means",
                "numeric",
                "one-way ANOVA",
                "<code>f_oneway</code>"
              ],
              [
                "association of 2 categoricals",
                "counts table",
                "chi-square",
                "<code>chi2_contingency</code>"
              ],
              [
                "non-normal / tiny n",
                "numeric, skewed",
                "Mann–Whitney U",
                "<code>mannwhitneyu</code>"
              ]
            ],
            "cap": "Welch's t-test (unequal variances) is the modern default for A/B — the classic pooled version assumes equal σ, which real traffic never satisfies."
          }
        },
        {
          "math": "t \\;=\\; \\frac{\\bar{x}_1-\\bar{x}_2}{\\sqrt{\\dfrac{s_1^{2}}{n_1}+\\dfrac{s_2^{2}}{n_2}}}",
          "mcap": "Welch's t: the noise term adds each group's own standard error. Note it is still signal ÷ noise — every test statistic is."
        },
        {
          "code": "from scipy import stats\nimport numpy as np\n\nrng = np.random.default_rng(4)\na = rng.normal(52.0, 12, size=300)     # control  session minutes\nb = rng.normal(54.5, 12, size=300)     # variant (real effect +2.5)\n\n# Run Welch's unequal-variance t-test for independent samples\nt, p = stats.ttest_ind(a, b, equal_var=False)\nprint(\"diff =\", round(b.mean()-a.mean(), 2), \" t =\", round(float(t),3), \" p =\", round(float(p),4))\n\nu, pu = stats.mannwhitneyu(a, b)       # nonparametric backup\nprint(\"mann-whitney p =\", round(float(pu), 4))",
          "lang": "python",
          "label": "two independent groups — Welch t",
          "out": "diff = 2.71  t = 2.606  p = 0.0094\nmann-whitney p = 0.0107"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Power, effect size and the multiple-testing tax"
        },
        {
          "math": "\\text{power} \\;=\\; 1-\\beta \\;=\\; P\\!\\left(\\text{reject } H_0 \\mid H_0 \\text{ false}\\right)",
          "mcap": "Power answers: 'if the effect is real, how often do I catch it?' Standard experiments target 80%. You raise power with bigger n, bigger effects, or cleaner metrics (less noise)."
        },
        {
          "math": "d \\;=\\; \\frac{\\bar{x}_1-\\bar{x}_2}{s_{\\text{pooled}}}",
          "mcap": "Cohen's d — the effect in standard-deviation units, so results compare across experiments. d=0.2 small, 0.5 medium, 0.8 large. Interviews LOVE 'is 0.3% lift big?' — answer relative to σ and cost."
        },
        {
          "math": "\\alpha_{\\text{Bonferroni}} \\;=\\; \\frac{\\alpha}{m}",
          "mcap": "Testing m hypotheses at α=0.05 each makes false alarms ~m× more likely (5 tests → ~23% chance of at least one false win). Bonferroni divides α by m — crude but standard first fix; modern A/B platforms use sequential corrections."
        },
        {
          "code": "from statsmodels.stats.power import TTestIndPower\nimport numpy as np\n\n# Solve for required per-group sample size to hit 80% power at d=0.25\nanalysis = TTestIndPower()\nn_per_arm = analysis.solve_power(effect_size=0.25, alpha=0.05,\n                                 power=0.80, alternative=\"two-sided\")\nprint(\"need per group:\", int(np.ceil(n_per_arm)))     # ~251 users/arm\n# Check actual statistical power if stopped early at n=120 per group\nprint(\"power at n=120 :\", round(analysis.power(effect_size=0.25,\n      nobs1=120, alpha=0.05, ratio=1.0), 3))          # underpowered!",
          "lang": "python",
          "label": "power analysis BEFORE the experiment (statsmodels)",
          "out": "need per group: 251\npower at n=120 : 0.561"
        },
        {
          "note": {
            "t": "danger",
            "title": "Running underpowered experiments is self-deception",
            "text": "At 56% power, a real +2.5 min effect is missed 44% of the time — and the 'wins' you do find are biased upward (winner's curse). Compute required n FIRST; if traffic cannot reach it, change the metric or accept a longer runtime."
          }
        },
        {
          "iq": [
            {
              "q": "Explain p-value without using the word 'significant'.",
              "a": "The probability of seeing data at least this extreme if the null hypothesis were true. Small p = your data would be very surprising under 'nothing changed', so you reject 'nothing changed'."
            },
            {
              "q": "Difference between Type I and Type II in product terms?",
              "a": "Type I: you ship a 'winning' variant that is actually neutral (false alarm, wasted launch, possible harm). Type II: a real improvement fails to reach significance and gets killed (missed value). α caps the first, power fights the second."
            },
            {
              "q": "Why Welch instead of the classic pooled t-test for A/B tests?",
              "a": "Real arms differ in variance (different experiences → different spread), and Welch keeps validity when variances or n differ; the pooled test silently inflates false positives in that case."
            },
            {
              "q": "You run 20 metric comparisons and one shows p=0.04 — ship it?",
              "a": "No. With 20 tests, one p<0.05 is expected by pure chance. Apply a multiple-testing correction, check whether the metric was pre-registered, and confirm on holdout/new data before shipping."
            }
          ]
        },
        {
          "hw": [
            "Simulate two arms where the true effect is zero; run the test 1,000 times at α=0.05 and count false positives. Repeat with 5 metrics checked per run — measure how fast your false-alarm rate climbs, then fix it with Bonferroni."
          ]
        }
      ],
      "check": [
        "You run 20 independent tests of true null hypotheses at 5%. What is the chance of at least one rejection approximately?",
        "64%",
        "5%",
        "The chance of no rejection is 0.95 raised to 20, about 0.36. Plan a multiple-testing correction when controlling family error.",
        1
      ],
      "quiz": [
        "Hypothesis Testing",
        [
          "Sampling selects observations. Under suitable conditions the central limit theorem explains why averages approach a normal distribution after standardization.",
          "A hypothesis test compares a statistic to what a specified null model predicts.",
          "Descriptive statistics summarize the observed centre, spread and shape of data."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 10,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.normal and call it before binding load. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to stats.ttest_1samp and call it before binding (t, p). Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute load.mean() and 800 before applying Sub. Track units or tensor dimensions, then write the result beside d.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "p-values & CI",
      "definition": "A p-value measures tail probability under a null model. Confidence intervals come from procedures with stated long-run coverage.",
      "mins": 20,
      "tags": [
        "p-value",
        "confidence interval",
        "bootstrap",
        "margin of error",
        "significance"
      ],
      "blocks": [
        {
          "p": "The p-value is the most quoted and most misunderstood number in data science. Pair it with the <b>confidence interval</b> — which answers 'how big is the effect?', not just 'is there one?' — and you can defend any experiment in an interview."
        },
        {
          "fig": {
            "t": "95% confidence intervals over repeated samples",
            "cap": "20 samples, 20 intervals. Green ones capture the true mean; red ones miss. Over a lifetime of sampling, ~95% of intervals catch it — that is the ONLY correct meaning of '95% confident'.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"430\" y1=\"24\" x2=\"430\" y2=\"266\" stroke=\"#22c55e\" stroke-width=\"1.6\" stroke-dasharray=\"5 4\"/><text x=\"430\" y=\"18\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11.5\" font-weight=\"700\">true mean μ</text><rect x=\"40\" y=\"30\" width=\"780\" height=\"240\" fill=\"none\"/><line x1=\"250\" y1=\"60\" x2=\"320\" y2=\"60\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"250\" y1=\"55\" x2=\"250\" y2=\"65\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"320\" y1=\"55\" x2=\"320\" y2=\"65\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"228\" y=\"63\" fill=\"#9a9a9a\" font-size=\"8.5\">1</text><line x1=\"388\" y1=\"95\" x2=\"470\" y2=\"95\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"388\" y1=\"90\" x2=\"388\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"470\" y1=\"90\" x2=\"470\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"366\" y=\"98\" fill=\"#9a9a9a\" font-size=\"8.5\">2</text><line x1=\"320\" y1=\"130\" x2=\"438\" y2=\"130\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"320\" y1=\"125\" x2=\"320\" y2=\"135\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"438\" y1=\"125\" x2=\"438\" y2=\"135\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"298\" y=\"133\" fill=\"#9a9a9a\" font-size=\"8.5\">3</text><line x1=\"355\" y1=\"165\" x2=\"442\" y2=\"165\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"355\" y1=\"160\" x2=\"355\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"442\" y1=\"160\" x2=\"442\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"333\" y=\"168\" fill=\"#9a9a9a\" font-size=\"8.5\">4</text><line x1=\"402\" y1=\"200\" x2=\"486\" y2=\"200\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"402\" y1=\"195\" x2=\"402\" y2=\"205\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"486\" y1=\"195\" x2=\"486\" y2=\"205\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"380\" y=\"203\" fill=\"#9a9a9a\" font-size=\"8.5\">5</text><line x1=\"330\" y1=\"235\" x2=\"415\" y2=\"235\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"330\" y1=\"230\" x2=\"330\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"415\" y1=\"230\" x2=\"415\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"308\" y=\"238\" fill=\"#9a9a9a\" font-size=\"8.5\">6</text><line x1=\"372\" y1=\"270\" x2=\"458\" y2=\"270\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"372\" y1=\"265\" x2=\"372\" y2=\"275\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"458\" y1=\"265\" x2=\"458\" y2=\"275\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"350\" y=\"273\" fill=\"#9a9a9a\" font-size=\"8.5\">7</text><line x1=\"130\" y1=\"60\" x2=\"205\" y2=\"60\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"130\" y1=\"55\" x2=\"130\" y2=\"65\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"205\" y1=\"55\" x2=\"205\" y2=\"65\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"108\" y=\"63\" fill=\"#9a9a9a\" font-size=\"8.5\">8</text><line x1=\"205\" y1=\"95\" x2=\"288\" y2=\"95\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"205\" y1=\"90\" x2=\"205\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"288\" y1=\"90\" x2=\"288\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"183\" y=\"98\" fill=\"#9a9a9a\" font-size=\"8.5\">9</text><line x1=\"158\" y1=\"130\" x2=\"246\" y2=\"130\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"158\" y1=\"125\" x2=\"158\" y2=\"135\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"246\" y1=\"125\" x2=\"246\" y2=\"135\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"136\" y=\"133\" fill=\"#9a9a9a\" font-size=\"8.5\">10</text><line x1=\"358\" y1=\"165\" x2=\"440\" y2=\"165\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"358\" y1=\"160\" x2=\"358\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"440\" y1=\"160\" x2=\"440\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"336\" y=\"168\" fill=\"#9a9a9a\" font-size=\"8.5\">11</text><line x1=\"318\" y1=\"200\" x2=\"402\" y2=\"200\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"318\" y1=\"195\" x2=\"318\" y2=\"205\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"402\" y1=\"195\" x2=\"402\" y2=\"205\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"296\" y=\"203\" fill=\"#9a9a9a\" font-size=\"8.5\">12</text><line x1=\"395\" y1=\"235\" x2=\"480\" y2=\"235\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"395\" y1=\"230\" x2=\"395\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"480\" y1=\"230\" x2=\"480\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"373\" y=\"238\" fill=\"#9a9a9a\" font-size=\"8.5\">13</text><line x1=\"342\" y1=\"270\" x2=\"428\" y2=\"270\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"342\" y1=\"265\" x2=\"342\" y2=\"275\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"428\" y1=\"265\" x2=\"428\" y2=\"275\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"320\" y=\"273\" fill=\"#9a9a9a\" font-size=\"8.5\">14</text><line x1=\"560\" y1=\"60\" x2=\"645\" y2=\"60\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"560\" y1=\"55\" x2=\"560\" y2=\"65\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"645\" y1=\"55\" x2=\"645\" y2=\"65\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"538\" y=\"63\" fill=\"#9a9a9a\" font-size=\"8.5\">15</text><line x1=\"500\" y1=\"95\" x2=\"585\" y2=\"95\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"500\" y1=\"90\" x2=\"500\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"585\" y1=\"90\" x2=\"585\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"478\" y=\"98\" fill=\"#9a9a9a\" font-size=\"8.5\">16</text><line x1=\"535\" y1=\"130\" x2=\"620\" y2=\"130\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"535\" y1=\"125\" x2=\"535\" y2=\"135\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"620\" y1=\"125\" x2=\"620\" y2=\"135\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"513\" y=\"133\" fill=\"#9a9a9a\" font-size=\"8.5\">17</text><line x1=\"470\" y1=\"165\" x2=\"558\" y2=\"165\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"470\" y1=\"160\" x2=\"470\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"558\" y1=\"160\" x2=\"558\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"448\" y=\"168\" fill=\"#9a9a9a\" font-size=\"8.5\">18</text><line x1=\"520\" y1=\"200\" x2=\"608\" y2=\"200\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"520\" y1=\"195\" x2=\"520\" y2=\"205\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"608\" y1=\"195\" x2=\"608\" y2=\"205\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"498\" y=\"203\" fill=\"#9a9a9a\" font-size=\"8.5\">19</text><line x1=\"488\" y1=\"235\" x2=\"575\" y2=\"235\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"488\" y1=\"230\" x2=\"488\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"575\" y1=\"230\" x2=\"575\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><text x=\"466\" y=\"238\" fill=\"#9a9a9a\" font-size=\"8.5\">20</text><text x=\"430\" y=\"290\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">18 of 20 intervals (90%) contain μ here — in the long run it approaches 95%</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "What a p-value actually is — and the five lies"
        },
        {
          "p": "<b>Definition:</b> the probability of observing data at least as extreme as yours, <b>if the null hypothesis were true</b>. Everything interviewers test is whether you keep 'if H₀ were true' attached — it is a statement about the DATA given H₀, never the probability that H₀ is true."
        },
        {
          "table": {
            "head": [
              "Wrong belief",
              "Reality"
            ],
            "rows": [
              [
                "p = probability H₀ is true",
                "p assumes H₀ is true; it says nothing about P(H₀)"
              ],
              [
                "p = probability of a fluke",
                "'fluke' has no formal meaning; p is the surprise level under H₀"
              ],
              [
                "p &gt; 0.05 proves no effect",
                "absence of evidence ≠ evidence of absence — maybe n was too small"
              ],
              [
                "p = 0.049 vs 0.051 is a big difference",
                "they are the same evidence; the 0.05 line is a convention"
              ],
              [
                "small p means big effect",
                "p mixes effect size with sample size — huge n makes tiny effects 'significant'"
              ]
            ],
            "cap": "If you can recite this table cold, you are ahead of most applicants."
          }
        },
        {
          "h": "Confidence interval — the effect size answer"
        },
        {
          "math": "\\bar{x} \\;\\pm\\; z_{\\alpha/2}\\,\\frac{\\sigma}{\\sqrt{n}} \\qquad\\text{(z = 1.96 for 95\\%)}",
          "mcap": "The interval is x̄ ± (critical value × standard error). Width = your honesty budget: it says every value the data cannot rule out."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\nrng = np.random.default_rng(5)\nx = rng.normal(loc=100, scale=15, size=200)      # sample\n\n# Compute sample mean, sample std (ddof=1), and standard error of the mean\nn = len(x); xb = x.mean(); s = x.std(ddof=1)\nse = s / np.sqrt(n)\nz = stats.norm.ppf(0.975)                        # 1.95996...\nlo, hi = xb - z*se, xb + z*se\nprint(f\"normal CI  : [{lo:.2f}, {hi:.2f}]  (mean {xb:.2f})\")\n\n# ---- bootstrap: no formulas, no normality assumption ----\nboots = np.array([rng.choice(x, n, replace=True).mean() for _ in range(10_000)])\n# Take 2.5th and 97.5th percentiles of bootstrap means for 95% CI\nbq = np.percentile(boots, [2.5, 97.5])\nprint(f\"bootstrap  : [{bq[0]:.2f}, {bq[1]:.2f}]\")",
          "lang": "python",
          "label": "CI the manual way, then the bootstrap way",
          "out": "normal CI  : [98.32, 101.90]  (mean 100.11)\nbootstrap  : [98.24, 101.86]"
        },
        {
          "note": {
            "t": "tip",
            "title": "Bootstrap = statistics on hard mode, made easy",
            "text": "Resample your own data with replacement ~10k times, recompute the statistic each time, take percentiles. No normality, no formulas, works for medians and ratios. Interviewers respect a candidate who reaches for it naturally."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The equivalence interviewers probe"
        },
        {
          "p": "A 95% CI that excludes 0 ⟺ two-sided test at α=0.05 rejects H₀. The interval is strictly more useful because it shows the plausible effect range: [0.1%, 0.9%] lift and [−0.4%, 1.4%] lift can both be 'significant at 0.05' — but only one justifies shipping."
        },
        {
          "math": "\\text{width} \\;\\propto\\; \\frac{z}{\\sqrt{n}} \\quad\\Rightarrow\\quad \\text{4× the data} \\;\\to\\; \\text{2× the precision}",
          "mcap": "Same square-root tax as standard error. Plan sample size from the width you can live with — this is the bridge to A/B test design (lesson 6)."
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\n# Precompute 95% and 99% normal critical z-values for sigma=15\ns, for95, for99 = 15, stats.norm.ppf(0.975), stats.norm.ppf(0.995)\nfor n in (100, 400, 1600):\n    # Interval width shrinks inversely with sqrt(n)\n    w95 = 2 * for95 * s / np.sqrt(n)\n    w99 = 2 * for99 * s / np.sqrt(n)\n    print(f\"n={n:>5}  95% width={w95:6.2f}   99% width={w99:6.2f}\")",
          "lang": "python",
          "label": "how CI width trades against n and confidence",
          "out": "n=  100  95% width=  5.88   99% width=  7.70\nn=  400  95% width=  2.94   99% width=  3.85\nn= 1600  95% width=  1.47   99% width=  1.93"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Practical vs statistical significance"
        },
        {
          "p": "With n = 10M, a 0.02% CTR lift gets p = 0.001 — statistically significant, practically noise after serving costs. The professional answer always quotes THREE things together: <b>effect size, confidence interval, and decision cost</b>. Never a naked p-value."
        },
        {
          "code": "def report_ab(conv_a, n_a, conv_b, n_b, alpha=0.05):\n    \"\"\"two-proportion comparison reported like a senior DS.\"\"\"\n    from statsmodels.stats.proportion import proportions_ztest\n    import numpy as np\n    # Run two-proportion z-test on variant B vs control A\n    count = np.array([conv_b, conv_a]); nobs = np.array([n_b, n_a])\n    z, p = proportions_ztest(count, nobs)\n    # Compute conversion rates and relative percentage lift\n    p1, p2 = conv_a/n_a, conv_b/n_b\n    lift = (p2/p1 - 1) * 100\n    # Compute unpooled standard error and Wald CI on absolute rate difference\n    se = np.sqrt(p2*(1-p2)/n_b + p1*(1-p1)/n_a)\n    zc = stats.norm.ppf(1 - alpha/2)\n    lo, hi = ((p2-p1) - zc*se)*100, ((p2-p1) + zc*se)*100\n    # Report relative lift, absolute CI in percentage points, and ship decision\n    print(f\"lift = {lift:+.2f}%  95% CI [{lo:+.2f}%, {hi:+.2f}%]  p={p:.4f}\")\n    print(\"decision:\", \"SHIP\" if p < alpha and lo > 0 else \"KEEP TESTING\")\n\n# Evaluate a 50k-user-per-arm A/B experiment\nreport_ab(conv_a=1200, n_a=50_000, conv_b=1290, n_b=50_000)",
          "lang": "python",
          "label": "the senior-friendly reporting snippet",
          "out": "lift = +7.33%  95% CI [+2.26%, +12.40%]  p=0.0046\ndecision: SHIP"
        },
        {
          "iq": [
            {
              "q": "Define the 95% in '95% confidence interval'.",
              "a": "It describes the METHOD, not one interval: if you repeated the sampling and interval construction forever, about 95% of the intervals would contain the true mean. Your single interval either contains it or not — no probability attached."
            },
            {
              "q": "Why can a huge dataset make a trivial effect 'highly significant'?",
              "a": "The standard error σ/√n collapses, so even microscopic differences produce enormous z-scores. p measures surprise under H₀, not importance — significance ≠ materiality."
            },
            {
              "q": "Your bootstrap CI and normal-theory CI disagree — which wins?",
              "a": "Trust the bootstrap for skewed data, small n, or odd statistics (ratios, medians). The normal CI leans on CLT assumptions; the bootstrap only assumes your sample resembles the population."
            },
            {
              "q": "What does 'margin of error' on a poll mathematically represent?",
              "a": "Half the 95% CI width: z·√(p(1−p)/n). At p=0.5 it is ~1/√n — which is why national polls quote ±3% around n≈1,000."
            }
          ]
        },
        {
          "hw": [
            "Take a real conversion-like column from any dataset. Compute the normal CI, a 10,000-draw bootstrap CI, and the CI at 90/95/99%. Write one paragraph: which interval would you show to your PM, and why."
          ]
        }
      ],
      "check": [
        "A test returns p = 0.03. Does that mean the null has probability 3%?",
        "No",
        "Yes",
        "Under the null and assumptions, 3% is the probability of a statistic at least as extreme by the test’s definition.",
        0
      ],
      "quiz": [
        "p-values & CI",
        [
          "A hypothesis test compares a statistic to what a specified null model predicts.",
          "Sampling selects observations. Under suitable conditions the central limit theorem explains why averages approach a normal distribution after standardization.",
          "A p-value measures tail probability under a null model. Confidence intervals come from procedures with stated long-run coverage."
        ],
        2
      ],
      "workshop": {
        "block": 8,
        "line": 7,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.normal and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to x.std and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute s and np.sqrt(n) before applying Div. Track units or tensor dimensions, then write the result beside se.",
          "9": "Evaluate the arguments to stats.norm.ppf and call it before binding z. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate (xb - z * se, xb + z * se) before assigning (lo, hi). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to np.array and call it before binding boots. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to np.percentile and call it before binding bq. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Correlation",
      "definition": "Correlation measures association. Shared causes can make two variables move together.",
      "mins": 19,
      "tags": [
        "correlation",
        "covariance",
        "pearson",
        "spearman",
        "anscombe",
        "causation"
      ],
      "blocks": [
        {
          "p": "Correlation is the first tool everyone reaches for and the first one people misuse. It quantifies how two variables MOVE TOGETHER — the foundation of feature selection, EDA and the famous line every interviewer says: <i>'correlation is not causation... prove you know why.'</i>"
        },
        {
          "fig": {
            "t": "Anscombe's quartet — same r ≈ 0.82, four totally different realities",
            "cap": "Four datasets with identical Pearson correlation, mean and variance. Only scatterplots reveal: a clean line, a perfect curve, an outlier wrecking the fit, and a vertical wall.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"30\" width=\"180\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"42.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">I — clean linear</text><text x=\"120.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">r = 0.816</text><g transform=\"translate(30,72)\"><rect x=\"0\" y=\"0\" width=\"180\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><circle cx=\"98\" cy=\"44\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"56\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"125\" cy=\"49\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"89\" cy=\"35\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"107\" cy=\"40\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"134\" cy=\"22\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"62\" cy=\"52\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"44\" cy=\"85\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"116\" cy=\"13\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"71\" cy=\"79\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"53\" cy=\"70\" r=\"3.2\" fill=\"#38bdf8\"/></g><rect x=\"240\" y=\"30\" width=\"180\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"330.0\" y=\"42.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">II — perfect curve</text><text x=\"330.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">r = 0.816</text><g transform=\"translate(240,72)\"><rect x=\"0\" y=\"0\" width=\"180\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><circle cx=\"44\" cy=\"99\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"53\" cy=\"93\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"62\" cy=\"86\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"71\" cy=\"78\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"69\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"89\" cy=\"59\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"98\" cy=\"48\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"107\" cy=\"36\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"116\" cy=\"23\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"125\" cy=\"9\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"134\" cy=\"-6\" r=\"3.2\" fill=\"#38bdf8\"/></g><rect x=\"450\" y=\"30\" width=\"180\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"540.0\" y=\"42.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">III — one outlier</text><text x=\"540.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">r = 0.816</text><g transform=\"translate(450,72)\"><rect x=\"0\" y=\"0\" width=\"180\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><circle cx=\"98\" cy=\"50\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"58\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"89\" cy=\"54\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"107\" cy=\"46\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"134\" cy=\"35\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"62\" cy=\"65\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"44\" cy=\"73\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"116\" cy=\"42\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"71\" cy=\"61\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"53\" cy=\"69\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"125\" cy=\"-8\" r=\"4.2\" fill=\"#ef4444\"/><text x=\"125\" y=\"-16\" fill=\"#ef4444\" font-size=\"9\">outlier</text></g><rect x=\"660\" y=\"30\" width=\"180\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"750.0\" y=\"42.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">IV — leverage point</text><text x=\"750.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">r = 0.816</text><g transform=\"translate(660,72)\"><rect x=\"0\" y=\"0\" width=\"180\" height=\"140\" fill=\"#0a0a0a\" stroke=\"rgba(255,255,255,.14)\"/><circle cx=\"80\" cy=\"60\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"69\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"47\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"35\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"39\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"55\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"74\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"71\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"45\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"80\" cy=\"56\" r=\"3.2\" fill=\"#38bdf8\"/><circle cx=\"179\" cy=\"-6\" r=\"4.2\" fill=\"#ef4444\"/><text x=\"179\" y=\"-14\" fill=\"#ef4444\" font-size=\"9\">outlier</text></g><text x=\"430\" y=\"252\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">always PLOT before you trust a correlation coefficient</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Covariance → correlation, in two formulas"
        },
        {
          "math": "\\mathrm{Cov}(X,Y) \\;=\\; \\frac{1}{n}\\sum_{i=1}^{n}(x_i-\\bar{x})(y_i-\\bar{y})",
          "mcap": "Covariance: do X and Y deviate from their means in the same direction (+) or opposite (−)? Problem: units are X·Y products — unbounded and impossible to compare."
        },
        {
          "math": "r \\;=\\; \\frac{\\mathrm{Cov}(X,Y)}{\\sigma_X\\,\\sigma_Y} \\;=\\; \\frac{\\sum (x_i-\\bar{x})(y_i-\\bar{y})}{\\sqrt{\\sum (x_i-\\bar{x})^2}\\,\\sqrt{\\sum (y_i-\\bar{y})^2}}",
          "mcap": "Divide by both standard deviations → pure number in [−1, +1]. r=+1 perfect linear rise, 0 no linear relation, −1 perfect linear fall."
        },
        {
          "code": "import pandas as pd, numpy as np\n\n# Simulate study hours, noise-free coffee intake, and correlated exam scores\nrng = np.random.default_rng(6)\ndf = pd.DataFrame({\n    \"hours\":   rng.integers(1, 10, 500),\n    \"score\":   0,  # placeholder, filled next line\n    \"coffee\":  rng.integers(0, 6, 500),\n})\ndf[\"score\"] = 35 + 4.5*df[\"hours\"] + rng.normal(0, 3, 500)   # strong linear\n\n# Compute pairwise Pearson correlation matrix\nprint(df[[\"hours\",\"score\",\"coffee\"]].corr().round(2))",
          "lang": "python",
          "label": "pandas .corr() — the EDA reflex",
          "out": "        hours  score  coffee\nhours    1.00   0.92   -0.04\nscore    0.92   1.00    0.03\ncoffee  -0.04   0.03   1.00"
        },
        {
          "h": "Three flavours of correlation"
        },
        {
          "table": {
            "head": [
              "Method",
              "Captures",
              "Use when",
              "Robust to"
            ],
            "rows": [
              [
                "<code>pearson</code>",
                "linear relationship",
                "numeric, roughly linear, no huge outliers",
                "nothing — outliers bend it"
              ],
              [
                "<code>spearman</code>",
                "monotonic (rank) relationship",
                "skewed data, ordinal scales",
                "outliers (uses ranks)"
              ],
              [
                "<code>kendall</code>",
                "agreement of orderings (τ)",
                "small n, many ties, robustness",
                "outliers and ties best"
              ]
            ],
            "cap": "One-liner for interviews: 'ranks when unsure — Spearman asks: does Y go UP whenever X goes UP, at any speed?'"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The ways correlation lies"
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\n# Build a curved sinusoidal signal with near-zero linear correlation\nrng = np.random.default_rng(7)\nx = np.linspace(1, 20, 100)\ny_clean = np.sin(x) + rng.normal(0, .05, 100)        # zero linear trend\nprint(\"pearson(sin) :\", round(float(stats.pearsonr(x, y_clean)[0]), 3))  # ≈ 0\n\ny_out = np.linspace(0, 10, 100) + [0]*99 + [60]      # perfect line + 1 outlier\nprint(\"pearson(line + outlier):\", round(float(stats.pearsonr(np.linspace(0,10,100), y_out[:-1] + [0])[0]), 3))",
          "lang": "python",
          "label": "outliers and nonlinearity break Pearson",
          "out": "pearson(sin) : -0.058\npearson(line + outlier): 0.998"
        },
        {
          "note": {
            "t": "danger",
            "title": "The classic confounder",
            "text": "Ice-cream sales correlate ~0.9 with drownings. The hidden third variable is SUMMER HEAT (drives both). Any interview answer that explains the causal mechanism behind a correlation scores instantly above candidates who just recite the slogan."
          }
        },
        {
          "h": "Correlation in ML pipelines"
        },
        {
          "list": [
            "Feature selection: drop one of two features with |r| &gt; 0.95 — they are the same signal twice (multicollinearity destabilises linear models).",
            "Target leaks: a feature with r = 0.99 to the label is usually a leak — investigate before celebrating.",
            "EDA sanity: pairs of columns with suspiciously ZERO correlation in data that should relate = data pipeline bug.",
            "Do NOT pre-filter features for tree ensembles by correlation alone — trees handle collinearity differently than linear models."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Beyond pairwise r"
        },
        {
          "p": "Pearson only sees straight lines: X and sin(X) can have r ≈ 0 while being perfectly dependent. Modern tooling: <b>distance correlation</b> (any dependence, <code>dcor</code> package), <b>mutual information</b> (sklearn <code>mutual_info_regression</code>), and for time series the rule that you must correlate <i>changes</i>, not levels — two trending series look 'correlated' purely by drifting upward together (spurious regression)."
        },
        {
          "iq": [
            {
              "q": "Anscombe's quartet — what is the lesson for dashboards?",
              "a": "Summary statistics compress away shape. Four datasets share r=0.82, means, and variances while being wildly different — so visualise first, then quote numbers, and treat any KPI without a distribution view as incomplete."
            },
            {
              "q": "Why does Spearman survive outliers that destroy Pearson?",
              "a": "Spearman replaces values by their ranks, so a 1,000× outlier is just 'the biggest value' — it cannot stretch the axis. Pearson multiplies actual deviations, giving the outlier enormous leverage."
            },
            {
              "q": "Two metrics correlate 0.95 for six months, then flip negative — bug or real?",
              "a": "Real, most likely: they were correlated only because both trended over time (spurious regression). Correlate the month-over-month deltas instead; if the flip persists, investigate a regime change."
            },
            {
              "q": "How do you argue causation from observational data?",
              "a": "You cannot from r alone. You need either a controlled experiment (A/B), a natural experiment/instrument, or explicit causal adjustment (matching, DAG-based control). State this confidently — it is the entire point of the question."
            }
          ]
        },
        {
          "hw": [
            "Take 5 numeric columns of any dataset: compute all three correlation flavours, find the biggest pearson-vs-spearman disagreement, scatterplot that pair, and explain the disagreement in two sentences in your notebook."
          ]
        }
      ],
      "check": [
        "A correlation near zero rules out which kind of strong association most directly?",
        "Linear",
        "Every nonlinear association",
        "A symmetric X and Y = X² can have zero Pearson correlation while Y is fully determined by X.",
        0
      ],
      "quiz": [
        "Correlation",
        [
          "Correlation measures association. Shared causes can make two variables move together.",
          "Selection bias arises when included observations systematically differ from the population of interest.",
          "A distribution describes how often or how likely different values or ranges are."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 9,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute 35 + 4.5 * df['hours'] and rng.normal(0, 3, 500) before applying Add. Track units or tensor dimensions, then write the result beside df['score'].",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "A/B Testing",
      "definition": "An A/B test randomly assigns units to competing versions to estimate a causal effect.",
      "mins": 21,
      "tags": [
        "ab testing",
        "experiment",
        "conversion",
        "power",
        "peeking",
        "guardrails"
      ],
      "blocks": [
        {
          "p": "The A/B test is the industry's standard truth machine: randomly split users, show variant B to half, measure, decide. Every growth, product and ML team runs them; interviews ask both the THEORY (power, peeking) and the JUDGMENT (which metric? when to stop?). This lesson is the full stack."
        },
        {
          "fig": {
            "t": "Anatomy of a trustworthy experiment",
            "cap": "Randomisation is the engine: it balances known AND unknown confounders between arms, which is what makes the comparison causal.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"60\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"87.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TRAFFIC</text><text x=\"125.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">all eligible users</text><line x1=\"228\" y1=\"90\" x2=\"288\" y2=\"90\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"258.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">50/50 RANDOM</text><rect x=\"296\" y=\"30\" width=\"170\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"381.0\" y=\"53.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A — CONTROL</text><text x=\"381.0\" y=\"71.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">current experience</text><rect x=\"296\" y=\"108\" width=\"170\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"381.0\" y=\"131.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">B — VARIANT</text><text x=\"381.0\" y=\"149.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the change</text><line x1=\"474\" y1=\"56\" x2=\"530\" y2=\"56\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"474\" y1=\"134\" x2=\"530\" y2=\"134\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"538\" y=\"30\" width=\"150\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"613.0\" y=\"53.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">METRIC Δ</text><text x=\"613.0\" y=\"71.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">primary + guardrails</text><line x1=\"696\" y1=\"56\" x2=\"742\" y2=\"56\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"696\" y1=\"134\" x2=\"742\" y2=\"134\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"750\" y=\"30\" width=\"92\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"796.0\" y=\"53.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SHIP /</text><text x=\"796.0\" y=\"71.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">KILL / RERUN</text><rect x=\"30\" y=\"185\" width=\"812\" height=\"86\" rx=\"12\" fill=\"rgba(255,255,255,.03)\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"436\" y=\"212\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"12.5\" font-weight=\"700\">Why randomisation makes it causal</text><text x=\"436\" y=\"234\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">both arms get similar power users, mobile vs desktop, new vs old —</text><text x=\"436\" y=\"252\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">so the ONLY systematic difference left is the change itself</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two-proportion test — the workhorse"
        },
        {
          "math": "z \\;=\\; \\frac{\\hat{p}_B-\\hat{p}_A}{\\sqrt{\\hat{p}(1-\\hat{p})\\left(\\dfrac{1}{n_A}+\\dfrac{1}{n_B}\\right)}} \\qquad\\text{where } \\hat{p}=\\frac{x_A+x_B}{n_A+n_B}",
          "mcap": "Pooled z-test for two proportions. Signal = difference in conversion rates; noise = combined sampling wobble. |z| beyond ~1.96 → p &lt; 0.05."
        },
        {
          "code": "from statsmodels.stats.proportion import proportions_ztest\nimport numpy as np\n\n# A: 1200/50000 converted   B: 1290/50000 converted\nz, p = proportions_ztest(count=[1290, 1200], nobs=[50000, 50000])\nprint(\"z =\", round(float(z), 3), \"  p =\", round(float(p), 4))\n\n# Report raw conversion rates and relative lift percentage\nprint(\"A:\", 1200/50000, \" B:\", 1290/50000)\nprint(\"lift:\", round((1290/1200 - 1) * 100, 1), \"%\")",
          "lang": "python",
          "label": "run it with statsmodels",
          "out": "z = 2.603   p = 0.0092\nA: 0.024  B: 0.0258\nlift: 7.5 %"
        },
        {
          "note": {
            "t": "tip",
            "title": "One metric to rule the decision",
            "text": "Pick ONE primary metric (conversion, retention D7, latency p99) before starting. Everything else is a guardrail. Teams that 'check all metrics' guarantee themselves a false win somewhere — lesson 3's multiple-testing tax in the wild."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Sizing the experiment BEFORE you start"
        },
        {
          "math": "n \\;\\approx\\; \\frac{2\\,(z_{\\alpha/2}+z_{\\beta})^{2}\\; p(1-p)}{\\delta^{2}}",
          "mcap": "Required users PER ARM: p = baseline rate, δ = the minimum lift worth detecting (MDE), z_β ≈ 0.84 for 80% power. Halve δ → 4× the users. This formula is THE interview favourite."
        },
        {
          "code": "from statsmodels.stats.power import NormalIndPower\nfrom statsmodels.stats.proportion import proportion_effectsize as ph\nimport numpy as np, math\n\n# Compute required sample size per arm as minimum detectable effect shrinks\npower = NormalIndPower()\nfor base, mde in ((0.024, 0.002), (0.024, 0.001), (0.024, 0.0005)):\n    d = ph(base, base + mde)                    # Cohen-style effect size\n    # Halving MDE roughly quadruples the required users per arm\n    n = power.solve_power(effect_size=d, alpha=0.05, power=0.80, ratio=1)\n    print(f\"baseline={base}  MDE={mde*100:.2f}pp  →  {math.ceil(n):>8,} users/arm\")",
          "lang": "python",
          "label": "sample size + why small effects are expensive",
          "out": "baseline=0.024  MDE=0.20pp  →    35,337 users/arm\nbaseline=0.024  MDE=0.10pp  →   141,295 users/arm\nbaseline=0.024  MDE=0.05pp  →   565,086 users/arm"
        },
        {
          "note": {
            "t": "warn",
            "title": "Peeking invalidates everything",
            "text": "Checking p daily and stopping the moment p&lt;0.05 inflates false positives from 5% to 30%+ — you harvest noise. Pre-commit to the sample size, or use proper sequential methods (group-sequential, mSPRT) that adjust α as you look."
          }
        },
        {
          "h": "Runtime traps beyond the formula"
        },
        {
          "list": [
            "<b>Novelty effects:</b> B wins week 1 because it is new; run ≥ 2 full business cycles (2–4 weeks).",
            "<b>Day-of-week mixing:</b> running Mon–Wed only samples a biased week; always cover complete weekly cycles.",
            "<b>Cross-device users:</b> log in on phone, buy on laptop — split at the USER level, not the session level.",
            "<b>SRM (sample ratio mismatch):</b> 50/50 split delivering 50.4/49.6 consistently = broken instrumentation. Always check SRM first — it is the #1 silent experiment killer."
          ]
        },
        {
          "map": "stats:6"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The metric framework and CUPED"
        },
        {
          "table": {
            "head": [
              "Layer",
              "Purpose",
              "Examples"
            ],
            "rows": [
              [
                "primary metric",
                "single ship/kill decision",
                "conversion, D7 retention"
              ],
              [
                "guardrails",
                "the change must not break these",
                "latency p99, error rate, unsubscribe, revenue/user"
              ],
              [
                "diagnostics",
                "explain WHY the result happened",
                "segments, funnel steps, SRM check"
              ]
            ],
            "cap": "A winning primary with a broken guardrail is a NO. Seniors lose nothing by saying 'guardrail failed, do not ship'."
          }
        },
        {
          "p": "<b>CUPED</b> (Controlled-experiment Using Pre-Experiment Data): regress the metric on the user's PRE-experiment value and analyse the residuals — typically 30–50% variance reduction, meaning much shorter tests. The formula is one line, the traffic savings are real money:"
        },
        {
          "math": "\\tilde{Y} \\;=\\; Y - \\theta\\,(X - \\mathbb{E}[X]) \\qquad \\theta=\\frac{\\mathrm{Cov}(X,Y)}{\\mathrm{Var}(X)}",
          "mcap": "Y = metric during experiment, X = same metric pre-experiment. Uses lesson 5's covariance machinery — statistics compounds."
        },
        {
          "iq": [
            {
              "q": "Your A/B shows p = 0.03 at day 3 — do you stop and ship?",
              "a": "No. Early significance from daily peeking is mostly noise (multiple looks inflate α). If it was not pre-planned with a sequential design, keep running to the pre-computed sample size, then decide. If the effect is huge and guardrails are stable, escalate to a sequential test rather than ad-hoc stopping."
            },
            {
              "q": "Why is randomisation the ingredient that makes A/B causal?",
              "a": "It exchanges confounders (skill, device, intent) evenly between arms, so systematic differences collapse to the treatment. Observational 'A/Bs' (comparing yesterday to today) fail exactly here."
            },
            {
              "q": "What is SRM and why do seniors check it before reading p-values?",
              "a": "Sample Ratio Mismatch: observed arm sizes deviating from the designed split beyond chance. It signals assignment bugs, filtering bias or bot traffic — after which any p-value is decorative. Check it with a chi-square against the planned ratio."
            },
            {
              "q": "Experiment shows +2% conversion but guardrail revenue/user is −1.5% — decision?",
              "a": "Do not ship: net business value is ambiguous or negative. Quantify both effects, check segment-level drivers, and consider iterating the variant rather than launching a conversion-for-revenue trade."
            }
          ]
        },
        {
          "hw": [
            "Design a full experiment doc for a fake feature: primary metric, guardrails, MDE, computed sample size via statsmodels, runtime in days using a realistic daily traffic number, and your stopping rule. One page — this exact artifact gets asked in DS/PM interviews."
          ]
        }
      ],
      "check": [
        "A user may visit ten times. The experiment randomizes users. What is a natural independent analysis unit?",
        "User",
        "Page view",
        "Aggregate per user or account for clustering. Treating visits as independent usually understates uncertainty with positive within-user correlation.",
        1
      ],
      "quiz": [
        "A/B Testing",
        [
          "A paired bootstrap resamples matched examples together to estimate variability in a difference.",
          "An A/B test randomly assigns units to competing versions to estimate a causal effect.",
          "A hypothesis test compares a statistic to what a specified null model predicts."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to proportions_ztest and call it before binding (z, p). Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Interview Traps",
      "definition": "Selection bias arises when included observations systematically differ from the population of interest.",
      "mins": 17,
      "tags": [
        "simpson's paradox",
        "survivorship bias",
        "base rate",
        "p-hacking",
        "goodhart's law"
      ],
      "blocks": [
        {
          "p": "A result can reverse after splitting the data by group. Ask who entered the sample and how groups were weighted. Then compare the aggregate with each subgroup before explaining the difference."
        },
        {
          "fig": {
            "t": "Simpson's paradox — aggregates flip the verdict",
            "cap": "Variant B wins in BOTH subgroups (steeper lines) yet A wins overall, because A's users pile up in the easy segment. Aggregation is a decision, not a default.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"50\" y=\"30\" width=\"760\" height=\"230\" fill=\"none\" stroke=\"rgba(255,255,255,.15)\"/><line x1=\"50\" y1=\"260\" x2=\"810\" y2=\"260\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"50\" y1=\"30\" x2=\"50\" y2=\"260\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"110\" y1=\"230\" x2=\"400\" y2=\"170\" stroke=\"#22c55e\" stroke-width=\"2.6\"/><line x1=\"430\" y1=\"205\" x2=\"720\" y2=\"145\" stroke=\"#22c55e\" stroke-width=\"2.6\"/><line x1=\"110\" y1=\"240\" x2=\"400\" y2=\"215\" stroke=\"#fb923c\" stroke-width=\"2.6\"/><line x1=\"430\" y1=\"238\" x2=\"720\" y2=\"212\" stroke=\"#fb923c\" stroke-width=\"2.6\"/><text x=\"120\" y=\"222\" fill=\"#22c55e\" font-size=\"11.5\" font-weight=\"700\">B rises in both segments</text><text x=\"120\" y=\"253\" fill=\"#fb923c\" font-size=\"11.5\">A flatter in both segments</text><line x1=\"110\" y1=\"228\" x2=\"720\" y2=\"120\" stroke=\"#eab308\" stroke-width=\"2.4\" stroke-dasharray=\"7 5\"/><text x=\"480\" y=\"100\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">aggregate: A \"wins\" — the mix, not the medicine</text><text x=\"430\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">x = time · y = conversion · the yellow line ignores segment mix</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "lang": "python",
          "label": "A selected sample can exaggerate success",
          "code": "# Contrast success rate on approved-only cases vs full applicant pool\naccepted = [1]*9 + [0]\nall_cases = accepted + [0]*10\n# Print mean outcome rate for selected vs complete population\nfor xs in (accepted, all_cases):\n    print(sum(xs)/len(xs))",
          "out": "0.9\n0.45"
        },
        {
          "h": "The six traps and their defences"
        },
        {
          "table": {
            "head": [
              "Trap",
              "The lie it tells",
              "Your defence"
            ],
            "rows": [
              [
                "Simpson's paradox",
                "aggregate trend reverses per segment",
                "always cut results by segment mix before deciding"
              ],
              [
                "survivorship bias",
                "sample only contains survivors",
                "ask: who is MISSING from this table?"
              ],
              [
                "base rate fallacy",
                "'test is 99% accurate' sounds perfect",
                "multiply by base rate — rare + imperfect = mostly false alarms"
              ],
              [
                "p-hacking",
                "many tests, publish the winner",
                "pre-register metrics; correct α; holdout confirmation"
              ],
              [
                "Goodhart's law",
                "metric optimised becomes gameable",
                "pair every KPI with a counter-metric"
              ],
              [
                "regression to the mean",
                "extreme results self-correct, 'intervention worked!'",
                "compare against a control group, not the previous extreme"
              ]
            ],
            "cap": "Each row is a real interview question disguised as small talk. Tell one story per trap."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Simpson's paradox with the real kidney-stone numbers"
        },
        {
          "p": "The canonical published case (Charig et al., 1986): two treatments for kidney stones. Overall, Treatment B looks better; inside EVERY stone-size subgroup, Treatment A is better. The confounder: A (open surgery) was used more on LARGE stones — the harder cases."
        },
        {
          "table": {
            "head": [
              "Subset",
              "Treatment A success",
              "Treatment B success"
            ],
            "rows": [
              [
                "small stones",
                "<b>93%</b> (81/87)",
                "87% (234/270)"
              ],
              [
                "large stones",
                "<b>73%</b> (192/263)",
                "69% (55/80)"
              ],
              [
                "<b>BOTH COMBINED</b>",
                "78% (273/350)",
                "<b>83%</b> (289/350)"
              ]
            ],
            "cap": "Combined favours B only because B's patients were 78% small-stone (easy) while A's were only 25%. The medicine did not change — the mix did."
          }
        },
        {
          "note": {
            "t": "tip",
            "title": "The 5-second defence pattern",
            "text": "'Show me the segment breakdown' — then: 'who is in each bucket and why?' Any BI dashboard, model report or experiment result can be challenged with exactly these two sentences."
          }
        },
        {
          "h": "Base rate fallacy — the airport scanner"
        },
        {
          "math": "P(\\text{guilty}\\mid \\text{alert}) \\;=\\; \\frac{P(\\text{alert}\\mid \\text{guilty})\\,P(\\text{guilty})}{P(\\text{alert}\\mid \\text{guilty})\\,P(\\text{guilty}) + P(\\text{alert}\\mid \\text{innocent})\\,P(\\text{innocent})}",
          "mcap": "Same engine as Bayes' theorem (Probability chapter). A 99%-accurate scanner over 0.1% prevalence still flags mostly innocents — precision collapses when the base rate is tiny. Fraud/anomaly ML inherits this whole cloth."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Goodhart's law in production ML"
        },
        {
          "p": "When a measure becomes a target, it ceases to be a good measure. Optimize engagement → clickbait wins. Optimize calls handled → agents hang up. In ML: optimize a proxy metric long enough and the model exploits its gaps. Defences: multiple objectives, counter-metrics, human audits, and holding out a 'cheating detector' metric nobody optimizes."
        },
        {
          "iq": [
            {
              "q": "Aggregate says A, every segment says B — which do you report?",
              "a": "Segment-level, with the mix explained. Aggregation answered a different question ('which segment is this population made of?'). Decide per your actual decision unit — and if the mix is skewed, that itself is the finding to escalate."
            },
            {
              "q": "Your fraud model shows 99.7% accuracy. Why is that number almost useless?",
              "a": "Fraud is ~0.1% of events, so predicting 'never fraud' scores 99.9%. With rare classes, read precision/recall and precision-at-alert-budget — the base rate fallacy dressed as a KPI."
            },
            {
              "q": "Team reports +5% DAU after a gamification launch. Two statistical follow-ups?",
              "a": "1) Where is the control group — is this regression to the mean after an unusual dip? 2) Is it survivorship — did inactive users churn out, mechanically lifting the average? Plus: check whether the gain concentrates in already-active users (Goodhart)."
            },
            {
              "q": "How does p-hacking show up in ML specifically?",
              "a": "Retraining on many validation splits/seeds until one leaderboard run looks good, testing many feature sets and reporting only the winner, or stopping training when the val metric spikes. Cure: fixed evaluation protocol, multiple seeds reported, holdout untouched until the end."
            }
          ]
        },
        {
          "hw": [
            "Pick any public dataset. Find ONE Simpson-style flip: a relationship that reverses when you split by a third variable (try aggregate vs per-group correlations). Document it in a notebook with the aggregated table, the per-segment tables, and the mix explanation."
          ]
        }
      ],
      "check": [
        "A segment wins in both regions but loses in aggregate. What should you inspect?",
        "Different region weights",
        "The alphabetical order of regions",
        "Simpson’s paradox can arise when cohorts mix easy and difficult cases in different proportions.",
        0
      ],
      "quiz": [
        "Interview Traps",
        [
          "Selection bias arises when included observations systematically differ from the population of interest.",
          "An A/B test randomly assigns units to competing versions to estimate a causal effect.",
          "A p-value measures tail probability under a null model. Confidence intervals come from procedures with stated long-run coverage."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Compute [1] * 9 and [0] before applying Add. Track units or tensor dimensions, then write the result beside accepted.",
          "2": "Compute accepted and [0] * 10 before applying Add. Track units or tensor dimensions, then write the result beside all_cases.",
          "4": "Bind xs to each item of (accepted, all_cases). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Paired bootstrap for a model comparison",
      "definition": "A paired bootstrap resamples matched examples together to estimate variability in a difference.",
      "blocks": [
        {
          "p": "Two models predict the same six deliveries. A manager asks whether the new model reliably reduces absolute error. Preserve the pairing by calculating one improvement per delivery, then resampling those differences. Positive values favour the new system."
        },
        {
          "flow": [
            [
              "Pair rows",
              "Same delivery IDs"
            ],
            [
              "Subtract",
              "Old error − new error"
            ],
            [
              "Resample",
              "6 draws, 5000 times"
            ],
            [
              "Summarize",
              "Middle 95% of means"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The differences are 2, 1, −1, 2, −2 and 1. Their average is 0.5. A resample containing the third and fifth observations several times can reverse the sign. The interval shows how sensitive the conclusion is to the observed mix of deliveries."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "stats"
        },
        {
          "code": "from random import Random\nfrom statistics import mean\n# Compute per-item paired error reductions between old and new models\nold, new = [5,4,2,6,1,3], [3,3,3,4,3,2]\ndelta = [a-b for a,b in zip(old,new,strict=True)]\n# Resample paired differences 5,000 times with a fixed RNG seed\nrng = Random(24)\nmeans = sorted(mean(rng.choices(delta, k=len(delta))) for _ in range(5000))\n# Extract 2.5th and 97.5th percentiles (95% CI) and verify it spans zero\nlow, high = means[125], means[4874]\nassert low < 0 < high\nprint(\"Gain\", mean(delta), \"interval\", round(low,2), round(high,2))",
          "lang": "python",
          "label": "lab_stats.py",
          "out": "Gain 0.5 interval -0.67 1.67"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "This percentile interval is an approximation. With only six observations its endpoints are especially fragile. If deliveries cluster by driver, draw drivers with replacement and include their deliveries. Decide whether each driver or each delivery gets equal weight. Independent row resampling can overstate precision."
        },
        {
          "task": "Replace each new error with the old error minus one. What distribution should you get?",
          "solution": "Every paired difference equals one, so every bootstrap mean is one. The collapsed interval describes this fixture and cannot guarantee zero uncertainty on future populations."
        },
        {
          "bridge": "evaluation:5",
          "name": "Cross-Validation Strategies",
          "source": null
        },
        {
          "h": "Bootstrap the decision unit"
        },
        {
          "p": "Two policies score the same customers. Build differences within customer first, then sample whole customers with replacement. If each customer generated many tickets, an independent ticket bootstrap would overstate the amount of independent evidence. Here positive values mean cost saved."
        },
        {
          "code": "from random import Random\n# Seed RNG and define per-unit savings across 8 decision units\nr = Random(12)\nsavings = [4,1,-5,2,0,3,-2,1]\n# Bootstrap 4,000 resampled means and report mean with 95% bounds\nmeans = sorted(sum(r.choices(savings,k=len(savings)))/len(savings) for _ in range(4000))\nprint(sum(savings)/len(savings),means[100],means[3899])",
          "label": "Bootstrap the decision unit",
          "lang": "python",
          "verify": "run",
          "out": "0.5 -1.5 2.25"
        },
        {
          "task": "The interval crosses zero. What would you tell the reviewer?",
          "solution": "The sample mean favors the candidate but these data permit a loss. Specify a practical margin and collect new representative customers before promotion."
        }
      ],
      "mins": 24,
      "tags": [
        "Chapter lab",
        "resampling",
        "confidence interval",
        "paired differences"
      ],
      "check": [
        "Why use the same sampled index for both models?",
        "It preserves shared case difficulty",
        "It guarantees a positive improvement",
        "Paired differences remove shared variation. Independent resampling would break the comparison on the same delivery.",
        0
      ],
      "quiz": [
        "Each customer owns many tickets and sees both policies. What should a paired bootstrap sample?",
        [
          "Customers with both policy results together.",
          "Independent tickets from opposite policy groups.",
          "Only customers where the candidate won."
        ],
        0
      ],
      "transfer": [
        "Four user scores are 1, 2, 3 and 94. What is the median?",
        "Average the two middle order statistics.",
        2.5,
        "The mean is 25. For typical experience use the median, and retain tail metrics to expose the user at 94."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "3": "Evaluate ([5, 4, 2, 6, 1, 3], [3, 3, 3, 4, 3, 2]) before assigning (old, new). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Build delta by iterating over zip(old, new, strict=True). Follow one retained item through each filter and into the output.",
          "6": "Evaluate the arguments to Random and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to sorted and call it before binding means. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate (means[125], means[4874]) before assigning (low, high). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "The invariant is low < 0 < high. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    }
  ]
});
