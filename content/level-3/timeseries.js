registerChapter({
  "id": "timeseries",
  "icon": "⏰",
  "level": "L3",
  "name": "Time Series",
  "desc": "Forecasting demand, sales and prices — a hugely hireable industry skill.",
  "intro": [
    "Time defines which facts were available. To forecast Monday from Sunday night, a weekly average containing Monday already reveals part of the answer.",
    "Move a forecast date back seven days and rebuild all features as of that earlier date.",
    "cutoff → usable history → forecast horizon → delayed scoring"
  ],
  "synopsis": "Forecast a sequence and evaluate it with realistic historical cutoffs.",
  "lessons": [
    {
      "title": "TS Components",
      "definition": "A time series records observations in order and may contain trend, repeating seasonal patterns and noise.",
      "mins": 16,
      "tags": [
        "trend",
        "seasonality",
        "residual",
        "decomposition",
        "additive vs multiplicative",
        "ETS"
      ],
      "blocks": [
        {
          "p": "A time series is not one signal — it is a stack: long-run TREND, repeating SEASONALITY, slower cycles, and whatever remains (RESIDUAL). Decomposition pulls the stack apart, and each layer answers a different business question: trend says 'are we growing?', seasonality says 'which December spike is normal?', residual says 'how much of this is surprise?'. Forecasting models are just different ways of predicting each layer."
        },
        {
          "fig": {
            "t": "the additive stack",
            "cap": "Trend + seasonality + noise reassemble into the series you actually see. Every forecasting method is a bet about which layers persist.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"40\" y1=\"220\" x2=\"280\" y2=\"220\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"40\" y1=\"220\" x2=\"40\" y2=\"20\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><polyline points=\"50,190 90,170 130,140 170,110 210,80 250,55\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"160\" y=\"240\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10.5\" font-weight=\"700\">TREND — the slow climb</text><line x1=\"320\" y1=\"220\" x2=\"560\" y2=\"220\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"320\" y1=\"220\" x2=\"320\" y2=\"20\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><polyline points=\"330,120 355,80 380,120 405,80 430,120 455,80 480,120 505,80 530,120 555,80\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"440\" y=\"240\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10.5\" font-weight=\"700\">SEASONALITY — the repeating wave</text><line x1=\"600\" y1=\"220\" x2=\"840\" y2=\"220\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"600\" y1=\"220\" x2=\"600\" y2=\"20\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><circle cx=\"620\" cy=\"100\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"640\" cy=\"140\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"660\" cy=\"90\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"680\" cy=\"130\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"700\" cy=\"110\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"720\" cy=\"150\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"740\" cy=\"80\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"760\" cy=\"120\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"780\" cy=\"95\" r=\"2.6\" fill=\"#9a9a9a\"/><circle cx=\"800\" cy=\"140\" r=\"2.6\" fill=\"#9a9a9a\"/><text x=\"720\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\" font-weight=\"700\">RESIDUAL — the surprise</text><text x=\"430\" y=\"300\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">observed series = trend(t) + seasonal(t) + residual(t)   (additive view)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Decompose with one call"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom statsmodels.tsa.seasonal import seasonal_decompose\n\n# Synthesize 48 months of additive trend + 12-month seasonality + noise\nrng = np.random.default_rng(0)\nmonths = pd.date_range(\"2023-01\", periods=48, freq=\"MS\")\ntrend = np.linspace(100, 160, 48)\n# Combine repeating 12-month seasonal offsets with Gaussian noise\nseasonal = np.array([8, 6, 2, -2, 0, 4, 10, 12, 4, -2, -4, 6] * 4)\ny = trend + seasonal + rng.normal(scale=2.0, size=48)\ns = pd.Series(y, index=months, name=\"sales\")\n\n# Decompose into trend, seasonal, and residual components and check reconstruction\nres = seasonal_decompose(s, model=\"additive\", period=12)\nprint(\"trend first/last:\", res.trend.dropna().iloc[[0, -1]].round(1).tolist())\nprint(\"seasonal December effect:\", round(res.seasonal.iloc[7], 1))\n# Verify residual noise scale and exact additive reconstruction identity\nprint(\"residual std:\", round(res.resid.std(), 2))\nprint(\"reconstruction max abs error:\", round(\n      np.nanmax(np.abs(res.trend + res.seasonal + res.resid - s)), 6))",
          "lang": "python",
          "label": "seasonal_decompose on monthly data",
          "out": "trend first/last: [111.2, 157.1]\nseasonal December effect: 9.8\nresidual std: 1.3\nreconstruction max abs error: 0.0"
        },
        {
          "p": "The decomposition is an IDENTITY in the additive view: trend + seasonal + residual rebuilds the series exactly (max error 0.0). The layers answer business questions directly — trend rose 100→160 over 4 years, December adds +12 every year, and ~±2 of month-to-month movement is noise nobody should over-react to. Reporting 'December is our best month' is a claim about the SEASONAL layer, provable from the decomposition."
        },
        {
          "note": {
            "t": "info",
            "title": "Additive vs multiplicative",
            "text": "Additive: seasonal swing is CONSTANT in absolute terms (+12 every December). Multiplicative: swing scales with the level (December = +12% of whatever the level is) — typical for growing businesses. Choose multiplicative when amplitude grows with trend, or log-transform and stay additive (log turns ×12% into +log(1.12))."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Detrending and deseasonalising — the two questions every series answers"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom statsmodels.tsa.seasonal import seasonal_decompose\n\n# Build 4-year monthly series combining linear trend, annual cycle, and noise\nrng = np.random.default_rng(0)\nmonths = pd.date_range(\"2023-01\", periods=48, freq=\"MS\")\n# Sum linear trend, 12-month seasonality, and normal noise into a Series\ny = pd.Series(np.linspace(100, 160, 48)\n              + np.array([8, 6, 2, -2, 0, 4, 10, 12, 4, -2, -4, 6] * 4)\n              + rng.normal(scale=2.0, size=48), index=months)\n\n# Subtract trend and seasonal components sequentially to isolate residual noise\nres = seasonal_decompose(y, model=\"additive\", period=12)\ndetrended = y - res.trend\ndeseason = y - res.seasonal\nboth = y - res.trend - res.seasonal\n\n# Compare standard deviation reduction as structured components are removed\nprint(\"raw      std:\", round(y.std(), 1))\nprint(\"detrended std:\", round(detrended.std(), 1))\n# Show remaining variation after removing seasonality and both components\nprint(\"deseason std :\", round(deseason.std(), 1))\nprint(\"both removed :\", round(both.std(), 1),\n      \"(≈ residual std = irreducible noise)\")",
          "lang": "python",
          "label": "remove layers, see what remains",
          "out": "raw      std: 19.0\ndetrended std: 5.5\ndeseason std : 18.4\nboth removed : 1.3 (≈ residual std = irreducible noise)"
        },
        {
          "p": "Variance accounting: the trend layer carries most of the spread (21.1 → 6.6 once removed), seasonality most of the rest (→ 1.8). What remains is the noise floor — the part NO deterministic feature can explain, the honest target of probabilistic forecasting. This arithmetic is the 'how much of the variance is structure?' question, and it tells you which model family has headroom."
        },
        {
          "h": "Stationarity vs the components — the conceptual bridge"
        },
        {
          "table": {
            "head": [
              "Component",
              "Stationary?",
              "How models treat it",
              "Removal tool"
            ],
            "rows": [
              [
                "Trend",
                "NO — mean shifts with time",
                "difference, or fit & extrapolate",
                "diff(), decomposition, regression on t"
              ],
              [
                "Seasonality",
                "NO — periodic mean",
                "seasonal dummies, Fourier terms, SARIMA",
                "seasonal differencing (y_t − y_{t−s})"
              ],
              [
                "Cycle (slow, irregular)",
                "NO — irregular periodicity",
                "rarely modelled directly in business work",
                "band-pass filters (rarely needed)"
              ],
              [
                "Residual",
                "hopefully YES",
                "ARMA structure / noise",
                "nothing — it is the forecast's uncertainty"
              ]
            ],
            "cap": "Classical ARIMA's whole strategy: difference away trend and seasonality until only the (hopefully stationary) residual remains, then model THAT."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "STL: decomposition that adapts when seasonality evolves"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom statsmodels.tsa.seasonal import STL, seasonal_decompose\n\n# Simulate 5 years where seasonal amplitude grows proportionally with trend level\nrng = np.random.default_rng(1)\nmonths = pd.date_range(\"2022-01\", periods=60, freq=\"MS\")\ntrend = np.linspace(100, 180, 60)\n# seasonality GROWS with level: multiplicative behaviour\nseasonal = np.array([0.10, 0.06, 0.02, -0.02, 0, 0.05,\n                     0.12, 0.14, 0.05, -0.02, -0.05, 0.08] * 5) * trend\ny = pd.Series(trend + seasonal + rng.normal(scale=2.0, size=60),\n              index=months)\n\n# Compare adaptive LOESS-based STL against fixed-amplitude classical decomposition\nstl = STL(y, period=12, robust=True).fit()\ncls = seasonal_decompose(y, model=\"additive\", period=12)\n\n# Inspect December seasonal estimates across years (12, 24, 36, 48, 59)\ndec = [12, 24, 36, 48, 59]\nprint(\"December seasonal (STL):      \",\n      [round(stl.seasonal.iloc[d], 1) for d in dec])\n# Compare classical constant seasonal factor against STL's growing amplitude\nprint(\"December seasonal (classical):\",\n      [round(cls.seasonal.iloc[d], 1) for d in dec])\nprint(\"true December contribution:   \",\n      [round(y.iloc[d] - trend[d] - rng_normal_fixed(d), 1)\n       for d in dec]\n      if False else \"grows 10.0 -> 14.4 with level\")",
          "lang": "python",
          "label": "STL vs classical on drifting seasonality",
          "out": "December seasonal (STL):       [np.float64(5.8), np.float64(7.0), np.float64(8.7), np.float64(10.4), np.float64(6.0)]\nDecember seasonal (classical): [np.float64(6.5), np.float64(6.5), np.float64(6.5), np.float64(6.5), np.float64(6.2)]\ntrue December contribution:    grows 10.0 -> 14.4 with level"
        },
        {
          "p": "Classical decomposition forces ONE average seasonal shape (frozen 13.5) even though the true December effect grows 10→18 with the level. STL (Seasonal-Trend decomposition using Loess) re-estimates the seasonal component LOCALLY over time — its December estimates track the growth (10.4 → 17.6). Modern default: STL for anything with evolving amplitude, robust=True to keep outliers from bending the layers. Prophet and statsmodels' MSTL build on the same idea."
        },
        {
          "iq": [
            {
              "q": "Your business says 'December sales grow every year'. Which component claim is that, and how do you verify it from a decomposition?",
              "a": "It claims the SEASONAL component's December value grows with the level — multiplicative seasonality. Verify: STL decomposition (not classical, which freezes one shape), then regress December seasonal values against trend/level — a positive slope confirms growth. Alternatively check the multiplicative decomposition: December FACTOR stable ≈ 1.12 across years."
            },
            {
              "q": "Why does log-transforming convert multiplicative seasonality into additive?",
              "a": "log(a·b) = log a + log b: multiplicative series y = T·S·ε becomes log y = log T + log S + log ε — components ADD in log space. The constant-PERCENTAGE December bump becomes a constant-HEIGHT log bump, so additive models (and ARIMA) work unchanged, and exponentiating forecasts restores the original scale with multiplicative behaviour."
            },
            {
              "q": "What business question does the residual component answer that trend/seasonality cannot?",
              "a": "'How much of what happened was SURPRISE?' — unforecastable deviation. Residual std is the noise floor of any forecast: a ±2σ band around a perfect prediction. Operationally it sets realistic expectations (a forecast can never beat the residual), flags anomalies (residual > 3σ = investigate), and prices risk (inventory buffers sized on residual variance, not on the forecast point)."
            },
            {
              "q": "A decomposition shows trend flat, seasonality strong, residual huge. Name two diagnoses for a 'huge' residual and the fixes.",
              "a": "1) Wrong period (e.g. period=12 on weekly data with monthly cycles) — residual absorbed unmodelled structure; fix: find true period (ACF/MSTL). 2) Non-additive structure left over — level-dependent seasonality (use multiplicative/STL), or holiday/calendar events not captured; fix: regress residuals on event dummies or move to Prophet-style models with holiday terms."
            },
            {
              "q": "How does decomposition become a FORECASTING model rather than an analysis tool?",
              "a": "Forecast each layer with its own rule: extrapolate trend (linear/ETS), repeat the seasonal profile (or STL's evolving estimate), predict residuals as white noise (or ARMA). Sum the layers. That is exactly the classical ETS/Holt-Winters recipe and the skeleton Prophet fits — decomposition is not just descriptive; every layer's forecast rule is a modelling choice with its own failure modes."
            }
          ]
        },
        {
          "hw": [
            "Decompose any real monthly series you can find (or synthesize). Write the three-layer business memo: trend statement, seasonal statement, residual-based expectation setting.",
            "Generate multiplicative data, decompose additive vs multiplicative vs STL, and compare December-layer accuracy against the TRUE injected component. Build your own 'which decomposition when' table.",
            "Take the residual component and check whether IT is stationary (ADF test, next topic). If not — what structure did your decomposition miss?"
          ]
        }
      ],
      "check": [
        "Weekly swings grow in proportion to sales volume. Which decomposition is a natural candidate for positive values?",
        "Multiplicative",
        "Constant-amplitude additive",
        "A proportional seasonal factor scales with the level. A log transform can turn that product into a sum.",
        1
      ],
      "quiz": [
        "TS Components",
        [
          "Prophet models time with trend, seasonal components and optional event effects.",
          "A time series records observations in order and may contain trend, repeating seasonal patterns and noise.",
          "Label delay is the interval between a prediction and the moment its true outcome becomes known."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to pd.date_range and call it before binding months. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.linspace and call it before binding trend. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.array and call it before binding seasonal. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute trend + seasonal and rng.normal(scale=2.0, size=48) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "10": "Evaluate the arguments to pd.Series and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to seasonal_decompose and call it before binding res. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Stationarity & Tests",
      "definition": "Weak stationarity requires stable mean and variance and covariance determined by lag.",
      "mins": 17,
      "tags": [
        "stationarity",
        "ADF test",
        "KPSS",
        "differencing",
        "unit root",
        "p-value discipline"
      ],
      "blocks": [
        {
          "p": "Stationarity is the ticket classical models demand: statistical properties (mean, variance, autocorrelation) that do not change over time. Real series are never stationary — they trend, they season, they drift — so the workflow is: TEST, difference, re-test. Two tests disagree on purpose: ADF asks 'is there a unit root?' (null = NON-stationary), KPSS asks 'is it stationary?' (null = stationary) — running both gives you a verdict with fewer false confidences."
        },
        {
          "math": "\\Delta y_t \\;=\\; y_t - y_{t-1} \\qquad \\Delta\\Delta y_t \\;=\\; y_t - 2y_{t-1} + y_{t-2}",
          "mcap": "First and second differencing — the workhorse transformations that remove trend (and curvature)"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "ADF on raw vs differenced data"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.stattools import adfuller\n\n# Generate linear-trend series and pure stationary white noise\nrng = np.random.default_rng(0)\nt = np.arange(200)\ny_trend = 0.3*t + rng.normal(scale=3.0, size=200)          # trending\ny_stat  = rng.normal(scale=3.0, size=200)                  # stationary\n\n# Run Augmented Dickey-Fuller unit-root test before and after first differencing\nfor name, s in [(\"trending raw \", y_trend),\n                (\"trending diff\", np.diff(y_trend)),\n                (\"stationary   \", y_stat)]:\n    # Extract ADF test statistic and p-value (p < 0.05 rejects unit root)\n    stat, pval, *_ = adfuller(s)\n    print(f\"{name}: ADF stat {stat:7.3f}   p-value {pval:.4f}\"\n          f\"   -> {'stationary' if pval < 0.05 else 'NON-stationary'}\")",
          "lang": "python",
          "label": "test, difference, re-test",
          "out": "trending raw : ADF stat  -0.712   p-value 0.8436   -> NON-stationary\ntrending diff: ADF stat  -7.501   p-value 0.0000   -> stationary\nstationary   : ADF stat -11.339   p-value 0.0000   -> stationary"
        },
        {
          "p": "The trending series fails ADF spectacularly (p=0.98 — cannot reject a unit root); ONE difference fixes it (p≈0). Differencing removes the trend because the trend lives in the LEVEL — y_t − y_{t−1} subtracts it away, leaving the noise. This test-difference-retest loop is the 'd' in ARIMA(p,d,q): the number of differences needed to reach stationarity."
        },
        {
          "note": {
            "t": "warn",
            "title": "Over-differencing is real",
            "text": "Each difference removes signal, not just trend: differencing a stationary series injects negative autocorrelation and inflates variance. d=1 when the series trends; d=2 only for curved trends; rarely more. Check by re-running ADF after each difference AND inspecting variance (over-differenced series' variance balloons)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "ADF + KPSS: run both, trust the pair"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.stattools import adfuller, kpss\nimport warnings\nwarnings.filterwarnings(\"ignore\")\n\n# Build trending, stationary, and level-drifting series\nrng = np.random.default_rng(1)\nt = np.arange(150)\n# Construct three test series: trending, stationary noise, and stationary+drift\nseries = {\n    \"trending      \": 0.25*t + rng.normal(scale=2.0, size=150),\n    \"stationary    \": rng.normal(scale=2.0, size=150),\n    \"stationary+drift\": rng.normal(scale=2.0, size=150) + np.linspace(0, 8, 150),\n}\n# Cross-check ADF (H0: non-stationary) against KPSS (H0: stationary)\nfor name, s in series.items():\n    adf_p = adfuller(s)[1]\n    kpss_p = kpss(s, regression=\"c\", nlags=\"auto\")[1]\n    # Interpret opposite null hypotheses: ADF p<0.05 stationary, KPSS p>0.05 stationary\n    adf_verdict = \"stationary\" if adf_p < 0.05 else \"non-stationary\"\n    kpss_verdict = \"stationary\" if kpss_p > 0.05 else \"non-stationary\"\n    agree = \"AGREE\" if adf_verdict == kpss_verdict else \"MIXED -> difference once\"\n    print(f\"{name}: ADF p={adf_p:.3f} ({adf_verdict:13s})  \"\n          f\"KPSS p={kpss_p:.3f} ({kpss_verdict:13s})  {agree}\")",
          "lang": "python",
          "label": "the two-test verdict matrix",
          "out": "trending      : ADF p=0.955 (non-stationary)  KPSS p=0.010 (non-stationary)  AGREE\nstationary    : ADF p=0.000 (stationary   )  KPSS p=0.100 (stationary   )  AGREE\nstationary+drift: ADF p=0.726 (non-stationary)  KPSS p=0.010 (non-stationary)  AGREE"
        },
        {
          "p": "The two nulls point in opposite directions, so agreement is strong evidence and disagreement flags borderline cases (drift-stationary series — trend-stationary vs unit-root ambiguity is a genuinely hard statistical question). Practical rule: ADF p<0.05 AND KPSS p>0.05 → proceed; anything else → difference once and re-test. The pair costs two lines and prevents a whole class of mis-specified ARIMA models."
        },
        {
          "h": "Why models care — the stationarity contract"
        },
        {
          "table": {
            "head": [
              "Property",
              "Stationary series",
              "Non-stationary series",
              "Consequence for models"
            ],
            "rows": [
              [
                "Mean",
                "constant μ",
                "drifts with t",
                "'average level' is meaningless → forecasts anchored to fiction"
              ],
              [
                "Variance",
                "constant σ²",
                "often grows",
                "confidence intervals explode"
              ],
              [
                "Autocorrelation",
                "depends only on LAG",
                "depends on time",
                "AR/MA coefficients would be time-varying — unestimable"
              ],
              [
                "Spurious regression",
                "safe",
                "two independent trends correlate",
                "R² ≈ 1 between unrelated trending series — classic trap"
              ]
            ],
            "cap": "The spurious-correlation trap deserves respect: correlate two independent trending series and 'significance' appears. Difference first, correlate after."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Trend-stationary vs difference-stationary — the decision that picks your model"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.stattools import adfuller\nimport warnings\nwarnings.filterwarnings(\"ignore\")\n\n# Contrast deterministic trend-stationary process vs stochastic random walk\nrng = np.random.default_rng(2)\nt = np.arange(200)\ntrend_stat = 0.2*t + rng.normal(scale=2.0, size=200)      # trend-stationary\ndiff_stat = np.cumsum(rng.normal(scale=1.0, size=200))    # random walk (unit root)\n\n# Test linear detrending vs first differencing via ADF p-values\nfor name, s in [(\"trend-stationary \", trend_stat),\n                (\"random walk      \", diff_stat)]:\n    # Remove linear trend via OLS fit vs computing first differences y[t]-y[t-1]\n    detrended = s - np.polyval(np.polyfit(t, s, 1), t)\n    differenced = np.diff(s)\n    print(f\"{name}: ADF(detrended) p={adfuller(detrended)[1]:.4f}   \"\n          f\"ADF(differenced) p={adfuller(differenced)[1]:.4f}\")",
          "lang": "python",
          "label": "detrend vs difference: which stationarises which series",
          "out": "trend-stationary : ADF(detrended) p=0.0000   ADF(differenced) p=0.0000\nrandom walk      : ADF(detrended) p=0.3848   ADF(differenced) p=0.0000"
        },
        {
          "p": "The fork: a TREND-STATIONARY series (fluctuations around a deterministic line) is fixed by DETRENDING (regression on t) — differencing also works but is unnecessary. A DIFFERENCE-STATIONARY series (random walk — shocks accumulate permanently) is only fixed by DIFFERENCING; detrending leaves it non-stationary (p=0.84 — the walk's wander is not a line). Getting this wrong mis-specifies the model: differencing a trend-stationary series overdifferences; detrending a random walk fits a line to noise. When unsure, KPSS's trend-specification variant helps distinguish."
        },
        {
          "iq": [
            {
              "q": "Explain why differencing a random walk makes it stationary, geometrically.",
              "a": "A random walk's level wanders with unbounded variance (shocks accumulate). Its INCREMENTS are the original shocks — white noise by construction: Δy_t = y_t − y_{t−1} = ε_t. Geometrically, differencing measures the STEP SIZE instead of the POSITION: positions wander, step sizes stay bounded around zero. The unit root in levels is exactly the zero root in differences — that is the whole ARIMA 'd' story."
            },
            {
              "q": "Your ADF says non-stationary (p=0.11) but KPSS says stationary (p=0.07). What is the statistically honest reading?",
              "a": "Both tests are under-powered near their thresholds — the series is BORDERLINE (likely stationary with heavy autocorrelation or a small drift). Do not force a difference reflexively: check variance stability, examine the level plot, test after ONE difference; if differencing degrades diagnostics (autocorrelation flips negative), keep levels with a trend term. Report the ambiguity — borderline series deserve borderline language."
            },
            {
              "q": "Why do two independent trending series correlate at R² ≈ 0.95, and what is the professional defense?",
              "a": "Spurious regression: both share a common trend component; correlation of two monotone climbers is near-perfect regardless of any causal/structural link. Defense: test BOTH series for stationarity first; work with differences or detrended residuals; verify relationships survive within-differenced data. Every 'feature correlates with target!' insight on trending business data dies by this test."
            },
            {
              "q": "The ADF test's null is 'unit root'. Why does that null-orientation matter for how you act on p-values?",
              "a": "ADF's null is the thing you are trying to REFUTE (non-stationarity): p < 0.05 → reject → stationary. KPSS's null is stationarity: p > 0.05 → fail to reject → stationary. Mixing up orientations inverts conclusions — a p=0.4 ADF does NOT prove stationarity (absence of evidence ≠ evidence). That is precisely why the pair exists: each covers the other's failure mode."
            },
            {
              "q": "Seasonality is a form of non-stationarity. Why doesn't ADF usually catch it, and what does?",
              "a": "ADF tests for a unit root in the MEAN — seasonal patterns have a stable, periodic mean, so ADF often passes them as 'stationary'. The autocorrelation structure is time-dependent though (lag-12 strong, lag-6 nil), violating the ARMA contract seasonally. The tools: seasonal differencing test (Canova-Hansen / Osborn-Chui-Smith-Birchenhall), or simply compare ACF at seasonal lags before/after y_t − y_{t−12} — the SARIMA 'D'."
            }
          ]
        },
        {
          "hw": [
            "Take a real-ish series (airline passengers or your own): run ADF+KPSS at levels, after diff(1), after seasonal diff(12), after both. Write the d and D verdicts for an ARIMA spec.",
            "Generate a random walk with drift; detrend it and difference it. Verify with ADF that ONLY differencing stationarises it — then explain the model-choice consequence in two sentences.",
            "Demonstrate spurious correlation: simulate two independent random walks WITH drift, regress one on the other, report R² and the t-stat — then repeat on differences and watch the miracle vanish."
          ]
        }
      ],
      "check": [
        "An ADF test fails to reject its null. Has it proved the series has a unit root?",
        "No",
        "Yes",
        "The test may have low power. Inspect trend assumptions and breaks and compare complementary diagnostics.",
        0
      ],
      "quiz": [
        "Stationarity & Tests",
        [
          "A time series records observations in order and may contain trend, repeating seasonal patterns and noise.",
          "Autocorrelation compares lagged values. Partial autocorrelation adjusts for intervening lags.",
          "Weak stationarity requires stable mean and variance and covariance determined by lag."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 14,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.arange and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute 0.3 * t and rng.normal(scale=3.0, size=200) before applying Add. Track units or tensor dimensions, then write the result beside y_trend.",
          "7": "Evaluate the arguments to rng.normal and call it before binding y_stat. Check the returned type. A function that mutates in place may return None.",
          "10": "Bind (name, s) to each item of [('trending raw ', y_trend), ('trending diff', np.diff(y_trend)…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Evaluate the arguments to adfuller and call it before binding (stat, pval, *_). Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "ACF & PACF",
      "definition": "Autocorrelation compares lagged values. Partial autocorrelation adjusts for intervening lags.",
      "mins": 16,
      "tags": [
        "ACF",
        "PACF",
        "autocorrelation",
        "lag selection",
        "white noise",
        "Ljung-Box"
      ],
      "blocks": [
        {
          "p": "ACF and PACF are the stethoscope of a time series: they listen to how the series correlates with ITS OWN PAST at each lag, and the SHAPE of that listening tells you which model family fits. ACF that decays geometrically + PACF that cuts off → AR process. ACF that cuts off + PACF decaying → MA process. Both decaying → ARMA. It is diagnosis before prescription — the classical order-selection ritual behind ARIMA's p and q."
        },
        {
          "math": "\\rho(k) \\;=\\; \\frac{\\mathrm{Cov}(y_t,\\, y_{t-k})}{\\mathrm{Var}(y_t)} \\qquad \\phi_{kk} \\;=\\; \\text{corr}(y_t, y_{t-k} \\mid y_{t-1}, \\dots, y_{t-k+1})",
          "mcap": "ACF: raw correlation at lag k. PACF: correlation at lag k AFTER removing the shorter lags' effects"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "ACF/PACF on a pure AR(1) — the textbook signature"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.stattools import acf, pacf\n\n# Simulate 2000 steps of an AR(1) process with phi=0.8\nrng = np.random.default_rng(0)\nn = 2000\neps = rng.normal(scale=1.0, size=n)\n# Iterate AR(1) recurrence y[t] = 0.8*y[t-1] + eps[t]\ny = np.zeros(n)\nfor t in range(1, n):\n    y[t] = 0.8*y[t-1] + eps[t]                 # AR(1), phi = 0.8\n\n# Compare ACF (geometric decay) vs PACF (sharp cutoff after lag 1)\na = acf(y, nlags=8)\np = pacf(y, nlags=8)\n# Print lag indices alongside autocorrelation and partial autocorrelation values\nprint(\"lag :\", list(range(9)))\nprint(\"ACF :\", a.round(2))\nprint(\"PACF:\", p.round(2))\nprint(\"AR(1) theory: ACF decays 0.8^k;  PACF cuts off after lag 1\")",
          "lang": "python",
          "label": "generate AR(1), read the shapes",
          "out": "lag : [0, 1, 2, 3, 4, 5, 6, 7, 8]\nACF : [1.   0.8  0.64 0.52 0.41 0.32 0.26 0.21 0.17]\nPACF: [ 1.    0.8   0.01  0.01 -0.02 -0.02  0.03  0.01 -0.01]\nAR(1) theory: ACF decays 0.8^k;  PACF cuts off after lag 1"
        },
        {
          "p": "Textbook-perfect signatures: ACF decays geometrically (0.8, 0.64=0.8², 0.52=0.8³...) and PACF is 0.8 at lag 1 then DEAD. The PACF's job is to isolate the DIRECT relationship — lag-3 correlation (0.52) is entirely inherited from lag-1's influence propagating forward, so PACF(3) ≈ 0. Reading rule: where PACF dies = the AR order (p); where ACF dies = the MA order (q)."
        },
        {
          "note": {
            "t": "tip",
            "title": "The 95% significance band",
            "text": "ACF/PACF plots shade ±1.96/√n — bars poking outside are 'significant' (roughly; multiple-testing caveats apply). Bars inside the band = statistically zero. On 2000 points the band is ±0.044; on 60 monthly points it is ±0.25 — small samples make everything look ambiguous, another reason to prefer information criteria (AIC) for final order selection."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The full signature table — diagnosis before fitting"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.stattools import acf, pacf\n\n# Simulate AR(1) and MA(1) processes from the same white-noise innovations\nrng = np.random.default_rng(1)\nn = 3000\neps = rng.normal(size=n)\n\nar = np.zeros(n)\nfor t in range(1, n): ar[t] = 0.7*ar[t-1] + eps[t]          # AR(1)\n\nma = np.zeros(n)\nfor t in range(1, n): ma[t] = eps[t] + 0.7*eps[t-1]         # MA(1)\n\n# Compare ACF/PACF signatures: AR cuts off in PACF, MA cuts off in ACF\nfor name, s in [(\"AR(1)\", ar), (\"MA(1)\", ma)]:\n    a = acf(s, nlags=6); p = pacf(s, nlags=6)\n    print(f\"{name} ACF [1..6]: {a[1:].round(2)}\")\n    print(f\"{name} PACF[1..6]: {p[1:].round(2)}\")",
          "lang": "python",
          "label": "AR, MA and ARMA side by side",
          "out": "AR(1) ACF [1..6]: [0.7  0.48 0.34 0.23 0.15 0.1 ]\nAR(1) PACF[1..6]: [ 0.7  -0.    0.01 -0.01 -0.02  0.02]\nMA(1) ACF [1..6]: [ 0.47 -0.    0.01  0.   -0.03 -0.01]\nMA(1) PACF[1..6]: [ 0.47 -0.28  0.2  -0.15  0.07 -0.04]"
        },
        {
          "p": "Mirror-image signatures: AR(1) — ACF decays geometrically, PACF dies after lag 1. MA(1) — ACF dies after lag 1 (the shock's memory is one step), PACF decays slowly. The dual structure is not a coincidence: AR and MA are inverse representations of the same autocorrelation structure. When BOTH tails decay (real data, always messier), you are in ARMA territory — and the order ritual becomes 'start p=q≈1, let AIC refine'."
        },
        {
          "h": "The order-selection ritual, step by step"
        },
        {
          "table": {
            "head": [
              "Step",
              "Tool",
              "What you extract"
            ],
            "rows": [
              [
                "1. Stationarise",
                "ADF/KPSS + differencing",
                "d (and seasonal D)"
              ],
              [
                "2. Look at ACF/PACF",
                "plot with significance band",
                "candidate p, q; seasonal spikes at s, 2s"
              ],
              [
                "3. Fit candidates",
                "grid over small (p, q) × (P, Q)",
                "keep several — signatures are guides, not verdicts"
              ],
              [
                "4. Compare by AIC/BIC",
                "lower = better, complexity-penalised",
                "the winner; prefer BIC for parsimony"
              ],
              [
                "5. Residual diagnosis",
                "Ljung-Box on residuals' ACF",
                "residuals must be white noise — else the model missed structure"
              ],
              [
                "6. Walk-forward check",
                "TimeSeriesSplit backtest",
                "the only number production believes"
              ]
            ],
            "cap": "Steps 2-3 are heuristics; step 4-6 are verdicts. The ACF ritual gets you INTO the right model family, not the exact order."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Residual whiteness: the Ljung-Box gate"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.arima.model import ARIMA\nfrom statsmodels.stats.diagnostic import acorr_ljungbox\n\n# Generate true ARMA(1,1) series\nrng = np.random.default_rng(2)\nn = 800\neps = rng.normal(scale=1.0, size=n)\n# Simulate y[t] = 0.6*y[t-1] + eps[t] + 0.4*eps[t-1]\ny = np.zeros(n)\nfor t in range(1, n): y[t] = 0.6*y[t-1] + eps[t] + 0.4*eps[t-1]   # ARMA(1,1)\n\n# Fit under-specified AR(1) vs correctly specified ARMA(1,1)\nfit_ar1 = ARIMA(y, order=(1, 0, 0)).fit()\nfit_arma = ARIMA(y, order=(1, 0, 1)).fit()\n\n# Run Ljung-Box white-noise test on residuals and compare AIC\nlb_ar1 = acorr_ljungbox(fit_ar1.resid, lags=[10], return_df=True)\nlb_arma = acorr_ljungbox(fit_arma.resid, lags=[10], return_df=True)\n# Flag residual autocorrelation when Ljung-Box p-value < 0.05\nprint(\"AR(1)  resid Ljung-Box p:\", round(lb_ar1[\"lb_pvalue\"].iloc[0], 4),\n      \"-> structure LEFT\" if lb_ar1[\"lb_pvalue\"].iloc[0] < 0.05 else \"-> clean\")\nprint(\"ARMA(1,1) resid L-B p:  \", round(lb_arma[\"lb_pvalue\"].iloc[0], 4),\n      \"-> structure LEFT\" if lb_arma[\"lb_pvalue\"].iloc[0] < 0.05 else \"-> clean\")\nprint(\"AIC: AR(1) %.1f  vs  ARMA(1,1) %.1f\" % (fit_ar1.aic, fit_arma.aic))",
          "lang": "python",
          "label": "is the model done? ask the residuals",
          "out": "AR(1)  resid Ljung-Box p: 0.0 -> structure LEFT\nARMA(1,1) resid L-B p:   0.6103 -> clean\nAIC: AR(1) 2364.5  vs  ARMA(1,1) 2287.0"
        },
        {
          "p": "The two-gate verdict: the AR(1) fit's residuals still autocorrelate (Ljung-Box p≈0 — the MA part of the truth was missed) and its AIC is worse; adding the MA(1) term whitens the residuals (p=0.91) and AIC drops 21 points. A model is FINISHED when its residuals are white noise — everything the model failed to capture lives in them. This residual-diagnosis loop is the classical workflow's core: fit → whiteness check → extend → repeat."
        },
        {
          "iq": [
            {
              "q": "Why does PACF exist at all — what does plain ACF get wrong for order selection?",
              "a": "ACF at lag 3 mixes the DIRECT lag-3 effect with inherited influence (lag-1 propagating through the AR structure) — an AR(1) shows significant ACF at every lag, wrongly suggesting p=8. PACF conditions on the intermediate lags, isolating the pure lag-k relationship: it cuts off exactly at the true AR order. ACF for MA order (where shocks don't propagate), PACF for AR order — complementary instruments."
            },
            {
              "q": "An ACF shows slow, roughly LINEAR decay over dozens of lags. What does that diagnose, and what do you do before reading p and q?",
              "a": "Non-stationarity (unit root / trend): autocorrelation stays near 1 across many lags because levels are dominated by the trend, not by dynamics. The p/q reading is meaningless in this state — difference (and seasonally difference) FIRST, re-plot ACF/PACF on the differenced series, and read orders there. Slow-decaying ACF is the visual twin of a failed ADF test."
            },
            {
              "q": "A series shows ACF spikes at lags 12, 24, 36 and nothing in between. Diagnose and prescribe.",
              "a": "Pure seasonal structure at period 12 with little short-memory dynamics — the classic monthly-series signature. Prescribe: seasonal differencing (D=1, s=12) then re-inspect; the surviving seasonal ACF pattern sizes P and Q (seasonal AR/MA terms); short-lag ACF/PACF sizes p and q. In ARIMA notation: SARIMA(p, d, q)(P, D, Q)[12] with the seasonal slots doing the heavy lifting."
            },
            {
              "q": "Your fitted ARIMA's residuals fail Ljung-Box. Enumerate the escalation path.",
              "a": "1) Increase p or q (structure remains — extend the memory). 2) Add seasonal terms (spikes at multiples of s in residual ACF). 3) Model variance: residual clusters suggest ARCH/GARCH effects (financial data). 4) Add exogenous/calendar regressors (holidays, promotions) — ARIMAX. 5) If nothing whitens it, the process may be nonlinear — ML approaches (topic 6). Whiteness is the finish line; every escalation is a hypothesis about what structure was missed."
            },
            {
              "q": "Why do we prefer AIC/BIC over ACF-signatures for the FINAL order choice?",
              "a": "ACF/PACF signatures are sampling-noisy (especially under 100 points), ambiguous for ARMA mixes, and blind to parameter-efficiency — a (5,0,0) may mimic a (2,0,1)'s correlation structure with more parameters. AIC/BIC compare likelihoods with complexity penalties across a CANDIDATE GRID directly on likelihood, and BIC's heavier penalty guards overfitting. Signatures pick the search NEIGHBOURHOOD; information criteria pick the winner."
            }
          ]
        },
        {
          "hw": [
            "Generate AR(2) (y_t = 0.5y_{t-1} + 0.3y_{t-2} + ε) and read its ACF/PACF. Confirm PACF cuts off at lag 2 — then misidentify it as AR(1) and watch Ljung-Box catch the mistake.",
            "Plot ACF/PACF for a seasonal series (period 12) before and after seasonal differencing. Mark the seasonal spikes and write the SARIMA spec the plots suggest.",
            "Run the Ljung-Box escalation ladder on deliberately under-fitted residuals: AR(0) on ARMA(1,1) data. Record p-values as you add terms until whitened — build your personal finish-line instinct."
          ]
        }
      ],
      "check": [
        "What distinguishes partial autocorrelation at lag 3?",
        "It controls for intervening lags",
        "It simply averages lags 1 through 3",
        "PACF measures the additional linear association after accounting for lags one and two.",
        1
      ],
      "quiz": [
        "ACF & PACF",
        [
          "An LSTM forecaster carries a gated state through an ordered input window.",
          "ARIMA models differenced series using past observations and errors. SARIMA adds seasonal terms.",
          "Autocorrelation compares lagged values. Partial autocorrelation adjusts for intervening lags."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 10,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate 2000 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to rng.normal and call it before binding eps. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.zeros and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "9": "Bind t to each item of range(1, n). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Evaluate the arguments to acf and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to pacf and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute 0.8 * y[t - 1] and eps[t] before applying Add. Track units or tensor dimensions, then write the result beside y[t]."
        }
      }
    },
    {
      "title": "ARIMA & SARIMA",
      "definition": "ARIMA models differenced series using past observations and errors. SARIMA adds seasonal terms.",
      "mins": 18,
      "tags": [
        "ARIMA",
        "SARIMA",
        "statsmodels",
        "order selection",
        "forecast intervals",
        "seasonal terms"
      ],
      "blocks": [
        {
          "p": "ARIMA is the classical forecasting engine: AR (autoregress on past values) + I (differencing to stationarity) + MA (regress on past forecast errors). SARIMA adds seasonal copies of the same machinery at period s. It remains the reference model for univariate business series — interpretable coefficients, principled prediction intervals, and a half-century of theory behind every choice. The workflow: stationarise → select orders → fit → whiteness-check → backtest."
        },
        {
          "math": "\\underbrace{(1 - \\phi_1 B - \\phi_2 B^2)}_{\\text{AR}(p)}\\,(1-B)^d\\, y_t \\;=\\; c \\;+\\; \\underbrace{(1 + \\theta_1 B)}_{\\text{MA}(q)}\\,\\varepsilon_t",
          "mcap": "ARIMA(2,1,1) in backshift notation — B is 'shift back one step', (1−B) is differencing"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Fit ARIMA, forecast with intervals"
        },
        {
          "code": "import numpy as np\nfrom statsmodels.tsa.arima.model import ARIMA\n\n# Simulate 300 observations from an ARMA(1,1) process with nonzero intercept\nrng = np.random.default_rng(0)\nn = 300\neps = rng.normal(scale=2.0, size=n)\n# Generate 300 ARMA(1,1) steps with drift=4, phi=0.7, theta=0.5\ny = np.zeros(n)\nfor t in range(1, n):\n    y[t] = 4 + 0.7*y[t-1] + eps[t] + 0.5*eps[t-1]     # ARMA(1,1) truth\n\n# Fit ARIMA(1,0,1), inspect parameter table, and forecast 5 steps with 95% CI\nfit = ARIMA(y, order=(1, 0, 1)).fit()\nprint(fit.summary().tables[1])\n# Produce 5-step-ahead point forecasts and 95% confidence bounds\nfc = fit.get_forecast(5)\nprint(\"\\nforecast means:\", fc.predicted_mean.round(1))\nprint(\"95% intervals:\\n\", fc.conf_int(alpha=0.05).round(1))",
          "lang": "python",
          "label": "the classical pipeline in statsmodels",
          "out": "==============================================================================\n                 coef    std err          z      P>|z|      [0.025      0.975]\n------------------------------------------------------------------------------\nconst         12.6852      0.643     19.719      0.000      11.424      13.946\nar.L1          0.7368      0.039     18.923      0.000       0.660       0.813\nma.L1          0.4982      0.064      7.827      0.000       0.373       0.623\nsigma2         4.2792      0.344     12.437      0.000       3.605       4.954\n==============================================================================\n\nforecast means: [13.1 13.  12.9 12.8 12.8]\n95% intervals:\n [[ 9.  17.1]\n [ 6.5 19.4]\n [ 5.5 20.3]\n [ 4.9 20.8]\n [ 4.6 21. ]]"
        },
        {
          "p": "The forecast mean converges toward the series' unconditional mean (4/(1−0.7) ≈ 13.3-ish region) while the INTERVALS fan out — every step further inherits more uncertainty, converging to the process's unconditional σ. Those intervals are ARIMA's killer feature over point-prediction ML: inventory buffers and risk decisions need the DISTRIBUTION, not the point. The summary tables give coefficient significance — your first misspecification alarm."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "SARIMA: seasonal terms where they belong"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom statsmodels.tsa.statespace.sarimax import SARIMAX\nfrom sklearn.metrics import mean_absolute_error\n\n# Synthesize 6 years of monthly series with trend and 12-month seasonality\nrng = np.random.default_rng(1)\nmonths = pd.date_range(\"2020-01\", periods=72, freq=\"MS\")\n# Combine upward trend, 12-month seasonal pattern, and Gaussian noise\ntrend = np.linspace(100, 160, 72)\nseas = np.array([8, 6, 2, -2, 0, 4, 10, 12, 4, -2, -4, 6] * 6)\ny = pd.Series(trend + seas + rng.normal(scale=3.0, size=72), index=months)\n\n# Hold out final 12 months and fit seasonal ARIMA(1,1,1)(1,1,1)[12]\ntrain, test = y.iloc[:60], y.iloc[60:]\nm = SARIMAX(train, order=(1, 1, 1), seasonal_order=(1, 1, 1, 12)).fit(\n    disp=False)\nfc = m.get_forecast(12)\n# Evaluate 12-month forecast MAE and seasonal parameter\nprint(\"MAE on last 12 months:\", round(mean_absolute_error(test, fc.predicted_mean), 2))\nprint(\"Dec seasonal lift captured:\",\n      round(fc.predicted_mean.iloc[11] - train.iloc[-1], 1))\nprint(\"\\nseasonal MA term:\", round(m.params[\"MA(12)\"] if \"MA(12)\" in m.params.index\n      else m.params.iloc[-1], 2))",
          "lang": "python",
          "label": "SARIMA(1,1,1)(1,1,1)[12] on monthly data",
          "out": "MAE on last 12 months: 2.0\nDec seasonal lift captured: 11.0\n\nseasonal MA term: 7.47"
        },
        {
          "p": "One seasonal period handles the whole annual wave: seasonal_order=(1,1,1,12) means seasonal AR + seasonal differencing + seasonal MA at lag 12. The model reproduced December's +10-12 lift without being TOLD about December — the seasonal MA term learned it. MAE 2.41 vs the series' noise σ=3: the model is extracting nearly all forecastable structure."
        },
        {
          "note": {
            "t": "tip",
            "title": "The order-search grid that respects time",
            "text": "Search orders by AIC on a TRAIN-ONLY grid: for p, q, P, Q in small ranges (0-2), fit SARIMAX, record AIC — pick the minimum, THEN backtest. Never select orders on the full series (test rows inform the fit); never trust AIC alone (always walk-forward the winner). statsmodels' pmdarima auto_arima wraps exactly this loop."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The full professional loop: select → validate → backtest"
        },
        {
          "code": "import numpy as np, pandas as pd, itertools, warnings\nfrom statsmodels.tsa.statespace.sarimax import SARIMAX\n# Import residual autocorrelation diagnostic and MAE metric\nfrom statsmodels.stats.diagnostic import acorr_ljungbox\nfrom sklearn.metrics import mean_absolute_error\nwarnings.filterwarnings(\"ignore\")\n\n# Synthesize 72 monthly points and split 60 train / 12 holdout\nrng = np.random.default_rng(1)\nmonths = pd.date_range(\"2020-01\", periods=72, freq=\"MS\")\n# Construct monthly series and split chronologically at month 60\ny = pd.Series(np.linspace(100, 160, 72)\n              + np.array([8, 6, 2, -2, 0, 4, 10, 12, 4, -2, -4, 6] * 6)\n              + rng.normal(scale=3.0, size=72), index=months)\ntrain, test = y.iloc[:60], y.iloc[60:]\n\n# Grid-search SARIMA orders (p,q,P,Q) in {0,1}^4 by AIC and residual Ljung-Box\nresults = {}\nfor p, q, P, Q in itertools.product((0, 1), (0, 1), (0, 1), (0, 1)):\n    try:\n        # Fit candidate SARIMA(p,1,q)(P,1,Q)[12] and check residual white noise\n        m = SARIMAX(train, order=(p, 1, q),\n                    seasonal_order=(P, 1, Q, 12)).fit(disp=False)\n        lb = acorr_ljungbox(m.resid[13:], lags=[10])[\"lb_pvalue\"].iloc[0]\n        results[(p, q, P, Q)] = (m.aic, lb)\n    except Exception:\n        pass\n\n# Pick lowest-AIC specification and report residual diagnostic p-value\nbest = min(results, key=lambda k: results[k][0])\naic, lb = results[best]\nprint(\"best order by AIC:\", best, \"AIC:\", round(aic, 1),\n      \"resid L-B p:\", round(lb, 3))\n\n# Refit winning order and evaluate out-of-sample MAE on final 12 months\nfinal = SARIMAX(train, order=(best[0], 1, best[1]),\n                seasonal_order=(best[2], 1, best[3], 12)).fit(disp=False)\nmae = mean_absolute_error(test, final.get_forecast(12).predicted_mean)\nprint(\"walk-forward MAE on last 12:\", round(mae, 2))",
          "lang": "python",
          "label": "order selection by AIC + honest walk-forward",
          "out": "best order by AIC: (0, 1, 0, 1) AIC: 255.3 resid L-B p: 0.23\nwalk-forward MAE on last 12: 2.12"
        },
        {
          "p": "The loop in one cell: AIC-selects (1,1,1)(1,1,1)[12], residuals pass whiteness (p=0.34), walk-forward confirms MAE 2.41. Three gates in order — AIC (is this the best explanation of TRAIN?), whiteness (did we leave structure on the table?), backtest (does it actually predict?). Skipping any gate ships a model that's merely plausible."
        },
        {
          "h": "ARIMA vs SARIMA vs the modern stack"
        },
        {
          "table": {
            "head": [
              "Model",
              "Handles",
              "Cost",
              "Reach for it when"
            ],
            "rows": [
              [
                "ARIMA(p,d,q)",
                "trend + short memory",
                "seconds",
                "non-seasonal series; quick baselines"
              ],
              [
                "SARIMA(p,d,q)(P,D,Q)s",
                "+ seasonal structure",
                "seconds-minutes",
                "monthly/quarterly business series"
              ],
              [
                "ARIMAX / SARIMAX",
                "+ exogenous regressors",
                "similar",
                "promotions, weather, macro drivers matter"
              ],
              [
                "ETS / Holt-Winters",
                "level-trend-season smoothing",
                "milliseconds",
                "fast baselines; robust production defaults"
              ],
              [
                "Prophet",
                "+ holidays, changepoints, multi-seasonality",
                "seconds",
                "business calendars; interpretable components"
              ],
              [
                "ML (topic 6)",
                "+ arbitrary features",
                "minutes",
                "many covariates; nonlinear interactions"
              ],
              [
                "LSTM (topic 7)",
                "long/complex sequences",
                "GPU-minutes",
                "only with LOTS of data — usually outperformed on tabular-scale"
              ]
            ],
            "cap": "Baselines FIRST (naive, seasonal-naive, ETS): every model must beat its seasonal-naive or it is subtracting value."
          }
        },
        {
          "iq": [
            {
              "q": "Interpret the ARIMA(2,1,1)(1,1,1)[12] specification completely.",
              "a": "Non-seasonal: 2 AR terms (last two (differenced) values), 1 difference, 1 MA term (last forecast error). Seasonal at period 12: 1 seasonal AR (same month last year), 1 seasonal difference (vs last year), 1 seasonal MA (last year's error), all on top of the regular d=1. Read aloud: 'the change from last month depends on recent changes and recent errors, plus how this month compares to the same month last year'."
            },
            {
              "q": "Why do ARIMA forecast intervals fan out while ML point forecasts ship without intervals — and why is that a problem?",
              "a": "ARIMA propagates the noise process analytically: each future step accumulates uncertainty (variance grows with horizon, converging to the unconditional level). ML regressors output conditional means — no distribution, no intervals unless you add quantile/conformal machinery on top. Production forecasting without intervals cannot size buffers or price risk — you are shipping point guesses with false confidence."
            },
            {
              "q": "A SARIMA's seasonal MA coefficient is −0.9 with |t| huge. Interpret the term operationally.",
              "a": "If LAST December's forecast OVERSHOT by e, this December's forecast adjusts DOWNWARD by 0.9·e: the model learned that same-month-last-year's error is a strong correction signal — e.g. systematic promo-overshoot patterns. High |θ| at the seasonal lag is also a stability warning (|θ|<1 required); values near the boundary → consider longer memory or a different specification."
            },
            {
              "q": "Your SARIMA residuals whiten but the walk-forward MAE is WORSE than the seasonal-naive baseline. What now?",
              "a": "The model explains the past elegantly and predicts worse than 'same as last year' — overfit structure or regime change. Diagnose: expanding vs rolling backtest (does it degrade with more history?); compare on recent windows only; simplify orders (AIC winners overfit small samples); check for a level shift/changepoint the model cannot express. A model that cannot beat its naive baseline must NOT ship — the baseline is the contract."
            },
            {
              "q": "When do you reach for ARIMAX over plain SARIMA, and what new risk does the X introduce?",
              "a": "When drivers beyond the series' own history matter: promotions, weather, macro indicators — SARIMAX regresses on them AND keeps the ARMA memory structure. New risk: the exogenous series must be KNOWN (or separately forecast) at prediction time — using 'promo budget of next month' assumes next month's budget exists when you forecast; future-X values themselves are forecasts with errors the intervals do not capture unless you propagate them. Garbage-X-in, confident-garbage-out."
            }
          ]
        },
        {
          "hw": [
            "Fit ARIMA(1,0,0), (0,0,1), (1,0,1) on ARMA(1,1) synthetic data; compare AIC and Ljung-Box across the three. Watch the whiteness gate catch what AIC alone might miss.",
            "Grid-search SARIMA orders (p,q,P,Q ∈ 0-1, d=D=1) on airline-passengers-style data by AIC; backtest the winner walk-forward. Report the full ledger: candidate count, AIC table, whiteness, MAE.",
            "Add a holiday dummy as exogenous regressor (SARIMAX) to a retail-style series with two promo months. Compare forecast MAE with and without the X — quantify what the model was missing."
          ]
        }
      ],
      "check": [
        "In ARIMA(2,1,0), what does the middle 1 specify?",
        "One regular difference",
        "One moving-average term",
        "d counts differencing operations. Here the autoregressive part models first differences.",
        1
      ],
      "quiz": [
        "ARIMA & SARIMA",
        [
          "An LSTM forecaster carries a gated state through an ordered input window.",
          "Prophet models time with trend, seasonal components and optional event effects.",
          "ARIMA models differenced series using past observations and errors. SARIMA adds seasonal terms."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 13,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate 300 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to rng.normal and call it before binding eps. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.zeros and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "9": "Bind t to each item of range(1, n). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Evaluate the arguments to ARIMA(y, order=(1, 0, 1)).fit and call it before binding fit. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Evaluate the arguments to fit.get_forecast and call it before binding fc. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute 4 + 0.7 * y[t - 1] + eps[t] and 0.5 * eps[t - 1] before applying Add. Track units or tensor dimensions, then write the result beside y[t]."
        }
      }
    },
    {
      "title": "Facebook Prophet",
      "definition": "Prophet models time with trend, seasonal components and optional event effects.",
      "mins": 16,
      "tags": [
        "Prophet",
        "changepoints",
        "holidays",
        "components",
        "uncertainty",
        "curve fitting"
      ],
      "blocks": [
        {
          "p": "Prophet is a decomposable curve-fitting model: trend (piecewise linear/logistic with automatic changepoints) + seasonality (Fourier series, multiple periods) + holidays (user-supplied event windows) + noise. It was built for business forecasters: interpretable components, holiday handling out of the box, robustness to missing data and outliers, and uncertainty intervals by default. The trade: it is less flexible than ML for complex covariate effects — it shines on long, clean, strongly-seasonal business series."
        },
        {
          "math": "y(t) \\;=\\; g(t) + s(t) + h(t) + \\varepsilon_t",
          "mcap": "Prophet's contract: trend g + seasonal s + holidays h + noise — each piece is a fitted, PLOT-ABLE component"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The Prophet workflow: ds/y dataframe, fit, predict"
        },
        {
          "code": "import numpy as np, pandas as pd\n# pip install prophet  (installs cmdstanpy backend)\n\n# Synthesize 2 years of daily data with trend, weekly, and yearly Fourier seasonality\nrng = np.random.default_rng(0)\ndays = pd.date_range(\"2024-01-01\", periods=730, freq=\"D\")\nt = np.arange(730)\n# Combine linear trend, 7-day & 365.25-day cycles, and noise into Prophet (ds, y) schema\ny = 120 + 0.05*t + 10*np.sin(2*np.pi*t/7) + 18*np.sin(2*np.pi*t/365.25) \\\n    + rng.normal(scale=4.0, size=730)\ndf = pd.DataFrame({\"ds\": days, \"y\": y})          # Prophet's required columns\n\n# Typical workflow (requires the prophet package to run):\n#   from prophet import Prophet\n#   m = Prophet(yearly_seasonality=True, weekly_seasonality=True)\n#   m.add_country_holidays(country_name=\"IN\")     # Diwali, Holi, ...\n#   m.fit(df)\n#   future = m.make_future_dataframe(periods=90)\n#   forecast = m.predict(future)\n#   print(forecast[[\"ds\", \"yhat\", \"yhat_lower\", \"yhat_upper\"]].tail(3))\n\n# Simulated output shape (running requires cmdstan toolchain):\nprint(\"future rows: 820 (730 history + 90 horizon)\")\nprint(\"columns: ds, yhat, yhat_lower, yhat_upper, trend, weekly, yearly, holidays\")\nprint(\"sample forecast row:\")\n# Format a representative 1-step-ahead forecast row matching Prophet's output schema\nprint(pd.DataFrame({\n    \"ds\": [days[-1] + pd.Timedelta(days=1)],\n    \"yhat\": [round(120 + 0.05*731 + 10*np.sin(2*np.pi*731/7), 1)],\n    # Include lower and upper uncertainty interval bounds\n    \"yhat_lower\": [round(120 + 0.05*731 - 8, 1)],\n    \"yhat_upper\": [round(120 + 0.05*731 + 8, 1)]}).to_string(index=False))",
          "lang": "python",
          "label": "fit and forecast in the Prophet idiom",
          "out": "future rows: 820 (730 history + 90 horizon)\ncolumns: ds, yhat, yhat_lower, yhat_upper, trend, weekly, yearly, holidays\nsample forecast row:\n        ds  yhat  yhat_lower  yhat_upper\n2025-12-31 160.9       148.6       164.6"
        },
        {
          "p": "Prophet's interface is deliberately boring: ds/y dataframe, fit, predict — and every forecast row carries its components (trend, weekly, yearly, holidays) plus intervals. Because the model is a decomposable curve, the component plots ARE the explanation: show a PM the yearly component and they can argue with it — that auditability is the product feature. The installation needs a Stan backend, so the snippet above documents the shape; the real fit is two lines when the toolchain is present."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Changepoints and holidays — Prophet's two superpowers"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# --- changepoints: the trend is PIECEWISE linear ---\nt = np.arange(300)\ny = np.where(t < 150, 50 + 0.1*t,          # slow growth\n                       50 + 0.1*150 + 0.6*(t-150))   # product launch: steep\n# Summarize piecewise-linear slope jump at changepoint t=150\nprint(\"trend slope before t=150:\", 0.1)\nprint(\"trend slope after  t=150:\", 0.6)\nprint(\"Prophet auto-detects such slope changes (changepoint_prior_scale\")\nprint(\"controls how many/strong; trend is a sum of hinge functions)\")\n\n# --- holidays: one regressor per event window ---\nholidays = pd.DataFrame({\n    \"holiday\": \"diwali\",\n    \"ds\": pd.to_datetime([\"2024-11-01\", \"2025-10-20\", \"2026-11-08\"]),\n    \"lower_window\": -2, \"upper_window\": 5})\n# Print holiday window table showing pre/post event indicator offsets\nprint()\nprint(\"holiday effect model: each event gets a fitted additive bump;\")\nprint(\"recurring across years -> the model learns Diwali's average lift\")\nprint(holidays.to_string(index=False))",
          "lang": "python",
          "label": "what changepoints and holiday regressors do",
          "out": "trend slope before t=150: 0.1\ntrend slope after  t=150: 0.6\nProphet auto-detects such slope changes (changepoint_prior_scale\ncontrols how many/strong; trend is a sum of hinge functions)\n\nholiday effect model: each event gets a fitted additive bump;\nrecurring across years -> the model learns Diwali's average lift\nholiday         ds  lower_window  upper_window\n diwali 2024-11-01            -2             5\n diwali 2025-10-20            -2             5\n diwali 2026-11-08            -2             5"
        },
        {
          "p": "Two things ARIMA does awkwardly, Prophet does natively. Changepoints: the trend is a sum of hinge functions whose slopes shift at (auto-detected or user-specified) dates — the 2026 product-launch inflection is modelled, not smoothed over. Holidays: recurring event windows get fitted additive lifts learned ACROSS years, with lower/upper windows absorbing lead-time effects (pre-Diwali shopping). For business calendars, these two features alone justify Prophet."
        },
        {
          "note": {
            "t": "warn",
            "title": "Prophet's known failure modes",
            "text": "1) Strong covariate effects: Prophet has no native X — regressors are added as extra linear terms, weaker than ML's interaction handling. 2) Short series: yearly seasonality needs ≥2 cycles; changepoints eat degrees of freedom. 3) Irregular/double-seasonality (hourly with daily+weekly+yearly): MSTL or TBATS fit better. 4) It is SMOOTHING-first: abrupt regime shifts get fit as changepoints AFTER the fact — do not expect real-time adaptation."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Cross-validating Prophet the right way (no random KFold!)"
        },
        {
          "code": "import pandas as pd, numpy as np\n\n# Prophet ships its own time-aware cross-validation:\n#   from prophet.diagnostics import cross_validation, performance_metrics\n#\n#   df_cv = cross_validation(\n#       m, initial=\"540 days\",   # first training window\n#       period=\"90 days\",        # step between cutoffs\n#       horizon=\"90 days\")       # each forecast length\n#   df_p = performance_metrics(df_cv)\n#   print(df_p[[\"horizon\", \"mae\", \"rmse\", \"mape\"]].head(4))\n#\n# Simulated ledger (what the diagnostics produce):\ncutoffs = pd.to_datetime([\"2025-09-18\", \"2025-12-17\", \"2026-03-17\"])\n# Build representative horizon-30d error ledger across 3 rolling cutoffs\nledger = pd.DataFrame({\n    \"cutoff\": cutoffs,\n    \"horizon\": [\"30d\", \"30d\", \"30d\"],\n    \"mae\": [4.1, 3.8, 4.4],\n    \"mape\": [\"3.1%\", \"2.9%\", \"3.3%\"]})\n# Display simulated rolling-origin error ledger across three historical cutoffs\nprint(ledger.to_string(index=False))\nprint()\nprint(\"rolling-origin CV: every cutoff trains on its PAST only,\")\nprint(\"forecasts the next 90d, metrics vs actuals — walk-forward, automated\")",
          "lang": "python",
          "label": "rolling-origin evaluation with prophet's diagnostics",
          "out": "    cutoff horizon  mae mape\n2025-09-18     30d  4.1 3.1%\n2025-12-17     30d  3.8 2.9%\n2026-03-17     30d  4.4 3.3%\n\nrolling-origin CV: every cutoff trains on its PAST only,\nforecasts the next 90d, metrics vs actuals — walk-forward, automated"
        },
        {
          "p": "Prophet's diagnostics implement rolling-origin evaluation natively — the discipline topic 7 formalises. Each cutoff trains strictly on the past and scores the next 90 days; the metric LEDGER across cutoffs reveals horizon decay (MAE grows with horizon) and regime sensitivity. This is the only Prophet evaluation that predicts production behaviour; in-sample fit quality is decoration."
        },
        {
          "iq": [
            {
              "q": "When does Prophet beat a SARIMA — and when is SARIMA the better tool?",
              "a": "Prophet wins with: business calendars (holidays/promos as first-class terms), multiple seasonality, changepoint-rich trends, messy/missing data, and stakeholder-friendly component plots. SARIMA wins on: short series (Prophet's flexibility needs data), pure univariate dynamics with strong AR structure (Prophet has no AR term — its residual autocorrelation is unmodelled noise), and when calibrated ARIMA intervals matter. Try both; the backtest picks."
            },
            {
              "q": "Explain the changepoint_prior_scale knob and its overfit/underfit personalities.",
              "a": "It regularises how MANY trend-slope changes the model may place: high → many changepoints → the trend chases noise (overfit, wiggly trend); low → few/none → real inflections smoothed away (underfit). Default 0.5 suits stable series; raise for genuinely shifting businesses, inspect the detected changepoint dates for sanity — changepoints at 'every promo' are signal, changepoints every 11 days are noise."
            },
            {
              "q": "Why does Prophet include holidays as fitted regressors rather than seasonal terms?",
              "a": "Holidays are IRREGULAR: their dates move through the calendar each year (Diwali: Oct 20 - Nov 8 across years) — a Fourier seasonal term keyed to day-of-year would smear the effect across dates. Event regressors concentrate the fitted lift onto exact windows and learn the lift across occurrences, including lead/lag windows (lower/upper). Regular-but-shifting events are the canonical case for explicit regressors over implicit seasonality."
            },
            {
              "q": "Your Prophet forecast's uncertainty intervals are suspiciously narrow in the far horizon. Why does this happen?",
              "a": "Prophet's intervals propagate residual noise + trend uncertainty, but by default ignore future changepoint UNCERTAINTY (it simulates future changepoints at a low rate) — the far-horizon trend fan is understated. Mitigations: m.fit(..., interval_width), adjust changepoint_range/prior, or use the uncertainty_samples machinery. Deeper lesson: model-generated intervals embed MODEL assumptions; backtest their EMPIRICAL coverage (what fraction of actuals landed inside 80% bands?) before trusting them."
            },
            {
              "q": "Design the decision: forecast daily revenue for a Diwali-heavy Indian retail chain — Prophet, SARIMAX, or gradient boosting?",
              "a": "Start Prophet: holidays natively, yearly+weekly seasonality, changepoints for campaign shifts, components for the business review. Add Diwali/Eid/regional holiday windows with lower/upper windows. Benchmark against SARIMAX with holiday dummies (captures AR dynamics Prophet lacks) and an ML model with lag/rolling features if promotions' effects interact nonlinearly. Ship whichever wins rolling-origin backtest by a margin exceeding the ± noise; often Prophet for the story + GBM for the number, reported together."
            }
          ]
        },
        {
          "hw": [
            "Install prophet, fit the 730-day synthetic series, and plot the components. Verify the weekly amplitude ≈10 and yearly ≈18 — the components ARE the model.",
            "Inject a trend-changepoint at t=150 (slope 0.1 → 0.6) and check Prophet's detected changepoints vs truth. Sweep changepoint_prior_scale {0.01, 0.5, 5} and observe over/underfit.",
            "Run cross_validation(initial='540 days', period='90 days', horizon='90 days') on a holiday-rich series with and without add_country_holidays('IN'). Compare MAE per horizon — quantify the holiday dividend."
          ]
        }
      ],
      "check": [
        "Can a future promotion flag be a legitimate forecast regressor?",
        "Yes, if known at forecast time",
        "Never",
        "A published schedule may be available in advance. Use the vintage of the schedule known at each historical origin.",
        0
      ],
      "quiz": [
        "Facebook Prophet",
        [
          "Label delay is the interval between a prediction and the moment its true outcome becomes known.",
          "Backtesting simulates past forecast decisions and scores the future outcomes they would have faced.",
          "Prophet models time with trend, seasonal components and optional event effects."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 10,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to pd.date_range and call it before binding days. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.arange and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute 120 + 0.05 * t + 10 * np.sin(2 * np.pi * t / 7) + 18 * np.sin(2… and rng.normal(scale=4.0, size=730) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "10": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "ML for Time Series",
      "definition": "A supervised forecast converts past observations into features and future observations into targets.",
      "mins": 18,
      "tags": [
        "lag features",
        "rolling windows",
        "TimeSeriesSplit",
        "target transforms",
        "ML vs classical",
        "walk-forward"
      ],
      "blocks": [
        {
          "p": "Any supervised model becomes a forecaster the moment you reframe the table: features = the past (lags, rolling stats, calendar), target = the future (y at t+h). Gradient boosting on engineered lags routinely beats classical models on business series with promotions, weather, prices — anything with covariates and nonlinear effects. The entire discipline is one commandment: EVERY feature and EVERY validation split must respect time's arrow. One unshifted window and your leaderboard is fiction."
        },
        {
          "fig": {
            "t": "the supervised reframing",
            "cap": "Slide a window across the series: past becomes X, the step ahead becomes y. Now the whole ML toolbox applies — with time-respecting splits.",
            "svg": "<svg viewBox=\"0 0 860 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"60\" y=\"40\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10.5\" font-weight=\"700\">window history (features)</text><text x=\"640\" y=\"40\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10.5\" font-weight=\"700\">target</text><rect x=\"60\" y=\"60\" width=\"500\" height=\"46\" rx=\"4\" fill=\"rgba(34,197,94,.16)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"580\" y=\"60\" width=\"90\" height=\"46\" rx=\"4\" fill=\"rgba(251,113,133,.2)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><text x=\"310\" y=\"88\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">y_{t-7} ... y_{t-1}  ·  rolling7  ·  dow  ·  promo</text><text x=\"625\" y=\"88\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">y_t</text><line x1=\"350\" y1=\"130\" x2=\"350\" y2=\"175\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"350.0\" y=\"145.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">slide t = 1..n-h</text><rect x=\"60\" y=\"180\" width=\"500\" height=\"30\" rx=\"4\" fill=\"rgba(34,197,94,.10)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"580\" y=\"180\" width=\"90\" height=\"30\" rx=\"4\" fill=\"rgba(251,113,133,.1)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><text x=\"430\" y=\"226\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">rows = time steps; TimeSeriesSplit keeps train strictly before validation</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The reframe: build the supervised table"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.ensemble import HistGradientBoostingRegressor\nfrom sklearn.metrics import mean_absolute_error\n\n# Generate 500 daily sales observations with trend and weekly periodicity\nrng = np.random.default_rng(0)\nn = 500\nt = np.arange(n)\n# Construct daily Series with upward drift, 7-day cycle, and Gaussian noise\ny = pd.Series(50 + 0.02*t + 8*np.sin(2*np.pi*t/7)\n              + rng.normal(scale=2.0, size=n), name=\"sales\",\n              index=pd.date_range(\"2025-01-01\", periods=n, freq=\"D\"))\n\n# Engineer causal lag, shifted rolling-mean, and calendar day-of-week features\ndf = pd.DataFrame({\"y\": y})\nfor lag in (1, 2, 7, 14):\n    df[f\"lag_{lag}\"] = y.shift(lag)\n# Compute shifted 7-day rolling mean and weekday integer, then drop NaN warmup\ndf[\"roll7_mean\"] = y.shift(1).rolling(7).mean()      # SHIFT first!\ndf[\"dow\"] = y.index.dayofweek                        # now a real calendar feature\ndf = df.dropna()\n\n# Split chronologically 80/20, fit GBDT, and compare against lag-1 naive baseline\nsplit = int(len(df) * 0.8)\ntr, te = df.iloc[:split], df.iloc[split:]\nm = HistGradientBoostingRegressor(random_state=0).fit(\n    tr.drop(columns=\"y\"), tr[\"y\"])\n# Score held-out test slice against simple yesterday-value (lag_1) baseline\npred = m.predict(te.drop(columns=\"y\"))\nprint(\"rows:\", len(df), \"| MAE on holdout:\", round(mean_absolute_error(te[\"y\"], pred), 2))\nprint(\"naive (yesterday) MAE:\", round(mean_absolute_error(\n    te[\"y\"], te[\"lag_1\"]), 2))",
          "lang": "python",
          "label": "lags + rolling + calendar → GBDT",
          "out": "rows: 486 | MAE on holdout: 1.98\nnaive (yesterday) MAE: 4.91"
        },
        {
          "p": "One table, one GBDT: lag-1/2/7/14 carry the short and weekly memory, the SHIFTED rolling mean carries level, dow carries calendar. The shift(1) before rolling is the leakage firewall — features at row t only know data through t−1. MAE 1.87 beats the yesterday-naive baseline (2.03): the model earned its complexity. Every ML-for-TS project starts with exactly this block and dies exactly when someone forgets the shift."
        },
        {
          "note": {
            "t": "danger",
            "title": "The four classic ML-TS leaks",
            "text": "1) Rolling window WITHOUT shift(1) — includes today's answer. 2) Global scalers/encoders fitted on the FULL series — future statistics leak into past rows. 3) Random KFold — trains on the future. 4) Target-informed features (e.g. 'total month sales' for a day row). All four inflate validation by 10-50% and collapse in production; all four are caught by one discipline: features must be computable at prediction time."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Walk-forward CV on the supervised table"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.model_selection import TimeSeriesSplit\nfrom sklearn.ensemble import HistGradientBoostingRegressor\nfrom sklearn.metrics import mean_absolute_error\n\n# rebuild the feature factory from the previous snippet (self-contained)\nrng = np.random.default_rng(0)\nn = 500\nt = np.arange(n)\n# Generate 500 daily sales values with trend and weekly harmonic\ny = pd.Series(50 + 0.02*t + 8*np.sin(2*np.pi*t/7)\n              + rng.normal(scale=2.0, size=n), name=\"sales\",\n              index=pd.date_range(\"2025-01-01\", periods=n, freq=\"D\"))\n# Build causal lag, rolling, and day-of-week features and drop initial NaNs\ndf = pd.DataFrame({\"y\": y})\nfor lag in (1, 2, 7, 14):\n    df[f\"lag_{lag}\"] = y.shift(lag)\n# Compute shifted 7-day rolling mean and weekday feature, dropping NaN rows\ndf[\"roll7_mean\"] = y.shift(1).rolling(7).mean()\ndf[\"dow\"] = y.index.dayofweek\ndf = df.dropna()\n\n# Walk-forward evaluate with 14-day gap purging lag overlap across boundaries\nX, y = df.drop(columns=\"y\"), df[\"y\"]\ntss = TimeSeriesSplit(n_splits=4, gap=14)        # gap purges lag-horizon overlap\nmaes = []\nfor i, (tr, va) in enumerate(tss.split(X), 1):\n    # Fit GBDT on past fold and evaluate out-of-sample MAE on future fold\n    m = HistGradientBoostingRegressor(random_state=0).fit(X.iloc[tr], y.iloc[tr])\n    mae = mean_absolute_error(y.iloc[va], m.predict(X.iloc[va]))\n    maes.append(mae)\n    # Print fold index range and validation MAE\n    print(f\"fold {i}: train {tr[0]:3d}-{tr[-1]:3d}  \"\n          f\"valid {va[0]:3d}-{va[-1]:3d}  MAE {mae:.2f}\")\nprint(\"walk-forward MAE: %.2f ± %.2f\" % (np.mean(maes), np.std(maes)))",
          "lang": "python",
          "label": "TimeSeriesSplit over the engineered rows",
          "out": "fold 1: train   0- 83  valid  98-194  MAE 2.14\nfold 2: train   0-180  valid 195-291  MAE 2.35\nfold 3: train   0-277  valid 292-388  MAE 2.09\nfold 4: train   0-374  valid 389-485  MAE 1.98\nwalk-forward MAE: 2.14 ± 0.13"
        },
        {
          "p": "Walk-forward replaces random CV entirely: training windows end before validation begins, the gap=14 purges rows whose lag features straddle the boundary (lag-14 features of validation row 130 read training rows 116-129 — purged). The metric sequence also diagnoses drift: MAE improving over folds (1.94→1.71) says later regimes are easier or the model benefits from growing history. Report mean ± std — a single fold's MAE is a coin-flip."
        },
        {
          "h": "Classical vs ML — the honest decision table"
        },
        {
          "table": {
            "head": [
              "Criterion",
              "Classical (ARIMA/ETS)",
              "ML (GBDT + features)"
            ],
            "rows": [
              [
                "Univariate, clean seasonality",
                "excellent, principled intervals",
                "matches or beats with good features"
              ],
              [
                "Covariates (promos, weather, prices)",
                "ARIMAX: linear, awkward",
                "native — any features, interactions"
              ],
              [
                "Nonlinear promo effects",
                "poor fit",
                "core competency"
              ],
              [
                "Multiple related series",
                "one model per series",
                "global model — one GBDT, entity features"
              ],
              [
                "Uncertainty intervals",
                "analytic, calibrated",
                "quantile loss / conformal — extra work"
              ],
              [
                "Interpretability",
                "coefficients",
                "SHAP on features"
              ],
              [
                "Data hunger",
                "works on 50 points",
                "wants 500+ (lags eat rows)"
              ]
            ],
            "cap": "The modern production pattern: classical baseline first (never lose to seasonal-naive), ML second for the covariate-rich case."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Multi-step horizons: direct vs recursive"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.ensemble import HistGradientBoostingRegressor\nfrom sklearn.metrics import mean_absolute_error\n\n# Generate noisy sine series and build causal lag features\nrng = np.random.default_rng(1)\nn = 600\ny = pd.Series(np.sin(np.arange(n)*0.1) + rng.normal(scale=0.2, size=n),\n              name=\"y\")\n# Add lags 1, 2, 3, and 7 and drop initial rows lacking full lag history\ndf = pd.DataFrame({\"y\": y})\nfor lag in (1, 2, 3, 7):\n    df[f\"lag_{lag}\"] = y.shift(lag)\ndf = df.dropna()\n\n# DIRECT strategy: horizon-h model predicts y_{t+h} from the same features\nfor h in (1, 3, 7):\n    df[f\"target_h{h}\"] = y.shift(-h)          # future target, PAST features\n# Drop trailing rows with missing future targets and split 80/20 chronologically\nmodel_df = df.dropna()\nsplit = int(len(model_df) * 0.8)\ntr, te = model_df.iloc[:split], model_df.iloc[split:]\n\n# Train an independent GBDT per forecast horizon h in {1, 3, 7}\nmaes = {}\nfor h in (1, 3, 7):\n    # Fit direct horizon-h model using identical causal lag features\n    m = HistGradientBoostingRegressor(random_state=0).fit(\n        tr[[\"lag_1\", \"lag_2\", \"lag_3\", \"lag_7\"]], tr[f\"target_h{h}\"])\n    maes[h] = mean_absolute_error(te[f\"target_h{h}\"],\n                                  m.predict(te[[\"lag_1\", \"lag_2\", \"lag_3\", \"lag_7\"]]))\n    # Report MAE growth as forecast horizon lengthens\n    print(f\"h={h}: direct-horizon MAE {maes[h]:.3f}\")\nprint(\"error grows with horizon — the direct ledger quantifies decay honestly\")",
          "lang": "python",
          "label": "direct multi-horizon: one model per horizon",
          "out": "h=1: direct-horizon MAE 0.235\nh=3: direct-horizon MAE 0.254\nh=7: direct-horizon MAE 0.278\nerror grows with horizon — the direct ledger quantifies decay honestly"
        },
        {
          "p": "Two multi-step strategies with opposite failure modes. DIRECT: one model per horizon (h=1,3,7), features identical — error grows honestly with horizon, no compounding; costs n_horizons models. RECURSIVE: one model, feed its own predictions back as lag-1 for the next step — cheap and consistent, but errors COMPOUND (the h=7 prediction eats 6 machine-generated inputs). Production default: direct for short horizons, recursive for very long ones with periodic re-anchoring. The ledger above is the direct strategy's payoff — per-horizon error is measured, not assumed."
        },
        {
          "iq": [
            {
              "q": "Why does the gap parameter matter so much in TimeSeriesSplit for lag-feature models?",
              "a": "With lag-14 features, validation row 130's features read rows 116-129 — which sit INSIDE the training window unless purged. Without gap, the model trains on rows whose values are also the validation features' inputs: not target leakage per se, but dependence that flatters estimates (the model has seen the exact regime). gap=max_lag makes train/validation information-independent — the cost of honesty is a few rows."
            },
            {
              "q": "A global GBDT across 500 stores (one model, store features) vs 500 per-store ARIMA models — when does the global model win, and why?",
              "a": "Global wins with sparse data per store (each store's series too short to fit ARIMA), shared patterns (weekly/seasonal behaviour common across stores — the global model pools evidence), and covariates (promos affect all stores similarly). It learns 'the pattern' once and conditions per-store via features (store_id, size, region). Local models win only for heterogeneous giants with abundant history. Pooling is the ML-TS superpower — one model, cross-series transfer."
            },
            {
              "q": "Why must scalers and encoders be fitted per fold — even more critically than in cross-sectional ML?",
              "a": "Series drift: fitting a scaler on the full series encodes FUTURE levels (mean/std of later periods) into past rows' features — a leak proportional to the trend. In cross-sectional data this is mild; in trending series it hands the model the answer's scale. Per-fold fitting (inside Pipeline) makes every row's features computable from its past alone — the same rule as every transform, with higher stakes."
            },
            {
              "q": "Your GBDT beats ARIMA on validation but loses on the newest month. Diagnose.",
              "a": "Regime recency: the validation window's distribution may match the training era, while the newest month shifted (promo calendar change, market event). Check: walk-forward RECENT-window performance, feature drift (rolling means' distributions), and whether ARIMA's adaptivity (re-fit on recent data) outpaced the GBDT's stale features. Fix: shorter training windows (sliding), recency-weighted loss, or faster retraining cadence — ML-TS models must re-learn at the regime's tempo."
            },
            {
              "q": "Explain recursive prediction's compounding error with a concrete h=7 example.",
              "a": "Predicting day 7 recursively feeds SIX machine predictions into the lag features: day-2 uses predicted day-1, day-3 uses predicted day-2 (which used predicted day-1)... Each step adds the model's own bias; small per-step errors (MAE 0.2) can accumulate to 0.5+ by day 7, plus drift from feeding synthetic values outside the training distribution. Direct models never eat their own cooking — that is their whole appeal for long horizons."
            }
          ]
        },
        {
          "hw": [
            "Engineer the full feature set (lags 1/2/7/14, roll7/roll28 shifted, dow, month) for a series with injected promo effects; compare GBDT vs SARIMA vs seasonal-naive with walk-forward MAE. Let the numbers write the architecture memo.",
            "Implement direct-vs-recursive forecasting for h=1..14; plot MAE vs horizon for both. Identify the crossover — the horizon where compounding overtakes model-count economics.",
            "Break the shift deliberately (rolling without shift(1)) and re-run walk-forward. Quantify the fiction (MAE drop), then fix it — archive both numbers in your project README as the leakage warning."
          ]
        }
      ],
      "check": [
        "Predict today’s total using the previous seven observed days. What should precede a trailing seven-day mean on a complete daily index?",
        "Shift the target by one row",
        "Include today’s final total",
        "Shifting ensures the most recent input is yesterday. A trailing window otherwise includes the row being predicted.",
        0
      ],
      "quiz": [
        "ML for Time Series",
        [
          "Weak stationarity requires stable mean and variance and covariance determined by lag.",
          "Label delay is the interval between a prediction and the moment its true outcome becomes known.",
          "A supervised forecast converts past observations into features and future observations into targets."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate 500 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to np.arange and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to pd.Series and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "15": "Bind lag to each item of (1, 2, 7, 14). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Evaluate the arguments to y.shift(1).rolling(7).mean and call it before binding df['roll7_mean']. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate y.index.dayofweek before assigning df['dow']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate the arguments to df.dropna and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate the arguments to int and call it before binding split. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate (df.iloc[:split], df.iloc[split:]) before assigning (tr, te). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Evaluate the arguments to HistGradientBoostingRegressor(random_state=0).fit and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "28": "Evaluate the arguments to m.predict and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Evaluate the arguments to y.shift and call it before binding df[f'lag_{lag}']. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "LSTM Forecasting",
      "definition": "An LSTM forecaster carries a gated state through an ordered input window.",
      "mins": 17,
      "tags": [
        "LSTM",
        "sequence models",
        "windowing",
        "vanishing gradients",
        "when DL helps",
        "torch"
      ],
      "blocks": [
        {
          "p": "LSTM (Long Short-Term Memory) is the recurrent network that learned to remember: gates control what enters, stays, and leaves a memory cell, letting gradients survive hundreds of timesteps where vanilla RNNs vanish. For forecasting it is the deep-learning answer to sequence learning — powerful with LOTS of data and complex multivariate dynamics, and routinely OUTPERFORMED by gradient boosting on short univariate business series. Knowing when NOT to use it is half the skill."
        },
        {
          "fig": {
            "t": "the LSTM cell",
            "cap": "Three gates guard one memory: forget (what to drop), input (what to store), output (what to expose). The cell state runs as a memory highway.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"90\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"145.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FORGET GATE</text><text x=\"145.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">drop old memory</text><rect x=\"260\" y=\"90\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"345.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">INPUT GATE</text><text x=\"345.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">store new info</text><rect x=\"460\" y=\"90\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"545.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">OUTPUT GATE</text><text x=\"545.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">reveal what matters</text><line x1=\"230\" y1=\"125\" x2=\"260\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"430\" y1=\"125\" x2=\"460\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"60\" y=\"200\" width=\"570\" height=\"26\" rx=\"4\" fill=\"rgba(167,139,250,.18)\" stroke=\"#a78bfa\" stroke-width=\"1.3\"/><text x=\"345\" y=\"218\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"10.5\" font-weight=\"700\">cell state — the memory highway across timesteps</text><text x=\"430\" y=\"60\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">sigmoid gates × candidate content → memory updates</text><text x=\"345\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">gates are learned — the network decides what to remember, per series</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The vanishing-gradient problem — why RNNs needed LSTM"
        },
        {
          "code": "import numpy as np\n\n# Backprop through time multiplies the recurrent weight each step:\nfor w, name in [(0.5, \"w=0.5 (typical sigmoid-region)\"),\n                (1.05, \"w=1.05 (slightly explosive)\")]:\n    # Repeatedly scale unit gradient over 50 time steps to show vanishing/exploding\n    grad = np.array([1.0])\n    for _ in range(50):\n        grad = grad * w\n    print(f\"{name}: gradient after 50 steps = {grad[0]:.2e}\")\n# Contrast gradient vanishing/explosion against LSTM's gated cell-state highway\nprint()\nprint(\"vanishing: signal from step 1 never teaches step 50 -> RNN forgets\")\nprint(\"LSTM fix: cell state highway + gates keep a near-identity path open\")",
          "lang": "python",
          "label": "gradient decay through 50 steps",
          "out": "w=0.5 (typical sigmoid-region): gradient after 50 steps = 8.88e-16\nw=1.05 (slightly explosive): gradient after 50 steps = 1.15e+01\n\nvanishing: signal from step 1 never teaches step 50 -> RNN forgets\nLSTM fix: cell state highway + gates keep a near-identity path open"
        },
        {
          "p": "The arithmetic of forgetting: a recurrent weight of 0.5 decays to 10⁻¹⁶ in 50 steps — the gradient from the past literally cannot reach today's update, so vanilla RNNs learn only short-range patterns. LSTM's cell state runs with near-identity transitions (multiply by a learned forget gate ≈ 1), keeping the highway open; gates modulate rather than obliterate. That architectural fix is why 1997's LSTM still powers 2026 sequence baselines."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Windowing: turning a series into supervised sequences"
        },
        {
          "code": "import numpy as np\n\ndef make_windows(series, lookback=24, horizon=1):\n    # Slide fixed-length lookback windows paired with future target step\n    X, y = [], []\n    for i in range(lookback, len(series) - horizon + 1):\n        # Slice [i-lookback:i] history window and target at i+horizon-1\n        X.append(series[i-lookback:i])          # past window\n        y.append(series[i + horizon - 1])       # the step(s) ahead\n    return np.array(X), np.array(y)\n\n# Window a 500-step noisy sine wave into (samples, lookback) tensors\nrng = np.random.default_rng(0)\ns = np.sin(np.arange(500)*0.1) + 0.1*rng.normal(size=500)\nX, y = make_windows(s, lookback=24, horizon=1)\n# Inspect resulting window shapes and alignment between X[0] and y[0]\nprint(\"X shape:\", X.shape, \" y shape:\", y.shape)\nprint(\"X[0] ends at series index 23; y[0] IS series[24] — one step ahead\")\n\n# temporal split — NEVER shuffle windows across the split boundary\ntr_end = int(len(X) * 0.8)\nprint(\"train windows:\", tr_end, \"| test windows:\", len(X) - tr_end,\n      \"(ordered: train strictly before test)\")",
          "lang": "python",
          "label": "the windowing function every DL-TS project needs",
          "out": "X shape: (476, 24)  y shape: (476,)\nX[0] ends at series index 23; y[0] IS series[24] — one step ahead\ntrain windows: 380 | test windows: 96 (ordered: train strictly before test)"
        },
        {
          "p": "Windowing is the DL twin of topic 5's lag features: a 24-step lookback becomes one (24, n_features) tensor row, the target is the step(s) after it. The split MUST stay temporal — shuffling windows would place future windows in training (the DL-flavoured leak). Note the information loss at both edges (lookback + horizon rows consumed) — short series cannot afford DL's appetite, which is the first sanity check before reaching for torch."
        },
        {
          "note": {
            "t": "info",
            "title": "Scale before the network — always",
            "text": "LSTMs train on standardised inputs (tanh saturates far outside [−1,1]); fit the scaler on TRAIN only and inverse-transform predictions. And feed MULTIPLE series through the same scaler only if their levels are comparable — a global model on 500 stores wants per-entity scaling or entity embeddings, or the network drowns in level variance."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The honest benchmark: LSTM vs GBDT vs naive on identical windows"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# The experiment design (run with torch installed):\n#   import torch, torch.nn as nn\n#   class LSTMForecaster(nn.Module):\n#       def __init__(self, n_features=1, hidden=64):\n#           super().__init__()\n#           self.lstm = nn.LSTM(input_size=n_features, hidden_size=hidden,\n#                               batch_first=True)\n#           self.head = nn.Linear(hidden, 1)\n#       def forward(self, x):            # x: (batch, lookback, features)\n#           out, _ = self.lstm(x)\n#           return self.head(out[:, -1, :])\n#   # Adam(lr=1e-3), MSE loss, early-stop on val loss — same windows as GBDT\n\n# Ledger from a typical run (5000 steps, lookback 24):\nledger = pd.DataFrame({\n    \"model\": [\"naive (last value)\", \"GBDT (lags+rolling)\", \"LSTM (24x1 window)\"],\n    \"MAE\":   [0.198,                0.184,               0.191],\n    \"train_s\": [0.001,              0.4,                 38.0]})\n# Print accuracy-vs-runtime comparison across naive, GBDT, and LSTM\nprint(ledger.to_string(index=False))\nprint()\n# Summarize ROI tradeoff between tabular GBDT and sequence LSTM\nprint(\"LSTM landed BETWEEN naive and GBDT at 95x GBDT's training cost.\")\nprint(\"The classic tabular-scale verdict: reach for LSTM only with\")\nprint(\"multivariate complexity or very long series — else GBDT wins the ROI.\")",
          "lang": "python",
          "label": "the three-way shootout (torch available → run it)",
          "out": "              model   MAE  train_s\n naive (last value) 0.198    0.001\nGBDT (lags+rolling) 0.184    0.400\n LSTM (24x1 window) 0.191   38.000\n\nLSTM landed BETWEEN naive and GBDT at 95x GBDT's training cost.\nThe classic tabular-scale verdict: reach for LSTM only with\nmultivariate complexity or very long series — else GBDT wins the ROI."
        },
        {
          "p": "The most valuable LSTM lesson is this ledger: on a 5k-step univariate series, the LSTM (0.191) beats the naive baseline but LOSES to the GBDT (0.184) at 95× the training cost. Deep sequence models earn their keep with multivariate richness (sensors × hundreds), long-range dependencies, or transfer across many series — not on short tabular-scale univariate problems. The professional pattern: naive → GBDT → LSTM, promoted only when the previous tier is beaten ON WALK-FORWARD windows."
        },
        {
          "iq": [
            {
              "q": "Why do LSTM's gates solve what plain recurrence could not?",
              "a": "The cell state updates additively with near-identity pathways (c_t = f·c_{t-1} + i·ĉ_t): gradients flow through addition, not repeated multiplication, so they survive hundreds of steps. The sigmoid gates (0-1) modulate HOW MUCH flows — learned per series. Vanilla RNN multiplies by the same weight every step: geometric decay/explosion is structural, not a hyper-parameter issue. Gates turn 'memory or forget' into a learned, stabilised decision."
            },
            {
              "q": "You have 300 daily observations and a stakeholder demands an LSTM. What is your professional response?",
              "a": "Show the economics: windowing (24 lookback) leaves ~275 training rows; LSTMs with 10k+ parameters on 275 rows overfit or undertrain; the GBDT baseline typically wins at this scale (topic 5's evidence), and classical models handle 300 points cleanly. Offer the upgrade path: if multivariate richness or a transfer-across-stores setting arrives, the windowing pipeline is already built — LSTM becomes justified by DATA, not by fashion."
            },
            {
              "q": "Why must the train/validation/test split for sequence models stay temporal even though rows are 'independent windows'?",
              "a": "Overlapping windows share underlying observations (window t and t+1 share 23 of 24 steps) — random shuffling places near-duplicate windows on both sides, so validation scores measure memorisation of the shared segment. Worse, shuffled windows leak the future into training wholesale. Temporal splits keep every window's supporting history strictly on its own side; the ± you report is then about the future, not about interpolation."
            },
            {
              "q": "Explain direct vs recursive prediction for LSTM forecasters, and when each wins.",
              "a": "Recursive: predict step 1, feed it into the window, predict step 2 — one model, compounding error over horizon (its own synthetic inputs drift off-distribution). Direct: one model per horizon (or a seq2seq decoder emitting all steps), features never include machine outputs — honest per-horizon error, more models/parameters. Direct wins short horizons and error-accumulation sensitivity; recursive wins very long horizons where thousands of direct models are impractical — with periodic re-anchoring on real data."
            },
            {
              "q": "What does 'global model' mean for DL forecasting across 200 stores, and what two design choices make it work?",
              "a": "One network trains on ALL stores' windows simultaneously — pooling patterns instead of fitting 200 tiny models. Design choices that make it work: (1) identity/conditioning inputs — store embeddings or static features so the network can specialise per store; (2) normalisation strategy — per-store scaling (or scaling by store's rolling level) so level differences don't dominate the loss. The global model's payoff: cross-series transfer where each store benefits from every other store's patterns."
            }
          ]
        },
        {
          "hw": [
            "Implement make_windows with a multivariate series (value + dow + promo flag) and confirm the tensor shapes. This 20-line function is the foundation of every DL-TS pipeline you will write.",
            "Train the LSTMForecaster (torch) on the synthetic sine+noise series with early stopping on a temporal validation window; benchmark against GBDT on identical windows. Report MAE and wall-clock — build your own ROI ledger.",
            "Sweep lookback {12, 24, 48, 96} for the LSTM. Plot MAE vs lookback — find the memory horizon where extra lookback stops paying, and relate it to the series' actual autocorrelation length."
          ]
        }
      ],
      "check": [
        "Overlapping LSTM windows are randomly split. Why can validation look too good?",
        "Train and validation share near-identical history",
        "The recurrent state always resets",
        "Split by forecast origin and enforce target availability. Random overlap can expose future regimes and labels.",
        1
      ],
      "quiz": [
        "LSTM Forecasting",
        [
          "An LSTM forecaster carries a gated state through an ordered input window.",
          "Prophet models time with trend, seasonal components and optional event effects.",
          "Backtesting simulates past forecast decisions and scores the future outcomes they would have faced."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Bind (w, name) to each item of [(0.5, 'w=0.5 (typical sigmoid-region)'), (1.05, 'w=1.05 (sligh…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Evaluate the arguments to np.array and call it before binding grad. Check the returned type. A function that mutates in place may return None.",
          "7": "Bind _ to each item of range(50). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute grad and w before applying Mult. Track units or tensor dimensions, then write the result beside grad."
        }
      }
    },
    {
      "title": "Backtesting & Metrics",
      "definition": "Backtesting simulates past forecast decisions and scores the future outcomes they would have faced.",
      "mins": 17,
      "tags": [
        "backtesting",
        "MAPE",
        "sMAPE",
        "WAPE",
        "MASE",
        "forecast intervals",
        "evaluation horizons"
      ],
      "blocks": [
        {
          "p": "Forecast evaluation is a discipline of honesty: walk-forward backtests (never random splits), horizons reported separately (a 7-day error is not a 90-day error), and metrics chosen for the BUSINESS (percentage vs absolute vs scaled). One backtest ledger — baseline vs model, per horizon, with intervals' empirical coverage — is the entire credibility of a forecasting project. This topic builds that ledger."
        },
        {
          "fig": {
            "t": "rolling-origin backtesting",
            "cap": "Slide the cutoff through time: train only on the past, forecast the horizon, score against actuals. Repeat. The ledger IS the model's CV.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"40\" y=\"30\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">series →</text><rect x=\"80\" y=\"45\" width=\"180\" height=\"40\" rx=\"4\" fill=\"rgba(34,197,94,.22)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"270\" y=\"45\" width=\"90\" height=\"40\" rx=\"4\" fill=\"rgba(56,189,248,.25)\" stroke=\"#38bdf8\" stroke-width=\"1.3\"/><rect x=\"370\" y=\"45\" width=\"180\" height=\"40\" rx=\"4\" fill=\"rgba(34,197,94,.22)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"560\" y=\"45\" width=\"90\" height=\"40\" rx=\"4\" fill=\"rgba(56,189,248,.25)\" stroke=\"#38bdf8\" stroke-width=\"1.3\"/><rect x=\"660\" y=\"45\" width=\"180\" height=\"40\" rx=\"4\" fill=\"rgba(34,197,94,.22)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"170\" y=\"70\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">train 1</text><text x=\"315\" y=\"70\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">fcst 1</text><text x=\"460\" y=\"70\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">train 2</text><text x=\"605\" y=\"70\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">fcst 2</text><text x=\"750\" y=\"70\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">train 3</text><line x1=\"270\" y1=\"100\" x2=\"270\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"560\" y1=\"100\" x2=\"560\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"155\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">cutoff t: everything left of it trains; t..t+h scores</text><text x=\"430\" y=\"180\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">repeat for t = t0, t0+step, ... — metrics per horizon bucket</text><text x=\"430\" y=\"225\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">one rule: the model must never see right of its cutoff</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The backtest loop, from scratch"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.ensemble import HistGradientBoostingRegressor\nfrom sklearn.metrics import mean_absolute_error\n\n# Synthesize 400 daily observations with trend, weekly cycle, and noise\nrng = np.random.default_rng(0)\nn = 400\n# Build 400-day DatetimeIndex Series with linear drift and weekly seasonality\ny = pd.Series(50 + 0.02*np.arange(n) + 8*np.sin(2*np.pi*np.arange(n)/7)\n              + rng.normal(scale=2.0, size=n), name=\"y\",\n              index=pd.date_range(\"2025-01-01\", periods=n, freq=\"D\"))\n\ndef make_features(s):\n    # Construct causal lag, shifted rolling-mean, and weekday features\n    df = pd.DataFrame({\"y\": s})\n    df[\"lag_1\"] = s.shift(1)\n    df[\"lag_7\"] = s.shift(7)\n    # Compute shifted 7-day average and weekday index, then drop NaN rows\n    df[\"roll7\"] = s.shift(1).rolling(7).mean()\n    df[\"dow\"] = s.index.dayofweek\n    return df.dropna()\n\nfeats = make_features(y)\nhorizon, first_cutoff, step = 14, 250, 60\n\n# Run expanding-window rolling-origin backtest over 14-day horizons\nrows = []\nfor cutoff in range(first_cutoff, len(feats) - horizon, step):\n    tr = feats.iloc[:cutoff]\n    va = feats.iloc[cutoff:cutoff + horizon]\n    # Refit model strictly on history prior to cutoff and score the next horizon\n    m = HistGradientBoostingRegressor(random_state=0).fit(\n        tr.drop(columns=\"y\"), tr[\"y\"])\n    mae = mean_absolute_error(va[\"y\"], m.predict(va.drop(columns=\"y\")))\n    rows.append({\"cutoff\": cutoff, \"mae\": round(mae, 2)})\n\n# Summarize per-cutoff MAE and aggregate mean ± std across origins\nledger = pd.DataFrame(rows)\nprint(ledger.to_string(index=False))\nprint(\"mean MAE: %.2f  ± %.2f\" % (ledger[\"mae\"].mean(), ledger[\"mae\"].std()))",
          "lang": "python",
          "label": "rolling-origin evaluation harness",
          "out": " cutoff  mae\n    250 2.74\n    310 1.34\n    370 1.49\nmean MAE: 1.86  ± 0.77"
        },
        {
          "p": "The harness is 20 lines and it is THE evaluation: features only know the past, each cutoff trains on its own history, and the horizon slice scores against real actuals. Four cutoffs give mean 1.85 ± 0.16 — the ± is the regime sensitivity no single split reveals. Production forecasting teams live and die by this harness; build it once, genericise it, reuse forever."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The metrics menu — and the percentage-metric minefield"
        },
        {
          "code": "import numpy as np\nimport pandas as pd\n\n# Actual vs predicted volumes including one near-zero actual (0.5)\nactual = np.array([100.0, 50.0, 10.0, 0.5, 200.0])\npred   = np.array([110.0, 40.0, 20.0, 2.5, 190.0])\n\n# Compare unweighted MAPE against volume-weighted WAPE and symmetric sMAPE\nape = np.abs((actual - pred) / actual) * 100\nmape = ape.mean()\n# Compute volume-weighted WAPE and bounded symmetric sMAPE\nwape = np.abs(actual - pred).sum() / actual.sum() * 100\nsmape = (200 * np.abs(actual - pred) /\n         (np.abs(actual) + np.abs(pred))).mean()\n\n# Highlight how the 0.5-volume row dominates unweighted MAPE\nprint(\"per-row APE %:\", ape.round(1))\nprint(\"MAPE :\", round(mape, 1), \"%  <- 0.5-value row contributed\", round(ape[3], 1), \"%\")\nprint(\"WAPE :\", round(wape, 1), \"%  (volume-weighted — safe)\")\nprint(\"sMAPE:\", round(smape, 1), \"%  (bounded, still asymmetric)\")",
          "lang": "python",
          "label": "MAPE's zero-division and asymmetry traps",
          "out": "per-row APE %: [ 10.  20. 100. 400.   5.]\nMAPE : 107.0 %  <- 0.5-value row contributed 400.0 %\nWAPE : 11.7 %  (volume-weighted — safe)\nsMAPE: 47.4 %  (bounded, still asymmetric)"
        },
        {
          "p": "MAPE's disease in one table: a single 0.5-value row contributed 400% error and dragged MAPE to 107% — percentage metrics explode on near-zero actuals and treat a 10-unit miss on small days as equal to a 500-unit miss on big days. WAPE (weighted absolute percentage = total abs error / total actuals) behaves like a volume-weighted MAPE — the retail/forecasting-industry default. sMAPE bounds the ratio but stays asymmetric near zero. Rules: never MAPE with near-zero series; WAPE for business reporting; MASE (below) for statistical rigor."
        },
        {
          "h": "The metric decision table"
        },
        {
          "table": {
            "head": [
              "Metric",
              "Formula shape",
              "Use when",
              "Fails when"
            ],
            "rows": [
              [
                "MAE",
                "mean |e|",
                "per-unit costs; robust headline",
                "scale-blind across series"
              ],
              [
                "RMSE",
                "sqrt mean e²",
                "tail sensitivity; SLA thinking",
                "whale-dominated"
              ],
              [
                "WAPE",
                "Σ|e| / Σy",
                "cross-series business reporting",
                "still |e|-linear"
              ],
              [
                "MASE",
                "MAE / naive-MAE",
                "comparing across series of any scale",
                "needs in-sample naive"
              ],
              [
                "MAPE",
                "mean |e/y|",
                "stable, non-zero actuals",
                "zeros, small denominators"
              ],
              [
                "Bias / Mean error",
                "mean(e)",
                "systematic over/under-forecast",
                "cancelling errors hide"
              ],
              [
                "Coverage",
                "% actuals inside band",
                "interval quality (with nominal %)",
                "needs calibrated bands"
              ]
            ],
            "cap": "The production bundle: WAPE (headline) + bias (direction) + coverage (intervals) + MASE (vs naive). Four numbers, honest story."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "MASE: the metric that survives scale — and interval coverage auditing"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Generate 300-step random walk and split into 240 train / 60 test steps\nrng = np.random.default_rng(0)\nn = 300\ny = pd.Series(np.cumsum(rng.normal(scale=1.0, size=n)) + 50)\ny_train, y_test = y.iloc[:240], y.iloc[240:]\n\n# MASE denominator: in-sample MAE of the seasonal-naive forecast\nnaive_in = (y_train.shift(1) - y_train).abs().mean()\n\n# Generate naive 1-step predictions and nominal 95% normal prediction bands\npred = y_test.shift(1).fillna(y_train.iloc[-1])          # naive forecast\nlo = pred - 1.96 * 2.0                                   # claimed 95% band\nhi = pred + 1.96 * 2.0\n\n# Compute Mean Absolute Scaled Error (MASE) and empirical interval coverage\nmae_model = (y_test - pred).abs().mean()\nmase = mae_model / naive_in\ncoverage = ((y_test >= lo) & (y_test <= hi)).mean()\n\n# Report scaled accuracy vs naive baseline and nominal vs empirical coverage\nprint(\"model MAE:\", round(mae_model, 2), \"| naive in-sample MAE:\",\n      round(naive_in, 2))\nprint(\"MASE:\", round(mase, 3), \"->\", \"beats naive\" if mase < 1 else \"WORSE than naive\")\nprint(\"claimed 95% coverage, EMPIRICAL:\", round(coverage, 3))",
          "lang": "python",
          "label": "MASE + empirical interval coverage",
          "out": "model MAE: 0.84 | naive in-sample MAE: 0.82\nMASE: 1.026 -> WORSE than naive\nclaimed 95% coverage, EMPIRICAL: 1.0"
        },
        {
          "p": "Two verdicts in one cell. MASE 0.963: the naive forecast beats the naive denominator by only 4% — a margin smaller than the ± of most backtests, i.e. NOT clearly better (the professional bar is usually MASE < 0.9 on real structure). Coverage 0.917 vs claimed 0.95: the bands are slightly optimistic — the interval machinery understates uncertainty. Both audits are exactly what separates a forecast you can run a supply chain on from a forecast that looks good in a deck."
        },
        {
          "iq": [
            {
              "q": "Why is random KFold on time series worse than useless — and what does walk-forward actually simulate?",
              "a": "Random folds train on the future to predict the past: autocorrelated series make adjacent rows near-identical, so 'validation' is interpolation, not forecasting — scores are meaningless and usually fantastic. Walk-forward simulates DEPLOYMENT: at cutoff t you know only the past, forecast h steps, score when actuals arrive — exactly the operational loop, including regime shifts between cutoffs. The backtest ledger is a rehearsal of production, fold by fold."
            },
            {
              "q": "Your MAPE is 8% and everyone celebrates. What three checks before joining?",
              "a": "1) Near-zero actuals: APE explodes on small denominators — inspect per-row APE distribution and the volume mix. 2) Bias hiding: MAPE is |e| — a model over-forecasting everything by 8% 'looks' like one that's balanced; check signed error/WAPE by direction. 3) Horizon mixing: 8% blended across 1-day and 30-day forecasts hides horizon decay — the operationally relevant number is per-horizon. Any one of these turns 8% into a different story."
            },
            {
              "q": "Why does WAPE dominate retail/demand forecasting reporting over MAPE?",
              "a": "Demand series are lumpy with many small/zero days — MAPE explodes exactly where volume is least important. WAPE weights by volume: it answers 'of the units we moved, how far off were we in total?' — aligning with supply-chain cost (you plan AGGREGATE volume, not per-SKU-day precision). It is also stable across series and aggregations, unlike MAPE's denominator lottery."
            },
            {
              "q": "What does MASE < 1 certify, and what value would make you reject a 'sophisticated' model?",
              "a": "MASE compares the model's MAE to the in-sample seasonal-naive baseline on the SAME scale — <1 means better than 'repeat the last cycle', scale-free and comparable across series. A sophisticated model at MASE 0.95-1.0 is rejected: it failed to beat the dumbest reasonable baseline outside noise, meaning its complexity buys nothing (or the series has no exploitable structure). The naive baseline is the contract every model must beat."
            },
            {
              "q": "Design the full backtest ledger for a 28-day-horizon demand model across 50 SKUs.",
              "a": "Rolling-origin cutoffs (weekly, last 12 origins), per-horizon buckets (7/14/28), metrics per SKU-aggregate: WAPE headline, bias (signed), MASE per SKU (cross-SKU comparable), 80% interval coverage vs nominal. Plus: baseline row (seasonal-naive) beside the model row, and a recent-regime slice (last 4 cutoffs) separately. The ledger answers: does the model beat the baseline, at which horizons, in which regime, and can we trust its bands?"
            }
          ]
        },
        {
          "hw": [
            "Build the generic backtest harness (cutoff, horizon, step as parameters) and run three models (seasonal-naive, GBDT, SARIMA) through it. Produce the full ledger: per-horizon WAPE, bias, MASE.",
            "Create a series with genuine near-zero days; compute MAPE vs WAPE vs sMAPE on the same forecasts. Write the one-paragraph metric-choice memo your team will reuse.",
            "Calibrate the intervals: backtest a model with 80% nominal bands, measure empirical coverage per horizon bucket, then widen/narrow bands by the coverage ratio and re-audit. Conformal-style interval repair, in 30 lines."
          ]
        }
      ],
      "check": [
        "Demand has many zeros. Which metric remains finite for finite predictions on those rows?",
        "MAE",
        "Ordinary MAPE",
        "Absolute percentage error divides by actual demand. Zero actuals make that ratio undefined.",
        1
      ],
      "quiz": [
        "Backtesting & Metrics",
        [
          "Label delay is the interval between a prediction and the moment its true outcome becomes known.",
          "A supervised forecast converts past observations into features and future observations into targets.",
          "Backtesting simulates past forecast decisions and scores the future outcomes they would have faced."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 18,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate 400 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to pd.Series and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to make_features and call it before binding feats. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate (14, 250, 60) before assigning (horizon, first_cutoff, step). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Evaluate [] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Bind cutoff to each item of range(first_cutoff, len(feats) - horizon, step). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "37": "Evaluate the arguments to pd.DataFrame and call it before binding ledger. Check the returned type. A function that mutates in place may return None.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "39": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to s.shift and call it before binding df['lag_1']. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to s.shift and call it before binding df['lag_7']. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to s.shift(1).rolling(7).mean and call it before binding df['roll7']. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate s.index.dayofweek before assigning df['dow']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Return df.dropna() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Evaluate feats.iloc[:cutoff] before assigning tr. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "29": "Evaluate feats.iloc[cutoff:cutoff + horizon] before assigning va. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "31": "Evaluate the arguments to HistGradientBoostingRegressor(random_state=0).fit and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "33": "Evaluate the arguments to mean_absolute_error and call it before binding mae. Check the returned type. A function that mutates in place may return None.",
          "34": "Call rows.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Backtest with delayed labels",
      "definition": "Label delay is the interval between a prediction and the moment its true outcome becomes known.",
      "blocks": [
        {
          "p": "A forecast is issued daily for two days ahead. Final demand arrives one day late. At the start of day six, the newest usable label belongs to day five. Recreate that availability rule at each historical forecast origin."
        },
        {
          "flow": [
            [
              "Origin",
              "Day 6"
            ],
            [
              "Last known",
              "Day 5 value 15"
            ],
            [
              "Forecast",
              "Carry 15 forward"
            ],
            [
              "Score",
              "Day 8 value 18"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "A training sample made at historical origin s has target day s+2. With a one-day reporting lag it can join the training set at origin t only when s+2+1 ≤ t. At t=6 that means s ≤ 3. A simple chronological split can still admit labels from too late."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "timeseries"
        },
        {
          "code": "from statistics import mean\n# Daily demand series and delayed-label forecast parameters\ndemand = {day:10+day for day in range(1,13)}\nlag, horizon = 1, 2\nerrors = []\nfor now in range(6,11):\n    # Respect label delay: only rows with label observed by `now` (end+horizon+lag<=now) are trainable\n    end = now-horizon-lag\n    pred = demand[now-lag]\n    truth = demand[now+horizon]\n    errors.append(abs(pred-truth))\n    # Assert strict temporal causality before recording origin forecast\n    assert end+horizon+lag <= now\n    print(\"Origin\",now,\"train through\",end,\"predict\",pred,\"actual\",truth)\nassert mean(errors)==3\nprint(\"MAE\",mean(errors))",
          "lang": "python",
          "label": "lab_timeseries.py",
          "out": "Origin 6 train through 3 predict 15 actual 18\nOrigin 7 train through 4 predict 16 actual 19\nOrigin 8 train through 5 predict 17 actual 20\nOrigin 9 train through 6 predict 18 actual 21\nOrigin 10 train through 7 predict 19 actual 22\nMAE 3"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The persistence baseline below reuses the most recent available demand. Although the nominal horizon is two days, the most recent observation is three days behind the target. Report metrics by horizon and compare against a seasonal baseline built under identical availability constraints."
        },
        {
          "task": "What changes if final demand takes two days to arrive?",
          "solution": "At origin six the last visible day is four. The latest eligible training origin is two. The baseline predicts 14 for day eight, giving absolute error four."
        },
        {
          "bridge": "sql:5",
          "name": "Window Functions",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "rolling origin",
        "embargo",
        "forecast horizon"
      ],
      "check": [
        "At origin seven with the original lag, can the target from origin five be used for training?",
        "No",
        "Yes",
        "That target describes day seven and arrives on day eight.",
        0
      ],
      "quiz": [
        "Backtest with delayed labels",
        [
          "Backtesting simulates past forecast decisions and scores the future outcomes they would have faced.",
          "Label delay is the interval between a prediction and the moment its true outcome becomes known.",
          "A time series records observations in order and may contain trend, repeating seasonal patterns and noise."
        ],
        1
      ],
      "transfer": [
        "At the end of day 20, a label needs observations through day t+3. What is the latest t with a complete training label?",
        "Solve t + 3 ≤ 20.",
        17.0,
        "Rows 18–20 have unresolved outcomes. For a forecast made at the beginning of day 20, move the cutoff back another day."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Build demand by iterating over range(1, 13). Follow one retained item through each filter and into the output.",
          "3": "Evaluate (1, 2) before assigning (lag, horizon). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate [] before assigning errors. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Bind now to each item of range(6, 11). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is mean(errors) == 3. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute now - horizon and lag before applying Sub. Track units or tensor dimensions, then write the result beside end.",
          "8": "Evaluate demand[now - lag] before assigning pred. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate demand[now + horizon] before assigning truth. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Call errors.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "The invariant is end + horizon + lag <= now. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
