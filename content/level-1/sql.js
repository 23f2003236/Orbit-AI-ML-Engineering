registerChapter({
  "id": "sql",
  "icon": "🗄️",
  "level": "L1",
  "name": "SQL & Databases",
  "desc": "Data lives in databases — SQL is the fastest way to stand out in data + AI interviews.",
  "intro": [
    "A table represents one kind of record. Its grain is what one row means. If an order has three items, joining that order to its items creates three rows. Summing the repeated order total triples revenue.",
    "Write what one row means before and after a join. Count rows and distinct IDs at both steps.",
    "SELECT COUNT(*), COUNT(DISTINCT id) FROM orders"
  ],
  "synopsis": "Query and combine data with joins, window functions and indexes.",
  "project": {
    "title": "Clean a support queue",
    "tags": "Python · CSV · SQLite",
    "brief": "A help desk receives repeated CSV exports. Produce one record per ticket, a rejection report and a queue summary that can be rebuilt without double counting. Use the embedded CSV as your first input. First valid row wins for an identical repeat. A conflicting repeat needs review.",
    "steps": [
      "Read the CSV as text and preserve IDs such as 001. Reject missing IDs, unknown queues, negative minutes and non-integer durations.",
      "Insert accepted rows into a table with a primary key. Distinguish an exact repeat from conflicting values for an existing ID. Replay the file twice.",
      "Group by queue, count tickets and sum waiting minutes. Reconcile accepted, repeated and rejected rows against input length."
    ],
    "give": "Submit a CLI accepting a CSV path, a clean SQLite database, a rejection CSV with line numbers and a test for replay. Include a README showing one command and the expected queue totals.",
    "review": "During review, explain why copying the previous summary and adding the new export would overcount. For a harder case, handle a corrected duration using revision timestamps and a deterministic tie rule.",
    "code": "# Import CSV, StringIO, and sqlite3 to ingest and validate ticket batches\nimport csv, io, sqlite3\n# Sample CSV stream with duplicates, negative duration, conflicting duplicate, and bad integer\nsource = \"\"\"id,queue,minutes\n001,billing,10\n002,tech,15\n001,billing,10\n003,tech,-1\n004,billing,7\n002,tech,20\n005,tech,unknown\n\"\"\"\n# Initialize an in-memory SQLite table keyed by ticket id\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE tickets(id TEXT PRIMARY KEY, queue TEXT, mins INTEGER)\")\n# Parse CSV lines transactionally, separating inserts, exact duplicates, and conflicts\ndef ingest(text):\n    added = duplicates = 0\n    rejects = []\n    with db:\n        for i,r in enumerate(csv.DictReader(io.StringIO(text)),2):\n            key,q = r[\"id\"].strip(),r[\"queue\"]\n            # Validate integer minutes, non-empty id, allowed queue, and non-negative duration\n            try:\n                minutes = int(r[\"minutes\"])\n                if not key or q not in {\"billing\",\"tech\"} or minutes<0:\n                    raise ValueError()\n            except ValueError:\n                rejects.append((i,\"invalid\"))\n                continue\n            # Check whether this ticket id already exists to enforce idempotent ingestion\n            prior = db.execute(\"SELECT queue,mins FROM tickets WHERE id=?\", (key,)).fetchone()\n            if prior is None:\n                db.execute(\"INSERT INTO tickets VALUES (?,?,?)\",(key,q,minutes))\n                added += 1\n            elif prior==(q,minutes):\n                duplicates += 1\n            else:\n                rejects.append((i,\"conflict\"))\n    return added,duplicates,rejects\n\n# Aggregate accepted ticket count and total minutes per queue\ndef totals():\n    return db.execute(\"SELECT queue,count(*),sum(mins) FROM tickets GROUP BY queue ORDER BY queue\").fetchall()\n\n# Verify first ingest results, idempotency on replay, and queue summary totals\nfirst = ingest(source)\nbefore = totals()\nsecond = ingest(source)\nassert first[:2]==(3,1) and len(first[2])==3\nassert second[:2]==(0,4) and totals()==before\nassert before==[(\"billing\",2,17),(\"tech\",1,15)]\nprint(first)\nprint(before)",
    "out": "(3, 1, [(5, 'invalid'), (7, 'conflict'), (8, 'invalid')])\n[('billing', 2, 17), ('tech', 1, 15)]"
  },
  "lessons": [
    {
      "title": "SELECT Basics",
      "definition": "SELECT describes which values to return from a relation. Each result row follows the selected expressions.",
      "mins": 20,
      "tags": [
        "SELECT",
        "FROM",
        "DISTINCT",
        "SQLite"
      ],
      "blocks": [
        {
          "p": "SQL is the language of data — and the #2 most-tested skill in AI/data interviews after Python. This chapter runs entirely on <b>SQLite</b> (zero-config, single file, ships everywhere) with notes where MySQL/PostgreSQL differ. Everything here is ANSI SQL, portable to any RDBMS."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Setup on Windows — two minutes"
        },
        {
          "code": "\n# Install the SQLite CLI and DB Browser GUI via winget\nwinget install -e --id SQLite.SQLite\nwinget install -e --id DBBrowserForSQLite.DBBrowserForSQLite\n# Verify sqlite3 is available on PATH\nsqlite3 --version\n",
          "lang": "powershell",
          "label": "install the CLI + a GUI browser"
        },
        {
          "code": "-- schema.sql — the mini-company we use across this chapter\n-- Define the employees table with primary key, department FK, salary, and hire date\nCREATE TABLE employees (\n    id          INTEGER PRIMARY KEY,\n    name        TEXT NOT NULL,\n    dept_id     INTEGER,\n    salary      REAL,\n    hired_on    DATE\n);\n-- Define the lookup table of departments and office cities\nCREATE TABLE departments (\n    id      INTEGER PRIMARY KEY,\n    name    TEXT NOT NULL,\n    city    TEXT\n);\n-- Define projects linked back to employee owners via emp_id\nCREATE TABLE projects (\n    id         INTEGER PRIMARY KEY,\n    emp_id     INTEGER,        -- who owns it (FK → employees)\n    title      TEXT,\n    budget     REAL\n);\n-- demo data (run once)\n-- Seed three departments and four employees (including Meera with NULL dept_id)\nINSERT INTO departments VALUES (1,'AI','Bengaluru'),(2,'Data','Pune'),(3,'Sales','Delhi');\nINSERT INTO employees VALUES\n (1,'Aarav',1,95000,'2024-03-01'),\n (2,'Diya', 1,72000,'2025-06-15'),\n (3,'Kabir',2,65000,'2023-11-20'),\n (4,'Meera',NULL,58000,'2026-01-05');\n-- Seed three sample projects owned by Aarav and Kabir\nINSERT INTO projects VALUES\n (101,1,'RAG bot',150000),\n (102,1,'Vision QC',90000),\n (103,3,'CRM cleanup',40000);",
          "lang": "sql",
          "label": "create the practice database"
        },
        {
          "code": "\n# Execute schema.sql into a new company.db database, then open the interactive shell\nsqlite3 company.db \".read schema.sql\"\nsqlite3 company.db\n",
          "lang": "powershell",
          "label": "load it and open the shell"
        },
        {
          "note": {
            "t": "info",
            "title": "Why SQLite for learning",
            "text": "One file, no server, no users — perfect for practice and demos. MySQL/PostgreSQL add users, networking and admin (Level-6 deployment territory). The query language is 95% identical; <code>DB Browser for SQLite</code> lets you see tables visually while learning."
          }
        },
        {
          "h": "Your first queries"
        },
        {
          "code": "-- everything from a table\nSELECT * FROM employees;\n\n-- specific columns (never SELECT * in real apps)\nSELECT name, salary FROM employees;\n\n-- rename a column with AS (alias)\n-- Compute annualized compensation using a column expression alias\nSELECT name AS employee_name, salary * 12 AS annual_ctc\nFROM employees;\n\n-- unique values only\nSELECT DISTINCT dept_id FROM employees;\n\n-- limit rows\n-- Skip the first row and return the next two rows for pagination\nSELECT * FROM employees LIMIT 2 OFFSET 1;   -- rows 2-3 (pagination primitive)\n",
          "lang": "sql",
          "label": "SELECT — read rows"
        },
        {
          "note": {
            "t": "tip",
            "title": "Semicolons and comments",
            "text": "Every statement ends with <code>;</code>. Comments are <code>--</code> to end of line or <code>/* … */</code> blocks. Keywords are case-insensitive but the convention is UPPERCASE keywords, lowercase identifiers — instant readability."
          }
        },
        {
          "h": "How a query actually executes"
        },
        {
          "fig": {
            "t": "The SELECT pipeline",
            "cap": "Claudes of clauses execute in a fixed order — understanding it explains 80% of SQL errors.",
            "svg": "<svg viewBox=\"0 0 860 190\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"25\" y=\"70\" width=\"110\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"80.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FROM</text><text x=\"80.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">which tables</text><line x1=\"138\" y1=\"95\" x2=\"163\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"168\" y=\"70\" width=\"110\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"223.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">JOIN</text><text x=\"223.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">combine rows</text><line x1=\"281\" y1=\"95\" x2=\"306\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"311\" y=\"70\" width=\"110\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"366.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">WHERE</text><text x=\"366.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">filter rows</text><line x1=\"424\" y1=\"95\" x2=\"449\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"454\" y=\"70\" width=\"115\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"511.5\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GROUP BY</text><text x=\"511.5\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">collapse rows</text><line x1=\"572\" y1=\"95\" x2=\"597\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"602\" y=\"70\" width=\"110\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"657.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">HAVING</text><text x=\"657.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">filter groups</text><line x1=\"715\" y1=\"95\" x2=\"740\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"745\" y=\"70\" width=\"105\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"797.5\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SELECT</text><text x=\"797.5\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">project cols</text><text x=\"430\" y=\"160\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">…then ORDER BY (sort) and LIMIT (cut) — and note: SELECT runs LATE, so its aliases can't be used in WHERE</text></svg>"
          }
        },
        {
          "iq": [
            {
              "q": "Why is `SELECT *` discouraged in application code?",
              "a": "It couples code to table layout, drags unneeded columns over the wire, and breaks when columns change. SELECT explicit columns — * is for exploration only."
            },
            {
              "q": "What does LIMIT/OFFSET give you and what's the cost?",
              "a": "Pagination: skip N rows, take M. Cost: the engine still computes/skips N rows, so deep pages get slow — real systems use keyset pagination (WHERE id > last_seen)."
            }
          ]
        },
        {
          "hw": [
            "Create company.db, load the demo, and answer with single queries: full employees table, name + monthly salary (salary/12), and distinct cities from departments."
          ]
        }
      ],
      "check": [
        "How do COUNT(price) and COUNT(*) differ on a row with NULL price?",
        "Only COUNT(*) counts it",
        "Both count it",
        "COUNT(expression) ignores NULL results. This changes the denominator of completeness checks.",
        1
      ],
      "quiz": [
        "SELECT Basics",
        [
          "SELECT describes which values to return from a relation. Each result row follows the selected expressions.",
          "A join combines matching rows from two relations. Multiple matches create multiple result rows.",
          "A window function computes across related rows while retaining each individual row."
        ],
        0
      ],
      "workshop": {
        "block": 8,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Filtering & Sorting",
      "definition": "WHERE removes rows that fail a condition. ORDER BY specifies the order of the remaining results.",
      "mins": 18,
      "tags": [
        "WHERE",
        "operators",
        "LIKE",
        "ORDER BY",
        "NULL"
      ],
      "blocks": [
        {
          "p": "WHERE picks rows; ORDER BY sorts them. Sounds trivial — until NULL behaviour and operator precedence bite you in an interview. This topic drills exactly those edge cases."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "WHERE — the filter clauses"
        },
        {
          "code": "-- comparison\nSELECT * FROM employees WHERE salary > 60000;\n\n-- AND / OR / NOT — parentheses when mixing!\n-- Combine AND with parenthesized OR so precedence stays explicit\nSELECT * FROM employees\nWHERE dept_id = 1 AND (salary > 70000 OR hired_on > '2025-01-01');\n\n-- IN = membership, cleaner than chained ORs\nSELECT * FROM employees WHERE dept_id IN (1, 2);\n\n-- BETWEEN = inclusive range\nSELECT * FROM employees WHERE salary BETWEEN 60000 AND 90000;\n\n-- LIKE = pattern match (% = any run, _ = one char)\n-- Match names starting with 'A' or having 'a' as the second character\nSELECT * FROM employees WHERE name LIKE 'A%';      -- starts with A\nSELECT * FROM employees WHERE name LIKE '_a%';     -- second letter a\n",
          "lang": "sql",
          "label": "the operator toolbox"
        },
        {
          "h": "NULL — the special nothing"
        },
        {
          "code": "-- WRONG: returns NO rows (NULL never equals anything, even NULL)\nSELECT * FROM employees WHERE dept_id = NULL;\n\n-- RIGHT: IS NULL / IS NOT NULL\n-- Use IS NULL / IS NOT NULL predicates to test for missing values\nSELECT * FROM employees WHERE dept_id IS NULL;        -- Meera\nSELECT * FROM employees WHERE dept_id IS NOT NULL;\n\n-- NULL in logic: comparisons with NULL yield UNKNOWN (treated as false)\n-- Explicitly include dept_id IS NULL so unassigned employees are not dropped\nSELECT name, dept_id, salary\nFROM employees\nWHERE dept_id IS NULL OR salary < 60000;\n",
          "lang": "sql",
          "label": "NULL is not a value — it's the absence of one"
        },
        {
          "note": {
            "t": "danger",
            "title": "The NULL interview trap",
            "text": "<code>NULL = NULL</code> is <b>UNKNOWN</b>, not true — that's why <code>WHERE x = NULL</code> silently returns nothing, and why <code>COUNT(column)</code> skips NULLs while <code>COUNT(*)</code> doesn't. Three-line answer, asked constantly."
          }
        },
        {
          "h": "ORDER BY — sorting"
        },
        {
          "code": "-- Sort ascending by department, then descending by salary within each department\nSELECT name, dept_id, salary\nFROM employees\nORDER BY dept_id ASC, salary DESC;      -- dept up, salary down inside each dept\n\n-- Push NULL salaries to the end in engines supporting NULLS LAST\nORDER BY salary DESC NULLS LAST;        -- Postgres/Oracle form (SQLite: NULLs sort first on DESC? check engine)\n\n-- Compute a derived after_tax column, sort descending, and keep the top 3 rows\nSELECT name, salary * 0.9 AS after_tax\nFROM employees\nORDER BY after_tax DESC\nLIMIT 3;                                -- TOP-3 pattern you will reuse forever\n",
          "lang": "sql",
          "label": "multi-column, direction, expression"
        },
        {
          "table": {
            "head": [
              "Pattern",
              "SQL",
              "Gotcha"
            ],
            "rows": [
              [
                "Top-N",
                "<code>ORDER BY x DESC LIMIT n</code>",
                "ties are cut arbitrarily — think about tie-breaking"
              ],
              [
                "Pagination",
                "<code>LIMIT m OFFSET n</code>",
                "deep offsets get slow; use keyset in production"
              ],
              [
                "Case-insensitive match",
                "<code>LIKE</code> + <code>LOWER()</code> or <code>COLLATE NOCASE</code>",
                "engine-dependent defaults"
              ],
              [
                "NULL ordering",
                "engine-specific",
                "explicit IS NULL handling beats surprises"
              ]
            ]
          }
        },
        {
          "iq": [
            {
              "q": "Why does `WHERE salary = NULL` return nothing?",
              "a": "NULL means 'unknown/missing', and any comparison with unknown is UNKNOWN, which WHERE treats as false. Test presence with IS NULL / IS NOT NULL."
            },
            {
              "q": "How do you get the second-highest salary — and why is it tricky?",
              "a": "SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees) — the trick is handling duplicates: DISTINCT inside, or window functions (DENSE_RANK) for clean tie logic."
            }
          ]
        },
        {
          "hw": [
            "Five queries: employees in dept 1 earning > 70k; names starting with A–K; hired in 2025 ordered by date desc; employees with no dept; top-2 salaries with tie-breaking."
          ]
        }
      ],
      "check": [
        "Fetch the first ten rows by score. Scores tie at position ten. How do you make the result repeatable?",
        "Add a unique secondary ordering key",
        "Increase the limit to eleven",
        "Ordering by score alone leaves peers unspecified. A unique tie breaker fixes their order.",
        1
      ],
      "quiz": [
        "Filtering & Sorting",
        [
          "WHERE removes rows that fail a condition. ORDER BY specifies the order of the remaining results.",
          "Normalization separates facts by dependency so updating one fact requires fewer duplicated changes.",
          "A point-in-time join uses only information available when each prediction would have been made."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Joins",
      "definition": "A join combines matching rows from two relations. Multiple matches create multiple result rows.",
      "mins": 22,
      "tags": [
        "INNER",
        "LEFT",
        "RIGHT",
        "FULL",
        "self join"
      ],
      "blocks": [
        {
          "p": "Joins combine tables through keys — the moment SQL becomes relational. Interviews test whether you know exactly which rows survive each join type, and whether you can spot the <b>row-multiplication</b> bug (the classic 'my counts doubled' disaster)."
        },
        {
          "fig": {
            "t": "The join family — which rows survive",
            "cap": "Colours mark origin: green = left table, orange = right table, red = NULL-padded.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"180\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">INNER</text><text x=\"130.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">only matching rows</text><rect x=\"280\" y=\"40\" width=\"180\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"370.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">LEFT</text><text x=\"370.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">all left + matches</text><rect x=\"520\" y=\"40\" width=\"180\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"610.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RIGHT</text><text x=\"610.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">all right + matches</text><rect x=\"40\" y=\"110\" width=\"180\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FULL</text><text x=\"130.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">everything, NULL-filled</text><rect x=\"280\" y=\"110\" width=\"180\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"370.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CROSS</text><text x=\"370.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">every combination</text><rect x=\"520\" y=\"110\" width=\"180\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"610.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SELF</text><text x=\"610.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">table joined with itself</text><rect x=\"40\" y=\"190\" width=\"660\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"370.0\" y=\"222.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">employees LEFT JOIN departments</text><text x=\"370.0\" y=\"240.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Aarav→AI · Diya→AI · Kabir→Data · Meera→NULL (no dept)</text><text x=\"430\" y=\"283\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">INNER drops Meera · LEFT keeps her with NULL dept columns · CROSS gives 4×3 = 12 rows</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "INNER JOIN — the intersection"
        },
        {
          "code": "-- Join employees with departments, keeping only rows with a matching dept_id\nSELECT e.name, d.name AS dept, e.salary\nFROM employees e\nINNER JOIN departments d ON e.dept_id = d.id;\n\n-- result: Aarav AI 95000 · Diya AI 72000 · Kabir Data 65000\n-- NOTE: Meera is GONE — no matching department. Understand this by heart.\n",
          "lang": "sql",
          "label": "match rows through keys"
        },
        {
          "note": {
            "t": "tip",
            "title": "Aliases are mandatory style",
            "text": "<code>FROM employees e</code> then <code>e.name</code> — short, unambiguous, and the only sane way to write multi-table queries. Unqualified ambiguous columns (both tables have <code>name</code>!) are a classic error."
          }
        },
        {
          "h": "LEFT JOIN — keep the left side"
        },
        {
          "code": "-- Preserve every employee row even when dept_id is NULL or unmatched\nSELECT e.name, d.name AS dept\nFROM employees e\nLEFT JOIN departments d ON e.dept_id = d.id;\n\n-- Aarav AI · Diya AI · Kabir Data · Meera NULL  ← Meera survives!\n-- The killer pattern: find employees with NO department\n-- Anti-join: filter for NULL on the right-hand primary key to isolate orphans\nSELECT e.name\nFROM employees e\nLEFT JOIN departments d ON e.dept_id = d.id\nWHERE d.id IS NULL;\n",
          "lang": "sql",
          "label": "all employees, even dept-less ones"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The row-multiplication bug — know it before it costs you"
        },
        {
          "code": "-- employee 1 (Aarav) owns TWO projects:\n-- Demonstrate row multiplication when joining one employee to multiple projects\nSELECT e.name, p.title FROM employees e\nINNER JOIN projects p ON e.emp_id  = p.emp_id;   -- wait: p.emp_id → employees.id\n-- (join key: projects.emp_id references employees.id)\n\n-- SELECT COUNT(*) FROM employees e JOIN projects p ON p.emp_id = e.id;\n-- → 3 rows, NOT 3 employees! Aarav appears twice.\n-- Fix for counting entities: COUNT(DISTINCT e.id)\n",
          "lang": "sql",
          "label": "one-to-many joins multiply rows"
        },
        {
          "note": {
            "t": "danger",
            "title": "Aggregates after joins",
            "text": "After a one-to-many join, <code>COUNT(*)</code> counts <i>join rows</i>, not entities. The fix is <code>COUNT(DISTINCT e.id)</code> — or aggregate in a subquery first. This bug ships to production weekly; interviewers love it."
          }
        },
        {
          "h": "SELF JOIN — same table, two roles"
        },
        {
          "code": "-- employees who earn more than a colleague in the same department\n-- Self-join employees under aliases a and b on matching dept_id\nSELECT a.name AS earner, b.name AS colleague, a.salary, b.salary\nFROM employees a\nJOIN employees b\n  -- Keep only pairs where earner a makes strictly more than 2x colleague b\n  ON a.dept_id = b.dept_id\n AND a.salary > b.salary * 2;\n",
          "lang": "sql",
          "label": "org chart / referrals"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Join mechanics — nested loop vs hash"
        },
        {
          "code": "-- Ask SQLite to display the index/scan strategy chosen for the join query\nEXPLAIN QUERY PLAN\nSELECT e.name, d.name\nFROM employees e JOIN departments d ON e.dept_id = d.id;\n",
          "lang": "sql",
          "label": "see the plan (SQLite)"
        },
        {
          "list": [
            "<b>Nested loop join</b> — for each left row, probe the right (with an index: fast).",
            "<b>Hash join</b> — build a hash table on the smaller side, stream the bigger through it. What dict-lookup O(1) does for Python, hash joins do for SQL.",
            "That's WHY join keys want indexes — the topic Indexes & Speed goes deep."
          ]
        },
        {
          "iq": [
            {
              "q": "INNER vs LEFT — decide by asking what question?",
              "a": "'Do unmatched rows matter?' If yes (find dept-less employees, keep all customers with zero orders) → LEFT + IS NULL filter. If you only want matches → INNER. INNER is just LEFT minus the unmatched side."
            },
            {
              "q": "Why does COUNT(*) double after adding a join?",
              "a": "The join is one-to-many: each employee row duplicated per matching project row. Count entities with COUNT(DISTINCT e.id) or aggregate the many-side in a subquery/CTE first."
            },
            {
              "q": "What's the join order strategy in a 3-table query?",
              "a": "Filter first (WHERE/CTEs shrink rows), then join smallest-but-selective tables early. Engines optimise, but readable SQL written this way also plans better — and your teammates can read it."
            }
          ]
        },
        {
          "hw": [
            "Write all four join types on employees↔departments; verify row counts (3/4/3/4) and explain each difference in a comment. Then find every employee's project count with DISTINCT handling."
          ]
        }
      ],
      "check": [
        "Keep all customers even if they have no paid orders. Where does the paid condition belong in a LEFT JOIN?",
        "In ON",
        "In WHERE on the right-side status",
        "A WHERE equality removes the NULL-extended unmatched rows. ON restricts which orders qualify before that extension.",
        1
      ],
      "quiz": [
        "Joins",
        [
          "An index is an extra lookup structure that can speed reads at the cost of storage and writes.",
          "A document database stores nested records. Design document boundaries around access and update patterns.",
          "A join combines matching rows from two relations. Multiple matches create multiple result rows."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {}
      }
    },
    {
      "title": "GROUP BY & HAVING",
      "definition": "GROUP BY collects rows sharing keys. HAVING filters groups after aggregation.",
      "mins": 18,
      "tags": [
        "aggregates",
        "GROUP BY",
        "HAVING",
        "string_agg"
      ],
      "blocks": [
        {
          "p": "GROUP BY collapses rows into groups; aggregates summarise each group to one row. WHERE filters <i>rows before</i> grouping; HAVING filters <i>groups after</i>. That one sentence is the topic — everything else is practice."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The five aggregates"
        },
        {
          "code": "-- Compute overall row count plus mean, min, and max salary across employees\nSELECT COUNT(*)                AS headcount,\n       AVG(salary)             AS avg_salary,\n       MIN(salary)             AS lowest,\n       MAX(salary)             AS highest\nFROM employees;\n\n-- COUNT nuances (the interview favourite):\n-- Contrast COUNT(*) with COUNT(col) and COUNT(DISTINCT col) when NULLs exist\nSELECT COUNT(*)          AS all_rows,     -- counts every row\n       COUNT(dept_id)    AS with_dept,    -- skips NULLs! (Meera excluded)\n       COUNT(DISTINCT dept_id) AS depts   -- distinct non-null values\nFROM employees;\n-- → 4 · 3 · 2\n",
          "lang": "sql",
          "label": "COUNT · SUM · AVG · MIN · MAX"
        },
        {
          "h": "GROUP BY — one row per group"
        },
        {
          "code": "-- Left-join departments to employees so empty departments stay in the summary\nSELECT d.name AS dept,\n       COUNT(e.id)           AS headcount,\n       AVG(e.salary)         AS avg_salary\nFROM departments d\n-- Aggregate headcount and mean salary per department name\nLEFT JOIN employees e ON e.dept_id = d.id\nGROUP BY d.name;\n\n-- AI    2  83500\n-- Data  1  65000\n-- Sales 0  NULL   ← LEFT JOIN keeps dept-less groups (COALESCE fixes the display)\n",
          "lang": "sql",
          "label": "collapse + summarise"
        },
        {
          "note": {
            "t": "tip",
            "title": "COALESCE — the NULL-presenter",
            "text": "<code>COALESCE(AVG(e.salary), 0)</code> shows 0 instead of NULL for empty groups. Presentation belongs in the query — the 'NULL cell in the report' ticket is avoidable in one line."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "WHERE vs HAVING — the execution-order rule"
        },
        {
          "code": "-- Join employees with departments and filter individual rows before grouping\nSELECT d.name, AVG(e.salary) AS avg_salary, COUNT(*) AS n\nFROM employees e\nJOIN departments d ON e.dept_id = d.id\nWHERE e.salary > 50000              -- 1. drop low earners (ROWS)\n-- Group remaining rows by department, then filter aggregates with HAVING\nGROUP BY d.name\nHAVING COUNT(*) >= 2                -- 2. keep only big groups (GROUPS)\n   AND AVG(e.salary) > 60000        -- 3. …that also pay well\nORDER BY avg_salary DESC;\n",
          "lang": "sql",
          "label": "filter rows first, filter groups after"
        },
        {
          "fig": {
            "t": "WHERE → GROUP BY → HAVING",
            "cap": "Rows go in, groups come out, group-filter applies at the end. WHERE can't see aggregates — that's HAVING's whole job.",
            "svg": "<svg viewBox=\"0 0 860 200\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"70\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"135.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">WHERE</text><text x=\"135.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">filters ROWS (pre-group)</text><line x1=\"235\" y1=\"100\" x2=\"275\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"280\" y=\"70\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"375.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GROUP BY</text><text x=\"375.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">rows → groups</text><line x1=\"475\" y1=\"100\" x2=\"515\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"520\" y=\"70\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"615.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">HAVING</text><text x=\"615.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">filters GROUPS (post-aggregate)</text><rect x=\"360\" y=\"160\" width=\"190\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"455.0\" y=\"174.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">error: AVG() in WHERE</text><text x=\"455.0\" y=\"192.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">aggregates don't exist yet there</text><text x=\"430\" y=\"188\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">SELECT runs after HAVING → its aliases ARE usable in HAVING in most engines… but not in WHERE</text></svg>"
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Group-aware string building & the strict-mode trap"
        },
        {
          "code": "-- Concatenate all employee names within each department into a comma-separated list\nSELECT d.name,\n       GROUP_CONCAT(e.name, ', ') AS team      -- 'Aarav, Diya'\nFROM departments d\nJOIN employees e ON e.dept_id = d.id\nGROUP BY d.name;\n\n-- THE classic error (MySQL ONLY_FULL_GROUP_BY / Postgres strict):\n-- SELECT name, dept_id, COUNT(*) FROM employees GROUP BY dept_id;\n-- → which `name`? each group has many — engines refuse undefined picks.\n-- Fix: name must be in GROUP BY or wrapped in an aggregate.\n",
          "lang": "sql",
          "label": "SQLite: GROUP_CONCAT · Postgres: STRING_AGG"
        },
        {
          "iq": [
            {
              "q": "Why can't WHERE use AVG() but HAVING can?",
              "a": "WHERE runs before grouping, when rows still exist individually — aggregates aren't computed yet. HAVING runs after groups exist, so it can filter on their aggregates. It's execution order, not engine choice."
            },
            {
              "q": "COUNT(*) vs COUNT(column) vs COUNT(DISTINCT col)?",
              "a": "* counts rows including all-NULL; column counts non-NULL values only; DISTINCT col counts unique non-NULL values. The NULL-skipping difference is the interview's favourite detail."
            },
            {
              "q": "What does GROUP_CONCAT / STRING_AGG enable in reports?",
              "a": "Turning the many-side of a one-to-many join into a readable list per group — 'team members', 'tags per product' — avoiding N+1 application queries."
            }
          ]
        },
        {
          "hw": [
            "Per-department headcount, avg salary (COALESCE'd), and comma-joined member names — with a HAVING that keeps only departments averaging > 60k, plus a comment explaining why each filter lives where it does."
          ]
        }
      ],
      "check": [
        "Keep categories with at least ten sales. Which clause tests the group count?",
        "HAVING",
        "WHERE",
        "WHERE chooses input rows. HAVING filters the groups produced after aggregation.",
        1
      ],
      "quiz": [
        "GROUP BY & HAVING",
        [
          "An index is an extra lookup structure that can speed reads at the cost of storage and writes.",
          "WHERE removes rows that fail a condition. ORDER BY specifies the order of the remaining results.",
          "GROUP BY collects rows sharing keys. HAVING filters groups after aggregation."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 9,
        "guide": {}
      }
    },
    {
      "title": "Subqueries & CTEs",
      "definition": "A subquery supplies an intermediate result. A common table expression gives that result a readable name.",
      "mins": 20,
      "tags": [
        "subqueries",
        "EXISTS",
        "CTE",
        "WITH",
        "recursive"
      ],
      "blocks": [
        {
          "p": "A subquery is a query inside a query; a CTE (<code>WITH</code>) is a named, reusable subquery. Modern SQL strongly prefers CTEs — they read top-down like the logic they express. By the end you can write the classic interview chain: filter → aggregate → rank, each step named."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Subqueries by position"
        },
        {
          "code": "-- scalar subquery: one value (compare against)\nSELECT name, salary FROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);\n\n-- list subquery: use with IN\nSELECT name FROM employees\nWHERE dept_id IN (SELECT id FROM departments WHERE city = 'Bengaluru');\n\n-- correlated EXISTS: often the FASTEST and clearest negation\nSELECT d.name FROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.id);\n-- Sales — the empty-department check, no join gymnastics needed\n",
          "lang": "sql",
          "label": "scalar · list · EXISTS"
        },
        {
          "note": {
            "t": "tip",
            "title": "NOT IN has a NULL landmine",
            "text": "<code>WHERE id NOT IN (SELECT dept_id …)</code> returns NOTHING if the subquery yields any NULL (NULL comparison poisons the whole NOT IN). The senior answer: use <code>NOT EXISTS</code> — immune to NULLs and index-friendly."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "CTEs — the modern style"
        },
        {
          "code": "-- Build a two-stage CTE pipeline: first filter high earners, then aggregate by dept\nWITH high_earners AS (            -- step 1: name it, read it\n    SELECT id, name, salary, dept_id\n    FROM employees\n    WHERE salary > 60000\n),\n-- Summarize counts and average salary per department from the filtered CTE\ndept_stats AS (                   -- step 2: build on step 1\n    SELECT dept_id, COUNT(*) AS n, AVG(salary) AS avg_sal\n    FROM high_earners\n    GROUP BY dept_id\n)\n-- Join department names onto the aggregated CTE results and sort highest first\nSELECT d.name, ds.n, ds.avg_sal   -- step 3: final query reads like English\nFROM dept_stats ds\nJOIN departments d ON d.id = ds.dept_id\nORDER BY ds.avg_sal DESC;\n",
          "lang": "sql",
          "label": "WITH — readable pipelines"
        },
        {
          "fig": {
            "t": "Why CTEs read better",
            "cap": "The query becomes a top-down recipe instead of nested soup.",
            "svg": "<svg viewBox=\"0 0 860 170\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"55\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"160.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">WITH step_1 AS (…)</text><text x=\"160.0\" y=\"98.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">filter — the narrowest CTE first</text><line x1=\"285\" y1=\"83\" x2=\"315\" y2=\"83\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"320\" y=\"55\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"440.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">step_2 AS (FROM step_1)</text><text x=\"440.0\" y=\"98.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">aggregate</text><line x1=\"565\" y1=\"83\" x2=\"595\" y2=\"83\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"600\" y=\"55\" width=\"230\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">final SELECT</text><text x=\"715.0\" y=\"98.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">join + present</text><text x=\"430\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">each CTE = one idea · nested subqueries nest right-to-left and read backwards</text></svg>"
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Recursive CTE — walk a hierarchy"
        },
        {
          "code": "-- Traverse hierarchical links iteratively starting from root employee id=1\nWITH RECURSIVE chain AS (\n    SELECT id, name, 1 AS depth            -- anchor: the root\n    FROM employees WHERE id = 1\n    UNION ALL\n    -- Recursive term joins child rows and increments depth until no matches remain\n    SELECT e.id, e.name, c.depth + 1       -- step: join child rows\n    FROM employees e\n    JOIN chain c ON e.dept_id = c.id       -- (toy: dept hierarchy via id)\n)\nSELECT * FROM chain;\n-- engines iterate the step until no new rows — that's the 'recursive' part\n",
          "lang": "sql",
          "label": "org-chart / category-tree traversal"
        },
        {
          "table": {
            "head": [
              "Need",
              "Tool",
              "Why"
            ],
            "rows": [
              [
                "Compare against a computed value",
                "scalar subquery",
                "clean, one value"
              ],
              [
                "Filter against a set",
                "<code>IN</code> / <code>EXISTS</code>",
                "EXISTS handles NULLs correctly"
              ],
              [
                "Multi-step pipelines",
                "<b>CTEs</b>",
                "named steps, reusable, testable"
              ],
              [
                "Same CTE used twice",
                "<code>WITH … AS MATERIALIZED</code> / recompute",
                "engine-dependent; measure"
              ],
              [
                "Hierarchies / sequences",
                "<b>recursive CTE</b>",
                "iterate until done"
              ]
            ]
          }
        },
        {
          "iq": [
            {
              "q": "CTE vs subquery — when is which right?",
              "a": "Same result; CTEs win for multi-step logic, reuse and readability — modern optimisers inline them anyway. Deeply nested single-purpose subqueries are fine; the anti-pattern is 5-level nested soup that only the author can read."
            },
            {
              "q": "Why is NOT EXISTS preferred over NOT IN?",
              "a": "NOT IN returns an empty result if the subquery produces a single NULL (three-valued logic), and it can be slow without indexes. NOT EXISTS is NULL-safe and short-circuits on the first match."
            },
            {
              "q": "How does a recursive CTE terminate?",
              "a": "The engine repeats the recursive step over the previous iteration's rows; it stops when a pass adds no new rows. A cycle in your data = infinite recursion unless you bound depth or dedupe visited rows."
            }
          ]
        },
        {
          "hw": [
            "Rewrite the chapter's earlier GROUP BY query as a 3-CTE pipeline (filter → aggregate → present); then find employees earning above their department's average using one correlated subquery and once with a CTE join — compare readability."
          ]
        }
      ],
      "check": [
        "A subquery used by NOT IN returns a NULL. Which alternative can express absence by equality more reliably?",
        "Correlated NOT EXISTS",
        "Adding DISTINCT to the subquery",
        "A NULL can make NOT IN unknown for unmatched values. NOT EXISTS asks if any matching row exists.",
        0
      ],
      "quiz": [
        "Subqueries & CTEs",
        [
          "A subquery supplies an intermediate result. A common table expression gives that result a readable name.",
          "SELECT describes which values to return from a relation. Each result row follows the selected expressions.",
          "A point-in-time join uses only information available when each prediction would have been made."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Window Functions",
      "definition": "A window function computes across related rows while retaining each individual row.",
      "mins": 37,
      "tags": [
        "OVER",
        "PARTITION BY",
        "ROW_NUMBER",
        "LAG",
        "running totals"
      ],
      "blocks": [
        {
          "p": "Window functions aggregate <b>without collapsing rows</b> — every row keeps its identity while gaining a computed value from its 'window' (partition). They answer the questions GROUP BY can't: ranking inside groups, running totals, comparing to the previous row. The single biggest step-up in SQL interviews."
        },
        {
          "fig": {
            "t": "GROUP BY vs window — same data, different shapes",
            "cap": "Aggregation shrinks to one row per group; a window annotates every row.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"180\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"59.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">dept AI · rows 2</text><text x=\"130.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">GROUP BY → 1 row</text><rect x=\"40\" y=\"100\" width=\"180\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"119.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">dept Data · rows 1</text><text x=\"130.0\" y=\"137.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">GROUP BY → 1 row</text><rect x=\"300\" y=\"40\" width=\"250\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"425.0\" y=\"59.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Aarav · AI · rank 1</text><text x=\"425.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">every row kept</text><rect x=\"300\" y=\"100\" width=\"250\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"425.0\" y=\"119.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Diya · AI · rank 2</text><text x=\"425.0\" y=\"137.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">every row kept</text><rect x=\"300\" y=\"160\" width=\"250\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"425.0\" y=\"179.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Kabir · Data · rank 1</text><text x=\"425.0\" y=\"197.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">every row kept</text><line x1=\"225\" y1=\"122\" x2=\"295\" y2=\"122\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"260.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">vs</text><rect x=\"620\" y=\"40\" width=\"200\" height=\"164\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"720.0\" y=\"119.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">PARTITION BY dept</text><text x=\"720.0\" y=\"137.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">ORDER BY salary DESC → rank computed per group, rows untouched</text><text x=\"430\" y=\"230\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">OVER() = the window · PARTITION BY = which group · ORDER BY = ranking order inside it</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Ranking — the four sisters"
        },
        {
          "code": "-- Compute four ranking variants over a shared named window specification w\nSELECT name, dept_id, salary,\n       ROW_NUMBER() OVER w AS rn,        -- 1,2,3… arbitrary on ties\n       RANK()       OVER w AS rk,        -- ties share, GAP after (1,1,3)\n       DENSE_RANK() OVER w AS drk,       -- ties share, NO gap  (1,1,2)\n       NTILE(2)     OVER w AS half       -- bucket the rows into 2\nFROM employees\n-- Partition by department and rank salaries from highest to lowest\nWINDOW w AS (PARTITION BY dept_id ORDER BY salary DESC);\n\n-- top-1 per department (the flagship pattern):\n-- Wrap ROW_NUMBER() in a subquery because window functions cannot appear in WHERE\nSELECT * FROM (\n  SELECT name, dept_id, salary,\n         ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn\n  FROM employees\n) ranked\nWHERE rn = 1;\n",
          "lang": "sql",
          "label": "ROW_NUMBER · RANK · DENSE_RANK · NTILE"
        },
        {
          "note": {
            "t": "tip",
            "title": "The WINDOW clause",
            "text": "SQLite, Postgres and MySQL 8+ let you define <code>WINDOW w AS (…)</code> once and reuse it across several functions — less duplication, one place to change. MySQL supports named windows since 8.0."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "LAG / LEAD — compare to neighbours"
        },
        {
          "code": "-- Compare each employee's salary to the preceding hire's salary using LAG()\nSELECT name, salary,\n       LAG(salary)  OVER (ORDER BY hired_on) AS prev_salary,\n       salary - LAG(salary) OVER (ORDER BY hired_on) AS raise\nFROM employees\nORDER BY hired_on;\n-- raise is NULL for the first row — handle with COALESCE if needed\n",
          "lang": "sql",
          "label": "previous / next row values"
        },
        {
          "h": "Running totals & moving averages"
        },
        {
          "code": "-- Compute a cumulative salary total and a 3-row centered moving average ordered by hire date\nSELECT hired_on, salary,\n       SUM(salary) OVER (ORDER BY hired_on) AS running_total,\n       AVG(salary) OVER (ORDER BY hired_on\n                         ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) AS moving_avg_3\nFROM employees;\n",
          "lang": "sql",
          "label": "the aggregate window frame"
        },
        {
          "table": {
            "head": [
              "Frame",
              "Meaning"
            ],
            "rows": [
              [
                "<code>ORDER BY …</code> (default)",
                "running: start → current row"
              ],
              [
                "<code>ROWS BETWEEN n PRECEDING AND CURRENT ROW</code>",
                "trailing window of n+1 rows"
              ],
              [
                "<code>ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING</code>",
                "centred 3-row moving average"
              ],
              [
                "<code>ROWS UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code>",
                "whole partition — like GROUP BY but per-row"
              ]
            ]
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The top-N-per-group interview chain"
        },
        {
          "code": "-- Rank employees by salary within each department inside a CTE\nWITH ranked AS (\n    SELECT e.name, d.name AS dept, e.salary,\n           ROW_NUMBER() OVER (PARTITION BY d.id\n                              ORDER BY e.salary DESC) AS rn\n    FROM employees e\n    JOIN departments d ON d.id = e.dept_id\n)\n-- Filter the ranked CTE to keep the top 2 earners per department\nSELECT dept, name, salary\nFROM ranked\nWHERE rn <= 2                    -- top-2 earners per department\nORDER BY dept, rn;\n",
          "lang": "sql",
          "label": "CTE + window + filter — the full pattern"
        },
        {
          "note": {
            "t": "danger",
            "title": "ROW_NUMBER vs RANK for top-N",
            "text": "With salary ties (two people at 72000): ROW_NUMBER gives an arbitrary 1-2 split; RANK/DENSE_RANK include both. Ask what the business wants — 'top N people' → RANK, 'Nth position slot' → ROW_NUMBER. This nuance is a flagged interview differentiator."
          }
        },
        {
          "h": "Interview lab · reconstruct five request histories"
        },
        {
          "p": "Download the field kit. Run <code>python interview_lab.py</code> from its root to display five request rows, duplicate citations, ten questions and expected rows. Write <code>my_queries.py</code> with a list named <code>answers</code> containing your ten SQL strings. Run <code>python interview_lab.py --attempt</code>. Inspect the supplied queries only after your attempt."
        },
        {
          "p": "Two requests tie at 70 ms for shop N. For a single winner, sort by measured latency descending, then ID ascending. For every tied winner use a rank over latency alone. A secondary ID inside that rank would destroy the tie."
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "A dashboard spends 9 cents on shop N before joining citations. How much would a naive sum after a left join report?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Request a costs 2 cents and appears three times. b contributes 5 and e contributes 2 even though it has no references. The naive sum is 13. Aggregate spend at request grain before joining. SUM(DISTINCT cents) loses e because its price equals a."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Window functions vs GROUP BY — the one-line difference?",
              "a": "GROUP BY collapses rows into one per group; a window computes over a group but returns one value PER ROW — ranking, deltas and running totals are impossible in GROUP BY for exactly this reason."
            },
            {
              "q": "RANK vs DENSE_RANK vs ROW_NUMBER on ties?",
              "a": "RANK: ties share a rank, next skips (1,1,3). DENSE_RANK: ties share, no gaps (1,1,2). ROW_NUMBER: arbitrary strict order (1,2,3) — used for top-N-per-group with a deterministic tie-breaker added to ORDER BY."
            },
            {
              "q": "How do running totals work in SQL?",
              "a": "SUM(x) OVER (ORDER BY sort_col) — the default frame accumulates from partition start to the current row. Frame specifiers (ROWS BETWEEN …) define moving windows instead."
            }
          ]
        },
        {
          "hw": [
            "Write: rank employees per department (all three rank functions, compare outputs), salary raise vs previous hire (LAG + COALESCE), running payroll total, and top-2 per department — all on company.db."
          ]
        },
        {
          "h": "Cohort report with tied events"
        },
        {
          "p": "A support lead wants the latest status as of day 5, grouped by opening day. Filter events before ranking, break ties with a sequence number and retain cases with no events. Filtering the right side after the left join would erase the pending cases."
        },
        {
          "code": "# Import sqlite3 and spin up an isolated in-memory database\nimport sqlite3\ndb = sqlite3.connect(\":memory:\")\n# Create cases and events tables and seed tied/late event rows\ndb.executescript(\"\"\"\nCREATE TABLE cases(id,opened);\nINSERT INTO cases VALUES (1,1),(2,1),(3,2);\nCREATE TABLE events(id,day,seq,status);\nINSERT INTO events VALUES (1,2,1,'open'),(1,2,2,'ok'),(2,6,1,'ok');\n\"\"\")\n# Rank events on or before day 5 per case and aggregate cohort counts by opened day\nquery = \"\"\"\nWITH ranked AS (\n SELECT *,ROW_NUMBER() OVER(PARTITION BY id ORDER BY day DESC,seq DESC) rn\n FROM events WHERE day<=5)\nSELECT opened, COUNT(*), SUM(CASE WHEN status='ok' THEN 1 ELSE 0 END)\nFROM cases LEFT JOIN ranked ON cases.id=ranked.id AND rn=1\nWHERE opened<=5 GROUP BY opened ORDER BY opened\"\"\"\n# Execute the cohort query and print all (opened, total_cases, ok_cases) tuples\nprint(db.execute(query).fetchall())",
          "label": "Cohort report with tied events",
          "lang": "python",
          "verify": "run",
          "out": "[(1, 2, 1), (2, 1, 0)]"
        },
        {
          "task": "Move the cutoff to day six. Which cohort changes?",
          "solution": "Day one now has two successes. Day two still has one pending case. For multiple tenants partition and join by tenant and case ID."
        }
      ],
      "check": [
        "Exactly one latest event per user is needed even on timestamp ties. Which function fits with a unique tie breaker?",
        "ROW_NUMBER",
        "RANK ordered by timestamp alone",
        "Give ROW_NUMBER a total order such as time descending then event ID descending. RANK can assign several first places.",
        0
      ],
      "quiz": [
        "Two status updates have the same timestamp. How do you make a latest-row report deterministic?",
        [
          "Use MAX(status) alphabetically.",
          "Rank by time alone.",
          "Rank by timestamp and a unique sequence."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {}
      },
      "appliedQuiz": true
    },
    {
      "title": "Indexes & Speed",
      "definition": "An index is an extra lookup structure that can speed reads at the cost of storage and writes.",
      "mins": 20,
      "tags": [
        "B-tree",
        "CREATE INDEX",
        "EXPLAIN",
        "covering index"
      ],
      "blocks": [
        {
          "p": "An index is a sorted lookup structure (B-tree) the engine maintains beside the table — the difference between scanning 10M rows and jumping straight to 5. This topic: when indexes help, when they hurt, and how to <i>prove</i> it with EXPLAIN instead of vibes."
        },
        {
          "fig": {
            "t": "Table scan vs index seek",
            "cap": "No index: read every row. With index: descend the tree, touch the few matching rows.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"90\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"160.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">No index</text><text x=\"160.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">scan all 10M rows</text><line x1=\"265\" y1=\"120\" x2=\"310\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"287.5\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">seconds-minutes</text><rect x=\"315\" y=\"90\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"395.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">B-tree</text><text x=\"395.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">root → branch → leaf</text><line x1=\"480\" y1=\"120\" x2=\"525\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"502.5\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">~3-4 hops</text><rect x=\"530\" y=\"90\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"605.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">leaf page</text><text x=\"605.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">row pointer</text><line x1=\"685\" y1=\"120\" x2=\"725\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"730\" y=\"90\" width=\"100\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"780.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">row</text><text x=\"780.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">O(log n)</text><rect x=\"315\" y=\"190\" width=\"160\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"395.0\" y=\"212.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">sorted by key</text><text x=\"395.0\" y=\"230.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">binary-search-like</text><text x=\"430\" y=\"262\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same idea as the binary search you coded in DSA — maintained on disk, kept sorted on every write</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "CREATE INDEX — the syntax and the default rules"
        },
        {
          "code": "-- Create single-column, composite, and unique B-tree indexes, then drop one\nCREATE INDEX idx_emp_dept ON employees(dept_id);            -- single column\nCREATE INDEX idx_emp_dept_salary ON employees(dept_id, salary);  -- composite!\nCREATE UNIQUE INDEX idx_emp_email ON employees(email);      -- also enforces uniqueness\nDROP INDEX idx_emp_dept;\n\n-- primary keys & unique constraints are ALREADY indexed — don't double-index.\n",
          "lang": "sql",
          "label": "create · composite · unique · drop"
        },
        {
          "note": {
            "t": "tip",
            "title": "Composite index = leftmost prefix rule",
            "text": "<code>(dept_id, salary)</code> serves queries filtering on <code>dept_id</code> OR <code>dept_id + salary</code> — but <b>not</b> on <code>salary</code> alone (like a phone book sorted by surname, then firstname: you can find 'Khan', not 'all Alis'). Design composite order by filter frequency."
          }
        },
        {
          "h": "Prove it — EXPLAIN QUERY PLAN"
        },
        {
          "code": "-- Check query plan before indexing (results in a full table SCAN)\nEXPLAIN QUERY PLAN\nSELECT * FROM employees WHERE dept_id = 1;\n-- → SCAN employees              ← full table scan (bad at scale)\n\n-- Add a B-tree index on dept_id and re-check the query plan (now an index SEARCH)\nCREATE INDEX idx_emp_dept ON employees(dept_id);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM employees WHERE dept_id = 1;\n-- → SEARCH employees USING INDEX idx_emp_dept (dept_id=?)   ← seek!\n\n-- Wrapping an indexed column in UPPER() prevents standard index lookup\nEXPLAIN QUERY PLAN\nSELECT * FROM employees WHERE UPPER(name) = 'AARAV';\n-- → SCAN  ← the function hides the column: index unusable\n--   (Postgres: use a functional index ON UPPER(name))\n",
          "lang": "sql",
          "label": "before and after"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "When indexes HURT"
        },
        {
          "list": [
            "<b>Every write pays</b>: INSERT/UPDATE/DELETE must update each index — write-heavy tables want few indexes.",
            "<b>Low selectivity doesn't help</b>: an index on <code>is_active</code> (true/false) still scans half the table — indexes shine when they eliminate most rows.",
            "<b>Functions break indexes</b>: <code>WHERE YEAR(hired_on) = 2026</code> can't use the index — rewrite as a range: <code>hired_on &gt;= '2026-01-01' AND hired_on &lt; '2027-01-01'</code>.",
            "<b>Leading wildcards break LIKE</b>: <code>LIKE '%bot'</code> scans; <code>LIKE 'rag%'</code> seeks."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Covering indexes — the O(1)-ish endgame"
        },
        {
          "code": "-- query needs only dept_id and salary:\nCREATE INDEX idx_cover ON employees(dept_id, salary);\n\n-- Verify SQLite satisfies the query from the index alone without reading table rows\nEXPLAIN QUERY PLAN\nSELECT dept_id, salary FROM employees WHERE dept_id = 1;\n-- → SEARCH … USING COVERING INDEX   ← all columns live in the index itself\n-- SQLite marks it 'COVERING'; Postgres says 'Index Only Scan'\n",
          "lang": "sql",
          "label": "the query never touches the table"
        },
        {
          "table": {
            "head": [
              "Symptom",
              "Likely cause",
              "Fix"
            ],
            "rows": [
              [
                "Query slow, plan shows SCAN",
                "no index on the filter column",
                "CREATE INDEX (verify with EXPLAIN)"
              ],
              [
                "Index exists, still slow",
                "function on column / wrong type / leading %",
                "rewrite predicate (sargable)"
              ],
              [
                "Writes slowed down",
                "too many indexes on a hot table",
                "prune; keep what queries prove"
              ],
              [
                "JOIN slow",
                "no index on the join/foreign key",
                "index both sides' join keys"
              ]
            ]
          }
        },
        {
          "iq": [
            {
              "q": "Why does an index speed up reads but slow down writes?",
              "a": "It's a second sorted structure (B-tree) maintained on every insert/update/delete — reads binary-search it instead of scanning; writes pay the maintenance. Every index is a read/write trade bought with storage."
            },
            {
              "q": "What makes a predicate 'sargable' and why does it matter?",
              "a": "Search-ARGument-able: the index column stands alone (no function/cast/leading wildcard). WHERE YEAR(d)=2026 wraps the column → SCAN; WHERE d >= '2026-01-01' keeps it bare → SEEK. Sargability decides whether your index exists at all."
            },
            {
              "q": "What is a covering index and when do you add one?",
              "a": "An index containing every column a hot query needs — the engine answers from the index alone (Index Only Scan). Add it for the 2-3 hottest read queries when EXPLAIN still shows table access."
            }
          ]
        },
        {
          "hw": [
            "Create a 10k-row employees table (generate with Python), time a filtered query before/after indexing, then EXPLAIN a functional-predicate query and rewrite it sargable — record all timings in a README table."
          ]
        }
      ],
      "check": [
        "An index exists but a query reads nearly every row. Is a scan necessarily a mistake?",
        "No",
        "Yes",
        "For low selectivity a sequential scan can cost less than fetching many scattered rows. Inspect the query plan.",
        0
      ],
      "quiz": [
        "Indexes & Speed",
        [
          "A subquery supplies an intermediate result. A common table expression gives that result a readable name.",
          "A document database stores nested records. Design document boundaries around access and update patterns.",
          "An index is an extra lookup structure that can speed reads at the cost of storage and writes."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Normalization",
      "definition": "Normalization separates facts by dependency so updating one fact requires fewer duplicated changes.",
      "mins": 18,
      "tags": [
        "1NF",
        "2NF",
        "3NF",
        "primary/foreign keys",
        "denormalization"
      ],
      "blocks": [
        {
          "p": "Normalization organises tables so every fact is stored <b>once</b> — killing the three data diseases: update anomalies, insert anomalies, delete anomalies. Interviews ask you to walk a messy table to 3NF; real analytics work equally asks when to <i>un</i>-normalize. Both directions are skills."
        },
        {
          "fig": {
            "t": "From one messy table to three clean ones",
            "cap": "The step-by-step normalization walk.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"100\" width=\"200\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">UNF / 1NF problems</text><text x=\"130.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">repeating groups · CSV in cells</text><line x1=\"235\" y1=\"135\" x2=\"270\" y2=\"135\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"252.5\" y=\"128.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">1NF</text><rect x=\"275\" y=\"100\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"360.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">1NF</text><text x=\"360.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">atomic cells · PK on all rows</text><line x1=\"450\" y1=\"135\" x2=\"485\" y2=\"135\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"467.5\" y=\"128.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">2NF</text><rect x=\"490\" y=\"100\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"575.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">2NF</text><text x=\"575.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">no partial deps on composite PK</text><line x1=\"665\" y1=\"135\" x2=\"700\" y2=\"135\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"682.5\" y=\"128.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">3NF</text><rect x=\"705\" y=\"100\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"770.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">3NF</text><text x=\"770.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">no transitive deps</text><rect x=\"240\" y=\"200\" width=\"400\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"440.0\" y=\"222.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">employees | departments | projects</text><text x=\"440.0\" y=\"240.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">every fact stored exactly once</text><text x=\"430\" y=\"268\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">functional dependency: attribute B depends on A — A → B (PK → everything else)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The anomalies — why we normalize at all"
        },
        {
          "code": "\n| emp_id | emp_name | dept      | dept_city   | project   | budget |\n|      1 | Aarav    | AI        | Bengaluru   | RAG bot   | 150000 |\n|      1 | Aarav    | AI        | Bengaluru   | Vision QC |  90000 |  ← emp facts REPEATED\n|      3 | Kabir    | Data      | Pune        | CRM       |  40000 |\n\nUPDATE anomaly: Kabir moves dept → must update EVERY row mentioning him;\nmiss one = contradictory database.\nINSERT anomaly: new dept with no employees yet → can't store it (no PK).\nDELETE anomaly: delete Kabir's last project → Kabir AND dept 'Data' vanish.\n",
          "lang": "text",
          "label": "one wide table: employee_projects (the anti-pattern)"
        },
        {
          "h": "Keys — the glue"
        },
        {
          "code": "-- Define normalized parent departments table with primary key\nCREATE TABLE departments (\n    id   INTEGER PRIMARY KEY,          -- PK: unique + not null\n    name TEXT NOT NULL\n);\n-- Define child employees table referencing departments(id) with SET NULL on delete\nCREATE TABLE employees (\n    id       INTEGER PRIMARY KEY,      -- PK\n    name     TEXT NOT NULL,\n    dept_id  INTEGER,\n    FOREIGN KEY (dept_id) REFERENCES departments(id)   -- FK\n        ON DELETE SET NULL             -- dept gone → employee survives\n);\n-- 1:N relationship: one department : many employees\n",
          "lang": "sql",
          "label": "PK · FK · the relationship map"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The walk to 3NF — one rule per step"
        },
        {
          "table": {
            "head": [
              "Form",
              "Rule (one sentence)",
              "Fix applied"
            ],
            "rows": [
              [
                "<b>1NF</b>",
                "atomic values, no repeating groups",
                "split 'projects: a,b,c' into rows; every row keyed"
              ],
              [
                "<b>2NF</b>",
                "no attribute depends on PART of a composite key",
                "emp facts → employees (keyed by emp_id alone); project facts → projects"
              ],
              [
                "<b>3NF</b>",
                "no TRANSITIVE dependencies (non-key → non-key)",
                "dept_city depends on dept, not employee → departments table"
              ],
              [
                "<b>BCNF</b>",
                "every determinant is a candidate key",
                "rare in practice; know the name"
              ]
            ],
            "cap": "Memory hook: 'the key (1NF), the whole key (2NF), and nothing but the key (3NF)' — so help me Codd."
          }
        },
        {
          "code": "-- departments(id PK, name, city)          ← city facts live once\n-- employees(id PK, name, dept_id FK)       ← person facts live once\n-- projects(id PK, emp_id FK, title, budget) ← project facts live once\n-- join them back for the old view:\n-- Reconstruct a denormalized reporting view via LEFT JOIN across all three tables\nSELECT e.name, d.name AS dept, d.city, p.title, p.budget\nFROM employees e\nLEFT JOIN departments d ON d.id = e.dept_id\nLEFT JOIN projects   p ON p.emp_id = e.id;\n",
          "lang": "sql",
          "label": "the normalized result"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When to denormalize — analytics reality"
        },
        {
          "list": [
            "<b>OLTP (apps, transactions)</b> → normalize to 3NF: writes are frequent, consistency is sacred.",
            "<b>OLAP (dashboards, ML feature tables)</b> → denormalize deliberately: wide fact tables, repeated dimensions, pre-joined. Fewer joins = faster scans; the warehouse pays storage for speed.",
            "<b>The trade, one line:</b> normalization = write-integrity; denormalization = read-speed. Choose per workload, and document the choice.",
            "Modern ML feature stores (Feast, Tecton) are essentially denormalized, versioned feature tables."
          ]
        },
        {
          "iq": [
            {
              "q": "Explain 2NF with an example violation.",
              "a": "Composite key (emp_id, project_id) with emp_name on the row: emp_name depends only on emp_id (part of the key) — a 2NF violation. Fix: move emp facts to an employees table keyed by emp_id."
            },
            {
              "q": "What is a transitive dependency and its 3NF fix?",
              "a": "Non-key → non-key dependence: employee → dept_id → dept_city means city depends on dept, not directly on the key. Fix: promote dept to its own table; employee stores only the FK."
            },
            {
              "q": "Why do analytics teams deliberately denormalize?",
              "a": "Read-optimised scans: wide pre-joined tables avoid expensive runtime joins on billions of rows, at the cost of duplicated storage and update care. OLTP normalizes for consistency; OLAP denormalizes for speed."
            }
          ]
        },
        {
          "hw": [
            "Take employee_projects above: write the CREATE TABLEs for the 3NF version with PK/FK constraints, migrate the 3 sample rows with INSERTs, and recreate the original wide view via joins — anomalies impossible."
          ]
        }
      ],
      "check": [
        "A customer address repeats in every order. What question matters before normalizing it away?",
        "Is it a historical shipping snapshot?",
        "How many columns are in the table?",
        "A past shipping address can be an order fact. Replacing it with today’s customer address would change history.",
        0
      ],
      "quiz": [
        "Normalization",
        [
          "A join combines matching rows from two relations. Multiple matches create multiple result rows.",
          "Normalization separates facts by dependency so updating one fact requires fewer duplicated changes.",
          "A point-in-time join uses only information available when each prediction would have been made."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {}
      }
    },
    {
      "title": "NoSQL — MongoDB",
      "definition": "A document database stores nested records. Design document boundaries around access and update patterns.",
      "mins": 20,
      "tags": [
        "documents",
        "BSON",
        "mongosh CRUD",
        "aggregation"
      ],
      "blocks": [
        {
          "p": "MongoDB stores JSON-like <b>documents</b> instead of rows — schema-flexible, horizontally scalable, and everywhere in AI stacks (chat history, event logs, content metadata). The skill isn't 'Mongo vs SQL is war' — it's knowing which access pattern fits which store, and being fluent in both."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Install & first steps (Windows)"
        },
        {
          "code": "\n# Install MongoDB Server and mongosh CLI on Windows, then connect locally\nwinget install -e --id MongoDB.Server          # local server (runs as a service)\nwinget install -e --id MongoDB.Shell           # mongosh CLI\nmongosh                                        # connects to localhost:27017\n",
          "lang": "powershell",
          "label": "winget + the mongo shell"
        },
        {
          "code": "// Switch to (or lazily create) the company database\nuse company                  // creates/switches db (lazy — appears on first insert)\n\n// Insert one document embedding skills array and nested address subdocument\ndb.employees.insertOne({\n  name: \"Aarav\", dept: \"AI\", salary: 95000,\n  skills: [\"python\", \"rag\", \"pytorch\"],     // arrays — no join needed\n  address: { city: \"Bengaluru\", pin: \"560001\" }   // nested objects — natural!\n})\n\n// Bulk-insert two additional employee documents into the collection\ndb.employees.insertMany([\n  { name: \"Diya\",  dept: \"AI\",   salary: 72000, skills: [\"sql\", \"ml\"] },\n  { name: \"Kabir\", dept: \"Data\", salary: 65000, skills: [\"pandas\"] }\n])\n",
          "lang": "javascript",
          "label": "databases, collections, documents"
        },
        {
          "note": {
            "t": "tip",
            "title": "The mental translation",
            "text": "Database → database · Table → collection · Row → document · Column → field · JOIN → $lookup (or embedding). The structural difference: a row is flat and rigid; a document nests and flexes — per document."
          }
        },
        {
          "h": "CRUD — the everyday four"
        },
        {
          "code": "// Query documents by exact field, $gt range, array membership, and field projection\ndb.employees.find({ dept: \"AI\" })                     // WHERE\ndb.employees.find({ salary: { $gt: 70000 } })          // > 70000\ndb.employees.find({ skills: \"python\" })                // array CONTAINS\n// Project only name and salary fields, or fetch a single matching document\ndb.employees.find({}, { name: 1, salary: 1 })          // projection (SELECT cols)\ndb.employees.findOne({ name: \"Aarav\" })\n\n// Update Diya's salary and append a new skill atomically\ndb.employees.updateOne(\n  { name: \"Diya\" },\n  { $set: { salary: 74000 }, $push: { skills: \"langchain\" } }\n)\n// Remove Kabir's document and count remaining AI department documents\ndb.employees.deleteOne({ name: \"Kabir\" })\ndb.employees.countDocuments({ dept: \"AI\" })\n",
          "lang": "javascript",
          "label": "find · update · delete"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "SQL → MongoDB mapping table"
        },
        {
          "table": {
            "head": [
              "SQL",
              "MongoDB",
              "Note"
            ],
            "rows": [
              [
                "<code>SELECT … WHERE</code>",
                "<code>find(filter)</code>",
                "operators are $gt, $in, $ne…"
              ],
              [
                "<code>ORDER BY / LIMIT</code>",
                "<code>sort().limit()</code>",
                "chained on the cursor"
              ],
              [
                "<code>JOIN</code>",
                "<code>$lookup</code> or embedding",
                "embedding is the default design choice"
              ],
              [
                "<code>GROUP BY</code>",
                "<code>aggregate([$group])</code>",
                "pipeline of stages"
              ],
              [
                "<code>INDEX</code>",
                "<code>createIndex({...})</code>",
                "same B-tree idea, same trade-offs"
              ],
              [
                "<code>PRIMARY KEY</code>",
                "<code>_id</code>",
                "auto ObjectId unless you supply one"
              ]
            ]
          }
        },
        {
          "h": "Aggregation pipeline — GROUP BY's big brother"
        },
        {
          "code": "// Run a multi-stage aggregation pipeline mirroring WHERE -> GROUP BY -> HAVING -> ORDER BY\ndb.employees.aggregate([\n  // Filter out salaries <= 50000, then group by dept to compute average salary and headcount\n  { $match:  { salary: { $gt: 50000 } } },               // WHERE\n  { $group:  { _id: \"$dept\",                              // GROUP BY dept\n               avgSalary: { $avg: \"$salary\" },\n               n:        { $sum: 1 } } },\n  // Keep groups with at least 2 members and sort by avgSalary descending\n  { $match:  { n: { $gte: 2 } } },                        // HAVING\n  { $sort:   { avgSalary: -1 } }                          // ORDER BY\n])\n// each stage transforms the stream — exactly the CTE mental model\n",
          "lang": "javascript",
          "label": "stages flow like CTEs"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When Mongo wins, when SQL wins"
        },
        {
          "table": {
            "head": [
              "Access pattern",
              "Better fit",
              "Why"
            ],
            "rows": [
              [
                "Varied/nested entities (chat threads, events, CMS)",
                "<b>Mongo</b>",
                "documents mirror the shape; no joins, no migrations for new fields"
              ],
              [
                "Multi-entity transactional relations (billing, inventory)",
                "<b>SQL</b>",
                "ACID joins, constraints, mature tooling"
              ],
              [
                "Heavy analytics ad-hoc queries",
                "<b>SQL (warehouse)</b>",
                "set-based engine, window functions"
              ],
              [
                "Massive write throughput, horizontal scale-out",
                "<b>Mongo</b>",
                "sharding built-in; SQL scales up (mostly)"
              ],
              [
                "Embeddings/vector search in the app DB",
                "<b>both</b>",
                "pgvector for Postgres; Atlas Vector Search for Mongo"
              ]
            ],
            "cap": "The 2026 interview answer: polyglot persistence — pick per service by access pattern, not religion."
          }
        },
        {
          "iq": [
            {
              "q": "When would you choose MongoDB over Postgres for a new service?",
              "a": "Document-shaped data with varying fields, read-mostly access, need for horizontal shard scaling — e.g. chat history, event streams, CMS content. For strong relational integrity and ad-hoc analytics, Postgres."
            },
            {
              "q": "What is the aggregation pipeline conceptually?",
              "a": "A chain of stream transformations ($match → $group → $sort …) where each stage's output feeds the next — the direct analogue of SQL's WHERE/GROUP BY/ORDER BY sequence, or of CTE steps."
            },
            {
              "q": "How does embedding vs referencing map to joins?",
              "a": "Embedding stores related data inside the document (one read, no join — good for contained, bounded relations like post+comments-preview); referencing mimics a FK and uses $lookup (good for unbounded/shared relations). The design decision replaces normalization theory."
            }
          ]
        },
        {
          "hw": [
            "Build a chat-store: insert 5 message docs (nested sender objects, tags array), query by tag, aggregate message-count-per-day ($group on date), and write the SQL schema you'd need for the same — compare in 5 bullet lines."
          ]
        }
      ],
      "check": [
        "An embedded activity array grows without bound. What redesign limits document growth?",
        "Separate events keyed by parent ID",
        "Add more fields to each event",
        "An unbounded one-to-many relationship can outgrow a document. Store a small recent subset only if the access pattern needs it.",
        1
      ],
      "quiz": [
        "NoSQL — MongoDB",
        [
          "A document database stores nested records. Design document boundaries around access and update patterns.",
          "A join combines matching rows from two relations. Multiple matches create multiple result rows.",
          "SELECT describes which values to return from a relation. Each result row follows the selected expressions."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {}
      }
    },
    {
      "title": "Point-in-time joins for training data",
      "definition": "A point-in-time join uses only information available when each prediction would have been made.",
      "blocks": [
        {
          "p": "At 10:00 an order requires a risk score. A balance update describes an event at 09:00 but arrives at 11:00. Joining on event time alone silently gives training access to the future. Build one feature row for each prediction using only information already available."
        },
        {
          "flow": [
            [
              "Prediction",
              "Customer A at 10"
            ],
            [
              "Eligibility",
              "Known by hour 10"
            ],
            [
              "Rank events",
              "Newest eligible first"
            ],
            [
              "Join result",
              "Balance 40"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "At hour ten only the hour-eight balance of 40 has arrived. At twelve the hour-nine correction is visible and the balance becomes 90. Customer B has no history and must remain in the result with NULL. Placing the cutoff in the join condition preserves that row."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "sql"
        },
        {
          "code": "# Import sqlite3 and create an in-memory database for point-in-time join testing\nimport sqlite3\ndb = sqlite3.connect(\":memory:\")\n# Create prediction cutoffs and historical balance events with event/availability timestamps\ndb.executescript(\"\"\"\nCREATE TABLE pred(id INTEGER, user TEXT, cutoff INTEGER);\nCREATE TABLE hist(id INTEGER, user TEXT, event INTEGER, avail INTEGER, bal INTEGER);\nINSERT INTO pred VALUES (1,'A',10),(2,'A',12),(3,'B',10);\nINSERT INTO hist VALUES (1,'A',8,8,40),(2,'A',9,11,90);\n\"\"\")\n# Join only history rows known at cutoff time and pick the latest valid balance per prediction\nrows = db.execute(\"\"\"\nWITH ranked AS (\n SELECT p.id, h.bal,\n ROW_NUMBER() OVER (PARTITION BY p.id\n   ORDER BY h.event DESC, h.avail DESC, h.id DESC) AS rn\n FROM pred p LEFT JOIN hist h\n ON p.user=h.user AND h.event<=p.cutoff AND h.avail<=p.cutoff\n)\nSELECT id, bal FROM ranked WHERE rn=1 ORDER BY id\n\"\"\").fetchall()\n# Assert point-in-time correctness (pred 1 sees 40, pred 2 sees 90, pred 3 has no history)\nassert rows == [(1,40), (2,90), (3,None)]\nprint(rows)",
          "lang": "python",
          "label": "lab_sql.py",
          "out": "[(1, 40), (2, 90), (3, None)]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The subquery ranks eligible events separately for each prediction ID. For equal event times prefer the most recently available revision, then a stable unique key. This example assumes inclusive availability at the cutoff. If ingestion and prediction can share timestamps without a guaranteed order, use a strict cutoff or a sequence number."
        },
        {
          "task": "Remove the available-time condition but keep the event-time condition. What breaks?",
          "solution": "Prediction 1 now receives 90. A backtest can improve even though the feature cannot exist at serving time. Keep a delayed event in your regression fixtures."
        },
        {
          "bridge": "feateng:6",
          "name": "Datetime Features",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "SQL",
        "as-of join",
        "availability time"
      ],
      "check": [
        "Why partition by prediction ID rather than customer?",
        "One customer can have several cutoff times",
        "Customers never have more than one event",
        "Each prediction needs its own eligible history and exactly one resulting row.",
        1
      ],
      "quiz": [
        "Point-in-time joins for training data",
        [
          "A subquery supplies an intermediate result. A common table expression gives that result a readable name.",
          "An index is an extra lookup structure that can speed reads at the cost of storage and writes.",
          "A point-in-time join uses only information available when each prediction would have been made."
        ],
        2
      ],
      "transfer": [
        "Orders A and B have 3 and 0 matching items. How many rows does a LEFT JOIN return before grouping?",
        "A left row survives an empty match.",
        4.0,
        "A contributes three, B one null-extended row. COUNT(item_id) gives 3 when item IDs are non-null. COUNT(*) gives 4."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to sqlite3.connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "4": "Call db.executescript and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Evaluate the arguments to db.execute('\\nWITH ranked AS (\\n SELECT p.id, h.bal,\\n ROW_NUMB… and call it before binding rows. Check the returned type. A function that mutates in place may return None.",
          "22": "The invariant is rows == [(1, 40), (2, 90), (3, None)]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
