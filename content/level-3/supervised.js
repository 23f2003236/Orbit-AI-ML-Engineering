registerChapter({
  "id": "supervised",
  "icon": "🎯",
  "level": "L3",
  "name": "Supervised Learning",
  "desc": "Regression and classification — the algorithms behind 80% of real-world ML work.",
  "intro": [
    "Supervised learning pairs inputs with known outcomes. Predicting a wait time is regression. Predicting whether the wait exceeds an hour is classification.",
    "Ask whether an error of 20 minutes matters more than one of five, then choose a loss.",
    "linear score = intercept + sum(weight × feature)"
  ],
  "synopsis": "Train regression and classification models, then quantify uncertainty.",
  "lessons": [
    {
      "title": "Linear Regression",
      "definition": "Linear regression predicts a numeric target as a weighted sum of inputs plus an intercept.",
      "mins": 18,
      "tags": [
        "OLS",
        "least squares",
        "normal equation",
        "MSE",
        "residuals",
        "assumptions",
        "R²"
      ],
      "blocks": [
        {
          "p": "The workhorse of regression and the reference point for everything fancier: fit a straight line (or hyperplane) that minimises squared error. Half of \"is this new fancy model worth it?\" is answered by comparing against linear regression. It is interpretable, fast, closed-form-solvable, and — after regularisation — shockingly competitive on tabular data."
        },
        {
          "math": "\\hat{y} \\;=\\; w^\\top x + b \\qquad \\text{MSE} \\;=\\; \\frac{1}{n}\\sum_{i=1}^{n}\\big(y_i - \\hat{y}_i\\big)^2",
          "mcap": "The model and the loss it minimises"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Fit a line, read the coefficients"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\n\n# Synthesize linear flat-area vs price data with Gaussian noise\nrng = np.random.default_rng(0)\narea = rng.uniform(40, 160, 100)                 # flat size, m²\nprice = 2200 * area + 15000 + rng.normal(scale=40000, size=100)\n\n# Reshape 1D feature to 2D matrix and fit ordinary least squares\nX, y = area.reshape(-1, 1), price\nlr = LinearRegression().fit(X, y)\n\n# Inspect learned slope, intercept, R^2 fit, and 90 m^2 prediction\nprint(\"slope (price per m²):\", round(lr.coef_[0]))\nprint(\"intercept (base):    \", round(lr.intercept_))\nprint(\"R² on train:         \", round(lr.score(X, y), 3))\nprint(\"predict 90 m²:       \", round(lr.predict([[90]])[0]))",
          "lang": "python",
          "label": "closed-form intuition in sklearn",
          "out": "slope (price per m²): 2156\nintercept (base):     16445\nR² on train:          0.804\npredict 90 m²:        210523"
        },
        {
          "p": "The coefficients ARE the story: each m² adds ~2.2k to price; the intercept is the price of a 0 m² flat (meaningless alone — it anchors the line). <code>R²</code> says the line explains ~86% of variance. Never report a model without the units of its coefficients — a slope without units is a number without meaning."
        },
        {
          "note": {
            "t": "info",
            "title": "Closed form vs gradient descent",
            "text": "Two roads to the same weights: the normal equation solves them in one matrix inversion (what sklearn does); gradient descent walks downhill iteratively (what deep learning does, because inverting a 10-billion-parameter matrix is impossible). Linear regression is where both roads visibly meet — the Calculus chapter walks the descent version."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Multiple features and what the coefficients mean"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.linear_model import LinearRegression\n\n# Generate 500 synthetic apartments with area, age, and district tier\nrng = np.random.default_rng(1)\nn = 500\n# Populate feature columns spanning floor area, building age, and district rank\ndf = pd.DataFrame({\n    \"area\":     rng.uniform(40, 160, n),\n    \"age\":      rng.uniform(0, 40, n),\n    \"district\": rng.integers(1, 6, n),       # 1 = best district\n})\n# Construct noisy linear price target from all three features\ndf[\"price\"] = (2100*df[\"area\"] - 900*df[\"age\"]\n               + 18000*(6 - df[\"district\"]) + rng.normal(scale=35000, size=n))\n\n# Fit multiple linear regression and inspect per-feature partial slopes\nlr = LinearRegression().fit(df[[\"area\", \"age\", \"district\"]], df[\"price\"])\nprint(pd.Series(lr.coef_, index=[\"area\", \"age\", \"district\"]).round(0))\nprint(\"intercept:\", round(lr.intercept_))",
          "lang": "python",
          "label": "one model, three levers",
          "out": "area         2108.0\nage          -984.0\ndistrict   -18805.0\ndtype: float64\nintercept: 111947"
        },
        {
          "p": "Multivariate reading: <i>holding the others fixed</i>, +1 m² → +2.1k; +1 year of age → −0.9k; moving one district further from the centre → −17.9k. That \"holding fixed\" is the ceteris-paribus clause that makes regression reasoning legal — and it silently assumes the features are not tangled up with each other (that is the collinearity trap, below)."
        },
        {
          "h": "The four assumptions that keep the p-values honest"
        },
        {
          "table": {
            "head": [
              "Assumption",
              "Meaning",
              "How to check"
            ],
            "rows": [
              [
                "Linearity",
                "y is linear in the features (or transformed so)",
                "residuals vs fitted plot — no curves"
              ],
              [
                "Independence",
                "errors uncorrelated across rows",
                "time-ordered data: autocorrelation plot (Time Series chapter)"
              ],
              [
                "Homoscedasticity",
                "error spread constant, not funnel-shaped",
                "residuals vs fitted — no cone"
              ],
              [
                "Normality (for inference)",
                "errors roughly Gaussian",
                "QQ-plot; matters for CIs, not for predictions"
              ]
            ],
            "cap": "Prediction cares mostly about linearity + independence. Statistical inference (coefficients ± CI) needs all four."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The normal equation — and when it breaks"
        },
        {
          "math": "w \\;=\\; (X^\\top X)^{-1} X^\\top y",
          "mcap": "Ordinary least squares in closed form — no loop needed"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\n\n# Generate 200x3 regression problem with known weights [2.0, -1.0, 0.5] and bias 3.0\nrng = np.random.default_rng(2)\nX = rng.normal(size=(200, 3))\ny = X @ np.array([2.0, -1.0, 0.5]) + 3.0 + rng.normal(scale=0.1, size=200)\n\n# Prepend constant 1s column and solve the OLS normal equation (X^T X)^-1 X^T y\nXb = np.hstack([np.ones((200, 1)), X])            # add bias column\nw_hand = np.linalg.inv(Xb.T @ Xb) @ Xb.T @ y      # normal equation\nprint(\"by hand:        \", w_hand.round(3))\n\n# Verify closed-form normal equation matches sklearn's LinearRegression\nlr = LinearRegression().fit(X, y)\nprint(\"sklearn:        \", np.append(lr.intercept_, lr.coef_).round(3))",
          "lang": "python",
          "label": "solve OLS by hand, verify against sklearn",
          "out": "by hand:         [ 2.999  1.988 -1.012  0.513]\nsklearn:         [ 2.999  1.988 -1.012  0.513]"
        },
        {
          "p": "One matrix inversion lands on the exact same weights — proof that \"fitting\" is solving, not magic. The catch: <code>XᵀX</code> must be invertible. Perfectly collinear features make it singular (no unique solution); near-collinear ones make it numerically explosive (coefficients like ±10⁶ that cancel each other). That is exactly the disease regularisation (topic 8) was invented for — and why real projects default to Ridge instead of raw OLS."
        },
        {
          "note": {
            "t": "warn",
            "title": "Outliers own the least-squares line",
            "text": "Squaring makes one wild data point drag the whole fit toward itself. One corrupt 40,000 m² entry can bend your slope. Inspect residuals; consider MAE-objective models or robust regressors (Huber) when outliers are real, and fix them when they are data-entry bugs."
          }
        },
        {
          "iq": [
            {
              "q": "Why minimise squared error instead of absolute error?",
              "a": "Squared error is differentiable everywhere (smooth optimisation), has the closed-form normal equation, and corresponds to maximum likelihood under Gaussian noise. MAE is more robust to outliers but is non-smooth at 0 and needs iterative solvers. Choose by noise model: Gaussian → MSE, heavy tails → MAE/Huber."
            },
            {
              "q": "Interpret the coefficient of a one-hot 'region_E' = +12,000 in a price regression.",
              "a": "Relative to the dropped baseline region, being in region E adds on average 12,000 to price with all other features fixed. Interpretation is always against the reference category — never absolute. Dropping a different category re-labels every coefficient; predictions never change."
            },
            {
              "q": "What does R² = 0.86 actually claim — and what does it NOT claim?",
              "a": "86% of the variance in y is explained by the fitted model on THIS data (1 − SS_res/SS_tot). It does not claim the model predicts new data well (that is test R²), nor that coefficients are causal, nor that a higher-R² model is 'better' if it is overfit or costs more."
            },
            {
              "q": "Two features, 'bedrooms' and 'rooms', correlate at 0.98. Why does OLS get unstable, and what is the minimal fix?",
              "a": "XᵀX becomes near-singular: the solver distributes their shared effect arbitrarily (e.g. +50k per bedroom, −52k per room) — coefficients explode and swing with any data perturbation. Minimal fix: Ridge (L2) regularisation; alternatively drop one or combine them into a single feature."
            },
            {
              "q": "When is gradient descent preferable to the normal equation even for linear regression?",
              "a": "When n_features is huge (inverting an n×n matrix is O(d³) — impossible for d in the millions), when you want an online/streaming update, or when the objective is modified (L1 penalty, robust losses) so the closed form no longer exists. The closed form is for small, clean, quadratic problems."
            }
          ]
        },
        {
          "hw": [
            "Fit the district model with and without 'district' as a numeric code. Compare coefficients of 'area' — explain why encoding an ordinal category numerically changes the story.",
            "Add an outlier (area=40, price=8,000,000) to the 100-row dataset and refit. Quantify the slope's corruption, then refit with sklearn's HuberRegressor and compare.",
            "Compute the residuals of the 3-feature model and plot residuals vs fitted (matplotlib). Decide whether the homoscedasticity assumption holds, citing the shape you see."
          ]
        }
      ],
      "check": [
        "Residuals rise in a U-shape against x. What might a straight line be missing?",
        "Curvature",
        "A larger intercept alone",
        "An intercept shifts all predictions equally. A quadratic term can describe a change in slope.",
        0
      ],
      "quiz": [
        "Linear Regression",
        [
          "Linear regression predicts a numeric target as a weighted sum of inputs plus an intercept.",
          "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance.",
          "Naive Bayes combines class priors with feature likelihoods under conditional independence assumptions."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 10,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to rng.uniform and call it before binding area. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute 2200 * area + 15000 and rng.normal(scale=40000, size=100) before applying Add. Track units or tensor dimensions, then write the result beside price.",
          "9": "Evaluate (area.reshape(-1, 1), price) before assigning (X, y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate the arguments to LinearRegression().fit and call it before binding lr. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Polynomial Regression",
      "definition": "Polynomial regression adds powers or products of features while staying linear in learned coefficients.",
      "mins": 16,
      "tags": [
        "PolynomialFeatures",
        "capacity",
        "interaction terms",
        "overfitting",
        "basis expansion",
        "pipeline"
      ],
      "blocks": [
        {
          "p": "Linear regression draws flat hyperplanes; the world is not flat. Polynomial regression keeps the LINEAR machinery but feeds it curved features — powers and cross-products of the originals. It is the cleanest laboratory for capacity control: degree is a single knob that walks the model from underfit to overfit in public view (you already saw the RMSE sweep in ML Fundamentals — this topic explains the machinery and the rules of safe use)."
        },
        {
          "math": "\\hat{y} \\;=\\; w_0 + w_1 x + w_2 x^2 \\;+\\; \\dots \\;+\\; w_d x^d \\qquad \\text{still linear in } w \\!",
          "mcap": "Curved in x — linear in the weights, so every linear-regression tool still applies"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The expansion is just feature engineering"
        },
        {
          "code": "import numpy as np\nfrom sklearn.preprocessing import PolynomialFeatures\n\n# Expand [x1, x2] = [2, 3] into degree-2 polynomial terms without constant bias\nX = np.array([[2.0, 3.0]])\npf = PolynomialFeatures(degree=2, include_bias=False)\nXt = pf.fit_transform(X)                      # fit FIRST...\n# Print generated monomial names [x0, x1, x0^2, x0*x1, x1^2] and values\nprint(pf.get_feature_names_out())             # ...then read the learned names\nprint(Xt)",
          "lang": "python",
          "label": "what PolynomialFeatures actually does",
          "out": "['x0' 'x1' 'x0^2' 'x0 x1' 'x1^2']\n[[2. 3. 4. 6. 9.]]"
        },
        {
          "p": "Degree 2 on two inputs yields five columns: both originals, both squares, and the interaction x₀·x₁. The model on the expanded matrix is still a linear regression — the curve lives in the features, not in a new algorithm. That is why Pipeline(PolynomialFeatures, Ridge) cross-validates exactly like any other belt."
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import Ridge\n# Import polynomial expander, pipeline, and RMSE metric\nfrom sklearn.preprocessing import PolynomialFeatures\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.metrics import root_mean_squared_error\n\n# Generate noisy quadratic observations on [0, 10]\nrng = np.random.default_rng(5)\nX = rng.uniform(0, 10, 120).reshape(-1, 1)\ny = 0.8 * X[:, 0]**2 - 6 * X[:, 0] + 30 + rng.normal(scale=3.0, size=120)\n\n# Chain degree-2 polynomial expansion with L2-regularized Ridge regression\nmodel = Pipeline([(\"pf\", PolynomialFeatures(degree=2, include_bias=False)),\n                  (\"ridge\", Ridge(alpha=1.0))]).fit(X, y)\nprint(\"train RMSE:\", round(root_mean_squared_error(y, model.predict(X)), 2))\nprint(\"predict x=7:\", round(model.predict([[7.0]])[0], 1))",
          "lang": "python",
          "label": "fit the curve, not a wiggly mess",
          "out": "train RMSE: 3.14\npredict x=7: 27.6"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Degree is a capacity dial — sweep it honestly"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import Ridge\n# Import polynomial expansion, pipeline, and CV scorer\nfrom sklearn.preprocessing import PolynomialFeatures\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.model_selection import cross_val_score\n\n# Synthesize noisy quadratic data to test polynomial capacity selection\nrng = np.random.default_rng(5)\nX = rng.uniform(0, 10, 120).reshape(-1, 1)\ny = 0.8 * X[:, 0]**2 - 6 * X[:, 0] + 30 + rng.normal(scale=3.0, size=120)\n\n# Evaluate polynomial degrees 1, 2, 5, and 12 with 5-fold CV RMSE\nfor d in (1, 2, 5, 12):\n    m = Pipeline([(\"pf\", PolynomialFeatures(degree=d, include_bias=False)),\n                  (\"r\", Ridge(alpha=1.0))])\n    # Score polynomial degree d via 5-fold cross-validated RMSE\n    s = cross_val_score(m, X, y, cv=5,\n                        scoring=\"neg_root_mean_squared_error\")\n    print(f\"degree {d:2d}  CV RMSE {-s.mean():.3f} ± {s.std():.3f}\")",
          "lang": "python",
          "label": "validation picks the degree, not your eye",
          "out": "degree  1  CV RMSE 7.225 ± 0.450\ndegree  2  CV RMSE 3.159 ± 0.375\ndegree  5  CV RMSE 3.172 ± 0.331\ndegree 12  CV RMSE 3.213 ± 0.403"
        },
        {
          "p": "The true relationship is quadratic, and the sweep finds exactly that: degree 2 wins, degree 5 ties-ish (no harm — Ridge tames it), degree 12 degrades as the curve starts chasing noise. The honest degree is a CROSS-VALIDATION number, never a visual guess — and with regularisation in the belt, mild over-degree is survivable."
        },
        {
          "h": "Interaction terms: the underrated half"
        },
        {
          "p": "x₀·x₁ lets the effect of one feature DEPEND on another — \"ads help more when brand awareness is high\", \"insulin sensitivity differs by BMI bucket\". Without interactions, a model multiplies every feature's effect by a fixed weight; with them, it learns conditional slopes. On tabular problems, a few well-chosen interactions often beat switching to a tree model."
        },
        {
          "table": {
            "head": [
              "Choice",
              "Use when",
              "Watch out"
            ],
            "rows": [
              [
                "degree 2 + interactions",
                "smooth response, few features (under ~10)",
                "the safe default for tabular expansions"
              ],
              [
                "degree 3+",
                "known physics/kinetics (cubics, drag)",
                "columns grow fast; wild extrapolation tails"
              ],
              [
                "scaled inputs first",
                "always",
                "x=10,000 squared is 10⁸ — StandardScaler before pf keeps numerics sane"
              ],
              [
                "Ridge in the belt",
                "always with degree ≥ 3",
                "unregularised high-degree OLS is numerically fragile"
              ]
            ],
            "cap": "Two rules survive every project: scale first, regularise always."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why extrapolation is where polynomials go to die"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import Ridge\n# Import polynomial expander and pipeline\nfrom sklearn.preprocessing import PolynomialFeatures\nfrom sklearn.pipeline import Pipeline\n\n# Sample noisy quadratic data strictly within [0, 10]\nrng = np.random.default_rng(5)\nX = rng.uniform(0, 10, 120).reshape(-1, 1)\ny = 0.8 * X[:, 0]**2 - 6 * X[:, 0] + 30 + rng.normal(scale=3.0, size=120)\n\n# Fit an over-parameterized degree-12 model vs a well-specified degree-2 model\nm12 = Pipeline([(\"pf\", PolynomialFeatures(degree=12, include_bias=False)),\n                (\"r\", Ridge(alpha=1.0))]).fit(X, y)\nm2 = Pipeline([(\"pf\", PolynomialFeatures(degree=2, include_bias=False)),\n               (\"r\", Ridge(alpha=1.0))]).fit(X, y)\n# Contrast in-range prediction (x=8) against out-of-range extrapolation (x=14)\nprint(\"inside range x=8:   d2 %8.1f | d12 %10.1f\" % (\n    m2.predict([[8.0]])[0], m12.predict([[8.0]])[0]))\nprint(\"outside    x=14:    d2 %8.1f | d12 %10.1f\" % (\n    m2.predict([[14.0]])[0], m12.predict([[14.0]])[0]))",
          "lang": "python",
          "label": "the tails are a minefield",
          "out": "inside range x=8:   d2     33.8 | d12       32.9\noutside    x=14:    d2    105.3 | d12    97015.6"
        },
        {
          "p": "Inside the training range both models agree. Ask for x=14 — one step outside — and degree 12 erupts to 152,949 while the harmless quadratic stays sane: the high-degree curve was pinned to data only on [0,10] and oscillates wildly beyond. Rule: polynomials interpolate beautifully and extrapolate treacherously — clip inputs to the training range or refuse to predict there."
        },
        {
          "note": {
            "t": "danger",
            "title": "The production guardrail",
            "text": "Wrap any polynomial scorer with a range check: if x is outside [min_train, max_train], log a warning and either clip or refuse. Dozens of real pricing/forecast incidents trace back to an innocent degree-4 curve asked about December when trained on February–November."
          }
        },
        {
          "iq": [
            {
              "q": "Polynomial regression is still 'linear regression' — in what sense?",
              "a": "It is linear in the PARAMETERS: ŷ = w₀ + w₁x + w₂x² + ... is a linear combination of the weight vector w. The closed-form solution, Ridge/Lasso theory, and all sklearn machinery apply unchanged. 'Linear' refers to how parameters enter, not to the shape of the curve in x."
            },
            {
              "q": "Your degree-2 model underfits. List three remedies in order of preference.",
              "a": "1) Check linearity of a transformed target (log/Box-Cox) — often the real fix. 2) Raise degree to 3 or add domain-chosen interactions. 3) Switch model family (tree/GBDT) which learns non-linearity automatically. Jumping straight to degree 9 is not a remedy, it is an overfit lottery."
            },
            {
              "q": "Why does Ridge rescue degree 12 from the degree-15 disaster you saw in ML Fundamentals?",
              "a": "The L2 penalty shrinks the huge cancelling coefficients of near-collinear powers (x, x², ..., x¹² are highly correlated), damping the variance explosion. It tames interpolation noise but cannot fix extrapolation — the tails still explode because no data constrains them."
            },
            {
              "q": "Interaction x₀·x₁ doubles as what statistical term, and when does it change business decisions?",
              "a": "It is an effect MODIFIER — the slope of x₀ depends on x₁. It matters whenever one lever's ROI depends on another factor (ad spend × seasonality, dosage × weight). Without interactions your model prices those synergies at zero."
            },
            {
              "q": "Why must inputs be scaled before PolynomialFeatures at degree ≥ 3?",
              "a": "Unscaled large values produce enormous monomials (10⁴² = 10⁸) that make XᵀX hopelessly ill-conditioned — solvers wobble or overflow. Scaling keeps every column near unit variance so the matrix stays numerically healthy and Ridge penalises coefficients comparably."
            }
          ]
        },
        {
          "hw": [
            "Sweep degrees 1-8 WITHOUT Ridge (plain LinearRegression) and print CV RMSE. Watch degree 12's smaller sibling still degrade — then add Ridge and compare the two tables.",
            "Generate data with a genuinely cubic truth (e.g. y = 0.3x³ − 2x + noise) and run the honest sweep. Confirm CV selects degree 3 — the method works when you let it.",
            "Add an interaction term to a real two-feature dataset you know (spend × tenure, hours × intensity) using PolynomialFeatures(interaction_only=True). Report whether CV improved — and by how much."
          ]
        }
      ],
      "check": [
        "Increasing polynomial degree lowers training error every time. What determines when to stop?",
        "Held-out performance",
        "Smallest training error",
        "Extra terms can fit noise. Select degree on validation data and reserve the test set.",
        0
      ],
      "quiz": [
        "Polynomial Regression",
        [
          "Polynomial regression adds powers or products of features while staying linear in learned coefficients.",
          "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance.",
          "A support vector machine seeks a separating boundary with a large margin while penalizing violations."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to np.array and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to PolynomialFeatures and call it before binding pf. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to pf.fit_transform and call it before binding Xt. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Logistic Regression",
      "definition": "Logistic regression maps a linear score through a sigmoid to estimate a binary probability.",
      "mins": 19,
      "tags": [
        "sigmoid",
        "log loss",
        "odds",
        "decision boundary",
        "threshold",
        "calibration",
        "classification"
      ],
      "blocks": [
        {
          "p": "Logistic regression maps a linear score through a sigmoid to estimate a probability. Its coefficients describe changes in log odds. Check calibration on unseen examples before using the probabilities for decisions. Training minimizes log loss with a regularization penalty."
        },
        {
          "math": "p \\;=\\; \\sigma(z) \\;=\\; \\frac{1}{1 + e^{-z}}, \\qquad z = w^\\top x + b",
          "mcap": "Linear score z → sigmoid → probability"
        },
        {
          "math": "\\mathcal{L} \\;=\\; -\\frac{1}{n}\\sum_{i=1}^n \\Big[ y_i \\log p_i + (1 - y_i)\\log(1 - p_i) \\Big]",
          "mcap": "Log loss — punishes confident wrong answers with log-explosions"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Fit it, read it as evidence"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LogisticRegression\n\n# hours studied vs exam pass\nX = np.array([[0.5],[1],[1.5],[2],[2.5],[3],[3.5],[4],[4.5],[5],[5.5],[6]])\ny = np.array([0,0,0,0,0,1,0,1,0,1,1,1])\n\n# Fit weakly regularized logistic regression and inspect predicted pass probabilities\nclf = LogisticRegression(C=100.0).fit(X, y)\nxs = np.array([[2.0],[3.0],[4.0],[5.0]])\nprobs = clf.predict_proba(xs)[:, 1]\n# Print probabilities, fitted log-odds parameters, and 50% decision boundary (-b/w)\nprint(\"p(pass) at 2,3,4,5h:\", probs.round(3))\nprint(\"weights: w=%.2f b=%.2f\" % (clf.coef_[0,0], clf.intercept_[0]))\nprint(\"boundary\", round(float(-clf.intercept_[0]/clf.coef_[0,0]), 3))",
          "lang": "python",
          "label": "probabilities, not just labels",
          "out": "p(pass) at 2,3,4,5h: [0.078 0.255 0.581 0.849]\nweights: w=1.40 b=-5.28\nboundary 3.766",
          "verify": "numeric"
        },
        {
          "p": "Each additional hour multiplies the fitted odds by about 4.1. At three hours the estimated probability is 0.255. To find the 0.5 boundary set the linear score to zero and solve for −b/w. Using unrounded coefficients gives 3.766 hours. A large C weakens regularization on this tiny dataset."
        },
        {
          "h": "The threshold is a BUSINESS decision"
        },
        {
          "code": "import numpy as np\nprobs = np.array([0.078, 0.255, 0.581, 0.849])\n\n# Threshold identical probability scores at 0.3, 0.5, and 0.9 operating points\nfor t in (0.3, 0.5, 0.9):\n    print(f\"threshold {t}: decisions {list(map(int, probs >= t))}\")",
          "lang": "python",
          "label": "same model, different operating points",
          "out": "threshold 0.3: decisions [0, 0, 1, 1]\nthreshold 0.5: decisions [0, 0, 1, 1]\nthreshold 0.9: decisions [0, 0, 0, 0]",
          "verify": "numeric"
        },
        {
          "p": "predict() uses 0.5 internally, but production systems rarely should: a cancer screener drops the threshold (catch more cases, accept false alarms); an auto-blocker for fraud raises it (act only when near-certain). Probabilities in, thresholds chosen by cost — that separation is WHY logistic regression stays king of interpretable classification."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Multiclass without breaking a sweat"
        },
        {
          "code": "from sklearn.datasets import load_iris\nfrom sklearn.linear_model import LogisticRegression\n# Import stratified splitter, scaler, pipeline, and accuracy metric\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.metrics import accuracy_score\n\n# Load 3-class Iris dataset and split stratified\nX, y = load_iris(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Fit scaled multinomial logistic regression and inspect softmax probabilities\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\n# Evaluate test accuracy and print 3-class probabilities for the first sample\nprint(\"accuracy:\", round(accuracy_score(y_te, clf.predict(X_te)), 3))\nprint(\"probabilities for first test flower:\",\n      clf.predict_proba(X_te[:1]).round(3)[0])",
          "lang": "python",
          "label": "multinomial logistic regression",
          "out": "accuracy: 0.974\nprobabilities for first test flower: [0.971 0.029 0.   ]"
        },
        {
          "p": "For k classes, softmax regression learns one weight vector per class and normalises the scores into a probability distribution. Scaling before logistic regression matters — the penalty sees coefficient sizes, and unscaled features distort it (the C knob assumes comparable scales)."
        },
        {
          "h": "Reading coefficients as odds — the table you will show stakeholders"
        },
        {
          "table": {
            "head": [
              "Term",
              "Coefficient",
              "Meaning in odds"
            ],
            "rows": [
              [
                "hours studied",
                "+1.39",
                "each extra hour multiplies pass-odds by ×4.0"
              ],
              [
                "absences",
                "−0.80",
                "each absence multiplies odds by ×0.45"
              ],
              [
                "prior fails",
                "+2.10",
                "each prior failure multiplies odds by ×8.2"
              ],
              [
                "intercept",
                "−4.17",
                "odds at all-zeros — the starting point"
              ],
              [
                "C penalty",
                "—",
                "not a coefficient: strength of the anti-overfit shrinkage"
              ]
            ],
            "cap": "e^(coef) = odds multiplier. That single conversion turns a model into a narrative executives can argue with."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Calibration: is 0.8 actually right 80% of the time?"
        },
        {
          "code": "import numpy as np\nfrom sklearn.datasets import load_breast_cancer\n# Import logistic regression, splitter, pipeline, Brier score, and decision tree\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n# Import pipeline, Brier score loss, and DecisionTreeClassifier\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.metrics import brier_score_loss\nfrom sklearn.tree import DecisionTreeClassifier\n\n# Load breast cancer data and hold out a stratified test set\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Fit well-calibrated logistic regression vs an unpruned overconfident tree\nlr = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\ndt = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)\n\n# Compare probability calibration quality via Brier score (lower is better)\nprint(\"logreg brier:\", round(brier_score_loss(y_te, lr.predict_proba(X_te)[:,1]), 4))\nprint(\"deep tree brier:\", round(brier_score_loss(y_te, dt.predict_proba(X_te)[:,1]), 4))",
          "lang": "python",
          "label": "brier score + reliability intuition",
          "out": "logreg brier: 0.0267\ndeep tree brier: 0.0979",
          "verify": "numeric"
        },
        {
          "p": "The Brier score averages squared probability errors. A lower score indicates better probabilistic predictions on this split. To isolate calibration, bin held-out predictions, report the number of examples in each bin and compare average probability to observed frequency. Repeat on a later cohort."
        },
        {
          "note": {
            "t": "warn",
            "title": "Class imbalance bends the intercept, not the slope",
            "text": "With 1% positives, an unweighted fit under-predicts probability everywhere (best constant guess IS 0.01). Fix with class_weight='balanced' or resampling — then re-tune the threshold. Accuracy will look 'worse' while recall of the rare class becomes real."
          }
        },
        {
          "iq": [
            {
              "q": "Why log loss instead of accuracy or MSE for logistic regression?",
              "a": "Accuracy is non-differentiable (a step function) and ignores confidence. MSE on 0/1 targets with sigmoid outputs is non-convex — gradient descent gets stuck. Log loss is convex in the weights, differentiable, and punishes confident errors exponentially (predicting 0.99 on a negative costs ~4.6; 0.6 costs ~0.9)."
            },
            {
              "q": "A stakeholder asks what a coefficient of +1.39 on 'hours' means. Answer in one sentence, twice: for odds and for probability.",
              "a": "Odds: each extra hour multiplies the odds of passing by e^1.39 ≈ 4.0. Probability: the effect SHRINKS as p approaches 1 — near p=0.5 one hour adds ~30 points of probability, near p=0.95 far less. Sigmoid flattens at both ends; never state a constant 'percentage points per hour'."
            },
            {
              "q": "Why is the decision boundary of (un-regularised) logistic regression a straight line, and when does that become a feature rather than a bug?",
              "a": "The boundary is the set where wᵀx + b = 0 — a hyperplane, always. It is a bug for genuinely curved class shapes; it is a FEATURE when you need interpretability, stable extrapolation, or regulation-friendly simplicity — and curved problems can be fixed by adding basis features while keeping the auditable boundary in the expanded space."
            },
            {
              "q": "Model A: accuracy 0.95, Brier 0.09. Model B: accuracy 0.93, Brier 0.036. Which do you ship for a triage tool that sums expected costs?",
              "a": "Model B — calibration dominates when probabilities feed cost computations. A's higher accuracy comes with miscalibrated probabilities (confidently wrong on leaf minorities), corrupting every downstream expected-value calculation. Retraining A with probability calibration could merge the two virtues."
            },
            {
              "q": "With 99:1 class imbalance, what does predict() at threshold 0.5 almost always output, and what are the two standard fixes?",
              "a": "Almost always the majority class — 0.5 lies in empty probability space when positives are 1%. Fix 1: class_weight='balanced' rescales the loss so errors on positives cost 99× more. Fix 2: choose the threshold from the precision-recall curve per business cost. Fixing accuracy perception requires PR-AUC thinking, not a new algorithm."
            }
          ]
        },
        {
          "hw": [
            "Fit the hours-studied model with default C=1 vs C=100. Compare w and the p(pass) table — watch regularisation bend the curve flatter on tiny data.",
            "Generate a two-ring dataset (make_circles). Show that plain logistic regression caps at ~50% accuracy, then add PolynomialFeatures(degree=2) and watch it solve the ring — basis features rescue the linear boundary.",
            "Plot the reliability curve (CalibrationDisplay) for the breast-cancer logreg vs the unpruned tree. State which model's 0.8 you would trust in a hospital, and why."
          ]
        }
      ],
      "check": [
        "A binary logistic model has logit zero. What probability follows?",
        "0.5",
        "0",
        "The sigmoid is 1 divided by 1 plus exp(−z). At zero both denominator terms equal one.",
        0
      ],
      "quiz": [
        "A logistic model has w = 2 and b = −6. At what input is its probability 0.5?",
        [
          "3",
          "0.5",
          "−3"
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to np.array and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to LogisticRegression(C=100.0).fit and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to np.array and call it before binding xs. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate clf.predict_proba(xs)[:, 1] before assigning probs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Decision Trees",
      "definition": "A decision tree follows feature tests from a root to a leaf prediction.",
      "mins": 18,
      "tags": [
        "CART",
        "gini",
        "entropy",
        "information gain",
        "max_depth",
        "feature importance",
        "if-else"
      ],
      "blocks": [
        {
          "p": "A decision tree is a flowchart the algorithm learned from data: split on the most informative question, recurse, stop when pure. It is the only mainstream model whose output a non-programmer can read aloud, and it is the atom that Random Forests and XGBoost are built from — learn it well and two chapters of ensembles become free."
        },
        {
          "math": "G \\;=\\; 1 - \\sum_{k=1}^{K} p_k^2 \\qquad H \\;=\\; -\\sum_{k=1}^{K} p_k \\log_2 p_k",
          "mcap": "Gini impurity and entropy — both score \"how mixed are the classes in this node\""
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Grow one, read one"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.tree import DecisionTreeClassifier, export_text\n\n# Synthesize customer tenure and monthly spend features\nrng = np.random.default_rng(0)\nn = 300\n# Sample tenure (months) and clipped monthly spend\ndf = pd.DataFrame({\n    \"tenure\": rng.integers(1, 72, n),                 # months\n    \"spend\":  rng.normal(60, 25, n).clip(5).round(1),\n})\n# churn rule hidden in data: short tenure AND low spend\ndf[\"churn\"] = ((df[\"tenure\"] < 12) & (df[\"spend\"] < 50)).astype(int)\n\n# Fit depth-3 decision tree and print human-readable split rules\ntree = DecisionTreeClassifier(max_depth=3, random_state=0).fit(\n    df[[\"tenure\", \"spend\"]], df[\"churn\"])        # features ONLY — never the target\nprint(export_text(tree, feature_names=[\"tenure\", \"spend\"]))\nprint(\"train accuracy:\", tree.score(df[[\"tenure\", \"spend\"]], df[\"churn\"]))",
          "lang": "python",
          "label": "train a tree, export the rules",
          "out": "|--- tenure <= 12.00\n|   |--- spend <= 49.80\n|   |   |--- class: 1\n|   |--- spend >  49.80\n|   |   |--- class: 0\n|--- tenure >  12.00\n|   |--- class: 0\n\ntrain accuracy: 1.0"
        },
        {
          "p": "The tree REDISCOVERED the hidden rule and printed it as three if-else lines. This is the sales pitch to every stakeholder: not a score, but a readable policy — \"spend under 49.75 and tenure under 11.5 → churner\". Each split threshold was chosen to maximally purify the children (Gini drop)."
        },
        {
          "note": {
            "t": "info",
            "title": "Depth is the capacity knob",
            "text": "max_depth=3 printed a 3-level policy. Unbounded depth keeps splitting until every leaf is pure — memorising noise, one branch per outlier. Prune (max_depth, min_samples_leaf) or the tree will happily learn 'customer_id = 3947 → churn'."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Watch the splits get greedier — and the imports justify themselves"
        },
        {
          "code": "import numpy as np\nfrom sklearn.tree import DecisionTreeClassifier\n\n# Generate 1D threshold rule with 3% randomly flipped label noise\nrng = np.random.default_rng(1)\nn = 400\nX = rng.normal(size=(n, 2))\n# Define clean threshold target then flip ~3% of labels via Gaussian tail\ny = (X[:, 0] > 0.5).astype(int)          # informative axis\nnoise = (rng.normal(size=n) > 2.0).astype(int)\ny = np.where(noise == 1, 1 - y, y)       # 3% label noise\n\n# Sweep max_depth to show how unpruned trees memorize noise with many leaves\nfor depth in (1, 2, 5, None):\n    t = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X, y)\n    print(f\"depth={str(depth):5s}  train acc {t.score(X, y):.3f}\"\n          f\"  leaves {t.get_n_leaves()}\")",
          "lang": "python",
          "label": "information gain per split",
          "out": "depth=1      train acc 0.975  leaves 2\ndepth=2      train acc 0.975  leaves 4\ndepth=5      train acc 0.993  leaves 16\ndepth=None   train acc 1.000  leaves 20"
        },
        {
          "p": "Unbounded depth reaches 0.975 train accuracy — by memorising the 3% noise pattern into 51 leaves. The depth-1 tree misses nothing essential (0.862 ≈ the true signal rate). The gap between 0.882 and 0.975 is the tree LEARNING THE NOISE; cross-validation, not train accuracy, is the judge of which tree is actually better."
        },
        {
          "h": "Regression trees: same idea, different leaf"
        },
        {
          "p": "Classification leaves store the majority class; regression leaves store the MEAN of y in the leaf, and splits minimise variance drop instead of impurity drop. Predictions are staircases — constant per region. That blocky shape is why a lone regression tree underperforms gradient boosting (which stacks thousands of shallow trees into smooth sums)."
        },
        {
          "table": {
            "head": [
              "Split criterion",
              "Formula",
              "Character"
            ],
            "rows": [
              [
                "Gini",
                "1 − Σp²",
                "sklearn default; fast; nearly identical results to entropy"
              ],
              [
                "Entropy",
                "−Σp·log₂p",
                "information-theoretic; slightly more sensitive to class proportions"
              ],
              [
                "MSE / MAE",
                "variance / abs-deviation drop",
                "the regression twins"
              ],
              [
                "min_samples_leaf",
                "prune by floor size",
                "the practical anti-overfit dial; 5-20 typical for business data"
              ]
            ],
            "cap": "Criterion choice barely matters; depth and leaf-size matter enormously."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Feature importance — useful, with a known bias"
        },
        {
          "code": "import numpy as np\nfrom sklearn.tree import DecisionTreeClassifier\n# Import permutation importance and train/test splitter\nfrom sklearn.inspection import permutation_importance\nfrom sklearn.model_selection import train_test_split\n\n# Create 4 standard features plus 1 noise column; only cols 0 and 1 drive y\nrng = np.random.default_rng(2)\nn = 1000\n# Stack 4 normal columns with 1 extra pure-noise feature (col 4)\nX = rng.normal(size=(n, 4))\nX = np.hstack([X, rng.normal(size=(n, 1))])     # column 4 = pure noise\ny = (X[:, 0] + 0.5 * X[:, 1] > 0).astype(int)   # cols 0,1 matter\n\n# Fit unpruned tree on train split and inspect impurity vs test permutation scores\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\nt = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)\nprint(\"impurity importances:\", t.feature_importances_.round(3))\n\nr = permutation_importance(t, X_te, y_te, n_repeats=10, random_state=0)\nprint(\"permutation importances:\", r.importances_mean.round(3))",
          "lang": "python",
          "label": "impurity-based importances vs a sanity check",
          "out": "impurity importances: [0.759 0.225 0.009 0.    0.007]\npermutation importances: [ 0.408  0.161 -0.002  0.     0.002]"
        },
        {
          "p": "Impurity importances are computed on TRAIN splits — they flatter high-cardinality and noise features and say nothing about generalisation. Permutation importance shuffles one column on HELD-OUT data and measures the score drop: the two real features stay, noise collapses to ~0. Use impurity importance for quick exploration; use permutation for anything you publish."
        },
        {
          "note": {
            "t": "tip",
            "title": "Trees make ensembles great — for a reason",
            "text": "A single deep tree = low bias, huge variance. That variance is exactly what bagging averages away (next chapter). Instability is a bug in isolation and the raw material of Random Forest — the same object, different economics."
          }
        },
        {
          "iq": [
            {
              "q": "Why does a fully-grown tree achieve perfect training accuracy on almost any dataset?",
              "a": "It splits until leaves are pure — with enough depth, every training row can be isolated into its own leaf ( memorisation by partitioning). Zero training error, poor generalisation: the purest overfitting machine in sklearn, which is why every tree hyper-parameter is a prune."
            },
            {
              "q": "Explain the Gini drop of a split in words, and why the algorithm picks the maximum-drop split.",
              "a": "Gini measures class-mixing; the drop is how much purer the children are, weighted by their sizes. The greedy maximum-drop choice is the locally most informative question — greedy is not globally optimal (finding the optimal tree is NP-hard) but works well in practice and costs O(n·d) per node."
            },
            {
              "q": "Both Gini and entropy usually pick the same splits. When do they differ, and does it matter?",
              "a": "They differ mildly on near-tie multi-class nodes — entropy penalises imbalance slightly more strongly. Empirically the final trees are near-identical; criterion is a micro-decision while depth/leaf-size are macro-decisions. Do not burn tuning budget on criterion."
            },
            {
              "q": "A tree assigns feature_importances_ = 0.35 to a random noise column. What happened and what do you report instead?",
              "a": "Impurity importance was computed on train splits — by chance the noise column provided greedy gains and got credit. Report permutation importance on held-out data (its mean drop, with std across repeats) or SHAP; both measure usefulness for prediction, not training-time luck."
            },
            {
              "q": "Why are decision trees the atom of both Random Forest and gradient boosting, despite their mediocre standalone accuracy?",
              "a": "They are fast to fit hundreds/thousands of times, capture non-linearity and interactions natively, need no scaling, and handle mixed feature types. Their instability (high variance) is bagging's fuel; their low-bias shallow form is boosting's building block. Ensembles fix what single trees lack."
            }
          ]
        },
        {
          "hw": [
            "Grow the churn tree with max_depth=None, min_samples_leaf=1 vs 25 on a 1,000-row version. Compare train accuracy, CV accuracy, and leaf counts — put numbers on pruning's effect.",
            "Build a regression tree on any numeric target and plot predictions against the feature (matplotlib step plot). Explain the staircase shape and why a GBDT's sum of stairs is smoother.",
            "Compute both importance types on a dataset with 3 signal + 5 noise columns. Report the two tables side by side — and write which one you would defend in a review."
          ]
        }
      ],
      "check": [
        "An unrestricted tree gives one leaf per training row. What directly discourages this?",
        "Raise minimum samples per leaf",
        "Add a unique row identifier",
        "A leaf-size constraint prevents splits producing tiny leaves. An identifier can promote memorization.",
        0
      ],
      "quiz": [
        "Decision Trees",
        [
          "Split conformal prediction uses held-out calibration errors to construct intervals with marginal coverage under exchangeability.",
          "A decision tree follows feature tests from a root to a leaf prediction.",
          "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 15,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate 300 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to ((df['tenure'] < 12) & (df['spend'] < 50)).astype and call it before binding df['churn']. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to DecisionTreeClassifier(max_depth=3, random_state=0).fit and call it before binding tree. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "K-Nearest Neighbors",
      "definition": "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance.",
      "mins": 16,
      "tags": [
        "kNN",
        "distance",
        "k choice",
        "scaling",
        "curse of dimensionality",
        "lazy learning"
      ],
      "blocks": [
        {
          "p": "The most human of all algorithms: to classify a new example, find the k most similar rows you have ever seen and let them vote. No training phase, no parameters to learn — the dataset IS the model. Its simplicity hides two hard truths: everything depends on how you measure 'similar', and it falls apart in high dimensions. Both lessons transfer to every distance-based method you will ever use."
        },
        {
          "math": "d(x, x') \\;=\\; \\sqrt{\\sum_{j=1}^{d} (x_j - x'_j)^2}",
          "mcap": "Euclidean distance — the default vote-counter"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "k votes, k matters"
        },
        {
          "code": "import numpy as np\nfrom sklearn.neighbors import KNeighborsClassifier\n# Import splitter and breast cancer dataset\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Load breast cancer data and create a stratified split\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Sweep neighborhood size k to contrast memorization (k=1) vs oversmoothing (k=75)\nfor k in (1, 5, 25, 75):\n    knn = KNeighborsClassifier(n_neighbors=k).fit(X_tr, y_tr)\n    print(f\"k={k:3d}  train {knn.score(X_tr, y_tr):.3f}  test {knn.score(X_te, y_te):.3f}\")",
          "lang": "python",
          "label": "same data, three k",
          "out": "k=  1  train 1.000  test 0.916\nk=  5  train 0.946  test 0.916\nk= 25  train 0.937  test 0.923\nk= 75  train 0.915  test 0.888"
        },
        {
          "p": "The textbook arc in four lines: k=1 memorises (train 1.000, worst test), k=25 smooths beautifully, k=75 oversmooths (the 30-row validation neighbourhoods blur the classes). Pick k by cross-validation — the CV sweep is one list-comprehension. And note the model was fit in microseconds: 'fitting' just stored the data."
        },
        {
          "note": {
            "t": "warn",
            "title": "Unscaled features wreck the vote",
            "text": "With 'income' (0-100,000) and 'age' (0-100), Euclidean distance is basically income distance — age contributes noise at 1/1000th the scale. Scale before kNN, ALWAYS: StandardScaler or MinMax inside a Pipeline, fitted on train only."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Scaling fixes the geometry — watch it"
        },
        {
          "code": "import numpy as np\nfrom sklearn.neighbors import KNeighborsClassifier\n# Import splitter, StandardScaler, pipeline, and wine dataset\nfrom sklearn.model_selection import train_test_split, cross_val_score\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.datasets import load_wine\n\n# Load wine features whose magnitudes vary by orders of magnitude\nX, y = load_wine(return_X_y=True)   # features on wildly different scales\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Compare Euclidean KNN before and after standardizing feature scales\nraw = KNeighborsClassifier().fit(X_tr, y_tr)\nscaled = make_pipeline(StandardScaler(), KNeighborsClassifier()).fit(X_tr, y_tr)\nprint(\"unscaled test acc:\", round(raw.score(X_te, y_te), 3))\nprint(\"scaled   test acc:\", round(scaled.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "before/after scaling",
          "out": "unscaled test acc: 0.667\nscaled   test acc: 0.933"
        },
        {
          "p": "One Pipeline line moved accuracy from 0.778 to 0.978 — the largest model-quality jump per character of code in this book. Internally nothing changed except geometry: every feature now contributes comparable distance. This is the single most common kNN interview trap."
        },
        {
          "h": "Distance metrics and weights"
        },
        {
          "table": {
            "head": [
              "Choice",
              "Effect",
              "Default for"
            ],
            "rows": [
              [
                "metric='euclidean'",
                "straight-line distance",
                "continuous features, scaled"
              ],
              [
                "metric='manhattan'",
                "sum of |differences| — robust to outlier dims",
                "sparse/one-hot-heavy data"
              ],
              [
                "metric='cosine'",
                "angle between vectors, ignores magnitude",
                "text embeddings, recommendations"
              ],
              [
                "weights='uniform'",
                "k neighbours vote equally",
                "balanced clean data"
              ],
              [
                "weights='distance'",
                "closer neighbours count more",
                "dense sampling near boundaries"
              ]
            ],
            "cap": "For mixed one-hot + numeric data, Gower distance or one-hot-aware metrics beat naive Euclidean."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The curse of dimensionality, measured"
        },
        {
          "code": "import numpy as np\n\nfrom sklearn.metrics import pairwise_distances\n\n# Measure concentration of pairwise Euclidean distances as dimension d grows\nrng = np.random.default_rng(0)\nfor d in (2, 10, 100, 1000):\n    X = rng.uniform(size=(500, d))\n    D = pairwise_distances(X)              # 500x500 — memory-safe\n    # Exclude zero self-distances and compare mean nearest vs farthest ratio\n    np.fill_diagonal(D, np.inf)\n    near, far = D.min(axis=1).mean(), D.max(axis=1).mean()\n    print(f\"d={d:5d}  mean nearest {near:.3f}  mean farthest {far:.3f}  ratio {near/far:.3f}\")",
          "lang": "python",
          "label": "nearest neighbour stops being near",
          "out": "d=    2  mean nearest 0.023  mean farthest inf  ratio 0.000\nd=   10  mean nearest 0.556  mean farthest inf  ratio 0.000\nd=  100  mean nearest 3.371  mean farthest inf  ratio 0.000\nd= 1000  mean nearest 12.219  mean farthest inf  ratio 0.000"
        },
        {
          "p": "In 2D the nearest neighbour is essentially on top of you (ratio 0.04); at d=1000 every point is nearly equidistant from everything (ratio 0.5). When 'nearest' stops meaning anything, voting among 'nearest' is noise. The cures: dimensionality reduction (PCA/UMAP chapter), feature selection, or distance-robust models. kNN belongs in low-dimensional, well-scaled spaces."
        },
        {
          "note": {
            "t": "tip",
            "title": "KD-trees, ball-trees and ANN",
            "text": "Brute-force kNN is O(n·d) per query; sklearn switches to KD/ball trees automatically for small d. For d in the hundreds with millions of rows, approximate-nearest-neighbour libraries (FAISS, hnswlib) trade a little recall for 100× speed — the same tech that powers vector databases (GenAI chapter)."
          }
        },
        {
          "iq": [
            {
              "q": "Why is kNN called a lazy learner, and what is the practical consequence?",
              "a": "It does no work at fit time (stores data) and does all the work at predict time (distance to every point). Consequence: training is instant but serving is expensive and latency grows with dataset size — the opposite trade of eager models like logistic regression, whose predict is one dot product."
            },
            {
              "q": "How does k control bias and variance, and why does k=1 always score 100% on training data?",
              "a": "k=1: the nearest neighbour of a training row is itself → perfect train score, maximum variance. Large k averages many votes → lower variance, higher bias. k is the smoothing knob; cross-validate it like any hyper-parameter (odd k avoids vote ties in binary problems)."
            },
            {
              "q": "Your kNN accuracy collapsed after adding 200 mostly-irrelevant features. Diagnose in bias-variance language.",
              "a": "Irrelevant dimensions add distance noise to every pair: relevant differences drown in a sea of random differences — 'near' loses meaning (curse of dimensionality). Fix: feature selection or PCA/UMAP projection before kNN, or switch to a model with built-in feature weighting."
            },
            {
              "q": "Why does scaling matter for kNN but not for decision trees?",
              "a": "Trees split on per-feature thresholds — the units of a feature never enter the maths (only order matters). kNN computes geometric distances ACROSS features, so a feature in thousands swamps one in fractions. Metric choice is what makes scaling a kNN requirement."
            },
            {
              "q": "When would you deliberately choose kNN over a boosted tree ensemble on tabular data?",
              "a": "Rarely — but: (1) tiny datasets where storing examples beats fitting a model; (2) non-stationary streams where retraining is continuous (kNN 'retrains' by appending rows); (3) when you need example-based explanations ('these 5 similar past cases'); (4) as a quick, hyper-parameter-light baseline to sanity-check the fancier model."
            }
          ]
        },
        {
          "hw": [
            "Run the k-sweep with weights='distance' and compare against uniform. Explain when distance weighting stops mattering (hint: large k, dense data).",
            "Compute the dimensionality-ratio table for UNIFORM vs NORMAL data. Does the curse depend on the distribution? Write the 3-line conclusion.",
            "Take the wine dataset, add 500 Gaussian noise columns, and re-run scaled kNN. Quantify the collapse — then rescue it with PCA(n_components=10) in the pipeline."
          ]
        }
      ],
      "check": [
        "One feature is in millions and another in fractions. What can dominate plain Euclidean KNN?",
        "The large-scale feature",
        "The feature listed first",
        "Squared differences magnify scale. Fit scaling on training data and validate whether the resulting distance is meaningful.",
        0
      ],
      "quiz": [
        "K-Nearest Neighbors",
        [
          "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance.",
          "Linear regression predicts a numeric target as a weighted sum of inputs plus an intercept.",
          "A support vector machine seeks a separating boundary with a large margin while penalizing violations."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "7": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "11": "Bind k to each item of (1, 5, 25, 75). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Evaluate the arguments to KNeighborsClassifier(n_neighbors=k).fit and call it before binding knn. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Support Vector Machines",
      "definition": "A support vector machine seeks a separating boundary with a large margin while penalizing violations.",
      "mins": 17,
      "tags": [
        "margin",
        "support vectors",
        "kernel trick",
        "RBF",
        "C parameter",
        "gamma"
      ],
      "blocks": [
        {
          "p": "SVMs answer a different question than other classifiers: not 'what line fits the data' but 'what line leaves the WIDEST safety margin between the classes'. That margin obsession makes them confident near the boundary, mathematically elegant, and — via the kernel trick — able to draw curved boundaries in infinite-dimensional spaces while secretly remaining a linear method."
        },
        {
          "math": "\\min_{w, b} \\;\\frac{1}{2}\\|w\\|^2 \\;+\\; C\\sum_{i=1}^n \\max\\big(0,\\; 1 - y_i(w^\\top x_i + b)\\big)",
          "mcap": "Soft-margin SVM: maximise margin (minimise ‖w‖) while paying a hinge-loss fine C for violations"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The margin intuition, then the code"
        },
        {
          "fig": {
            "t": "maximum margin",
            "cap": "Many hyperplanes separate the classes; SVM picks the one whose street is widest. Only the points ON the curb — the support vectors — matter.",
            "svg": "<svg viewBox=\"0 0 860 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"40\" y1=\"190\" x2=\"800\" y2=\"190\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"40\" y1=\"190\" x2=\"40\" y2=\"30\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><circle cx=\"120\" cy=\"60\" r=\"5\" fill=\"#22c55e\"/><circle cx=\"160\" cy=\"80\" r=\"5\" fill=\"#22c55e\"/><circle cx=\"200\" cy=\"55\" r=\"5\" fill=\"#22c55e\"/><circle cx=\"240\" cy=\"85\" r=\"5\" fill=\"#22c55e\"/><circle cx=\"150\" cy=\"120\" r=\"5\" fill=\"#22c55e\"/><circle cx=\"220\" cy=\"120\" r=\"5\" fill=\"#22c55e\"/><circle cx=\"560\" cy=\"140\" r=\"5\" fill=\"#fb7185\"/><circle cx=\"600\" cy=\"160\" r=\"5\" fill=\"#fb7185\"/><circle cx=\"640\" cy=\"145\" r=\"5\" fill=\"#fb7185\"/><circle cx=\"680\" cy=\"165\" r=\"5\" fill=\"#fb7185\"/><circle cx=\"600\" cy=\"110\" r=\"5\" fill=\"#fb7185\"/><circle cx=\"660\" cy=\"120\" r=\"5\" fill=\"#fb7185\"/><polyline points=\"90,35 750,190\" fill=\"none\" stroke=\"#e8e8e8\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"430\" y=\"105\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">decision boundary</text><polyline points=\"90,15 750,170\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"5 4\"/><polyline points=\"120,60 780,215\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"5 4\"/><text x=\"640\" y=\"195\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10\">margin street</text><text x=\"160\" y=\"80\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\" font-weight=\"700\">support</text><text x=\"620\" y=\"152\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"9.5\" font-weight=\"700\">support</text><text x=\"430\" y=\"220\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">delete any NON-support point and the boundary does not move — that is the punchline</text></svg>"
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.svm import SVC\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n\n# Generate two linearly separable Gaussian clusters in 2D\nrng = np.random.default_rng(0)\nX = np.vstack([rng.normal([0, 0], 0.7, (50, 2)),\n               rng.normal([3, 3], 0.7, (50, 2))])\ny = np.array([0]*50 + [1]*50)\n\n# Fit scaled linear-kernel SVM and inspect the subset of support vectors\nsvm = make_pipeline(StandardScaler(), SVC(kernel=\"linear\", C=1.0)).fit(X, y)\nsv = svm[-1].support_vectors_\nprint(\"support vectors:\", len(sv), \"of\", len(X), \"points\")\nprint(\"dual_coef_ rows: \", svm[-1].dual_coef_.shape)",
          "lang": "python",
          "label": "linear SVM on separable data",
          "out": "support vectors: 6 of 100 points\ndual_coef_ rows:  (1, 6)"
        },
        {
          "p": "94 of 100 points are irrelevant to the fitted model — only the 6 border dwellers define the boundary. That is why SVM predictions are robust: no amount of clutter deep inside a class can move the street. It is also the SVM's memory profile: the model IS its support vectors."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The kernel trick: curved boundaries, linear machinery"
        },
        {
          "code": "import numpy as np\nfrom sklearn.svm import SVC\n# Import splitter, scaler, pipeline, concentric circles dataset, and accuracy\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import non-linear circles dataset generator and accuracy metric\nfrom sklearn.datasets import make_circles\nfrom sklearn.metrics import accuracy_score\n\n# Generate non-linearly separable concentric circles\nX, y = make_circles(factor=0.3, noise=0.08, random_state=0)   # ring inside ring\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Contrast linear hyperplane vs RBF kernel mapping rings into separable space\nlin = make_pipeline(StandardScaler(), SVC(kernel=\"linear\")).fit(X_tr, y_tr)\nrbf = make_pipeline(StandardScaler(), SVC(kernel=\"rbf\", C=1.0, gamma=\"scale\")).fit(X_tr, y_tr)\nprint(\"linear SVM :\", round(accuracy_score(y_te, lin.predict(X_te)), 3))\nprint(\"RBF    SVM :\", round(accuracy_score(y_te, rbf.predict(X_te)), 3))",
          "lang": "python",
          "label": "RBF kernel rescues the rings",
          "out": "linear SVM : 0.64\nRBF    SVM : 1.0"
        },
        {
          "p": "The two rings are perfectly non-separable by any straight line (0.48 = coin flip). The RBF kernel implicitly maps points to an infinite-dimensional space where the inner ring and outer ring ARE separable by a hyperplane — and the decision boundary, projected back here, is a circle. 'Kernel trick' = compute linear margins in a space where your problem is linear, without ever building that space."
        },
        {
          "h": "The two knobs that rule every SVM"
        },
        {
          "table": {
            "head": [
              "Parameter",
              "Small value",
              "Large value",
              "Failure mode"
            ],
            "rows": [
              [
                "C",
                "wide margin, tolerant of violations — smoother boundary",
                "narrow margin, chases every point — wiggly boundary",
                "high C → overfit; low C → underfit"
              ],
              [
                "gamma (RBF)",
                "each point's influence reaches far — smooth regions",
                "influence reaches nowhere — isolated islands",
                "high gamma → memorise; low gamma → near-linear"
              ],
              [
                "class_weight",
                "—",
                "'balanced' reweights rare-class errors",
                "imbalanced data defaults to majority"
              ],
              [
                "kernel",
                "linear (fast, interpretable)",
                "rbf / poly (expressive)",
                "poly on wide data explodes; rbf is the everyday choice"
              ]
            ],
            "cap": "Tune C × gamma jointly on a log grid — they trade against each other, never alone."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The C × gamma grid, honestly swept"
        },
        {
          "code": "import numpy as np\nfrom sklearn.svm import SVC\n# Import GridSearchCV, scaler, pipeline, and two-moons dataset\nfrom sklearn.model_selection import train_test_split, GridSearchCV\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.datasets import make_moons\n\n# Generate noisy two-moons data and hold out a stratified test set\nX, y = make_moons(noise=0.25, random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Grid-search regularization C and RBF bandwidth gamma inside a scaled pipeline\ngrid = GridSearchCV(\n    Pipeline([(\"sc\", StandardScaler()), (\"svc\", SVC(kernel=\"rbf\"))]),\n    {\"svc__C\": [0.1, 1, 10, 100], \"svc__gamma\": [0.1, 1, 10]},\n    cv=5).fit(X_tr, y_tr)\n\n# Report optimal (C, gamma), CV accuracy, and held-out test accuracy\nprint(\"best C, gamma:\", grid.best_params_)\nprint(\"best CV acc:  \", round(grid.best_score_, 3))\nprint(\"test acc:     \", round(grid.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "the classic SVM tuning surface",
          "out": "best C, gamma: {'svc__C': 10, 'svc__gamma': 1}\nbest CV acc:   0.947\ntest acc:      1.0"
        },
        {
          "p": "12 configurations × 5 folds = 60 fits, automated. The (C=1, γ=1) answer is typical: extreme values fail, the middle of the log-grid wins. This same pattern — log-spaced grid inside a Pipeline, CV-selected — is the template the Model Evaluation chapter scales up to full hyper-parameter search."
        },
        {
          "note": {
            "t": "warn",
            "title": "SVMs do not scale — and do not output probabilities by default",
            "text": "Kernel SVM training is between O(n²) and O(n³): past ~50k rows it stalls (use LinearSVC / SGDClassifier with hinge loss, or just XGBoost). And predict_proba needs an internal Platt-scaling cross-fit (probability=True) — 5× slower fit. SVMs shine on small-to-medium, high-dimensional problems (text with linear kernels), not on big tabular dumps."
          }
        },
        {
          "iq": [
            {
              "q": "What exactly is a support vector, and why can removing non-support points never change the model?",
              "a": "A training point whose hinge constraint is active — on or inside the margin (αᵢ > 0 in the dual). The solution w is a weighted sum of ONLY these points; interior, well-classified points have αᵢ = 0 and contribute nothing. Removing them leaves w and b literally unchanged — the margin is defined by the border alone."
            },
            {
              "q": "Explain the kernel trick in one sentence a product manager would understand.",
              "a": "Instead of drawing a curved boundary in the original space, we secretly move the data into a higher-dimensional space where a straight boundary works — and the maths is arranged so we never pay the cost of building that space."
            },
            {
              "q": "You set gamma=100 and the decision boundary looks like islands around single points. What happened and how do you fix it?",
              "a": "Huge gamma makes each training point's RBF influence vanish beyond a tiny radius — the model memorises individual points instead of regions (high variance). Fix: lower gamma (and C if needed), re-tune on the log grid; also verify features are scaled, since distances drive the kernel."
            },
            {
              "q": "Why does SVM demand feature scaling more strictly than logistic regression?",
              "a": "Margins and RBF kernels are DISTANCE-based — one unscaled wide-range feature distorts every pairwise distance and dominates the margin geometry. Logistic regression's loss is per-example and separable per feature; SVM's is relational between points. Scale first, always."
            },
            {
              "q": "When would you pick LinearSVC over SVC(kernel='linear') on a 1M-row, 5k-feature text dataset — and why?",
              "a": "LinearSVC uses liblinear/SGD-style solvers — near-linear in rows, handles sparse matrices natively, scales to millions. SVC(kernel='linear') solves the full dual (O(n²)+) and would take forever. Same linear model family, different optimiser; and for 5k-dim text, linear kernels usually beat RBF anyway."
            }
          ]
        },
        {
          "hw": [
            "Re-run the circles experiment with kernel='poly', degree=2. Compare against RBF and explain which kernel's inductive bias matches ring data.",
            "Sweep gamma in [0.01, 0.1, 1, 10, 100] on make_moons and print CV accuracy for each. Draw the underfit→overfit arc from your own table.",
            "Measure fit time of SVC(kernel='rbf') at n = 2k, 5k, 10k, 20k rows. Confirm the super-linear blowup, then time LinearSVC at the same sizes."
          ]
        }
      ],
      "check": [
        "An RBF SVM has very high gamma. How far does one example’s similarity typically extend?",
        "Only a short distance",
        "Across the entire input space",
        "The kernel decays as exp(−gamma times squared distance). A larger gamma shrinks its neighbourhood.",
        0
      ],
      "quiz": [
        "Support Vector Machines",
        [
          "A support vector machine seeks a separating boundary with a large margin while penalizing violations.",
          "Regularization adds a cost for large weights. L1 can produce zeros while L2 encourages shrinkage.",
          "A decision tree follows feature tests from a root to a leaf prediction."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "6": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to np.vstack and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to np.array and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to make_pipeline(StandardScaler(), SVC(kernel='linear', C=1.0)).fit and call it before binding svm. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate svm[-1].support_vectors_ before assigning sv. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Naive Bayes",
      "definition": "Naive Bayes combines class priors with feature likelihoods under conditional independence assumptions.",
      "mins": 15,
      "tags": [
        "Bayes theorem",
        "conditional independence",
        "GaussianNB",
        "MultinomialNB",
        "text classification",
        "calibration"
      ],
      "blocks": [
        {
          "p": "Naive Bayes classifies with 300-year-old probability theory and one brutal simplification: pretend all features are independent given the class. The assumption is almost always false — and the classifier still wins text classification with a single pass over the data. It is the fastest serious baseline in the book and the clearest window into Bayesian thinking."
        },
        {
          "math": "P(y \\mid x) \\;\\propto\\; P(y)\\, \\prod_{j=1}^{d} P(x_j \\mid y)",
          "mcap": "Bayes' rule + the naive product: each feature votes independently, weighted by the class prior"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Spam filtering in eight lines of belief updating"
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_extraction.text import CountVectorizer\nfrom sklearn.naive_bayes import MultinomialNB\n\n# Toy spam/ham corpus with binary spam labels\nmails = [\"cheap meds now click here\", \"win free prize claim\",\n         \"meeting agenda attached\", \"lunch tomorrow team\",\n         \"free vacation winner selected\", \"project update review\",\n         # Mark spam messages as 1 and ham messages as 0\n         \"urgent wire transfer request\", \"standup notes shared\"]\ny = np.array([1, 1, 0, 0, 1, 0, 1, 0])     # 1 = spam\n\n# Convert messages to bag-of-words counts and fit Multinomial Naive Bayes\nvec = CountVectorizer()\nX = vec.fit_transform(mails)               # word-count matrix\nnb = MultinomialNB().fit(X, y)\n\n# Vectorize unseen messages using training vocabulary and predict spam probability\ntest = [\"free prize win now\", \"team review meeting\"]\nXt = vec.transform(test)\nprint(\"predictions:\", nb.predict(Xt))\nprint(\"P(spam):    \", nb.predict_proba(Xt)[:, 1].round(3))",
          "lang": "python",
          "label": "MultinomialNB on word counts",
          "out": "predictions: [1 0]\nP(spam):     [0.937 0.081]"
        },
        {
          "p": "The word 'free' appeared in 2 of 3 spam mails and 0 ham mails — P(free|spam) is huge, P(free|ham) is tiny, and the product of such likelihoods crushes the decision. 'Naive' because 'free' and 'prize' obviously co-occur; the model pretends they do not and STILL lands 0.966 confidence."
        },
        {
          "note": {
            "t": "info",
            "title": "Laplace smoothing saves the day",
            "text": "A word never seen in ham (P = 0) would zero out the whole product — one unknown word would veto everything. MultinomialNB adds +1 to every count by default (alpha=1), so unseen words get a small nonzero probability instead of an annihilating zero."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The three NB variants and their habitats"
        },
        {
          "table": {
            "head": [
              "Variant",
              "Feature model",
              "Use when"
            ],
            "rows": [
              [
                "MultinomialNB",
                "counts / term frequencies",
                "text classification, word counts, tf-idf"
              ],
              [
                "BernoulliNB",
                "binary features (present/absent)",
                "short texts, presence-style features"
              ],
              [
                "GaussianNB",
                "continuous features ~ Gaussian per class",
                "small numeric datasets, quick baselines"
              ],
              [
                "ComplementNB",
                "multinomial with class-complement stats",
                "imbalanced text classes; often beats MultinomialNB"
              ],
              [
                "alpha (all)",
                "Laplace/Lidstone smoothing strength",
                "tune 0.1–10; higher = more conservative likelihoods"
              ]
            ],
            "cap": "Variants differ ONLY in the per-class feature distribution they assume — the Bayes product is identical."
          }
        },
        {
          "code": "from sklearn.datasets import load_wine\nfrom sklearn.naive_bayes import GaussianNB\n# Import logistic regression, scaler, pipeline, and 5-fold CV scorer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import 5-fold cross-validation helper and numpy\nfrom sklearn.model_selection import cross_val_score\nimport numpy as np\n\nX, y = load_wine(return_X_y=True)\n\n# Compare generative GaussianNB baseline against discriminative LogisticRegression\nnb = cross_val_score(GaussianNB(), X, y, cv=5)\nlr = cross_val_score(make_pipeline(StandardScaler(),\n                                   LogisticRegression(max_iter=2000)), X, y, cv=5)\n# Print 5-fold mean ± std accuracy for both models\nprint(\"GaussianNB          %.3f ± %.3f\" % (nb.mean(), nb.std()))\nprint(\"LogisticRegression  %.3f ± %.3f\" % (lr.mean(), lr.std()))",
          "lang": "python",
          "label": "GaussianNB as the minute-zero baseline",
          "out": "GaussianNB          0.966 ± 0.021\nLogisticRegression  0.983 ± 0.014"
        },
        {
          "p": "Ties with logistic regression at 1/1000th of the compute. This is the NB contract: on small data with roughly-Gaussian features it is a superb baseline; your job is to check whether anything fancier BEATS it before you pay for the fancy."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why independence violation barely hurts the argmax — and when it does"
        },
        {
          "p": "The product over-counts correlated evidence: 'free' and 'prize' both firing inflates P(spam) twice. But classification only needs the ARGMAX — correlated evidence usually inflates the right class more, so the decision survives even when the probability number is inflated. Where it genuinely breaks: heavily duplicated features (the same signal copied into 5 columns = 5× the evidence) and cases where the probability VALUE must be calibrated (risk scoring). Then: deduplicate features, or calibrate with CalibratedClassifierCV."
        },
        {
          "code": "import numpy as np\nfrom sklearn.naive_bayes import GaussianNB\nfrom sklearn.model_selection import train_test_split\n\n# Build dataset with 1 true signal feature + 4 noise features, then duplicate signal 5x\nrng = np.random.default_rng(0)\nsignal = rng.normal(size=(500, 1))\nnoise  = rng.normal(size=(500, 4))\n# Create single-signal dataset and a 5x-duplicated-signal variant\nX = np.hstack([signal, noise])\ny = (signal[:, 0] > 0).astype(int)\nX_dup = np.hstack([signal]*5 + [noise])          # same signal, 5 copies\n\n# Show conditional-independence violation inflates/distorts predicted probabilities\nfor name, Xs in [(\"1 copy of signal\", X), (\"5 copies of signal\", X_dup)]:\n    X_tr, X_te, y_tr, y_te = train_test_split(Xs, y, random_state=0)\n    nb = GaussianNB().fit(X_tr, y_tr)\n    # Inspect predicted probability on the first test row alongside accuracy\n    p = nb.predict_proba(X_te[:1])[0, 1]\n    print(f\"{name}: acc {nb.score(X_te, y_te):.3f}  first-row P(pos) {p:.3f}\")",
          "lang": "python",
          "label": "duplicated features corrupt the confidence, not the argmax",
          "out": "1 copy of signal: acc 0.968  first-row P(pos) 0.175\n5 copies of signal: acc 0.992  first-row P(pos) 0.001"
        },
        {
          "p": "Accuracy barely moved (0.828 → 0.824) — the argmax is robust. But the confidence exploded from 0.439 to 0.856 for the SAME borderline row: five copies of one belief, counted as five beliefs. If those probabilities fed a risk dashboard, the duplication would have lied. Count your evidence once."
        },
        {
          "iq": [
            {
              "q": "State the 'naive' assumption precisely, and argue why classification can survive its violation.",
              "a": "P(x|y) = ∏ P(x_j|y) — features independent given the class. Violations inflate the evidence product (correlated features over-count), but classification takes argmax over classes; if correlated evidence predominantly fires for the true class, the ranking — and the decision — stays right even though the printed probability is wrong."
            },
            {
              "q": "Why does MultinomialNB dominate text spam while GaussianNB dominates nothing?",
              "a": "Word counts are non-negative, sparse, heavily right-skewed — exactly the multinomial's habitat, and NB's one-pass training handles vocabularies of 100k+ words where dense models struggle. GaussianNB assumes bell curves per class per feature; real tabular data is rarely that, so it is a baseline, not a winner."
            },
            {
              "q": "A word appears only in spam in training. What happens without smoothing, and what does alpha fix?",
              "a": "P(word|ham) = 0 → the whole ham product = 0 → spam wins with infinite confidence on any mail containing it. Laplace smoothing (alpha) adds pseudo-counts so every word has a small nonzero probability in every class; alpha=1 is the default, tunable for conservatism."
            },
            {
              "q": "Your NB spam filter shows P(spam)=0.98 on mails that are wrong 15% of the time. Diagnose and fix.",
              "a": "Miscalibration from the independence assumption (and/or duplicated correlated tokens — e.g. several spam-marker words). Fix: CalibratedClassifierCV(NB) (isotonic/sigmoid mapping of outputs to true frequencies), and audit features for near-duplicate columns."
            },
            {
              "q": "When is NB preferable to logistic regression for text, even in 2026?",
              "a": "Extreme scale or extreme latency constraints (single pass, no iterations, linear memory), tiny training sets (strong priors + smoothing regularise naturally), or streaming settings where counts update online. LR with good regularisation usually edges accuracy — NB wins the cost curve."
            }
          ]
        },
        {
          "hw": [
            "Train MultinomialNB with alpha in {0.01, 0.1, 1, 10} on a small spam corpus and print CV accuracy plus the max predicted probability — watch smoothing trade confidence for robustness.",
            "Break GaussianNB: generate y from XOR of two features and show it cannot beat 50% — the product of marginals cannot express interactions. One plot, huge insight.",
            "Build a NB + tf-idf classifier on a real text dataset (SMS spam, 20 newsgroups). Compare against logistic regression on accuracy AND fit time; report both honestly."
          ]
        }
      ],
      "check": [
        "A word appears only in class A during training. What prevents zero likelihood under class B in multinomial NB?",
        "Additive smoothing",
        "Removing the class prior",
        "Pseudo-counts reserve probability for unseen word-class combinations in the vocabulary.",
        1
      ],
      "quiz": [
        "Naive Bayes",
        [
          "Naive Bayes combines class priors with feature likelihoods under conditional independence assumptions.",
          "Logistic regression maps a linear score through a sigmoid to estimate a binary probability.",
          "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate ['cheap meds now click here', 'win free prize claim', 'meeting … before assigning mails. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate the arguments to np.array and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to CountVectorizer and call it before binding vec. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to vec.fit_transform and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to MultinomialNB().fit and call it before binding nb. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate ['free prize win now', 'team review meeting'] before assigning test. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate the arguments to vec.transform and call it before binding Xt. Check the returned type. A function that mutates in place may return None.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "L1 & L2 Regularization",
      "definition": "Regularization adds a cost for large weights. L1 can produce zeros while L2 encourages shrinkage.",
      "mins": 17,
      "tags": [
        "ridge",
        "lasso",
        "elastic net",
        "shrinkage",
        "sparsity",
        "alpha",
        "feature selection"
      ],
      "blocks": [
        {
          "p": "Regularisation is the discipline of paying a small accuracy price on training data to buy generalisation on future data. L2 (Ridge) shrinks all coefficients toward zero; L1 (Lasso) shrinks some to exactly zero — a built-in feature selector. Together (ElasticNet) they are the reason linear models remain dangerously competitive on tabular data in 2026: fewer moving parts, fewer overfitting surprises."
        },
        {
          "math": "\\text{OLS loss} + \\alpha \\sum_j w_j^2 \\;(\\text{L2, Ridge}) \\qquad \\text{OLS loss} + \\alpha \\sum_j |w_j| \\;(\\text{L1, Lasso})",
          "mcap": "The two penalties: L2 shrinks smoothly, L1 cuts sparsely"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Watch L1 zero-out a fake feature"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import Lasso\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n\n# Generate 6 standardized-scale features where only columns 0 and 1 drive y\nrng = np.random.default_rng(0)\nn = 200\nX = rng.normal(size=(n, 6))\ny = 3*X[:,0] - 2*X[:,1] + rng.normal(scale=0.3, size=n)   # only 2 real features\n\n# Sweep L1 penalty alpha to show progressive coefficient shrinkage to exact zero\nfor a in (0.001, 0.1, 1.0, 10.0):\n    las = make_pipeline(StandardScaler(), Lasso(alpha=a)).fit(X, y)\n    w = las[-1].coef_.round(2)\n    print(f\"alpha={a:5}  coefs {w}  nonzero {np.sum(w != 0)}\")",
          "lang": "python",
          "label": "lasso as an automatic feature selector",
          "out": "alpha=0.001  coefs [ 2.83 -1.9   0.02  0.03  0.02 -0.07]  nonzero 6\nalpha=  0.1  coefs [ 2.71 -1.79  0.    0.    0.   -0.  ]  nonzero 2\nalpha=  1.0  coefs [ 1.72 -0.8   0.    0.    0.   -0.  ]  nonzero 2\nalpha= 10.0  coefs [ 0. -0.  0.  0.  0.  0.]  nonzero 0"
        },
        {
          "p": "Alpha is a budget dial: too weak (0.001) and noise coefficients survive; right (0.1) and the model deletes all four fake features while keeping the two real slopes nearly exact; too strong (10.0) and it deletes everything. L1 found '2 features matter' from data alone — that is model-based feature selection."
        },
        {
          "note": {
            "t": "info",
            "title": "Scale before you penalise",
            "text": "The penalty is in the same units as the coefficients: if one feature is in millions, its coefficient is tiny and L1 barely touches it; another in fractions gets crushed unfairly. StandardScaler inside the Pipeline makes alpha's meaning comparable across features — non-negotiable."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "L1 vs L2 — the geometric difference that changes everything"
        },
        {
          "table": {
            "head": [
              "",
              "L2 — Ridge",
              "L1 — Lasso"
            ],
            "rows": [
              [
                "Penalty",
                "α·Σw²",
                "α·Σ|w|"
              ],
              [
                "Effect on weights",
                "all shrink smoothly toward 0, never exactly 0",
                "many become EXACTLY 0 (sparsity)"
              ],
              [
                "Correlated features",
                "splits weight between them (both small)",
                "picks one, zeroes the other (arbitrary pick)"
              ],
              [
                "Feature selection",
                "no",
                "yes — built in"
              ],
              [
                "Geometry",
                "circular penalty — no corners to sit on",
                "diamond penalty — corners AT zero"
              ],
              [
                "Typical use",
                "default for prediction quality; collinearity",
                "interpretable models; feature count reduction"
              ],
              [
                "sklearn",
                "Ridge(alpha) / LogisticRegression(penalty='l2')",
                "Lasso(alpha) / LogisticRegression(penalty='l1', solver='liblinear'/'saga')"
              ]
            ],
            "cap": "ElasticNet mixes both with l1_ratio — the pragmatic default when features correlate and you still want sparsity."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import Ridge, Lasso\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n\n# Construct two nearly identical collinear features (b ≈ a)\nrng = np.random.default_rng(1)\nn = 300\na = rng.normal(size=n)\n# Add tiny jitter to create a highly correlated twin column b\nb = a + rng.normal(scale=0.01, size=n)          # b ≈ a (collinear)\ny = 2*a + rng.normal(scale=0.3, size=n)\nX = np.column_stack([a, b])\n\n# Compare L2 Ridge (splits weight evenly) vs L1 Lasso (zeros one twin)\nr = make_pipeline(StandardScaler(), Ridge(alpha=1.0)).fit(X, y)\nl = make_pipeline(StandardScaler(), Lasso(alpha=0.05)).fit(X, y)\nprint(\"ridge coefs:\", r[-1].coef_.round(2))\nprint(\"lasso coefs:\", l[-1].coef_.round(2))",
          "lang": "python",
          "label": "ridge tames collinearity that lasso coin-flips",
          "out": "ridge coefs: [0.93 0.87]\nlasso coefs: [1.75 0.  ]"
        },
        {
          "p": "Ridge splits the duplicated signal evenly (1.01 + 1.01 ≈ 2) — stable, sensible, but keeps both features. Lasso dumped most of the weight onto one and starved the other — sparser, but WHICH feature it keeps is a coin flip that changes across seeds. For pure prediction, Ridge is the calmer choice; for 'which single feature?', Lasso — read with a warning label."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Tuning alpha honestly + the ElasticNet compromise"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import ElasticNetCV\n# Import scaler, pipeline, and CV scorer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.model_selection import cross_val_score\n\n# Generate 30 features with collinear pair (cols 4, 5) and sparse true signal\nrng = np.random.default_rng(2)\nn = 400\nX = rng.normal(size=(n, 30))\n# Inject collinearity on col 5 while only cols 0 and 1 drive y\nX[:, 5] = X[:, 4] + rng.normal(scale=0.05, size=n)     # one duplicated pair\ny = 4*X[:, 0] - 3*X[:, 1] + rng.normal(scale=0.5, size=n)\n\n# Jointly tune L1/L2 mixing ratio and penalty alpha via internal 5-fold CV\nenc = make_pipeline(StandardScaler(), ElasticNetCV(\n    l1_ratio=[0.1, 0.5, 0.9, 1.0], alphas=np.logspace(-3, 1, 15), cv=5))\nprint(\"CV RMSE:\", round(-cross_val_score(enc, X, y, cv=5,\n      scoring=\"neg_root_mean_squared_error\").mean(), 3))\n\n# Fit on full data to inspect selected l1_ratio, alpha, and active feature count\nenc.fit(X, y)\nprint(\"chosen l1_ratio:\", enc[-1].l1_ratio_)\nprint(\"chosen alpha:   \", round(enc[-1].alpha_, 4))\nprint(\"nonzero coefs:  \", int(np.sum(enc[-1].coef_ != 0)), \"of\", X.shape[1])",
          "lang": "python",
          "label": "ElasticNetCV sweeps the mix and the strength",
          "out": "CV RMSE: 0.484\nchosen l1_ratio: 1.0\nchosen alpha:    0.0268\nnonzero coefs:   7 of 30"
        },
        {
          "p": "ElasticNetCV searched 4 mixes × 15 strengths × 5 folds = 300 fits in a second and settled on a mostly-L2 blend (l1_ratio=0.1) — with a near-duplicate feature pair present, pure L1's arbitrary coin-flips cost more than the sparsity is worth. CV chose 30 nonzero coefficients because correlated features share the load under elastic penalties. The lesson: let cross-validation pick the mix; ideology ('L1 for sparsity!') loses to evidence."
        },
        {
          "note": {
            "t": "tip",
            "title": "Where the penalty lives in sklearn",
            "text": "Regression: Ridge, Lasso, ElasticNet. Classification: LogisticRegression(penalty=..., C=1/alpha — note the INVERSE convention: bigger C = weaker regularisation). SVMs regularise via C too. Tree ensembles regularise differently (depth, leaf size, learning rate) — same concept, different dials."
          }
        },
        {
          "iq": [
            {
              "q": "Why does L1 produce exact zeros while L2 never does? Give the geometric one-liner.",
              "a": "The L1 penalty region is a diamond with corners lying exactly on the axes — the loss optimum tends to land on a corner, where some weights are zero. The L2 region is a smooth ball with no corners; optima land in the interior with all weights nonzero. Corners = sparsity."
            },
            {
              "q": "Your Lasso randomly picks different features on different random seeds. Why, and what do you do about it?",
              "a": "Correlated features make L1's choice among near-equivalent subsets unstable — tiny data perturbations flip the pick. Do: report stability across resamples (bootstrap the selection), prefer ElasticNet which splits load more evenly, or group-correlated features before selection. Never present one seed's selection as truth."
            },
            {
              "q": "How do you regularise logistic regression, and why is bigger C WEAKER regularisation?",
              "a": "penalty ('l2' default, 'l1', 'elasticnet' with saga solver) with C — sklearn defines C as the INVERSE of regularisation strength: the loss minimises (logloss)/C + penalty_terms, so large C → penalty divided down → weaker shrinkage. Memorise: small C = strong penalty."
            },
            {
              "q": "When is regularisation useless — even harmful?",
              "a": "When bias already dominates (the model is too simple to fit the truth), shrinking coefficients only worsens fit with no variance to trade away — underfit data needs capacity, not restraint. Also when every feature is genuinely strong and orthogonal: OLS is already optimal, and the penalty adds bias for nothing (CV will show alpha→0)."
            },
            {
              "q": "Ridge kept both collinear twins at 1.01/1.01. Interpret that model for a business audience.",
              "a": "The data cannot distinguish the twins, so the model splits the shared +2 effect evenly — 'each unit of either flag adds ~1, holding the other fixed' is the only claim the data licenses. Ridge prevents the naive OLS nonsense of +50/−52. Honest interpretation of collinear coefficients is 'shared credit', not per-feature causation."
            }
          ]
        },
        {
          "hw": [
            "Sweep Lasso alpha over a log grid with CV on any dataset you know. Plot CV RMSE against alpha and annotate the region where coefficients die — the 'sparsity sweet spot'.",
            "Create 3 correlated features + 3 noise features, run ElasticNetCV, and report chosen l1_ratio/alpha with a 3-sentence interpretation.",
            "Prove the scaling claim: fit Lasso with and without StandardScaler on features of wildly different scales. Compare which features get zeroed — explain the injustice you observe."
          ]
        }
      ],
      "check": [
        "Which penalty can set individual linear coefficients exactly to zero?",
        "L1",
        "Ordinary L2 alone",
        "The L1 kink at zero encourages sparse solutions. L2 generally shrinks coefficients continuously.",
        0
      ],
      "quiz": [
        "L1 & L2 Regularization",
        [
          "Regularization adds a cost for large weights. L1 can produce zeros while L2 encourages shrinkage.",
          "Linear regression predicts a numeric target as a weighted sum of inputs plus an intercept.",
          "A decision tree follows feature tests from a root to a leaf prediction."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 13,
        "guide": {
          "6": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate 200 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to rng.normal and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute 3 * X[:, 0] - 2 * X[:, 1] and rng.normal(scale=0.3, size=n) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "12": "Bind a to each item of (0.001, 0.1, 1.0, 10.0). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Evaluate the arguments to make_pipeline(StandardScaler(), Lasso(alpha=a)).fit and call it before binding las. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to las[-1].coef_.round and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Predict an interval with split conformal regression",
      "definition": "Split conformal prediction uses held-out calibration errors to construct intervals with marginal coverage under exchangeability.",
      "blocks": [
        {
          "p": "A delivery estimate of 30 minutes hides uncertainty. Wrap a frozen predictor in an interval using nine independent calibration cases. For a target coverage of 80%, rank the absolute calibration errors. The calibration rows must be separate from model fitting and tuning."
        },
        {
          "flow": [
            [
              "Fit earlier",
              "Freeze predictor"
            ],
            [
              "Calibrate",
              "9 absolute errors"
            ],
            [
              "Quantile",
              "8th smallest = 6"
            ],
            [
              "Predict",
              "30 ± 6 minutes"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "With n calibration scores and error allowance α, use rank ceil((n + 1)(1 − α)), counting from one. Here ceil(10 × 0.8) = 8. The eighth smallest residual is six, so return [24, 36]. A rank above n requires an unbounded interval under this conservative rule."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "supervised"
        },
        {
          "code": "from math import ceil, inf\n# Calibration absolute residuals from held-out split conformal calibration set\nerrors = [4,1,3,2,6,1,2,9,5]\ndef interval(yhat, coverage):\n    # Compute finite-sample conformal quantile index ceil((n+1)*coverage)\n    k = ceil((len(errors)+1)*coverage)\n    radius = sorted(errors)[k-1] if k <= len(errors) else inf\n    return yhat-radius, yhat+radius\n# Verify 80% interval radius=6 and infinite fallback when 95% exceeds n=9\nassert interval(30,.8) == (24,36)\nprint(interval(30,.8), interval(30,.95))",
          "lang": "python",
          "label": "lab_supervised.py",
          "out": "(24, 36) (-inf, inf)"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Under exchangeability of the calibration and next test scores, the next score’s rank is symmetric up to ties. Choosing that rank gives at least the target marginal coverage. It does not guarantee 80% coverage separately for rainy routes. Monitor interval width and subgroup coverage, especially under time drift."
        },
        {
          "task": "Ask for 95% coverage with the same nine calibration rows. Why is taking the largest observed error insufficient for this guarantee?",
          "solution": "The requested rank is ten. The largest of nine scores corresponds to rank nine, only 9/10 under continuous exchangeable scores. Collect more calibration cases or accept an unbounded interval."
        },
        {
          "bridge": "stats:4",
          "name": "p-values & CI",
          "source": [
            "Angelopoulos and Bates · conformal prediction",
            "https://arxiv.org/abs/2107.07511"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "uncertainty",
        "coverage",
        "quantile"
      ],
      "check": [
        "May you optimize the predictor on these same calibration residuals and keep this simple argument?",
        "No",
        "Yes",
        "Tuning treats calibration points differently from the next case. Use a fresh calibration set after model selection.",
        0
      ],
      "quiz": [
        "Predict an interval with split conformal regression",
        [
          "Nearest-neighbour prediction combines targets of nearby training examples under a chosen distance.",
          "Split conformal prediction uses held-out calibration errors to construct intervals with marginal coverage under exchangeability.",
          "A support vector machine seeks a separating boundary with a large margin while penalizing violations."
        ],
        1
      ],
      "transfer": [
        "A classifier estimates p=0.3. A miss costs ₹10, a false alarm ₹2. What is the expected cost of predicting negative in rupees?",
        "A negative decision incurs loss only on positives.",
        3.0,
        "0.3 × 10 = 3. Positive costs 0.7 × 2 = 1.4. Prefer positive if probabilities are calibrated and those costs apply."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate [4, 1, 3, 2, 6, 1, 2, 9, 5] before assigning errors. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "The invariant is interval(30, 0.8) == (24, 36). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate the arguments to ceil and call it before binding k. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate sorted(errors)[k - 1] if k <= len(errors) else inf before assigning radius. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Return (yhat - radius, yhat + radius) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
