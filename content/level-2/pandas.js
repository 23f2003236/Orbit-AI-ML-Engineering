registerChapter({
  "id": "pandas",
  "icon": "🐼",
  "level": "L2",
  "name": "Pandas",
  "desc": "The data-wrangling workhorse — cleaning, shaping and exploring data for every ML project.",
  "intro": [
    "Imagine a spreadsheet with meaningful row and column labels. A price column is a Series. Combining it with product and date columns gives a DataFrame. Operations can align by labels even when row positions differ.",
    "Before joining purchases to products, assert that each product ID appears once on the product side.",
    "sales.merge(products, on=\"id\", validate=\"many_to_one\")"
  ],
  "synopsis": "Clean, combine and reshape real-world tables without losing information.",
  "lessons": [
    {
      "title": "Series & DataFrames",
      "definition": "A Series is a labelled one-dimensional collection. A DataFrame aligns several columns on one row index.",
      "mins": 17,
      "tags": [
        "series",
        "dataframe",
        "index",
        "dtypes",
        "describe",
        "info"
      ],
      "blocks": [
        {
          "p": "pandas is the spreadsheet brain of Python — built directly on numpy arrays, one per column, with <b>labels</b> added on top. Those labels (the Index) are what make joins, groupings and time-based selection feel natural. In ML projects you will spend 60–80% of your time here, in pandas, before any model sees the data."
        },
        {
          "kgrid": [
            {
              "i": "1️⃣",
              "t": "Series — one labeled column",
              "d": "A 1-D numpy array plus an <b>index</b> of labels. <code>df['col']</code> returns one; it has its own dtype, name and index."
            },
            {
              "i": "📋",
              "t": "DataFrame — the table",
              "d": "A dict-like bundle of Series that share one index. Rows are positions, columns are names — <code>df.shape</code> is <code>(rows, cols)</code>."
            },
            {
              "i": "🏷️",
              "t": "Index — the secret weapon",
              "d": "Row labels that survive filtering, merging and reshaping. Alignment on the index is pandas' superpower AND its most surprising behaviour."
            },
            {
              "i": "🧱",
              "t": "Blocks of numpy",
              "d": "Each column is one numpy array of one dtype — which is why column-wise maths is C-fast and why dtypes matter from lesson 1."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Series — the atom"
        },
        {
          "code": "import pandas as pd\n\n# Create a Series with default 0..N integer RangeIndex\ns1 = pd.Series([28.0, 31.5, 24.0])\nprint(s1)\n\n# Create a named Series with custom weekday string labels\ntemps = pd.Series([28.0, 31.5, 24.0],\n                  index=[\"Mon\", \"Tue\", \"Wed\"], name=\"temp\")\nprint(temps)\nprint(\"index:\", temps.index, \"| dtype:\", temps.dtype)\nprint(temps[\"Tue\"])                 # label lookup\nprint(temps[temps > 25])            # boolean filter",
          "lang": "python",
          "label": "two ways to create a Series",
          "out": "0    28.0\n1    31.5\n2    24.0\ndtype: float64\nMon    28.0\nTue    31.5\nWed    24.0\nName: temp, dtype: float64\nindex: Index(['Mon', 'Tue', 'Wed'], dtype='object') | dtype: float64\n31.5\nMon    28.0\nTue    31.5\nName: temp, dtype: float64"
        },
        {
          "h": "DataFrame — the table"
        },
        {
          "code": "import pandas as pd\n\n# Construct a DataFrame from a dict mapping column names to value lists\ndf = pd.DataFrame({\n    \"city\":  [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\"],\n    \"temp\":  [28.0, 31.5, 33.2, 30.1],\n    \"humidity\": [55, 78, 74, 80],\n})\nprint(df)\n# Inspect row index, column names, dtypes, and shape\nprint(df.index.tolist(), df.columns.tolist())\nprint(df.dtypes)\nprint(df.shape)\n# Compute column mean directly on the Series\nprint(df[\"temp\"].mean())",
          "lang": "python",
          "label": "from a dict of columns",
          "out": "      city  temp  humidity\n0    Delhi  28.0        55\n1   Mumbai  31.5        78\n2  Chennai  33.2        74\n3  Kolkata  30.1        80\n[0, 1, 2, 3] ['city', 'temp', 'humidity']\ncity         object\ntemp        float64\nhumidity      int64\ndtype: object\n(4, 3)\n30.700000000000003"
        },
        {
          "fig": {
            "t": "Anatomy of a DataFrame",
            "cap": "One shared row index (0–3) + named columns + numpy values underneath. df['temp'] is a Series; df[['city','temp']] is a smaller DataFrame.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"210\" y=\"34\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">index</text><text x=\"430\" y=\"34\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">columns</text><rect x=\"290\" y=\"48\" width=\"120\" height=\"34\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.35)\"/><text x=\"350\" y=\"70\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">city</text><rect x=\"290\" y=\"88\" width=\"120\" height=\"34\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.35)\"/><text x=\"350\" y=\"110\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">temp</text><rect x=\"290\" y=\"128\" width=\"120\" height=\"34\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.35)\"/><text x=\"350\" y=\"150\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">humidity</text><rect x=\"140\" y=\"88\" width=\"60\" height=\"34\" rx=\"6\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.35)\"/><text x=\"170\" y=\"110\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\">0</text><rect x=\"140\" y=\"128\" width=\"60\" height=\"34\" rx=\"6\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.35)\"/><text x=\"170\" y=\"150\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\">1</text><rect x=\"140\" y=\"168\" width=\"60\" height=\"34\" rx=\"6\" fill=\"rgba(56,189,248,.06)\" stroke=\"rgba(56,189,248,.35)\"/><text x=\"170\" y=\"190\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\">2</text><rect x=\"210\" y=\"88\" width=\"80\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"250\" y=\"110\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">Delhi</text><rect x=\"210\" y=\"128\" width=\"80\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"250\" y=\"150\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">Mumbai</text><rect x=\"210\" y=\"168\" width=\"80\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"250\" y=\"190\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">Chennai</text><rect x=\"300\" y=\"88\" width=\"70\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"335\" y=\"110\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">28.0</text><rect x=\"300\" y=\"128\" width=\"70\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"335\" y=\"150\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">31.5</text><rect x=\"300\" y=\"168\" width=\"70\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"335\" y=\"190\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">33.2</text><rect x=\"380\" y=\"88\" width=\"90\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"425\" y=\"110\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">55</text><rect x=\"380\" y=\"128\" width=\"90\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"425\" y=\"150\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">78</text><rect x=\"380\" y=\"168\" width=\"90\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.28)\"/><text x=\"425\" y=\"190\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">74</text><text x=\"640\" y=\"110\" fill=\"#eab308\" font-size=\"12\">df[\"temp\"] → Series</text><text x=\"640\" y=\"140\" fill=\"#eab308\" font-size=\"12\">df[[\"city\",\"temp\"]] → DataFrame</text><text x=\"640\" y=\"170\" fill=\"#eab308\" font-size=\"12\">df.to_numpy() → the raw block</text><text x=\"430\" y=\"270\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">pandas = numpy columns + labels · every column has exactly one dtype</text></svg>"
          }
        },
        {
          "h": "The five-minute health check"
        },
        {
          "code": "import pandas as pd\n\n# Build a small weather DataFrame for initial inspection\ndf = pd.DataFrame({\n    \"temp\":  [28.0, 31.5, 33.2, 30.1],\n    \"humidity\": [55, 78, 74, 80],\n})\n\ndf.info()          # dtypes + non-null counts + memory\n# Print summary statistics rounded to 2 decimals and preview first 2 rows\nprint(df.describe().round(2))\nprint(df.head(2))",
          "lang": "python",
          "label": "info() and describe() — run these FIRST, always",
          "out": "<class 'pandas.core.frame.DataFrame'>\nRangeIndex: 4 entries, 0 to 3\nData columns (total 2 columns):\n #   Column    Non-Null Count  Dtype  \n---  ------    --------------  -----  \n 0   temp      4 non-null      float64\n 1   humidity  4 non-null      int64  \ndtypes: float64(1), int64(1)\nmemory usage: 196.0 bytes\n        temp  humidity\ncount   4.00      4.00\nmean   30.70     71.75\nstd     2.20     11.44\nmin    28.00     55.00\n25%    29.58     69.25\n50%    30.80     76.00\n75%    31.92     78.50\nmax    33.20     80.00\n   temp  humidity\n0  28.0        55\n1  31.5        78"
        },
        {
          "note": {
            "t": "tip",
            "title": "The 30-second interview habit",
            "text": "Whenever you are handed a dataset — in an interview, a hackathon, a new job — the first three lines are <code>df.shape</code>, <code>df.info()</code>, <code>df.describe()</code>. Seniors can tell within a minute whether you have worked with messy real data, purely from whether these appear before the modelling."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Columns: add, rename, cast, drop"
        },
        {
          "code": "import pandas as pd\n\n# Initialize DataFrame with city and temperature columns\ndf = pd.DataFrame({\"city\": [\"Delhi\", \"Mumbai\", \"Chennai\"],\n                   \"temp\": [28.0, 31.5, 33.2]})\n\ndf[\"feels_like\"] = df[\"temp\"] + 3.0        # vectorised new column\n# Rename column and downcast float64 to float32\ndf = df.rename(columns={\"temp\": \"temp_c\"})\ndf[\"temp_c\"] = df[\"temp_c\"].astype(\"float32\")\n\ndf[\"hot\"] = df[\"temp_c\"] > 30              # boolean column\n# Inspect updated dtypes, table contents, and drop temporary column\nprint(df.dtypes)\nprint(df)\ndf = df.drop(columns=[\"feels_like\"])",
          "lang": "python",
          "label": "everyday column surgery",
          "out": "city           object\ntemp_c        float32\nfeels_like    float64\nhot              bool\ndtype: object\n      city     temp_c  feels_like    hot\n0    Delhi  28.000000        31.0  False\n1   Mumbai  31.500000        34.5   True\n2  Chennai  33.200001        36.2   True"
        },
        {
          "note": {
            "t": "warn",
            "title": "astype silently truncates",
            "text": "<code>astype('int32')</code> on a float column floors every value (31.9 → 31) and <code>astype('str')</code> can turn NaN into the literal string 'nan'. Cast consciously, and prefer nullable dtypes (<code>'Int64'</code> with a capital I) when a numeric column must keep missing values."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Index alignment — the behaviour that surprises everyone"
        },
        {
          "p": "Arithmetic between two Series aligns on the <b>union</b> of their indexes. Any label missing on one side becomes NaN in the result — even if the values were 'obviously' in the same order. This is the source of the classic bug where a clean-looking <code>s1 + s2</code> silently fills a report with NaNs."
        },
        {
          "code": "import pandas as pd\n\n# Create two Series with partially overlapping index labels\njan = pd.Series([100, 200, 300], index=[\"a\", \"b\", \"c\"])\nfeb = pd.Series([10, 20, 40],    index=[\"b\", \"c\", \"d\"])\n\nprint(jan + feb)                   # union index — missing → NaN\n\n# the defensive one-liner seniors use:\nprint(jan.add(feb, fill_value=0))",
          "lang": "python",
          "label": "alignment in action",
          "out": "a      NaN\nb    210.0\nc    320.0\nd      NaN\ndtype: float64\na    100.0\nb    210.0\nc    320.0\nd     40.0\ndtype: float64"
        },
        {
          "p": "Note the result kept float64 even though both inputs were integers — NaN forces promotion. When you want position-wise maths instead of label-wise, either reset the indexes first (<code>jan.reset_index(drop=True)</code>) or drop to numpy with <code>jan.to_numpy() + feb.to_numpy()</code>."
        },
        {
          "iq": [
            {
              "q": "What does <code>df['col']</code> return vs <code>df[['col']]</code>?",
              "a": "A Series (1-D, one dtype) versus a one-column DataFrame (2-D). This distinction matters because most methods exist on both but behave slightly differently — e.g. indexing and .loc semantics."
            },
            {
              "q": "Two Series with indexes ['a','b'] and ['b','a'] are added — what happens?",
              "a": "They align on the union of labels first, then add — so 'a' adds with 'a' regardless of position. Alignment is label-based, not positional; this is why reindexing and duplicate labels matter."
            },
            {
              "q": "What are the first three commands you run on a new dataset, and what do they tell you?",
              "a": "<code>df.shape</code> (size), <code>df.info()</code> (dtypes, non-null counts, memory), <code>df.describe()</code> (distributions, suspicious min/max, count gaps). Together they expose dtype problems, missingness and outliers in 30 seconds."
            },
            {
              "q": "Why can a column of integers with one missing value become float64?",
              "a": "pandas stores missing numbers as NaN, which is a float — so int64 promotes to float64. The fix is a nullable dtype: <code>astype('Int64')</code> keeps integers AND missing marks separately."
            },
            {
              "q": "Difference between <code>df.values</code> and <code>df.to_numpy()</code>?",
              "a": "Functionally similar for single-block frames, but <code>to_numpy()</code> is the explicit, dtype-controllable API (it can force a dtype or copy), while <code>.values</code> is legacy and may return an object array for mixed dtypes. Prefer <code>to_numpy()</code> in production code."
            }
          ]
        },
        {
          "hw": [
            "Build a DataFrame of 5 students (name, marks, attendance); add a 'result' boolean column, cast marks to float32, and print info() — then explain every dtype shown.",
            "Create two Series with partially overlapping indexes, add them three ways: plain +, <code>add(fill_value=0)</code>, and <code>to_numpy()</code> addition — and write one sentence on when each is correct."
          ]
        }
      ],
      "check": [
        "Two Series have matching lengths but opposite index order. How does addition pair values?",
        "By index label",
        "By row position",
        "Pandas aligns labels first. Disjoint labels can introduce missing values even for equal lengths.",
        1
      ],
      "quiz": [
        "Series & DataFrames",
        [
          "Grouping splits records by key, applies an operation to each group and combines the results.",
          "A time index organizes observations chronologically. Resampling aggregates them into regular intervals.",
          "A Series is a labelled one-dimensional collection. A DataFrame aligns several columns on one row index."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.Series and call it before binding s1. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to pd.Series and call it before binding temps. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Reading CSV & JSON",
      "definition": "A reader parses text into typed columns. Explicit types preserve identifiers such as 0012.",
      "mins": 19,
      "tags": [
        "read_csv",
        "read_json",
        "parse_dates",
        "dtype",
        "chunksize",
        "encoding"
      ],
      "blocks": [
        {
          "p": "Real data arrives as files — CSV from exports, JSON from APIs, Excel from managers. <code>read_csv</code> alone has about 50 parameters; you need the ten that cover 95% of real loads, plus the two habits (parse dates on load, control dtypes on load) that separate clean pipelines from downstream pain."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "read_csv — the ten parameters that matter"
        },
        {
          "code": "import pandas as pd\nfrom io import StringIO\n\n# Simulate an in-memory CSV file with StringIO\ncsv = StringIO(\"\"\"order_id,date,city,amount,discount\n1001,2026-01-05,Delhi,1250.5,0.0\n1002,2026-01-05,Mumbai,899.0,0.1\n1003,2026-01-06,Delhi,430.0,0.0\n1004,2026-01-07,Chennai,2100.0,0.15\"\"\")\n\n# Parse dates, cast dtypes, and select specific columns at load time\ndf = pd.read_csv(csv,\n                 parse_dates=[\"date\"],      # dates AS dates, not strings\n                 dtype={\"discount\": \"float32\"},\n                 usecols=[\"date\", \"city\", \"amount\", \"discount\"])\nprint(df.dtypes)\nprint(df.head(3))",
          "lang": "python",
          "label": "load a CSV from a string (works identically for files)",
          "out": "date        datetime64[ns]\ncity                object\namount             float64\ndiscount           float32\ndtype: object\n        date    city  amount  discount\n0 2026-01-05   Delhi  1250.5       0.0\n1 2026-01-05  Mumbai   899.0       0.1\n2 2026-01-06   Delhi   430.0       0.0"
        },
        {
          "table": {
            "head": [
              "Parameter",
              "What it does",
              "When you need it"
            ],
            "rows": [
              [
                "<code>sep</code>",
                "delimiter (default ',')",
                "tabs <code>\\t</code>, semicolons, pipes"
              ],
              [
                "<code>header / names</code>",
                "which row is the header / supply names",
                "headerless exports, renamed columns"
              ],
              [
                "<code>index_col</code>",
                "use a column as the row index",
                "IDs, timestamps as index"
              ],
              [
                "<code>usecols</code>",
                "load only named columns",
                "wide files — instant memory win"
              ],
              [
                "<code>dtype</code>",
                "force dtypes at load",
                "stop pandas guessing ('001' → 1)"
              ],
              [
                "<code>parse_dates</code>",
                "parse date columns",
                "ALWAYS for datetime columns"
              ],
              [
                "<code>na_values</code>",
                "extra strings to treat as NaN",
                "'N/A', 'null', '-', 'unknown'"
              ],
              [
                "<code>nrows</code>",
                "read only n rows",
                "peeking at huge files"
              ],
              [
                "<code>encoding</code>",
                "file encoding",
                "'utf-8' fails → try 'latin-1'"
              ],
              [
                "<code>chunksize</code>",
                "yield iterator of frames",
                "files bigger than RAM"
              ]
            ],
            "cap": "Parse dates and force dtypes AT LOAD TIME — fixing them after the fact leaves object-dtype traps in groupby and plots."
          }
        },
        {
          "note": {
            "t": "win",
            "title": "Windows paths without surprises",
            "text": "Backslashes fight Python escapes: <code>pd.read_csv(\"C:\\new\\data.csv\")</code> turns \\n into a newline. Use raw strings <code>r\"C:\\Data\\orders.csv\"</code> or forward slashes <code>\"C:/Data/orders.csv\"</code> — both are idiomatic on Windows."
          }
        },
        {
          "h": "JSON — APIs speak this"
        },
        {
          "code": "import pandas as pd\nfrom io import StringIO\n\n# Simulate a JSON array of records\nrecords = StringIO(\"\"\"[\n {\"city\": \"Delhi\",  \"temp\": 28.0, \"rain\": false},\n {\"city\": \"Mumbai\", \"temp\": 31.5, \"rain\": true},\n {\"city\": \"Chennai\",\"temp\": 33.2, \"rain\": false}]\"\"\")\n\n# Load records-oriented JSON into a DataFrame\ndf = pd.read_json(records)\nprint(df.dtypes)\nprint(df)\n\n# Parse a flat key-to-dict JSON object as a Series\nnested = StringIO(\"\"\"{\"a\": {\"x\": 1, \"y\": 2}, \"b\": {\"x\": 3, \"y\": 4}}\"\"\")\nprint(pd.read_json(nested, typ=\"series\"))",
          "lang": "python",
          "label": "flat JSON and records-style JSON",
          "out": "city     object\ntemp    float64\nrain       bool\ndtype: object\n      city  temp   rain\n0    Delhi  28.0  False\n1   Mumbai  31.5   True\n2  Chennai  33.2  False\na    {'x': 1, 'y': 2}\nb    {'x': 3, 'y': 4}\ndtype: object"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Writing back out — to_csv / to_json"
        },
        {
          "code": "import pandas as pd\n\n# Create a 2-row DataFrame for CSV, TSV, and JSON export\ndf = pd.DataFrame({\"city\": [\"Delhi\", \"Mumbai\"], \"temp\": [28.0, 31.5]})\n\ndf.to_csv(\"out.csv\", index=False)          # index=False — or a ghost column\ndf.to_csv(\"out.tsv\", sep=\"\\t\", index=False)\ndf.to_json(\"out.json\", orient=\"records\", indent=2)\n\n# Read back exported JSON and verify shape and columns\nback = pd.read_json(\"out.json\")\nprint(back.shape, list(back.columns))",
          "lang": "python",
          "label": "save without the index trap",
          "out": "(2, 2) ['city', 'temp']"
        },
        {
          "note": {
            "t": "danger",
            "title": "The index=False ghost",
            "text": "Forgetting <code>index=False</code> writes the row labels as an unnamed first column — which then comes back as <code>Unnamed: 0</code> on the next load and pollutes every downstream select. It is the single most common artifact in shared CSVs; always write with <code>index=False</code> unless the index IS data."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Files bigger than RAM — chunked reading"
        },
        {
          "code": "import pandas as pd\nfrom io import StringIO\n\n# Simulate a multi-row CSV stream for chunked aggregation\ncsv = StringIO(\"\"\"city,amount\nDelhi,100\nDelhi,200\nMumbai,50\nDelhi,300\nMumbai,150\"\"\")\n\n# Accumulate per-city totals across 2-row chunks without loading all rows at once\ntotals = {}\nfor chunk in pd.read_csv(csv, chunksize=2):   # 2 rows at a time (demo)\n    g = chunk.groupby(\"city\")[\"amount\"].sum()\n    for city, val in g.items():\n        totals[city] = totals.get(city, 0) + val\n\n# Convert accumulated dictionary into a Series\nprint(pd.Series(totals))",
          "lang": "python",
          "label": "stream a huge CSV in pieces",
          "out": "Delhi     600\nMumbai    200\ndtype: int64"
        },
        {
          "p": "Each chunk is a small DataFrame — aggregate it, keep only the summary, throw the raw rows away. Memory stays flat no matter how big the file is. For heavier cases, the same pattern feeds <code>concat</code> of filtered chunks, or you graduate to Parquet + <code>pyarrow</code> where <code>read_parquet(columns=..., filters=...)</code> reads only what you ask for."
        },
        {
          "note": {
            "t": "info",
            "title": "Parquet over CSV for pipelines",
            "text": "CSV loses dtypes every round-trip (dates → strings, categories → object). Parquet keeps dtypes, compresses 5–10×, and loads partially. One line: <code>df.to_parquet('data.parquet')</code>. Convert once at the pipeline boundary, never re-parse CSVs again."
          }
        },
        {
          "iq": [
            {
              "q": "Your read_csv ran but a numeric column shows dtype object. Likely causes and fixes?",
              "a": "Stray non-numeric tokens ('N/A', '-', thousands separators) or whitespace force object dtype. Fix at load: <code>na_values</code> for the sentinels, <code>thousands=','</code>, <code>dtype=</code> to force, then <code>pd.to_numeric(col, errors='coerce')</code> to expose whatever still fails."
            },
            {
              "q": "Why pass <code>parse_dates</code> at load instead of converting later?",
              "a": "Loading stores datetime64 directly — correct dtype from the first line means resample, sorting and date filters just work, and you avoid object-dtype string comparisons silently sorting 'Oct' before 'Feb'."
            },
            {
              "q": "A 12 GB CSV must be summed by group on a 16 GB laptop — options?",
              "a": "Read with <code>chunksize</code> and accumulate group sums per chunk (memory stays flat), or convert to Parquet and read only needed columns, or filter rows at load with <code>usecols</code>. Never read_csv() the whole file into one frame."
            },
            {
              "q": "What does <code>orient='records'</code> control in to_json?",
              "a": "The JSON shape: 'records' → a list of row objects (API-friendly), 'columns' → {col: {index: value}}, 'split' → explicit index/columns/data. Choose it to match the consumer's parser instead of surprising it."
            },
            {
              "q": "pandas read '00123' as the number 123 — what happened and what is the fix?",
              "a": "Type inference stripped the leading zeros — IDs are labels, not quantities. Fix with <code>dtype={'id': 'string'}</code> (or keep_zeros via converters) at load time."
            }
          ]
        },
        {
          "hw": [
            "Write a CSV by hand (any editor) with 6 rows including two messy values ('N/A', ' 42 '), load it with read_csv using na_values + dtype, and prove the dtypes with info().",
            "Generate a 1M-row CSV with numpy + to_csv, then time <code>read_csv</code> whole vs <code>chunksize=100_000</code> aggregation — report peak-memory intuition and totals equality."
          ]
        }
      ],
      "check": [
        "A CSV contains product code 0017. Which ingest choice preserves the leading zeros?",
        "Read that column as string",
        "Convert to string after integer parsing",
        "Parsing to an integer discards formatting. Define the schema before inference can erase information.",
        0
      ],
      "quiz": [
        "Reading CSV & JSON",
        [
          "A reader parses text into typed columns. Explicit types preserve identifiers such as 0012.",
          "A merge pairs records by key. Its cardinality describes how many rows on each side may match.",
          "A Boolean mask keeps rows where a condition is true. Sorting rearranges them by chosen keys."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to StringIO and call it before binding csv. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to pd.read_csv and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "loc & iloc",
      "definition": "loc selects by label. iloc selects by integer position, starting at zero.",
      "mins": 18,
      "tags": [
        "loc",
        "iloc",
        "at",
        "iat",
        "settingwithcopy",
        "boolean-indexing"
      ],
      "blocks": [
        {
          "p": "Every pandas selection is one of two questions: <b>where by label</b> (<code>loc</code>) or <b>where by position</b> (<code>iloc</code>). Mixing them up is harmless on toy data and catastrophic in production — the row you thought was 'index 3' quietly becomes the row LABELED 3. This lesson locks the rule in, then uses <code>loc</code> to fix the most famous warning in pandas."
        },
        {
          "fig": {
            "t": "loc walks the LABELS · iloc walks the POSITIONS",
            "cap": "With a shuffled integer index, df.loc[0] returns the row LABELED 0 (position 2), while df.iloc[0] returns whatever sits at position 0.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"120\" y=\"40\" fill=\"#9a9a9a\" font-size=\"12\" font-weight=\"700\">shuffled index</text><rect x=\"60\" y=\"52\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(56,189,248,.08)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"96\" y=\"77\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\">7</text><rect x=\"138\" y=\"52\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(56,189,248,.08)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"174\" y=\"77\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\">3</text><rect x=\"216\" y=\"52\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(56,189,248,.08)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"252\" y=\"77\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\">0</text><rect x=\"294\" y=\"52\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(56,189,248,.08)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"330\" y=\"77\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\">5</text><rect x=\"372\" y=\"52\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(56,189,248,.08)\" stroke=\"rgba(56,189,248,.5)\"/><text x=\"408\" y=\"77\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\">1</text><text x=\"400\" y=\"126\" fill=\"#22c55e\" font-size=\"11.5\">df.loc[0] → the row whose LABEL is 0</text><rect x=\"196\" y=\"140\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(34,197,94,.1)\" stroke=\"rgba(34,197,94,.6)\"/><text x=\"232\" y=\"165\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">label 0</text><text x=\"400\" y=\"212\" fill=\"#fb923c\" font-size=\"11.5\">df.iloc[0] → whatever sits at POSITION 0</text><rect x=\"60\" y=\"226\" width=\"72\" height=\"40\" rx=\"7\" fill=\"rgba(251,146,60,.1)\" stroke=\"rgba(251,146,60,.6)\"/><text x=\"96\" y=\"251\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"11\">pos 0 = label 7</text><text x=\"430\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">loc slices are INCLUSIVE of the stop label · iloc slices are EXCLUSIVE like python</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two accessors, side by side"
        },
        {
          "code": "import pandas as pd\n\n# Build a DataFrame with explicit string row labels a..d\ndf = pd.DataFrame(\n    {\"city\": [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\"],\n     \"temp\": [28.0, 31.5, 33.2, 30.1]},\n    index=[\"a\", \"b\", \"c\", \"d\"])\n\nprint(df.loc[\"b\", \"temp\"])            # by LABELS: row b, col temp\nprint(df.iloc[1, 1])                  # by POSITIONS: row 1, col 1\n\nprint(df.loc[\"b\":\"d\", \"city\"])        # loc slice INCLUDES 'd'\nprint(df.iloc[1:3, 0])                # iloc slice EXCLUDES 3",
          "lang": "python",
          "label": "labels vs positions on the same frame",
          "out": "31.5\n31.5\nb     Mumbai\nc    Chennai\nd    Kolkata\nName: city, dtype: object\nb     Mumbai\nc    Chennai\nName: city, dtype: object"
        },
        {
          "note": {
            "t": "tip",
            "title": "The inclusive/exclusive split",
            "text": "<code>loc</code> includes the stop label — because with non-numeric labels there is no 'next one' to stop at. <code>iloc</code> follows Python's exclusive-stop rule. Forgetting this off-by-one is the #1 pandas bug in code reviews."
          }
        },
        {
          "h": "loc + boolean mask — the workhorse"
        },
        {
          "code": "import pandas as pd\n\n# Create sample city temperature table\ndf = pd.DataFrame(\n    {\"city\": [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\"],\n     \"temp\": [28.0, 31.5, 33.2, 30.1]})\n\n# Filter rows and select columns in a single .loc expression\nhot = df.loc[df[\"temp\"] > 30, [\"city\", \"temp\"]]\nprint(hot)\n\n# the CORRECT way to write values:\ndf.loc[df[\"temp\"] > 32, \"temp\"] = 32.0     # cap outliers in one line\nprint(df[\"temp\"].tolist())\n\n# single scalar fast lanes:\ndf.at[0, \"city\"] = \"New Delhi\"             # one label, one cell\nprint(df.iat[0, 1])                        # one position, one cell",
          "lang": "python",
          "label": "filter rows, pick columns, and WRITE safely",
          "out": "      city  temp\n1   Mumbai  31.5\n2  Chennai  33.2\n3  Kolkata  30.1\n[28.0, 31.5, 32.0, 30.1]\n28.0"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "SettingWithCopyWarning — the famous one"
        },
        {
          "p": "Chain two selections and pandas may hand you a temporary copy: <code>df[df['temp']&gt;30]['temp'] = 99</code> writes into that temporary — your real frame never changes, and pandas raises <code>SettingWithCopyWarning</code> to tell you. The fix is structural: ONE <code>loc</code> call that selects rows and columns together."
        },
        {
          "code": "import pandas as pd\n\ndf = pd.DataFrame({\"temp\": [28.0, 31.5, 33.2]})\n\n# ✗ chained: modifies a temp copy — df stays unchanged (plus a warning)\n# Attempt chained indexing assignment to observe Copy-on-Write protection\ntry:\n    df[df[\"temp\"] > 30][\"temp\"] = 99.0\nexcept Exception as e:\n    print(\"raised:\", type(e).__name__)\nprint(\"after chained :\", df[\"temp\"].tolist())\n\n# ✓ single loc: rows AND columns in one call\ndf.loc[df[\"temp\"] > 30, \"temp\"] = 99.0\nprint(\"after loc     :\", df[\"temp\"].tolist())",
          "lang": "python",
          "label": "the wrong way vs the right way",
          "out": "after chained : [28.0, 31.5, 33.2]\nafter loc     : [28.0, 99.0, 99.0]"
        },
        {
          "note": {
            "t": "danger",
            "title": "Copy-of-a-copy surprises",
            "text": "The same disease appears when you slice a slice from another function's return: the result may or may not be a view. Defensive habit: <code>sub = df.loc[mask, cols].copy()</code> — the explicit <code>.copy()</code> ends the ambiguity, exactly like in the numpy lesson."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Reindexing, lists of labels, and negative iloc"
        },
        {
          "code": "import pandas as pd\n\n# Create labeled Series-like DataFrame for advanced indexing\ndf = pd.DataFrame({\"temp\": [28.0, 31.5, 33.2, 30.1]},\n                  index=[\"a\", \"b\", \"c\", \"d\"])\n\nprint(df.loc[[\"c\", \"a\"]])          # arbitrary order — a COPY\nprint(df.iloc[[-1, 0]])            # negative positions work\nprint(df.loc[\"b\":\"d\":2])           # step on labels\nprint(df.reindex([\"a\", \"z\"]))      # missing label → NaN row",
          "lang": "python",
          "label": "selection tricks worth knowing",
          "out": "   temp\nc  33.2\na  28.0\n   temp\nd  30.1\na  28.0\n   temp\nb  31.5\nd  30.1\n   temp\na  28.0\nz   NaN"
        },
        {
          "p": "Three details seniors know: fancy-label selection (<code>loc[[...]]</code>) always copies, so mutating it never touches the frame. Negative positions work in <code>iloc</code> like Python lists. And <code>reindex</code> with a missing label returns a NaN row instead of raising — perfect for aligning frames, dangerous as a silent typo."
        },
        {
          "iq": [
            {
              "q": "When do <code>loc</code> and <code>iloc</code> return different rows for 'the first row'?",
              "a": "When the index is not the default RangeIndex — e.g. shuffled or string labels. <code>iloc[0]</code> is positional (whatever is first), <code>loc[label]</code> is by label. With a shuffled integer index, df.loc[0] may be the third row."
            },
            {
              "q": "<code>df.loc['a':'c']</code> returns how many rows for index a, b, c, d?",
              "a": "Three — loc slices include the stop label. The iloc equivalent df.iloc[0:3] also gives three, but for different reasons (exclusive stop)."
            },
            {
              "q": "You must set 500 rows' column to a new value. Why <code>df.loc[mask, 'col'] = v</code> and not <code>df[mask]['col'] = v</code>?",
              "a": "The chained version selects twice: the first call may return a copy, so the write can vanish (SettingWithCopyWarning). A single loc addresses rows and columns in one operation on the original frame."
            },
            {
              "q": "What does <code>df.at[3, 'city']</code> give you over <code>df.loc</code>?",
              "a": "A faster single-scalar lane — at/iat are optimised for exactly one label/position and one column, no slicing machinery. Use them in tight loops over individual cells (though vectorising the loop is usually the real answer)."
            },
            {
              "q": "How is <code>reindex</code> different from <code>loc[list]</code> when a label is missing?",
              "a": "<code>loc</code> raises KeyError for a missing label; <code>reindex</code> inserts a NaN row. Choose reindex to align schemas (tolerant) and loc when a missing id is a genuine error (strict)."
            }
          ]
        },
        {
          "hw": [
            "Create a 6-row frame with a string index; return (1) the third row by position, (2) the row labeled third, (3) a two-column copy for rows where a numeric column is above its median — using one loc call each.",
            "Deliberately reproduce SettingWithCopyWarning on a copy of your own frame, print the frame to prove nothing changed, then fix it with loc and with .copy() — and write one sentence on when each fix is right."
          ]
        }
      ],
      "check": [
        "With a sorted integer index, how does loc[2:4] treat label 4 when present?",
        "Includes it",
        "Excludes it",
        "Label slices normally include the stop label. Positional iloc follows the exclusive Python slice rule.",
        0
      ],
      "quiz": [
        "loc & iloc",
        [
          "loc selects by label. iloc selects by integer position, starting at zero.",
          "Grouping splits records by key, applies an operation to each group and combines the results.",
          "A Series is a labelled one-dimensional collection. A DataFrame aligns several columns on one row index."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Filtering & Sorting",
      "definition": "A Boolean mask keeps rows where a condition is true. Sorting rearranges them by chosen keys.",
      "mins": 17,
      "tags": [
        "isin",
        "between",
        "query",
        "sort_values",
        "nlargest",
        "rank"
      ],
      "blocks": [
        {
          "p": "Filtering and sorting are the daily bread of EDA: 'top 5 cities by revenue', 'all orders above ₹1000 this week', 'sort by date then amount'. pandas gives you masks, helper methods and <code>query()</code> — plus the sort subtleties (multiple keys, NaN placement) that interviewers love."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The mask family"
        },
        {
          "code": "import pandas as pd\n\n# Build sample orders table across six cities\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\", \"Pune\", \"Jaipur\"],\n    \"amount\": [1250.5, 899.0, 430.0, 2100.0, 780.0, 512.5],\n    \"visits\": [12, 8, 3, 21, 5, 9],\n})\n\nprint(df[df[\"amount\"] > 800])                        # single mask\nprint(df[(df[\"amount\"] > 800) & (df[\"visits\"] >= 9)])  # AND\nprint(df[df[\"city\"].isin([\"Delhi\", \"Pune\"])])        # membership\nprint(df[df[\"amount\"].between(500, 1300)])           # inclusive range\nprint(df[~(df[\"city\"] == \"Delhi\")].shape)            # NOT",
          "lang": "python",
          "label": "one condition, many conditions, helpers",
          "out": "      city  amount  visits\n0    Delhi  1250.5      12\n1   Mumbai   899.0       8\n3  Kolkata  2100.0      21\n      city  amount  visits\n0    Delhi  1250.5      12\n3  Kolkata  2100.0      21\n    city  amount  visits\n0  Delhi  1250.5      12\n4   Pune   780.0       5\n     city  amount  visits\n0   Delhi  1250.5      12\n1  Mumbai   899.0       8\n4    Pune   780.0       5\n5  Jaipur   512.5       9\n(5, 3)"
        },
        {
          "note": {
            "t": "danger",
            "title": "Parentheses around every condition",
            "text": "<code>df[df.amount &gt; 800 &amp; df.visits &gt; 5]</code> silently does the WRONG thing: <code>&amp;</code> binds tighter than <code>&gt;</code>, so pandas tries <code>800 &amp; df.visits</code> first. Wrap every comparison in its own parentheses — non-negotiable."
          }
        },
        {
          "h": "String and null-aware filters"
        },
        {
          "code": "import pandas as pd\n\n# Create product catalog with inconsistent casing\ndf = pd.DataFrame({\n    \"product\": [\"iPhone 15\", \"ipad pro\", \"MACBOOK Air\", \"airpods\"],\n    \"price\": [79900, 44900, 129900, 19900]})\n\n# Filter case-insensitively with .str and evaluate SQL-like range with .query()\nprint(df[df[\"product\"].str.lower().str.startswith(\"i\")])\nprint(df.query(\"price > 50000 and price < 100000\"))",
          "lang": "python",
          "label": "str accessor and query()",
          "out": "     product  price\n0  iPhone 15  79900\n1   ipad pro  44900\n     product  price\n0  iPhone 15  79900"
        },
        {
          "note": {
            "t": "tip",
            "title": "query() — readable, fast, with rules",
            "text": "<code>df.query('price &gt; 50000')</code> is great for reports and exploration; inside functions prefer <code>df.loc[df['price'] &gt; 50000]</code> so column names are real variables. In query strings, <code>@name</code> refers to a Python variable and <code>and/or/not</code> are allowed (pandas translates them)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Sorting — one key, many keys, NaN policy"
        },
        {
          "code": "import pandas as pd\n\n# Create table with a missing amount to test sort_values, nlargest, and rank\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\", \"Pune\"],\n    \"amount\": [1250.5, 899.0, None, 2100.0, 780.0],\n    \"visits\": [12, 8, 3, 21, 5],\n})\n\n# Sort descending while keeping NaNs at the bottom, then sort by two keys\nprint(df.sort_values(\"amount\", ascending=False, na_position=\"last\"))\n\nprint(df.sort_values([\"visits\", \"amount\"],\n                     ascending=[True, False]))\n\n# Fetch top-2 amounts and compute integer descending visit ranks\nprint(df.nlargest(2, \"amount\"))\nprint(df[\"visits\"].rank(ascending=False).astype(\"int32\"))",
          "lang": "python",
          "label": "sort_values like you mean it",
          "out": "      city  amount  visits\n3  Kolkata  2100.0      21\n0    Delhi  1250.5      12\n1   Mumbai   899.0       8\n4     Pune   780.0       5\n2  Chennai     NaN       3\n      city  amount  visits\n2  Chennai     NaN       3\n4     Pune   780.0       5\n1   Mumbai   899.0       8\n0    Delhi  1250.5      12\n3  Kolkata  2100.0      21\n      city  amount  visits\n3  Kolkata  2100.0      21\n0    Delhi  1250.5      12\n0    2\n1    3\n2    5\n3    1\n4    4\nName: visits, dtype: int32"
        },
        {
          "p": "Details that separate professionals: multi-key sorts take a LIST of keys and a matching LIST of ascending flags; NaN rows always go last by default (or first with <code>na_position='first'</code>); <code>rank()</code> handles ties with <code>method=</code> ('average' default, 'min', 'first', 'dense') — the same vocabulary as SQL window functions."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Top-k per group without sorting the world"
        },
        {
          "code": "import pandas as pd\n\n# Create store-level sales per city\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\", \"Mumbai\"],\n    \"store\": [\"A\", \"B\", \"C\", \"A\", \"B\", \"C\"],\n    \"sales\": [120, 95, 143, 88, 210, 133],\n})\n\n# Sort descending first so groupby.head(1) picks the top store per city\ntop1 = (df.sort_values(\"sales\", ascending=False)\n          .groupby(\"city\").head(1))\nprint(top1)\n\n# or with pandas ≥ 1.5 style chained groupby.nlargest:\nprint(df.groupby(\"city\")[\"sales\"].nlargest(1).reset_index(level=1, drop=True))",
          "lang": "python",
          "label": "nlargest inside groupby — the leaderboard pattern",
          "out": "     city store  sales\n4  Mumbai     B    210\n2   Delhi     C    143\ncity\nDelhi     143\nMumbai    210\nName: sales, dtype: int64"
        },
        {
          "p": "This 'sort → groupby().head(k)' pattern is the interview answer to 'top-N per group in pandas' — the SQL equivalent is ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...). Sorting once and taking heads beats a per-group Python loop by a wide margin."
        },
        {
          "iq": [
            {
              "q": "Your boolean filter returned an empty frame although the data exists. Debug checklist?",
              "a": "Print the mask itself and its <code>.sum()</code>; check dtypes (object-dtype numbers never compare numerically), check for stray whitespace with <code>str.strip()</code>, verify parentheses around each condition, and remember <code>&amp;</code>/<code>|</code> (not and/or)."
            },
            {
              "q": "Difference between <code>df[df.amount &gt; 100]</code> and <code>df.query('amount &gt; 100')</code>?",
              "a": "Same result, different ergonomics. query() parses a string (supports and/or, @variables, multi-condition readability); masks are compile-checked, IDE-friendly and preferred inside functions. query shines in interactive exploration."
            },
            {
              "q": "How do you sort by visits ascending then amount descending in one call?",
              "a": "<code>df.sort_values(['visits', 'amount'], ascending=[True, False])</code> — lists of keys with a matching list of flags. A single boolean would apply to both keys."
            },
            {
              "q": "Where do NaN rows land in sort_values, and how do you flip that?",
              "a": "Last by default regardless of direction; <code>na_position='first'</code> puts them at the top. Sorting never drops them — they simply cannot participate in comparisons."
            },
            {
              "q": "Give the pandas equivalent of SQL's ROW_NUMBER() per group.",
              "a": "<code>df.sort_values('sales', ascending=False).groupby('city').head(k)</code> — or assign <code>df.groupby('city')['sales'].rank(method='first', ascending=False)</code> and filter rank ≤ k. Both avoid Python loops."
            }
          ]
        },
        {
          "hw": [
            "On a 10-row orders frame, produce: orders above the 75th percentile of amount, products containing 'pro' case-insensitively, the top 2 per city by sales, and a rank column with tie method 'min' — no loops anywhere.",
            "Deliberately break the parentheses rule, read the confusing result, fix it — then convert your three favourite masks into one query() string and verify the row sets are identical."
          ]
        }
      ],
      "check": [
        "How do you combine two Series comparisons in a filter?",
        "Parenthesize each and use &",
        "Use Python and",
        "and requests a single truth value. Elementwise operators combine the masks row by row.",
        0
      ],
      "quiz": [
        "Filtering & Sorting",
        [
          "A Boolean mask keeps rows where a condition is true. Sorting rearranges them by chosen keys.",
          "Pivot spreads categories across columns. Melt gathers columns into variable and value pairs.",
          "Grouping splits records by key, applies an operation to each group and combines the results."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "GroupBy Power",
      "definition": "Grouping splits records by key, applies an operation to each group and combines the results.",
      "mins": 20,
      "tags": [
        "groupby",
        "agg",
        "named-aggregation",
        "transform",
        "filter",
        "split-apply-combine"
      ],
      "blocks": [
        {
          "p": "GroupBy is where pandas earns its salary: one line answers 'average per city', 'count per day', 'max per user'. The mental model is Hadley Wickham's <b>split–apply–combine</b>: split rows into groups, apply a function per group, combine the results. Master four verbs — <code>agg</code>, <code>transform</code>, <code>filter</code>, <code>apply</code> — and 90% of reporting SQL moves into pandas."
        },
        {
          "fig": {
            "t": "split → apply → combine",
            "cap": "Rows split by key (three groups), one function applied per group (here: mean), results combined back into one frame indexed by the keys.",
            "svg": "<svg viewBox=\"0 0 860 310\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"40\" width=\"160\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"140.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RAW TABLE</text><text x=\"140.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">rows + group key</text><line x1=\"225\" y1=\"95\" x2=\"275\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"250.0\" y=\"88.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">split</text><rect x=\"285\" y=\"44\" width=\"130\" height=\"30\" rx=\"7\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.45)\"/><text x=\"350\" y=\"64\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">group Delhi · 3 rows</text><rect x=\"285\" y=\"80\" width=\"130\" height=\"30\" rx=\"7\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.45)\"/><text x=\"350\" y=\"100\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">group Mumbai · 2 rows</text><rect x=\"285\" y=\"116\" width=\"130\" height=\"30\" rx=\"7\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.45)\"/><text x=\"350\" y=\"136\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">group Chennai · 1 row</text><line x1=\"420\" y1=\"95\" x2=\"470\" y2=\"95\" stroke=\"#eab308\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"445.0\" y=\"88.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">apply</text><rect x=\"480\" y=\"44\" width=\"140\" height=\"30\" rx=\"7\" fill=\"rgba(234,179,8,.07)\" stroke=\"rgba(234,179,8,.45)\"/><text x=\"550\" y=\"64\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">mean → 29.7</text><rect x=\"480\" y=\"80\" width=\"140\" height=\"30\" rx=\"7\" fill=\"rgba(234,179,8,.07)\" stroke=\"rgba(234,179,8,.45)\"/><text x=\"550\" y=\"100\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">mean → 30.8</text><rect x=\"480\" y=\"116\" width=\"140\" height=\"30\" rx=\"7\" fill=\"rgba(234,179,8,.07)\" stroke=\"rgba(234,179,8,.45)\"/><text x=\"550\" y=\"136\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">mean → 33.2</text><line x1=\"625\" y1=\"95\" x2=\"675\" y2=\"95\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"650.0\" y=\"88.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">combine</text><rect x=\"685\" y=\"55\" width=\"145\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"757.5\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RESULT</text><text x=\"757.5\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">index = group keys</text><text x=\"430\" y=\"200\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">df.groupby(\"city\")[\"temp\"].mean()  —  the whole diagram in one line</text><text x=\"430\" y=\"232\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">agg shrinks groups → transform keeps shape → filter drops groups → apply does anything</text><text x=\"430\" y=\"262\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same vocabulary as SQL GROUP BY — one pandas line replaces one SQL query</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "One-key and multi-key grouping"
        },
        {
          "code": "import pandas as pd\n\n# Create city-month table for single and multi-key groupby aggregations\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\", \"Chennai\"],\n    \"month\": [\"Jan\", \"Feb\", \"Jan\", \"Feb\", \"Jan\"],\n    \"temp\": [18.2, 21.0, 24.5, 26.0, 28.1],\n    \"sales\": [120, 135, 98, 102, 143],\n})\n\nprint(df.groupby(\"city\")[\"temp\"].mean())          # Series\n\nprint(df.groupby(\"city\")[[\"temp\", \"sales\"]].mean())   # DataFrame\n\nprint(df.groupby([\"city\", \"month\"])[\"sales\"].sum())   # MultiIndex",
          "lang": "python",
          "label": "the three shapes of groupby output",
          "out": "city\nChennai    28.10\nDelhi      19.60\nMumbai     25.25\nName: temp, dtype: float64\n          temp  sales\ncity                 \nChennai  28.10  143.0\nDelhi    19.60  127.5\nMumbai   25.25  100.0\ncity     month\nChennai  Jan      143\nDelhi    Feb      135\n         Jan      120\nMumbai   Feb      102\n         Jan       98\nName: sales, dtype: int64"
        },
        {
          "note": {
            "t": "tip",
            "title": "MultiIndex is a hierarchy, not a problem",
            "text": "The two-key result has a two-level index. Flatten it the moment it annoys you: <code>.reset_index()</code> turns the keys back into columns. Alternating levels (Jan under Delhi) is just display; <code>unstack()</code> pivots the inner level into columns when you want a matrix."
          }
        },
        {
          "h": "agg — many functions at once, with clean names"
        },
        {
          "code": "import pandas as pd\n\n# Sample city metrics for named multi-column aggregation\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\", \"Chennai\"],\n    \"temp\": [18.2, 21.0, 24.5, 26.0, 28.1],\n    \"sales\": [120, 135, 98, 102, 143],\n})\n\n# Compute multiple summary metrics with explicit output column names\nout = (df.groupby(\"city\")\n         .agg(avg_temp=(\"temp\", \"mean\"),\n              max_sales=(\"sales\", \"max\"),\n              n_rows=(\"sales\", \"size\"),\n              n_sales=(\"sales\", \"count\")))\n# Display aggregated table and verify index name\nprint(out)\nprint(out.index.name)",
          "lang": "python",
          "label": "named aggregations (pandas ≥ 0.25 style)",
          "out": "         avg_temp  max_sales  n_rows  n_sales\ncity                                         \nChennai     28.10        143       1        1\nDelhi       19.60        135       2        2\nMumbai      25.25        102       2        2\ncity"
        },
        {
          "p": "Named aggregations solve two classic pains: renamed outputs (no more 'sales_mean') and the <code>size vs count</code> distinction — <code>size</code> counts all rows, <code>count</code> skips NaN. If a dashboard suddenly under-reports, the first suspect is a count where a size was meant."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "transform — group stats that keep every row"
        },
        {
          "p": "<code>agg</code> collapses groups; <code>transform</code> broadcasts a per-group result back to the ORIGINAL shape. That is how you build 'each row's share of its city total' or 'deviation from city average' — features every tabular ML model loves."
        },
        {
          "code": "import pandas as pd\n\n# Sample per-row sales across cities\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\", \"Chennai\"],\n    \"sales\": [120, 135, 98, 102, 143],\n})\n\n# Broadcast group-level mean and sum back to original row shape via transform\ndf[\"city_avg\"] = df.groupby(\"city\")[\"sales\"].transform(\"mean\")\ndf[\"share\"] = df[\"sales\"] / df.groupby(\"city\")[\"sales\"].transform(\"sum\")\n# Compute within-city deviation from the city mean\ndf[\"dev\"] = df[\"sales\"] - df[\"city_avg\"]\nprint(df)",
          "lang": "python",
          "label": "group-wise features without merging",
          "out": "      city  sales  city_avg     share  dev\n0    Delhi    120     127.5  0.470588 -7.5\n1    Delhi    135     127.5  0.529412  7.5\n2   Mumbai     98     100.0  0.490000 -2.0\n3   Mumbai    102     100.0  0.510000  2.0\n4  Chennai    143     143.0  1.000000  0.0"
        },
        {
          "h": "filter — keep or drop whole groups"
        },
        {
          "code": "import pandas as pd\n\n# Sample sales table for group-level filtering\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Chennai\"],\n    \"sales\": [120, 135, 98, 143],\n})\n\n# Keep all rows belonging to cities whose total sales exceed 200\nbig = df.groupby(\"city\").filter(lambda g: g[\"sales\"].sum() > 200)\nprint(big)\n\n# Count rows per city and keep groups with at least 2 records\nsizes = df.groupby(\"city\").size()\nprint(sizes[sizes >= 2])",
          "lang": "python",
          "label": "groups as the unit of decision",
          "out": "    city  sales\n0  Delhi    120\n1  Delhi    135\ncity\nDelhi    2\ndtype: int64"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "apply — the escape hatch (use last)"
        },
        {
          "code": "import pandas as pd\n\n# Sample city sales for custom per-group summary function\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\", \"Chennai\"],\n    \"sales\": [120, 135, 98, 102, 143],\n})\n\n# Return a multi-stat Series (range span and relative volatility) per group\ndef range_ratio(g):\n    span = g[\"sales\"].max() - g[\"sales\"].min()\n    return pd.Series({\"span\": span, \"vol\": span / g[\"sales\"].mean()})\n\n# Apply custom reducer excluding grouping columns from g\nprint(df.groupby(\"city\").apply(range_ratio, include_groups=False))",
          "lang": "python",
          "label": "custom per-group logic",
          "out": "         span       vol\ncity                   \nChennai   0.0  0.000000\nDelhi    15.0  0.117647\nMumbai    4.0  0.040000"
        },
        {
          "note": {
            "t": "warn",
            "title": "apply is a Python loop in disguise",
            "text": "apply runs your function once per group in the interpreter — fine for dozens of groups, painful for thousands. Reach for it only when agg/transform cannot express the logic, and prefer returning a Series with clean names so the result frame stays predictable. If profiling shows apply dominating, the fix is usually a smarter vectorised formulation, not multiprocessing."
          }
        },
        {
          "p": "One more pro move for big frames: group on a <code>category</code> dtype column (<code>df['city'].astype('category')</code>) — grouping becomes an integer lookup instead of string hashing, and <code>observed=True</code> avoids emitting rows for category levels that never occur."
        },
        {
          "iq": [
            {
              "q": "Explain split–apply–combine with one concrete pandas line.",
              "a": "<code>df.groupby('city')['temp'].mean()</code> splits rows by city, computes the mean per group, and combines group means into one Series indexed by city — the same structure as SQL GROUP BY."
            },
            {
              "q": "<code>size</code> vs <code>count</code> in a groupby — why does the difference matter?",
              "a": "size counts every row including NaNs; count counts non-null values only. A report using count silently drops missing rows — if a group has 100 rows with 40 NaN sales, count=60 looks like low activity, not missing data."
            },
            {
              "q": "When do you use transform instead of agg, and why can't agg do it?",
              "a": "When the per-group result must attach back to every row (group means, shares, deviations). agg collapses to one row per group; transform returns the original shape — merging agg results back manually is slower and easier to get wrong."
            },
            {
              "q": "Your groupby on a million-row frame is slow. Three speed levers?",
              "a": "Cast the key to category dtype (integer lookup vs string hashing), aggregate with built-ins (mean/sum are C-fast) instead of apply-lambdas, and aggregate only needed columns (<code>groupby(k)['col']</code>) — plus reset_index only once at the end."
            },
            {
              "q": "What does <code>include_groups=False</code> in apply change?",
              "a": "pandas ≥ 2.2 stops passing the grouping key columns into the function's frame, so your custom function only sees the payload columns — preventing accidental re-aggregation of the key itself and silencing the coming deprecation of including them."
            }
          ]
        },
        {
          "hw": [
            "On a sales frame with city/month/amount, produce: per-city mean and max via named aggregations, each row's share of city-month total via transform, groups filtered to cities with ≥ 3 rows, and one apply-based custom metric — all with reset_index at the right places.",
            "Benchmark groupby-sum on 1M rows: object-dtype key vs category-dtype key — report the timings and one sentence on why the gap exists."
          ]
        }
      ],
      "check": [
        "You need a group mean beside every original row. Which method preserves that alignment?",
        "transform",
        "agg alone",
        "transform returns values aligned to input rows. Aggregate results usually have one row per group.",
        1
      ],
      "quiz": [
        "GroupBy Power",
        [
          "Grouping splits records by key, applies an operation to each group and combines the results.",
          "A Series is a labelled one-dimensional collection. A DataFrame aligns several columns on one row index.",
          "A join audit checks counts, unmatched keys and totals before downstream reports use merged records."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Merge & Join",
      "definition": "A merge pairs records by key. Its cardinality describes how many rows on each side may match.",
      "mins": 19,
      "tags": [
        "merge",
        "join",
        "concat",
        "how",
        "suffixes",
        "validate",
        "indicator"
      ],
      "blocks": [
        {
          "p": "Data is relational: orders in one table, customers in another, stores in a third. <code>merge</code> stitches them together on key columns — the pandas version of SQL JOIN. It is also the single easiest place to silently multiply your rows into millions if the keys are not unique, so this lesson teaches the joins AND the safety checks."
        },
        {
          "fig": {
            "t": "The four joins — what survives",
            "cap": "inner keeps only matching keys; left keeps every left row (right side may go NaN); outer keeps the union; right mirrors left. Row counts after a merge are the first thing seniors check.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><circle cx=\"330\" cy=\"120\" r=\"78\" fill=\"rgba(56,189,248,.09)\" stroke=\"rgba(56,189,248,.6)\" stroke-width=\"1.6\"/><circle cx=\"450\" cy=\"120\" r=\"78\" fill=\"rgba(34,197,94,.09)\" stroke=\"rgba(34,197,94,.6)\" stroke-width=\"1.6\"/><rect x=\"330\" y=\"42\" width=\"120\" height=\"156\" fill=\"rgba(234,179,8,.16)\"/><text x=\"390\" y=\"126\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"12\" font-weight=\"700\">inner</text><text x=\"266\" y=\"230\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">left only</text><text x=\"516\" y=\"230\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">right only</text><text x=\"390\" y=\"250\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">overlap = kept by every join type</text><rect x=\"640\" y=\"42\" width=\"180\" height=\"42\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"730.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">how='inner'</text><text x=\"730.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">matching keys only</text><rect x=\"640\" y=\"92\" width=\"180\" height=\"42\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"730.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">how='left'</text><text x=\"730.0\" y=\"128.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">all left + matches</text><rect x=\"640\" y=\"142\" width=\"180\" height=\"42\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"730.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">how='right'</text><text x=\"730.0\" y=\"178.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">all right + matches</text><rect x=\"640\" y=\"192\" width=\"180\" height=\"42\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"730.0\" y=\"210.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">how='outer'</text><text x=\"730.0\" y=\"228.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">union of keys</text><text x=\"430\" y=\"300\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">default is how=&#39;inner&#39; — &#39;left&#39; is what you want almost every time in reporting</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "merge — keys in, tables out"
        },
        {
          "code": "import pandas as pd\n\n# Define orders fact table and city fee lookup table\norders = pd.DataFrame({\n    \"order_id\": [1001, 1002, 1003, 1004],\n    \"city\":     [\"Delhi\", \"Mumbai\", \"Delhi\", \"Chennai\"],\n    \"amount\":   [1250.0, 899.0, 430.0, 2100.0],\n})\n# Lookup table contains an extra city (Kolkata) not present in orders\nrates = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Mumbai\", \"Chennai\", \"Kolkata\"],\n    \"fee\":  [0.02, 0.03, 0.025, 0.02],\n})\n\ninner = orders.merge(rates, on=\"city\", how=\"inner\")\nprint(inner)                       # Chennai matched; no surprises\n\nleft = orders.merge(rates, on=\"city\", how=\"left\")\nprint(left)                        # every order kept…",
          "lang": "python",
          "label": "inner and left joins on a key",
          "out": "   order_id     city  amount    fee\n0      1001    Delhi  1250.0  0.020\n1      1002   Mumbai   899.0  0.030\n2      1003    Delhi   430.0  0.020\n3      1004  Chennai  2100.0  0.025\n   order_id     city  amount    fee\n0      1001    Delhi  1250.0  0.020\n1      1002   Mumbai   899.0  0.030\n2      1003    Delhi   430.0  0.020\n3      1004  Chennai  2100.0  0.025"
        },
        {
          "p": "With <code>how='left'</code>, a city missing from <code>rates</code> (here none is missing, but imagine 'Jaipur') would survive with <code>fee = NaN</code> — the row is too valuable to lose, the fact goes missing instead. That left-join-then-check-NaN pattern is the standard audit of referential integrity."
        },
        {
          "table": {
            "head": [
              "how=",
              "Keeps",
              "Typical use"
            ],
            "rows": [
              [
                "<code>'inner'</code>",
                "keys present in BOTH",
                "analysis on fully-matched records"
              ],
              [
                "<code>'left'</code>",
                "every left row (+ matches)",
                "enriching a fact table — the default of reporting"
              ],
              [
                "<code>'right'</code>",
                "every right row (+ matches)",
                "rare — usually just swap the operands"
              ],
              [
                "<code>'outer'</code>",
                "union of keys",
                "data-quality audits: what is missing where"
              ],
              [
                "<code>'cross'</code>",
                "cartesian product",
                "parameter grids, not data joins"
              ]
            ],
            "cap": "After ANY merge: <code>len(result) == len(left)</code> for a clean 1-to-1 — otherwise keys duplicated somewhere."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Name collisions, custom keys, and the audit flag"
        },
        {
          "code": "import pandas as pd\n\n# Two tables with differently named key columns and overlapping 'score' column\na = pd.DataFrame({\"id\": [1, 2, 3], \"score\": [88, 92, 79]})\nb = pd.DataFrame({\"ref\": [2, 3, 4], \"score\": [61, 55, 71]})\n\n# Outer join with explicit left/right keys, suffixes, and _merge provenance flag\nm = a.merge(b, left_on=\"id\", right_on=\"ref\",\n            how=\"outer\", suffixes=(\"_pre\", \"_post\"),\n            indicator=True)\nprint(m)\n\n# Tally left_only, right_only, and matched (both) rows\nprint(m[\"_merge\"].value_counts())",
          "lang": "python",
          "label": "suffixes, left_on/right_on, indicator",
          "out": "    id  score_pre  ref  score_post      _merge\n0  1.0       88.0  NaN         NaN   left_only\n1  2.0       92.0  2.0        61.0        both\n2  3.0       79.0  3.0        55.0        both\n3  NaN        NaN  4.0        71.0  right_only\n_merge\nboth          2\nleft_only     1\nright_only    1\nName: count, dtype: int64"
        },
        {
          "note": {
            "t": "danger",
            "title": "Duplicate keys explode rows",
            "text": "If the right table has two rows per key, every left row duplicates into two — a 'small' merge can return 100× the rows. Defense in one line: <code>orders.merge(rates, on='city', validate='m:1')</code> — pandas raises if the key is not unique on the right. The validate values: '1:1', '1:m', 'm:1', 'm:m'."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "concat vs merge vs join — three different jobs"
        },
        {
          "table": {
            "head": [
              "Function",
              "Combines on",
              "Direction",
              "Use when"
            ],
            "rows": [
              [
                "<code>merge</code>",
                "key columns",
                "sideways",
                "relational join on shared keys"
              ],
              [
                "<code>concat(axis=0)</code>",
                "nothing — stacks rows",
                "vertically",
                "jan.csv + feb.csv → same schema"
              ],
              [
                "<code>concat(axis=1)</code>",
                "index (by default)",
                "horizontally",
                "two metric frames with same row order"
              ],
              [
                "<code>df.join()</code>",
                "index",
                "sideways",
                "quick index-based enrich, less flexible"
              ]
            ],
            "cap": "Stacking months? concat. Stitching tables on keys? merge. join() is merge-on-index shorthand — fine, but merge covers it."
          }
        },
        {
          "code": "import pandas as pd\n\n# Two monthly tables sharing the same city row index\njan = pd.DataFrame({\"sales\": [120, 135]}, index=[\"Delhi\", \"Mumbai\"])\nfeb = pd.DataFrame({\"sales\": [98, 102]},  index=[\"Delhi\", \"Mumbai\"])\n\nq = pd.concat([jan, feb])                  # rows stack (indexes repeat!)\nprint(q)\n\n# Concatenate side-by-side along columns with hierarchical top-level keys\nside = pd.concat([jan, feb], axis=1, keys=[\"jan\", \"feb\"])\nprint(side)\n\n# Reset indexes before horizontal concat to avoid index-alignment surprises\njan2 = jan.reset_index(drop=True)\nfeb2 = feb.reset_index(drop=True)\nprint(pd.concat([jan2, feb2], axis=1).reset_index(drop=True))",
          "lang": "python",
          "label": "concat and the index shuffle",
          "out": "        sales\nDelhi     120\nMumbai    135\nDelhi      98\nMumbai    102\n         jan   feb\n       sales sales\nDelhi    120    98\nMumbai   135   102\n   sales  sales\n0    120     98\n1    135    102"
        },
        {
          "iq": [
            {
              "q": "Orders merge came back with 3× the expected rows. What do you check first?",
              "a": "Key uniqueness: <code>rates['city'].is_unique</code> / <code>orders['city'].duplicated().sum()</code>. Duplicate keys multiply rows (m×n per key). Fix by deduplicating the right table, aggregating first, or asserting with <code>validate='m:1'</code>."
            },
            {
              "q": "When is how='left' the right choice over the inner default?",
              "a": "When every left row must survive the report even if enrichment is missing — a fact table joined to attributes. The NaNs left behind are the audit trail of unmatched keys."
            },
            {
              "q": "merge vs concat(axis=1) — what changes about row identity?",
              "a": "merge aligns on key column VALUES; concat(axis=1) aligns on the INDEX. Same row order by coincidence is dangerous — concat will silently mis-align frames whose indexes differ; merge requires actual shared keys."
            },
            {
              "q": "What does indicator=True add and why is it loved in data quality work?",
              "a": "A _merge column (left_only/both/right_only). value_counts() on it quantifies exactly which keys exist where — the fastest outer-join audit for coverage questions."
            },
            {
              "q": "Difference between on=, left_on/right_on= and join-on-index?",
              "a": "<code>on</code> for same-named keys; <code>left_on/right_on</code> when names differ (columns are kept both, suffixed); merging on index passes <code>left_index=True/right_index=True</code> or uses df.join(). All produce one alignment semantics — pick per schema, not habit."
            }
          ]
        },
        {
          "hw": [
            "Build orders (8 rows), cities (5 rows, one city missing from orders, one order city missing from cities); run all four how= joins and report each row count plus the _merge breakdown of the outer join.",
            "Aggregate a duplicated-rate table to one row per city, then merge with validate='m:1' — then remove the aggregation, reproduce the explosion, and explain the row math."
          ]
        }
      ],
      "check": [
        "The right lookup table should have one row per SKU. Which merge validation catches duplicates there?",
        "many_to_one",
        "one_to_many",
        "The second part describes the right table. Violations can multiply sales rows and inflate revenue.",
        1
      ],
      "quiz": [
        "Merge & Join",
        [
          "A time index organizes observations chronologically. Resampling aggregates them into regular intervals.",
          "A merge pairs records by key. Its cardinality describes how many rows on each side may match.",
          "Pivot spreads categories across columns. Melt gathers columns into variable and value pairs."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding orders. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to pd.DataFrame and call it before binding rates. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to orders.merge and call it before binding inner. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Evaluate the arguments to orders.merge and call it before binding left. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Pivot & Melt",
      "definition": "Pivot spreads categories across columns. Melt gathers columns into variable and value pairs.",
      "mins": 16,
      "tags": [
        "melt",
        "pivot",
        "pivot_table",
        "crosstab",
        "tidy-data",
        "stack-unstack"
      ],
      "blocks": [
        {
          "p": "The same facts come in two shapes: <b>wide</b> (one column per month — how managers read) and <b>long</b> (one row per observation — how databases, matplotlib and sklearn read). <code>melt</code> pours wide into long; <code>pivot</code> pours long back into wide. Being fluent in both directions is the core of tidy-data practice."
        },
        {
          "fig": {
            "t": "melt: wide → long · pivot: long → wide",
            "cap": "Wide hides time in column NAMES; long makes every observation one row of (key, variable, value) — the format groupby, seaborn and sklearn expect.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"180\" y=\"40\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">WIDE — human report</text><rect x=\"90\" y=\"52\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"135\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">city</text><rect x=\"184\" y=\"52\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"229\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Jan</text><rect x=\"278\" y=\"52\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"323\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Feb</text><rect x=\"90\" y=\"86\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"135\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Delhi</text><rect x=\"184\" y=\"86\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"229\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">120</text><rect x=\"278\" y=\"86\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"323\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">135</text><rect x=\"90\" y=\"120\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"135\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Mumbai</text><rect x=\"184\" y=\"120\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"229\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">98</text><rect x=\"278\" y=\"120\" width=\"90\" height=\"30\" rx=\"6\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"323\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">102</text><line x1=\"300\" y1=\"105\" x2=\"400\" y2=\"105\" stroke=\"#eab308\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"350.0\" y=\"98.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">melt</text><text x=\"580\" y=\"40\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">LONG — machine tidy</text><rect x=\"440\" y=\"52\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"510\" y=\"52\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"586\" y=\"52\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"470\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">city</text><rect x=\"510\" y=\"52\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"580\" y=\"52\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"656\" y=\"52\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"540\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">month</text><rect x=\"580\" y=\"52\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"650\" y=\"52\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"726\" y=\"52\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"610\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">sales</text><rect x=\"440\" y=\"86\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"510\" y=\"86\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"586\" y=\"86\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"470\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Delhi</text><rect x=\"510\" y=\"86\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"580\" y=\"86\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"656\" y=\"86\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"540\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Jan</text><rect x=\"580\" y=\"86\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"650\" y=\"86\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"726\" y=\"86\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"610\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">120</text><rect x=\"440\" y=\"120\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"510\" y=\"120\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"586\" y=\"120\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"470\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Delhi</text><rect x=\"510\" y=\"120\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"580\" y=\"120\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"656\" y=\"120\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"540\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Feb</text><rect x=\"580\" y=\"120\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"650\" y=\"120\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"726\" y=\"120\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"610\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">135</text><rect x=\"440\" y=\"154\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"510\" y=\"154\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"586\" y=\"154\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"470\" y=\"174\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Mumbai</text><rect x=\"510\" y=\"154\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"580\" y=\"154\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"656\" y=\"154\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"540\" y=\"174\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Jan</text><rect x=\"580\" y=\"154\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"650\" y=\"154\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"726\" y=\"154\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"610\" y=\"174\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">98</text><rect x=\"440\" y=\"188\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"510\" y=\"188\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"586\" y=\"188\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"470\" y=\"208\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Mumbai</text><rect x=\"510\" y=\"188\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"580\" y=\"188\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"656\" y=\"188\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"540\" y=\"208\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">Feb</text><rect x=\"580\" y=\"188\" width=\"60\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"650\" y=\"188\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><rect x=\"726\" y=\"188\" width=\"66\" height=\"30\" rx=\"6\" fill=\"rgba(34,197,94,.06)\" stroke=\"rgba(34,197,94,.4)\"/><text x=\"610\" y=\"208\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">102</text><line x1=\"480\" y1=\"210\" x2=\"380\" y2=\"210\" stroke=\"#eab308\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430.0\" y=\"203.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">pivot</text><text x=\"430\" y=\"262\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">melt(id_vars=&#39;city&#39;, value_vars=[&#39;Jan&#39;,&#39;Feb&#39;])  ·  pivot(index=&#39;city&#39;, columns=&#39;month&#39;, values=&#39;sales&#39;)</text><text x=\"430\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">rule of thumb: store and MODEL in long, present in wide</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "melt — one row per observation"
        },
        {
          "code": "import pandas as pd\n\n# Wide table with separate columns for Jan and Feb sales\nwide = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Mumbai\"],\n    \"Jan\": [120, 98],\n    \"Feb\": [135, 102],\n})\n\n# Unpivot month columns into long tidy (city, month, sales) format\nlong = wide.melt(id_vars=\"city\",\n                 value_vars=[\"Jan\", \"Feb\"],\n                 var_name=\"month\", value_name=\"sales\")\nprint(long)",
          "lang": "python",
          "label": "wide to long",
          "out": "     city month  sales\n0   Delhi   Jan    120\n1  Mumbai   Jan     98\n2   Delhi   Feb    135\n3  Mumbai   Feb    102"
        },
        {
          "h": "pivot — long back to wide"
        },
        {
          "code": "import pandas as pd\n\n# Tidy long-format table with unique (city, month) combinations\nlong = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\"],\n    \"month\": [\"Jan\", \"Feb\", \"Jan\", \"Feb\"],\n    \"sales\": [120, 135, 98, 102],\n})\n\n# Reshape long rows back into a city-by-month matrix\nwide = long.pivot(index=\"city\", columns=\"month\", values=\"sales\")\nprint(wide)\nprint(wide.reset_index())",
          "lang": "python",
          "label": "the reverse trip",
          "out": "month   Feb  Jan\ncity            \nDelhi   135  120\nMumbai  102   98\nmonth    city  Feb  Jan\n0       Delhi  135  120\n1      Mumbai  102   98"
        },
        {
          "note": {
            "t": "warn",
            "title": "pivot raises on duplicates",
            "text": "<code>pivot</code> demands a UNIQUE (index, columns) pair — duplicate combinations raise <code>ValueError: Index contains duplicate entries</code>. When duplicates exist (two sales rows for one city-month), you actually want an AGGREGATION: <code>pivot_table</code>."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "pivot_table — pivot with an aggregation engine"
        },
        {
          "code": "import pandas as pd\n\n# Long table with duplicate (Delhi, Jan) entries requiring aggregation\ndf = pd.DataFrame({\n    \"city\":  [\"Delhi\", \"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\"],\n    \"month\": [\"Jan\", \"Jan\", \"Feb\", \"Jan\", \"Feb\"],\n    \"sales\": [120, 30, 135, 98, 102],\n})\n\n# Aggregate duplicates with sum using pivot_table\npt = df.pivot_table(index=\"city\", columns=\"month\",\n                    values=\"sales\", aggfunc=\"sum\")\nprint(pt)\n\n# Compute mean pivot table including row and column grand margins\npt2 = df.pivot_table(index=\"city\", columns=\"month\",\n                     values=\"sales\", aggfunc=\"mean\",\n                     margins=True, margins_name=\"ALL\")\nprint(pt2.round(1))",
          "lang": "python",
          "label": "duplicate rows? aggregate them",
          "out": "month   Feb  Jan\ncity            \nDelhi   135  150\nMumbai  102   98\nmonth     Feb   Jan    ALL\ncity                      \nDelhi   135.0  75.0   95.0\nMumbai  102.0  98.0  100.0\nALL     118.5  82.7   97.0"
        },
        {
          "p": "<code>margins=True</code> adds the row/column totals under a name you choose — the fastest way to answer 'and what is the overall number?' on the same call. <code>crosstab</code> is a specialised pivot_table for counting category pairs (<code>pd.crosstab(df['city'], df['month'])</code> — counts by default, percentages with <code>normalize=True</code>)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "stack / unstack — pivoting the INDEX itself"
        },
        {
          "code": "import pandas as pd\n\n# Create long table to demonstrate MultiIndex unstack and stack\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\"],\n    \"month\": [\"Jan\", \"Feb\", \"Jan\", \"Feb\"],\n    \"sales\": [120, 135, 98, 102],\n})\n\ns = df.groupby([\"city\", \"month\"])[\"sales\"].sum()\nprint(s.unstack())            # inner index level → columns\n\nmatrix = s.unstack()\nprint(matrix.stack())         # and back again",
          "lang": "python",
          "label": "the groupby → unstack one-two punch",
          "out": "month   Feb  Jan\ncity            \nDelhi   135  120\nMumbai  102   98\ncity    month\nDelhi   Feb      135\n        Jan      120\nMumbai  Feb      102\n        Jan       98\ndtype: int64"
        },
        {
          "p": "unstack/stack move levels between index and columns without touching values — they are how groupby outputs become matrices for heatmaps (<code>sns.heatmap(matrix)</code>) and how matrices go back to tidy rows. The pivot/melt family, crosstab and stack/unstack are one idea viewed from four angles: which direction the label dimension faces."
        },
        {
          "iq": [
            {
              "q": "When do you need pivot_table instead of pivot?",
              "a": "When (index, columns) pairs repeat — pivot raises on duplicates, pivot_table aggregates them with aggfunc (sum/mean/count) and can add margins. If you are unsure, pivot_table always works; pivot is the strict, no-aggregation special case."
            },
            {
              "q": "What does melt do to column names and what do id_vars/value_vars control?",
              "a": "It unpivots value_vars into two new columns (var_name = former column name, value_name = the cell value) and keeps id_vars untouched on every row. Leaving value_vars unset melts every non-id column."
            },
            {
              "q": "Why do sklearn and seaborn prefer long (tidy) data?",
              "a": "sklearn wants a 2-D samples×features matrix — long rows are samples. seaborn's hue/col/facet grammar needs one row per observation with categorical columns to split by. Wide tables hide the variables inside column NAMES, which no API can consume."
            },
            {
              "q": "A groupby output has a MultiIndex — one line to a readable matrix?",
              "a": "<code>.unstack()</code> moves the inner level into columns. The inverse is <code>.stack()</code>; <code>.reset_index()</code> flattens to plain columns instead when a matrix is not wanted."
            },
            {
              "q": "What does margins=True in pivot_table add, and why name it explicitly?",
              "a": "Row/column/overall aggregates under margins_name (default 'All'). Naming it keeps the totals from colliding with a real category value and makes the exported table self-explanatory."
            }
          ]
        },
        {
          "hw": [
            "Take a wide grade sheet (students × 4 subjects), melt to long, compute per-subject mean and each student's total via pivot_table, and pivot back to a student × subject matrix — confirming the round-trip reproduces the input.",
            "From the long sales frame, produce a city × month heatmap matrix with groupby+unstack, then verify crosstab and pivot_table(count) give identical counts on a categorical copy."
          ]
        }
      ],
      "check": [
        "Two measurements occupy the same row and column key. What makes the aggregation policy explicit?",
        "pivot_table with an aggfunc",
        "pivot alone",
        "A plain pivot requires unique cells. Decide whether duplicates should sum, average or trigger an investigation.",
        0
      ],
      "quiz": [
        "Pivot & Melt",
        [
          "A Boolean mask keeps rows where a condition is true. Sorting rearranges them by chosen keys.",
          "A time index organizes observations chronologically. Resampling aggregates them into regular intervals.",
          "Pivot spreads categories across columns. Melt gathers columns into variable and value pairs."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding wide. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to wide.melt and call it before binding long. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Missing Data",
      "definition": "Missingness records an unknown or absent observation. A missing price and a zero price have different meanings.",
      "mins": 19,
      "tags": [
        "isna",
        "dropna",
        "fillna",
        "ffill",
        "interpolate",
        "leakage",
        "nullable"
      ],
      "blocks": [
        {
          "p": "Missing data is not an error state — it is information, and how you treat it decides whether your model learns the truth or your cleaning script's assumptions. pandas marks gaps as <code>NaN</code> (float) or <code>pd.NA</code> (nullable dtypes), and gives you a full toolkit: inspect → drop → fill → interpolate, with the ML rule 'never leak test statistics' as the guard rail."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "See the gaps first"
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Create a DataFrame containing NaN gaps across numeric and string columns\ndf = pd.DataFrame({\n    \"age\":    [25.0, np.nan, 31.0, 28.0, np.nan],\n    \"income\": [50.0, 62.0, np.nan, np.nan, 58.0],\n    \"city\":   [\"Delhi\", \"Mumbai\", np.nan, \"Pune\", \"Delhi\"],\n})\n\nprint(df.isna().sum())\nprint((df.isna().mean() * 100).round(1))    # % missing\nprint(df.isna().any(axis=1).sum())          # rows with any gap",
          "lang": "python",
          "label": "quantify missingness per column",
          "out": "age       2\nincome    2\ncity      1\ndtype: int64\nage       40.0\nincome    40.0\ncity      20.0\ndtype: float64\n4"
        },
        {
          "note": {
            "t": "tip",
            "title": "NaN is not zero — and NaN ≠ NaN",
            "text": "<code>np.nan == np.nan</code> is False, so <code>df['col'] == np.nan</code> matches nothing; the test is <code>df['col'].isna()</code>. And NaN poisons arithmetic (lesson: numpy aggregations) — pandas' <code>mean/sum</code> skip NaN by default, which is convenient AND a silent trap: a column that is 90% empty still 'has a mean'."
          }
        },
        {
          "h": "dropna — remove with surgical precision"
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Sample DataFrame with partial missingness in age and income\ndf = pd.DataFrame({\n    \"age\": [25.0, np.nan, 31.0, 28.0, np.nan],\n    \"income\": [50.0, 62.0, np.nan, np.nan, 58.0],\n})\n\nprint(df.dropna())                        # complete cases only\nprint(df.dropna(subset=[\"age\"]))          # only rows missing age\nprint(df.dropna(thresh=1))                # keep rows with ≥1 value\nprint(df.dropna(axis=1, thresh=4))        # keep cols with ≥4 values",
          "lang": "python",
          "label": "how, thresh, subset",
          "out": "    age  income\n0  25.0    50.0\n    age  income\n0  25.0    50.0\n2  31.0     NaN\n3  28.0     NaN\n    age  income\n0  25.0    50.0\n1   NaN    62.0\n2  31.0     NaN\n3  28.0     NaN\n4   NaN    58.0\nEmpty DataFrame\nColumns: []\nIndex: [0, 1, 2, 3, 4]"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "fillna & interpolate — imputation in one line"
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Ordered numeric Series with two consecutive missing observations\ns = pd.Series([10.0, np.nan, np.nan, 40.0, 50.0])\n\nprint(s.fillna(0))                    # constant (flag with a mask!)\nprint(s.ffill())                      # carry last value forward\nprint(s.bfill())                      # pull next value back\nprint(s.interpolate())                # linear between neighbours",
          "lang": "python",
          "label": "constant, forward-fill, linear interpolation",
          "out": "0    10.0\n1     0.0\n2     0.0\n3    40.0\n4    50.0\ndtype: float64\n0    10.0\n1    10.0\n2    10.0\n3    40.0\n4    50.0\ndtype: float64\n0    10.0\n1    40.0\n2    40.0\n3    40.0\n4    50.0\ndtype: float64\n0    10.0\n1    20.0\n2    30.0\n3    40.0\n4    50.0\ndtype: float64"
        },
        {
          "table": {
            "head": [
              "Strategy",
              "One-liner",
              "Use when",
              "Danger"
            ],
            "rows": [
              [
                "drop rows",
                "<code>df.dropna(subset=[c])</code>",
                "&lt;5% missing, MCAR",
                "silent selection bias"
              ],
              [
                "constant + flag",
                "<code>df.fillna(0)</code> + mask col",
                "missingness itself is signal",
                "model reads 0 as real value"
              ],
              [
                "mean / median",
                "<code>df[c].fillna(df[c].median())</code>",
                "numeric, quick baseline",
                "shrinks variance; median for skewed"
              ],
              [
                "forward fill",
                "<code>s.ffill()</code>",
                "time series (last known)",
                "start-of-series gaps stay NaN"
              ],
              [
                "interpolate",
                "<code>s.interpolate()</code>",
                "smoothly-varying series",
                "invents trends that never existed"
              ],
              [
                "group-wise",
                "<code>transform('median')</code>",
                "similar units differ a lot",
                "must fit on TRAIN only"
              ]
            ],
            "cap": "MCAR = missing completely at random. If missingness correlates with the target (income missing more for high earners), dropping rows biases everything."
          }
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Table with skewed city incomes and a missing Delhi observation\ndf = pd.DataFrame({\n    \"city\": [\"Delhi\", \"Delhi\", \"Delhi\", \"Mumbai\", \"Mumbai\"],\n    \"income\": [50.0, np.nan, 90.0, 25.0, 32.0],\n})\n\n# Impute missing values using each city's own median income\ndf[\"income\"] = df.groupby(\"city\")[\"income\"].transform(\n    lambda g: g.fillna(g.median()))\nprint(df)",
          "lang": "python",
          "label": "group-wise median — the senior pattern",
          "out": "     city  income\n0   Delhi    50.0\n1   Delhi    70.0\n2   Delhi    90.0\n3  Mumbai    25.0\n4  Mumbai    32.0"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Nullable dtypes — integers that can be missing"
        },
        {
          "code": "import pandas as pd\n\ns_float = pd.Series([1, None, 3])           # becomes float64\nprint(s_float.dtype)\n\n# Use nullable pandas Int64 dtype to retain integer type alongside pd.NA\ns_int = pd.Series([1, None, 3], dtype=\"Int64\")\nprint(s_int.dtype)\nprint(s_int.fillna(0).astype(\"int64\"))",
          "lang": "python",
          "label": "Int64 (capital I) keeps ints AND gaps",
          "out": "float64\nInt64\n0    1\n1    0\n2    3\ndtype: int64"
        },
        {
          "note": {
            "t": "danger",
            "title": "Impute AFTER the train/test split",
            "text": "Filling with a mean computed on the FULL dataset leaks test statistics into training — small effect, permanent, and exactly what reviewers and interviewers hunt for. The correct order: split → fit the imputer (or compute medians) on train → apply to val/test. In pipelines, use sklearn's <code>SimpleImputer</code> inside a Pipeline so the fit/apply split is enforced by construction."
          }
        },
        {
          "p": "One more senior-level distinction: <b>missing</b> is not one thing. MCAR (completely random) → dropping is safe-ish. MAR (depends on other observed features) → model-based imputation. MNAR (depends on the missing value itself — high earners hiding income) → no imputation is unbiased; model the missingness explicitly with a mask column. Deciding WHICH one you have is worth more than any fillna parameter."
        },
        {
          "iq": [
            {
              "q": "Why does <code>df[df['col'] == np.nan]</code> filter nothing?",
              "a": "NaN compares unequal to everything, including itself, so the mask is all False. Use <code>df['col'].isna()</code> (or .notna()) — comparison-based NaN filtering is always a bug."
            },
            {
              "q": "fillna(median) vs dropping rows — how do you choose?",
              "a": "If missingness is small and plausibly random, dropping loses little. If 20–40% of rows have gaps, dropping biases the sample and wastes data — fill (median for skewed columns) and add a was_missing indicator so the model can learn from the pattern itself."
            },
            {
              "q": "What breaks when you impute before the train/test split?",
              "a": "The fill statistic (mean/median/mode) is computed on data that includes the test set — the model's preprocessing has seen test outcomes. Metrics become optimistic; in production the drift appears immediately. Fit transforms on train only, apply to the rest."
            },
            {
              "q": "When is ffill legitimate and when is it self-deception?",
              "a": "Legitimate: time series where 'last known value' is the honest state (sensor readings, prices between ticks). Self-deception: cross-sectional rows with no temporal meaning — ffill invents values from an arbitrary row order."
            },
            {
              "q": "What problem do nullable dtypes (Int64, boolean, string) solve?",
              "a": "Classic numpy-backed columns force NaN into float64 (ints become 19.0-looking) and object columns mix types. Nullable dtypes keep the TRUE type (Int64, boolean, string) with pd.NA as the missing mark — cleaner dtypes, cleaner semantics, honest exports."
            }
          ]
        },
        {
          "hw": [
            "Take a 20-row frame with engineered gaps (10%, 30%, 60% per column): compute missingness, apply dropna / fillna-median / ffill, and compare each column's mean and std before vs after — write one sentence per strategy on what changed and why.",
            "Split a frame 80/20 FIRST, then impute income with the train median on both parts; reproduce the leak by imputing pre-split with the full-data median and report how much the val-set imputation differs."
          ]
        }
      ],
      "check": [
        "Why can filling all missing ages with zero distort a model?",
        "Missing becomes indistinguishable from a real zero",
        "It removes all training rows",
        "Consider a missingness indicator and an imputer fitted on training rows. The correct policy depends on why values are absent.",
        0
      ],
      "quiz": [
        "Missing Data",
        [
          "Missingness records an unknown or absent observation. A missing price and a zero price have different meanings.",
          "A Series is a labelled one-dimensional collection. A DataFrame aligns several columns on one row index.",
          "loc selects by label. iloc selects by integer position, starting at zero."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Time Series Basics",
      "definition": "A time index organizes observations chronologically. Resampling aggregates them into regular intervals.",
      "mins": 20,
      "tags": [
        "to_datetime",
        "date_range",
        "resample",
        "rolling",
        "shift",
        "dt-accessor",
        "ewm"
      ],
      "blocks": [
        {
          "p": "Time series is pandas' home turf: timestamps as the index, <code>resample</code> to change frequency, <code>rolling</code> for smooth trends, <code>shift</code> for yesterday's value. Demand forecasting, churn curves, server metrics — every real dashboard is built from these four moves plus one formula (EWMA) that interviewers ask about by name."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Datetimes: from strings to a proper index"
        },
        {
          "code": "import pandas as pd\n\n# Create daily sales table with ISO date strings\ndf = pd.DataFrame({\n    \"date\": [\"2026-01-05\", \"2026-01-06\", \"2026-01-07\",\n             \"2026-01-08\", \"2026-01-09\"],\n    \"sales\": [120, 135, 98, 143, 158],\n})\ndf[\"date\"] = pd.to_datetime(df[\"date\"])\ndf = df.set_index(\"date\")                 # time as the INDEX\n\nprint(df.index.dtype)                     # datetime64[ns]\nprint(df.loc[\"2026-01-06\"])               # partial-string lookup works\n# Slice an inclusive date range and sum sales over the 3-day window\nprint(df[\"sales\"].loc[\"2026-01-05\":\"2026-01-07\"].sum())\n\ndf[\"dow\"] = df.index.dayofweek            # 0 = Monday\ndf[\"month\"] = df.index.month\nprint(df.head(3))",
          "lang": "python",
          "label": "parse, index, extract calendar parts",
          "out": "datetime64[ns]\nsales    135\nName: 2026-01-06 00:00:00, dtype: int64\n353\n            sales  dow  month\ndate                         \n2026-01-05    120    0      1\n2026-01-06    135    1      1\n2026-01-07     98    2      1"
        },
        {
          "note": {
            "t": "tip",
            "title": "Partial strings are a superpower",
            "text": "With a DatetimeIndex, <code>df.loc['2026-01']</code> returns the whole month, <code>df.loc['2026']</code> the whole year — no boolean masks needed. This only works once dates are datetime64 in the index (lesson 1's parse_dates habit pays off here)."
          }
        },
        {
          "h": "date_range — generating calendar scaffolding"
        },
        {
          "code": "import pandas as pd\n\n# Generate 5 consecutive calendar days\ndays = pd.date_range(\"2026-01-01\", periods=5, freq=\"D\")\nprint(days)\n\n# Generate 3 weekly Sunday-anchored timestamps\nweeks = pd.date_range(\"2026-01-01\", periods=3, freq=\"W\")\nprint(weeks)\n\n# Generate 5 weekday (Monday-Friday) business dates\nbdays = pd.date_range(\"2026-01-01\", periods=5, freq=\"B\")\nprint(bdays)",
          "lang": "python",
          "label": "daily, weekly, business-day ranges",
          "out": "DatetimeIndex(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04',\n               '2026-01-05'],\n              dtype='datetime64[ns]', freq='D')\nDatetimeIndex(['2026-01-04', '2026-01-11', '2026-01-18'], dtype='datetime64[ns]', freq='W-SUN')\nDatetimeIndex(['2026-01-01', '2026-01-02', '2026-01-05', '2026-01-06',\n               '2026-01-07'],\n              dtype='datetime64[ns]', freq='B')"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "resample — change the clock"
        },
        {
          "table": {
            "head": [
              "Alias",
              "Meaning",
              "Typical use"
            ],
            "rows": [
              [
                "<code>'D'</code> / <code>'B'</code>",
                "calendar / business day",
                "daily ops metrics"
              ],
              [
                "<code>'W'</code>",
                "weekly (ends Sunday)",
                "smooth weekly trends"
              ],
              [
                "<code>'ME'</code>",
                "month END",
                "monthly reports (legacy code: 'M' is deprecated)"
              ],
              [
                "<code>'QE'</code> / <code>'YE'</code>",
                "quarter / year end",
                "executive rollups"
              ],
              [
                "<code>'h'</code> / <code>'min'</code>",
                "hour / minute",
                "server logs, traffic"
              ]
            ],
            "cap": "In pandas ≥ 2.2 the month/quarter/year aliases gained the 'E' suffix ('ME', 'QE', 'YE') — old single-letter forms print FutureWarnings."
          }
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Build a 90-day cumulative sales Series indexed by calendar dates\nrng = np.random.default_rng(7)\ndays = pd.date_range(\"2026-01-01\", periods=90, freq=\"D\")\nts = pd.Series(rng.integers(80, 180, size=90).cumsum(),\n               index=days, name=\"sales\")\n\n# Downsample daily series to month-end averages\nmonthly = ts.resample(\"ME\").mean()\nprint(monthly.round(1))\n\n# Downsample to weekly end-of-week closing values\nweekly = ts.resample(\"W\").last()\nprint(weekly.head(3))",
          "lang": "python",
          "label": "daily sales → monthly means",
          "out": "2026-01-31    2173.1\n2026-02-28    6116.3\n2026-03-31    9960.2\nFreq: ME, Name: sales, dtype: float64\n2026-01-04     633\n2026-01-11    1495\n2026-01-18    2456\nFreq: W-SUN, Name: sales, dtype: int64"
        },
        {
          "h": "rolling & shift — windows and lags"
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Create a 10-day Series of random daily sales\nrng = np.random.default_rng(3)\ndays = pd.date_range(\"2026-02-01\", periods=10, freq=\"D\")\nts = pd.Series(rng.integers(90, 150, size=10), index=days)\n\nprint(ts.rolling(3).mean().round(1))       # NaN for first 2 (window full?)\nprint(ts.shift(1).head(3))                 # yesterday's sales\nprint((ts / ts.shift(1) - 1).mul(100).round(1).head(3))   # % change",
          "lang": "python",
          "label": "7-day moving average and yesterday's value",
          "out": "2026-02-01      NaN\n2026-02-02      NaN\n2026-02-03    111.0\n2026-02-04     99.7\n2026-02-05    101.3\n2026-02-06    114.0\n2026-02-07    126.7\n2026-02-08    134.7\n2026-02-09    119.3\n2026-02-10    103.7\nFreq: D, dtype: float64\n2026-02-01      NaN\n2026-02-02    138.0\n2026-02-03     95.0\nFreq: D, dtype: float64\n2026-02-01     NaN\n2026-02-02   -31.2\n2026-02-03     5.3\nFreq: D, dtype: float64"
        },
        {
          "note": {
            "t": "warn",
            "title": "The NaN head of a rolling window",
            "text": "<code>rolling(7).mean()</code> needs 7 full observations — the first 6 rows are NaN by design (min_periods=7). Passing <code>min_periods=1</code> fills them with partial windows: smoother charts, but the early values mix window sizes. Choose consciously; dashboards usually want min_periods=1, statistics want full windows."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "EWMA — the weighted memory the interview asks for"
        },
        {
          "math": "y_{t} \\;=\\; \\alpha\\, x_{t} \\;+\\; (1-\\alpha)\\, y_{t-1}, \\qquad 0 &lt; \\alpha \\leq 1",
          "mcap": "Exponentially-weighted moving average: today's value blended with yesterday's smoothed value. Large α hugs the data (reactive); small α remembers longer (smooth). Unlike rolling(k), it never drops rows and weights recency — pandas: <code>ts.ewm(alpha=0.3).mean()</code>."
        },
        {
          "code": "import pandas as pd\nimport numpy as np\n\n# Generate a 12-day float Series to compare moving-average smoothers\nrng = np.random.default_rng(11)\ndays = pd.date_range(\"2026-03-01\", periods=12, freq=\"D\")\nts = pd.Series(rng.integers(90, 160, size=12).astype(float), index=days)\n\n# Compute 3-day simple moving average and alpha=0.3 exponential moving average\nout = pd.DataFrame({\n    \"raw\": ts,\n    \"sma3\": ts.rolling(3).mean(),\n    \"ewma_0.3\": ts.ewm(alpha=0.3).mean(),\n})\nprint(out.round(1).head(6))",
          "lang": "python",
          "label": "SMA vs EWMA on the same series",
          "out": "              raw   sma3  ewma_0.3\n2026-03-01   99.0    NaN      99.0\n2026-03-02   98.0    NaN      98.4\n2026-03-03  145.0  114.0     119.7\n2026-03-04  124.0  122.3     121.4\n2026-03-05  131.0  133.3     124.9\n2026-03-06  132.0  129.0     127.3"
        },
        {
          "p": "Notice two behaviours seniors rely on: EWMA produces a value from the very first day (rolling needs a full window), and when the raw series spikes (day 6: 152), the small-α average rises gently instead of jumping. Forecasting models, anomaly detectors and Kubernetes autoscaling metrics all sit on this one recursion."
        },
        {
          "iq": [
            {
              "q": "resample('ME') vs groupby(month) — what is different?",
              "a": "resample is calendar-aware: it creates a REGULAR grid (gaps become NaN/empty periods) and understands business/week/month boundaries; groupby on extracted months only aggregates existing rows and silently produces irregular buckets. For time series, resample."
            },
            {
              "q": "What does shift(1) give you and which two features does it enable?",
              "a": "The previous row's value aligned to the current timestamp (NaN at the head). It enables lag features (yesterday's sales as today's input) and percent-change features (ts/ts.shift(1) − 1) — the backbone of tabular forecasting without any ML library."
            },
            {
              "q": "Why does rolling(7).mean() start with six NaNs and when is that a problem?",
              "a": "The window needs 7 observations (min_periods=7 default). It is a problem when the head rows matter (short series, dashboards) — set min_periods smaller consciously, understanding early values use partial windows."
            },
            {
              "q": "Explain EWMA's α and its two extremes.",
              "a": "α weights the newest observation; y_t = αx_t + (1−α)y_{t−1}. α→1 collapses to the raw series (no smoothing); α→0 freezes at early values (over-smoothing). α≈0.2–0.4 is the common dashboard zone; the half-life view (halflife=…) is easier to reason about than raw α."
            },
            {
              "q": "A colleague uses the deprecated resample('M'). What changed and why?",
              "a": "pandas ≥ 2.2 renames period-end aliases to 'ME'/'QE'/'YE' to unambiguously distinguish END anchors from the 'MS'/'QS'/'YS' month/quarter/year START anchors; the old single letters emit FutureWarnings and will eventually be removed. Update the alias; behaviour is identical."
            }
          ]
        },
        {
          "hw": [
            "Build a 120-day daily series with default_rng, then produce: monthly resample mean+max, a 7-day rolling mean with min_periods=1, 1-day lag and % change columns, and day-of-week means via groupby on index.dayofweek.",
            "Implement EWMA by hand in a Python loop (y_t = αx_t + (1−α)y_{t−1}) and verify it matches ts.ewm(alpha=0.3).mean() to 1e-9 — then explain which one you would ship and why."
          ]
        }
      ],
      "check": [
        "Daily totals combine multiple time zones. What should be defined before resampling?",
        "The business day’s time zone",
        "The number of plot ticks",
        "The same instant may belong to different local dates. Convert timestamps to the reporting zone before grouping.",
        1
      ],
      "quiz": [
        "Time Series Basics",
        [
          "A join audit checks counts, unmatched keys and totals before downstream reports use merged records.",
          "A Boolean mask keeps rows where a condition is true. Sorting rearranges them by chosen keys.",
          "A time index organizes observations chronologically. Resampling aggregates them into regular intervals."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to pd.to_datetime and call it before binding df['date']. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to df.set_index and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Evaluate df.index.dayofweek before assigning df['dow']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Evaluate df.index.month before assigning df['month']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Audit a join before trusting revenue",
      "definition": "A join audit checks counts, unmatched keys and totals before downstream reports use merged records.",
      "blocks": [
        {
          "p": "Three orders totalling ₹450 meet a customer lookup. A duplicated customer key doubles two orders. A missing key silently drops another in an inner join. Check uniqueness, coverage and conservation separately because errors in opposite directions can cancel in the final sum."
        },
        {
          "flow": [
            [
              "Orders",
              "3 rows, ₹450"
            ],
            [
              "Validate",
              "One lookup per ID"
            ],
            [
              "Inspect",
              "One unmatched key"
            ],
            [
              "Reconcile",
              "3 rows, ₹450"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The two A orders amount to ₹300. Duplicating A adds ₹300, while deleting the unmatched B row removes ₹150. An inner join on the bad lookup would return ₹600. Detect the invalid key before selecting a repair."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "pandas"
        },
        {
          "code": "import pandas as pd\n# Orders table and a lookup table containing a duplicate key for 'A'\norders = pd.DataFrame({\"id\":[\"A\",\"A\",\"B\"], \"amount\":[100,200,150]})\nlookup = pd.DataFrame({\"id\":[\"A\",\"A\"], \"city\":[\"Goa\",\"Goa\"]})\n# Verify join keys have no nulls before merging\nassert orders.id.notna().all() and lookup.id.notna().all()\nprint(\"Bad inner total\", orders.merge(lookup, on=\"id\").amount.sum())\n# Deduplicate lookup table and enforce many-to-one left join with indicator\nclean = lookup.drop_duplicates()\nout = orders.merge(clean, how=\"left\", on=\"id\",\n                   validate=\"many_to_one\", indicator=True)\n# Identify unmatched order IDs and verify exact revenue preservation\nmissing = out.loc[out[\"_merge\"] == \"left_only\", \"id\"].tolist()\nassert len(out) == len(orders) and out.amount.sum() == orders.amount.sum()\nassert missing == [\"B\"]\nprint(\"Missing\", missing, \"total\", out.amount.sum())",
          "lang": "python",
          "label": "lab_pandas.py",
          "out": "Bad inner total 600\nMissing ['B'] total 450"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Only collapse exact duplicate records when their origin permits it. If A maps to two different cities, demand a time rule or reject the lookup. Also check missing keys explicitly because pandas can match null keys to each other. A successful cardinality check alone cannot establish complete coverage."
        },
        {
          "task": "Change the second city to Pune. Should drop_duplicates() let the merge pass?",
          "solution": "No. Two distinct rows with key A remain. The validation raises MergeError. Investigate the source or join to a dated dimension instead of arbitrarily keeping one."
        },
        {
          "bridge": "sql:2",
          "name": "Joins",
          "source": null
        },
        {
          "h": "Find the first invalid transformation"
        },
        {
          "p": "A teammate reports a tenfold jump in revenue. Capture row counts and totals before touching a plot. Validate the expected relationship inside the join so a future duplicate fails at the first broken boundary. Preserve unmatched IDs in a separate report."
        },
        {
          "code": "import pandas as pd\n# Orders table and versioned history table with multiple rows per ID\norders = pd.DataFrame({\"id\":[\"01\",\"02\",\"03\"],\"amount\":[20,10,40]})\nhistory = pd.DataFrame({\"id\":[\"01\",\"01\",\"02\"],\"version\":[1,2,1]})\n# Ensure (id, version) pairs are unique, then keep only the latest version per ID\nassert not history.duplicated([\"id\",\"version\"]).any()\nlatest = history.sort_values(\"version\").drop_duplicates(\"id\",keep=\"last\")\n# Left-join deduplicated history onto orders and report unmatched IDs + revenue\njoined = orders.merge(latest,how=\"left\",on=\"id\",validate=\"many_to_one\",indicator=True)\nprint(joined.loc[joined._merge==\"left_only\",\"id\"].tolist(),joined.amount.sum())\n# Confirm join did not inflate or drop any order revenue\nassert joined.amount.sum()==orders.amount.sum()",
          "label": "Find the first invalid transformation",
          "lang": "python",
          "verify": "run",
          "out": "['03'] 70"
        },
        {
          "task": "A revision arrived tomorrow. Is selecting the maximum version still valid?",
          "solution": "Filter to rows visible at decision time before version ranking. Exercise that boundary by appending a future update."
        }
      ],
      "mins": 24,
      "tags": [
        "Chapter lab",
        "Pandas",
        "cardinality",
        "reconciliation"
      ],
      "check": [
        "Which audit detects a customer with no matching record after a left join?",
        "Inspect left_only rows",
        "Check only whether the total changed",
        "A left join preserves unmatched revenue. The indicator exposes missing lookup coverage.",
        1
      ],
      "quiz": [
        "Two orders match three revisions each. How many rows does the unfiltered inner join emit?",
        [
          "Two.",
          "Six.",
          "Three."
        ],
        1
      ],
      "transfer": [
        "One key appears twice in the left table and three times in the right. How many rows for that key after an inner merge?",
        "Each left record pairs with every matching right record.",
        6.0,
        "2 × 3 = 6. Use validate=\"many_to_one\" when the right side is a dimension table. Inspect duplicates before choosing a winner."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to pd.DataFrame and call it before binding orders. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding lookup. Check the returned type. A function that mutates in place may return None.",
          "5": "The invariant is orders.id.notna().all() and lookup.id.notna().all(). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Evaluate the arguments to lookup.drop_duplicates and call it before binding clean. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to orders.merge and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to out.loc[out['_merge'] == 'left_only', 'id'].tolist and call it before binding missing. Check the returned type. A function that mutates in place may return None.",
          "13": "The invariant is len(out) == len(orders) and out.amount.sum() == orders.amount.s…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "14": "The invariant is missing == ['B']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    }
  ]
});
