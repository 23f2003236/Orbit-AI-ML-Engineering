registerChapter({
  "id": "python",
  "icon": "🐍",
  "level": "L1",
  "name": "Python Programming",
  "desc": "The #1 language of AI/ML — every model, pipeline and agent in this book runs on Python.",
  "intro": [
    "A program is a sequence of instructions. Python runs them in order unless a condition, loop or function changes the path. In a file called hello.py type print(2 + 3), save it and run python hello.py in that folder. Seeing 5 proves the editor, file and interpreter agree.",
    "Change 2 to \"2\" and predict the error. Convert input before arithmetic.",
    "print(type(x), repr(x))"
  ],
  "synopsis": "Write clean Python, from your first script to classes, generators and async code.",
  "lessons": [
    {
      "title": "Setup & Syntax",
      "definition": "An interpreter reads your program. Syntax is the grammar it accepts. Indented lines form a block.",
      "mins": 26,
      "tags": [
        "Windows 11",
        "Python 3.13",
        "PowerShell 7.7",
        "winget"
      ],
      "blocks": [
        {
          "p": "Start with a saved file and one visible result. The interpreter is the program that reads your Python file. Use the same command for running the file and checking its version. The optional section at the end can wait until you have studied functions and modules. Use Python 3.13.x for the labs and field kit. Skip optional 3.14+ and 3.15+ syntax on this interpreter. With uv, use uv run --python 3.13 hello.py instead of the py launcher."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Check Python on Windows"
        },
        {
          "p": "If Python is already installed, run the checks below. If the command is missing, use one of the installation methods in the table, reopen the terminal and repeat the check."
        },
        {
          "note": {
            "t": "win",
            "title": "Windows first",
            "text": "Every command in this book is written for <b>Windows 11 (25H2) + PowerShell 7</b>. Open PowerShell from the Start menu or press <b>Win + X → Terminal</b>. Mac users are out of scope here by design."
          }
        },
        {
          "steps": [
            "Choose one installation method below. Python 3.13 is the practice environment used for the main labs.",
            "<b>Close and reopen</b> the terminal (PATH refresh is required) — this step is not optional.",
            "Verify with <code>py -3.13 --version</code>. You should see Python 3.13.x.",
            "Run the smoke test <code>py -3.13 -c \"print('hello')\"</code>."
          ]
        },
        {
          "code": "# Query Python 3.13 version and print the exact interpreter binary path\npy -3.13 --version\npy -3.13 -c \"import sys; print(sys.executable)\"",
          "lang": "powershell",
          "label": "PowerShell · check an existing installation"
        },
        {
          "note": {
            "t": "info",
            "title": "py vs python — the eternal Windows confusion",
            "text": "The default interpreter depends on your installation and the active environment. Compare <code>py -c \"import sys; print(sys.executable)\"</code> with the same command using <code>python</code>. Install packages with the interpreter you intend to run, for example <code>python -m pip</code> in an activated virtual environment."
          }
        },
        {
          "h": "Three ways to get Python on Windows"
        },
        {
          "table": {
            "head": [
              "Method",
              "Command",
              "Best for"
            ],
            "rows": [
              [
                "Python install manager",
                "<code>py install 3.13</code>",
                "When the Windows Python install manager is available"
              ],
              [
                "Python for Windows",
                "<a href=\"https://www.python.org/downloads/windows/\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--acc)\">Python downloads</a>",
                "Install the Python install manager, then reopen PowerShell and run <code>py install 3.13</code>"
              ],
              [
                "uv-managed Python",
                "<code>uv python install 3.13</code>",
                "Pro workflow — per-project Pythons, no PATH fights (uv 0.14, Dec 2026)"
              ]
            ],
            "cap": "Pick one. Mixing three installation methods on one machine is how beginners get 'version not found' bugs."
          }
        },
        {
          "h": "Your first program"
        },
        {
          "p": "Create a file named <code>hello.py</code> on your Desktop and paste these lines into it. Save it as plain text. The next PowerShell block changes into your Desktop folder and runs the script."
        },
        {
          "code": "# Bind string and integer variables for the greeting\nname = \"Ada\"\nlessons = 2\n# Print comma-separated arguments and an interpolated f-string\nprint(\"Hello,\", name)\nprint(f\"You completed {lessons} lessons.\")",
          "lang": "python",
          "label": "hello.py · your first script",
          "out": "Hello, Ada\nYou completed 2 lessons."
        },
        {
          "code": "\n# Change directory to the Desktop and run hello.py with Python 3.13\nSet-Location ([Environment]::GetFolderPath('Desktop'))\npy -3.13 hello.py\n",
          "lang": "powershell",
          "label": "PowerShell — run it"
        },
        {
          "h": "The REPL — Python's built-in calculator"
        },
        {
          "code": "\n>>> 2 + 2 * 10\n22\n>>> name = \"jphnk\"\n>>> name.upper()\n'JPHNK'\n>>> _            # underscore remembers the last result\n'JPHNK'\n>>> exit()\n",
          "lang": "text",
          "label": "Interactive Python shell · >>> is the prompt"
        },
        {
          "list": [
            "REPL tips: <code>_</code> = last result, <code>exit()</code> quits, <b>Tab</b> completes names, <b>Up-arrow</b> recalls history.",
            "The REPL is for <i>experiments</i>. Real code always goes into <code>.py</code> files inside a project folder — never 'production via REPL'."
          ]
        },
        {
          "h": "Syntax rules that never change"
        },
        {
          "kgrid": [
            {
              "i": "⏳",
              "t": "Indentation is the language",
              "d": "Indentation groups statements into blocks. Use four spaces per level consistently."
            },
            {
              "i": "🔤",
              "t": "Case-sensitive",
              "d": "<code>Data</code>, <code>data</code> and <code>DATA</code> are three different names. Most errors on day one are just capitalisation."
            },
            {
              "i": "#",
              "t": "Comments start with #",
              "d": "<code>#</code> to end of line. Docstrings (triple-quoted strings under a def/class) are documentation that tools can read."
            },
            {
              "i": "➜",
              "t": "One statement per line",
              "d": "Readable code wins. If you need two statements on one line, you probably need a function."
            }
          ]
        },
        {
          "code": "# Set input temperature and branch on a threshold > 30\ntemperature = 31\n\nif temperature > 30:            # colon opens a block\n    # Indented lines execute only when the condition is true\n    print(\"It's hot\")           # this line is INSIDE the if (4 spaces)\n    print(\"Stay hydrated\")\n# Dedented line executes unconditionally after the if block\nprint(\"This line always runs\")  # dedent = block over\n",
          "lang": "python",
          "label": "Indentation in action"
        },
        {
          "iq": [
            {
              "q": "A change you made is missing from the output. What should you check?",
              "a": "Save the file, check its path and confirm which interpreter runs it. Print a unique message to verify that the right file ran."
            }
          ]
        },
        {
          "hw": [
            "Save hello.py. Change the displayed name and predict the new output.",
            "Make a copy with a missing closing parenthesis. Find the line number, repair it and run again."
          ]
        },
        {
          "fold": "Optional after modules · bytecode and interpreter internals"
        },
        {
          "fig": {
            "t": "How Python actually runs your code",
            "cap": "You write text; CPython compiles it to bytecode and a virtual machine executes it. This is why Python feels slow for CPU work and trivially easy for everything else.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"110\" width=\"150\" height=\"64\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"105.0\" y=\"139.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">hello.py</text><text x=\"105.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">your source code</text><line x1=\"185\" y1=\"142\" x2=\"245\" y2=\"142\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"215.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">compile</text><rect x=\"250\" y=\"110\" width=\"170\" height=\"64\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"335.0\" y=\"139.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Bytecode</text><text x=\"335.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">.pyc in __pycache__</text><line x1=\"425\" y1=\"142\" x2=\"485\" y2=\"142\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"455.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">execute</text><rect x=\"490\" y=\"110\" width=\"180\" height=\"64\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"580.0\" y=\"139.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">PVM</text><text x=\"580.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Python Virtual Machine</text><line x1=\"675\" y1=\"142\" x2=\"735\" y2=\"142\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"740\" y=\"110\" width=\"100\" height=\"64\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"790.0\" y=\"139.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CPU</text><text x=\"790.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">your machine</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">CPython = the standard interpreter: compiler + virtual machine written in C</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What happens when you press Run — one level deeper"
        },
        {
          "p": "CPython first <b>compiles</b> your source into <b>bytecode</b> — a compact set of instructions for a stack-based virtual machine. Bytecode for imported modules is cached in <code>__pycache__/</code> so the next run skips recompilation. You can inspect any function's bytecode with the built-in <code>dis</code> module — a favourite senior-engineer debugging trick when performance feels wrong."
        },
        {
          "code": "# Import the dis module to inspect CPython bytecode instructions\nimport dis\n\n# Define a two-argument addition function to disassemble\ndef add(a, b):\n    return a + b\n\n# Print stack-based bytecode instructions for add()\ndis.dis(add)\n",
          "lang": "python",
          "label": "dis — see the bytecode",
          "out": "  4           RETURN_CONST             1 (None)\n  5           LOAD_FAST                0 (a)\n              LOAD_FAST                1 (b)\n              BINARY_OP                0 (+)\n              RETURN_VALUE"
        },
        {
          "h": "Choose a compatible interpreter"
        },
        {
          "list": [
            "<b>Lazy imports</b> (PEP 810) — modules load on first use; big CLI apps start much faster.",
            "<b>frozendict</b> (PEP 814) — finally a built-in immutable dictionary; perfect for hashable config and cache keys.",
            "<b>sentinel</b> (PEP 661) — a built-in unique 'missing value' object, ending the <code>=None</code> ambiguity in library APIs.",
            "<b>UTF-8 everywhere</b> (PEP 686) — UTF-8 is now the default encoding <i>including on Windows</i>. The classic <code>cp1252</code> UnicodeDecodeError pain is history.",
            "<b>Unpacking in comprehensions</b> (PEP 798) — <code>[*a for a in pairs]</code> style flattening is now legal.",
            "<b>A dedicated profiling package</b> (PEP 799, with the Tachyon profiler) — proper CPU profiling in the standard library.",
            "<b>Stable ABI for free-threaded builds</b> (PEP 803) — the no-GIL story keeps getting production-ready.",
            "Brighter, more colourful CLI output and noticeably better error messages."
          ]
        },
        {
          "code": "# Optional · Python 3.14+\nname = \"Ada\"\n# Capture a Template object whose interpolated values are evaluated at creation\nt = t\"Hello {name}\"\n# Rebinding name afterward leaves t.values holding the original 'Ada'\nname = \"Lin\"\nprint(t.values)",
          "lang": "python",
          "label": "Template strings · Python 3.14+",
          "out": "('Ada',)"
        },
        {
          "table": {
            "head": [
              "Feature",
              "Python version",
              "Portable alternative"
            ],
            "rows": [
              [
                "Unpacking comprehension",
                "3.15+",
                "Nested comprehension"
              ],
              [
                "Template strings",
                "3.14+",
                "Use f-strings for ordinary display"
              ],
              [
                "Chapter labs",
                "Tested on 3.13",
                "Check package support before changing versions"
              ]
            ]
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "CPython, interpreters and the free-threaded build"
        },
        {
          "p": "<b>Python the language</b> is a specification; <b>CPython</b> is the reference implementation in C — and what you installed. Alternatives exist: PyPy (JIT, fast for pure-Python loops), MicroPython (microcontrollers), GraalPy. Since Python 3.14 the <b>free-threaded build</b> (no GIL) is officially supported, and 3.15 gives it a stable ABI (PEP 803) — the Windows installer offers it as an optional feature named <i>py launcher free-threading</i> / <code>Python 3.15 (free-threaded)</code>. For CPU-bound parallelism without multiprocessing, this is the 2026 answer."
        },
        {
          "code": "# Import sys to inspect interpreter version, implementation, and GIL state\nimport sys\n\n# Print Python build version, runtime name, and whether the GIL is active\nprint(sys.version)\nprint(sys.implementation.name)      # 'cpython'\nprint(sys._is_gil_enabled())        # False on a free-threaded build\n",
          "lang": "python",
          "label": "Which interpreter am I on? Is the GIL active?"
        },
        {
          "code": "\n# List installed runtimes, run with Python 3.14, or upgrade Python 3.15 via winget\npy --list            # every installed Python\npy -3.14 script.py   # force a specific version\nwinget upgrade Python.Python.3.15\n",
          "lang": "powershell",
          "label": "Keep multiple versions side by side"
        },
        {
          "p": "<a style=\"color:var(--acc)\" target=\"_blank\" rel=\"noopener\" href=\"https://docs.python.org/3/library/string.templatelib.html\">Python reference · template strings ↗</a>"
        },
        {
          "iq": [
            {
              "q": "What is the difference between Python and CPython?",
              "a": "Python is the language specification; CPython is the C-based reference implementation that most people use. PyPy, MicroPython and GraalPy are alternative implementations that run (mostly) the same language."
            },
            {
              "q": "Why does Windows have a py launcher but Mac/Linux typically not?",
              "a": "Windows has no standard install location or PATH discipline for Python, so the launcher <code>py</code> routes requests to the correct installed version. Unix systems manage this via symlinks like /usr/bin/python3."
            },
            {
              "q": "What is bytecode and where is it stored?",
              "a": "The intermediate instruction set CPython compiles source into, cached in __pycache__/*.pyc next to the source for imported modules. It makes repeat imports fast; it is not obfuscation and not machine code."
            },
            {
              "q": "What changed about file encoding in Python 3.15 and why does it matter for Windows?",
              "a": "Python 3.15 enables UTF-8 mode by default. A file written in another encoding can still fail to decode. Record the source encoding and pass it explicitly when opening the file."
            },
            {
              "q": "What is the free-threaded build?",
              "a": "A CPython build without the Global Interpreter Lock, officially supported since 3.14 with a stable ABI added in 3.15 (PEP 803). Threads can run Python bytecode truly in parallel on multiple CPU cores."
            }
          ]
        },
        {
          "endfold": true
        }
      ],
      "check": [
        "A script prints 222 after you type 2 and multiply by 3. What should change?",
        "Convert the input to int",
        "Wrap the result in int",
        "input() returns text. Multiplication repeats the string before the outer conversion gets a chance.",
        0
      ],
      "quiz": [
        "Setup & Syntax",
        [
          "A module is importable code. pip installs packages into a chosen interpreter’s environment.",
          "An interpreter reads your program. Syntax is the grammar it accepts. Indented lines form a block.",
          "A variable is a name referring to a value. Its type determines whether + adds numbers or joins text."
        ],
        1
      ],
      "workshop": {
        "block": 12,
        "line": 2,
        "guide": {
          "1": "Evaluate 'Ada' before assigning name. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 2 before assigning lessons. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Variables & Data Types",
      "definition": "A variable is a name referring to a value. Its type determines whether + adds numbers or joins text.",
      "mins": 40,
      "tags": [
        "dynamic typing",
        "mutability",
        "f-strings",
        "Decimal"
      ],
      "blocks": [
        {
          "p": "Variables in Python are <b>names glued to objects</b> — not boxes that contain values. Two names can point to the same mutable list. A change through either name is visible through the other. Python is <b>dynamically typed</b> (a name can point to any type at any time) and <b>strongly typed</b> (it will not silently convert <code>'5' + 5</code> — that raises <code>TypeError</code>)."
        },
        {
          "h": "Draw names and objects"
        },
        {
          "flow": [
            [
              "a = [1]",
              "A name points to a list."
            ],
            [
              "b = a",
              "Both names point to that same list."
            ],
            [
              "b.append(2)",
              "The list changes for both readers."
            ],
            [
              "b = [3]",
              "Only b moves to a different list."
            ]
          ]
        },
        {
          "task": "How would you keep a separate outer list?",
          "solution": "Use b = a.copy(). Nested lists are still shared. Test with a nested append before relying on isolation."
        },
        {
          "fig": {
            "t": "Names point to objects",
            "cap": "Assignment rebinds the name; it never copies the object. Two names can point to one object — that is aliasing.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"120\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"100.0\" y=\"67.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">x = 10</text><line x1=\"160\" y1=\"63\" x2=\"240\" y2=\"63\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"200.0\" y=\"56.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">binds</text><rect x=\"250\" y=\"40\" width=\"120\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"310.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">int object</text><text x=\"310.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">value 10</text><rect x=\"40\" y=\"140\" width=\"120\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"100.0\" y=\"167.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">y = x</text><line x1=\"160\" y1=\"163\" x2=\"240\" y2=\"163\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"200.0\" y=\"156.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">same object!</text><rect x=\"250\" y=\"140\" width=\"150\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"325.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">id(x) == id(y)</text><text x=\"325.0\" y=\"178.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">True — one object, two names</text><text x=\"430\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">del x deletes the NAME, not the object — the object dies when the last name is gone</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The core types you will use daily"
        },
        {
          "table": {
            "head": [
              "Type",
              "Example",
              "Mutable?",
              "Use for"
            ],
            "rows": [
              [
                "int",
                "<code>42</code>, <code>-7</code>",
                "No",
                "Counts, indexes — unlimited size, no overflow"
              ],
              [
                "float",
                "<code>3.14</code>, <code>1e-5</code>",
                "No",
                "Measurements — IEEE 754 double, ~15-17 significant digits"
              ],
              [
                "bool",
                "<code>True</code>, <code>False</code>",
                "No",
                "Logic — actually a subclass of int"
              ],
              [
                "str",
                "<code>\"hello\"</code>",
                "No",
                "Text — immutable, Unicode by default"
              ],
              [
                "NoneType",
                "<code>None</code>",
                "No",
                "'Nothing here yet' — the default return of every function"
              ],
              [
                "list",
                "<code>[1, 2, 3]</code>",
                "Yes",
                "Ordered collections you will change"
              ],
              [
                "dict",
                "<code>{\"a\": 1}</code>",
                "Yes",
                "Key→value lookups, JSON-shaped data"
              ],
              [
                "tuple",
                "<code>(1, 2)</code>",
                "No",
                "Fixed records, dict keys, multiple returns"
              ]
            ],
            "cap": "Mutable = can be changed in place. This column decides everything about copying, function defaults and dict keys."
          }
        },
        {
          "code": "# Bind core primitive types: int, float, str, bool, and None\nage = 25              # int\nscore = 91.5          # float\nname = \"Aarav\"        # str\nis_hired = True       # bool\nskills = None         # not decided yet\n\n# Inspect runtime types and verify float membership with isinstance\nprint(type(age), type(score), type(name), type(is_hired), type(skills))\nprint(isinstance(score, float))        # True\n# Explicitly cast between str and int, then test division, floor div, mod, and power\nprint(int(\"42\") + 1)                   # 43  — explicit conversion\nprint(str(42) + \"!\")                   # '42!' — int → str\nprint(9 / 2, 9 // 2, 9 % 2, 2 ** 10)   # 4.5  4  1  1024\n",
          "lang": "python",
          "label": "Types in action"
        },
        {
          "h": "Formatting output — f-strings only"
        },
        {
          "code": "# Format currency, padded width, percentage, and self-documenting debug f-strings\nprice = 1234.567\nqty = 3\nprint(f\"Total: ${price:,.2f}\")          # $1,234.57\n# Right-align integer in width 4, format float as %, and print var=value\nprint(f\"Items: {qty:>4}\")               # right-aligned\nprint(f\"{0.8734:.1%}\")                  # 87.3%\nprint(f\"{price=}\")                      # price=1234.567  (debug style, 3.8+)\n",
          "lang": "python",
          "label": "f-strings do it all"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Floats are liars — and money is not a float"
        },
        {
          "code": "# Binary IEEE-754 floats cannot represent 0.1 or 0.2 exactly\nprint(0.1 + 0.2)          # 0.30000000000000004\nprint(0.1 + 0.2 == 0.3)   # False!\n\n# Use decimal.Decimal with string inputs for exact base-10 financial arithmetic\nfrom decimal import Decimal\nprint(Decimal(\"0.1\") + Decimal(\"0.2\"))            # 0.3 — exact\nprint(Decimal(\"19.99\") * 3)                       # 59.97 — money-safe\n",
          "lang": "python",
          "label": "The classic float trap"
        },
        {
          "note": {
            "t": "tip",
            "title": "Rule",
            "text": "Represent <b>money, rates and scores that must match exactly</b> with <code>Decimal</code> or integer minor units (paise). Floats are for <i>measurements</i> — sensor data, ML weights, probabilities. In ML code you will use floats everywhere and never notice; in billing code floats will silently eat rupees."
          }
        },
        {
          "fold": "Second pass · object identity, type hints and copying"
        },
        {
          "h": "Mutability — the idea that separates beginners from engineers"
        },
        {
          "code": "# Assignment creates an alias (b and a reference the exact same list)\na = [1, 2, 3]\nb = a                    # ALIAS — same object\nb.append(4)\nprint(a)                 # [1, 2, 3, 4]  — a changed too!\n\n# .copy() allocates a new outer list so top-level mutations stay isolated\nc = a.copy()             # shallow copy — new outer list\nc.append(99)\nprint(a)                 # [1, 2, 3, 4]  — safe now\n\n# deepcopy recursively clones nested sublists as well as the outer list\nm = [[1, 2], [3, 4]]\nimport copy\ndeep = copy.deepcopy(m)  # deep copy — nested lists cloned too\n",
          "lang": "python",
          "label": "Alias vs copy"
        },
        {
          "p": "Immutable objects (int, str, tuple) can never change in place — 'modifying' them creates a new object. Mutable objects (list, dict, set) change in place, which is why they can be aliases, why they can't be dict keys, and why <code>def f(x=[])</code> is the most famous bug in Python."
        },
        {
          "h": "Type hints — dynamic language, static confidence"
        },
        {
          "code": "# Annotate parameter and return types for static checkers (ignored at runtime)\ndef net_salary(basic: float, hra_pct: float = 0.4) -> float:\n    \"\"\"Return gross salary. Hints don't enforce — tools do.\"\"\"\n    return basic * (1 + hra_pct)\n\n# Declare generic container, fixed-shape tuple, and nullable union hints\nreveal: list[str] = []            # PEP 585 generics — modern style\npair: tuple[str, int] = (\"age\", 30)\nmaybe: str | None = None          # union syntax (3.10+)\n\n# Python 3.14+ / 3.15: annotations are lazily evaluated (PEP 649),\n# so forward references 'just work' without quotes.\n",
          "lang": "python",
          "label": "Hints are documentation your tools can check"
        },
        {
          "note": {
            "t": "info",
            "title": "2026 reality check",
            "text": "Hints do <b>not</b> slow down runtime (they are metadata) but <b>do</b> catch real bugs via <b>mypy</b> / <b>pyright</b> (built into VS Code's Pylance). Every serious AI repo in 2026 is fully typed — including PyTorch and LangChain source. Write hints from day one; they are free documentation."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Small-int caching, interning and id()"
        },
        {
          "code": "# Small integers (-5..256) are interned by CPython, unlike larger ints such as 257\na = 256; b = 256\nprint(a is b)             # True — CPython caches ints -5..256\nx = 257; y = 257\nprint(x is y)             # often False — do NOT rely on this\nprint(x == y)             # True — equality is what you actually want\n\n# Always use == for value equality on strings and numbers (reserve 'is' for None)\ns1 = \"hello_world\"\ns2 = \"hello_world\"\nprint(s1 == s2)           # True\n# 'is' compares identity (same object in memory)\n# '==' compares value — use == unless you specifically mean identity\n",
          "lang": "python",
          "label": "Identity vs equality"
        },
        {
          "note": {
            "t": "danger",
            "title": "Interview trap",
            "text": "<code>is</code> tests identity, <code>==</code> tests equality. Using <code>is</code> for values 'works' for small ints by CPython implementation accident and breaks for 257. Also: <code>None</code> is the one case where you <i>should</i> use <code>is</code> (<code>if x is None</code>) because there is exactly one None object."
          }
        },
        {
          "h": "Numbers, honestly"
        },
        {
          "list": [
            "<b>int</b> — arbitrary precision; <code>2 ** 2000</code> is fine; Python just allocates more digits.",
            "<b>float</b> — C double. Rounding rules follow IEEE 754; <code>round()</code> uses banker's rounding: <code>round(2.5) == 2</code>.",
            "<b>complex</b> — <code>3+4j</code>; used in signal processing, not day-to-day.",
            "<b>bool</b> — subclass of int: <code>True + True == 2</code>. Harmless trivia that wins quiz rounds."
          ]
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Is Python dynamically or statically typed? Strongly or weakly?",
              "a": "Dynamically and strongly: types live on objects and are checked at runtime (no implicit '5' + 5 coercion), while names can rebind to any type. Type hints add optional static checking without changing the runtime."
            },
            {
              "q": "Why does 0.1 + 0.2 != 0.3?",
              "a": "0.1 and 0.2 are not exactly representable in binary floating point (IEEE 754), so their sum is the nearest double, 0.30000000000000004. Fix by comparing with math.isclose or using Decimal for exactness."
            },
            {
              "q": "What does 'names are references' mean in Python?",
              "a": "Assignment binds a name to an object; it never copies the object. Passing a list to a function passes the same object, so mutations inside the function are visible outside. Copy explicitly with .copy()/deepcopy when needed."
            },
            {
              "q": "Why can't a list be a dictionary key?",
              "a": "Dict keys must be hashable (stable hash + identity). Mutable objects can change, which would break the hash-to-bucket lookup invariant. Tuples, strings, numbers and frozendict are hashable; lists, dicts and sets are not."
            },
            {
              "q": "What is the difference between a shallow and deep copy?",
              "a": "Shallow copy clones only the outer container — nested objects are still shared. Deep copy (copy.deepcopy) recursively clones everything. Choose based on how nested your mutables are."
            }
          ]
        },
        {
          "hw": [
            "Build a <code>bill.py</code>: take item price and quantity, compute total with <code>Decimal</code>, and print a formatted invoice line with f-strings.",
            "Prove aliasing: create a list, assign it to two names, mutate via one, and print the other. Then fix it with <code>copy.deepcopy</code>.",
            "Annotate any three functions from your earlier exercises with full type hints and run Pylance — zero warnings is the goal."
          ]
        }
      ],
      "check": [
        "a = [1] and b = a. After b.append(2), what is a?",
        "[1, 2]",
        "[1]",
        "Both names point to one list. Use a.copy() for an independent outer list.",
        1
      ],
      "quiz": [
        "Variables & Data Types",
        [
          "A collection groups values. Lists preserve order, sets remove duplicates and dictionaries look up values by key.",
          "A file stores bytes. Text mode decodes them into characters using an encoding such as UTF-8.",
          "A variable is a name referring to a value. Its type determines whether + adds numbers or joins text."
        ],
        2
      ],
      "workshop": {
        "block": 8,
        "line": 2,
        "guide": {
          "1": "Evaluate 25 before assigning age. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 91.5 before assigning score. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate 'Aarav' before assigning name. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate True before assigning is_hired. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate None before assigning skills. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Control Flow",
      "definition": "Control flow decides which instructions run. Use if for decisions and for to repeat work over records.",
      "mins": 40,
      "tags": [
        "if/elif/else",
        "match-case",
        "for/while",
        "walrus"
      ],
      "blocks": [
        {
          "p": "Control flow is how your program makes decisions and repeats work. Python's toolset: <code>if/elif/else</code> for branching, <code>for</code> (over any iterable!) and <code>while</code> for repetition, <code>match</code> (Python 3.10+) for structural pattern matching, plus expressions like the ternary and the walrus operator."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "if / elif / else"
        },
        {
          "code": "# Map numeric score to letter grade via ordered mutually exclusive thresholds\nscore = 78\n\nif score >= 90:\n    grade = \"A+\"\nelif score >= 75:\n    grade = \"A\"\n# Fall through lower thresholds down to default 'C'\nelif score >= 60:\n    grade = \"B\"\nelse:\n    grade = \"C\"\n\n# Print the selected grade ('A' for score=78)\nprint(f\"Grade: {grade}\")      # Grade: A\n",
          "lang": "python",
          "label": "Branching"
        },
        {
          "h": "Truthiness — what counts as False"
        },
        {
          "table": {
            "head": [
              "Falsy values",
              "Everything else is truthy"
            ],
            "rows": [
              [
                "<code>False</code>, <code>None</code>",
                "<code>\"0\"</code> (non-empty string)"
              ],
              [
                "<code>0</code>, <code>0.0</code>, <code>0j</code>",
                "<code>[0]</code> (non-empty list)"
              ],
              [
                "<code>\"\"</code>, <code>[]</code>, <code>{}</code>, <code>set()</code>, <code>()</code>",
                "<code>-1</code>, <code>0.1</code>, any object without __bool__/__len__"
              ]
            ],
            "cap": "Python evaluates emptiness directly: <code>if items:</code> beats <code>if len(items) > 0:</code> — shorter and more Pythonic."
          }
        },
        {
          "code": "# Empty containers evaluate falsy in boolean contexts (prefer 'not cart' over len == 0)\ncart = []\n\nif not cart:\n    print(\"Cart is empty — add something first\")\n\n# Re-prompt until stripped user input is non-empty (truthy)\nuser_input = \"\"\nwhile not user_input.strip():\n    user_input = input(\"Your name: \").strip()\n",
          "lang": "python",
          "label": "Idiomatic truthiness"
        },
        {
          "h": "for — Python loops over collections, not counters"
        },
        {
          "code": "# Iterate over items directly, then with 1-based indices via enumerate()\nlangs = [\"Python\", \"SQL\", \"Git\"]\n\nfor lang in langs:                 # the basic loop\n    print(lang)\n\nfor i, lang in enumerate(langs, start=1):   # index + value\n    print(i, lang)\n\n# Iterate over dictionary key-value pairs using .items()\nprices = {\"NumPy\": 0, \"PyTorch\": 0}\nfor tool, price in prices.items():          # key + value\n    print(f\"{tool}: ${price}\")\n\n# Pair elements from two sequences with zip(), then count down with negative step\nfor a, b in zip([1, 2, 3], \"abc\"):          # walk two iterables together\n    print(a, b)\n\nfor i in range(3, 0, -1):                   # countdown\n    print(i, end=\" \")                       # 3 2 1\n",
          "lang": "python",
          "label": "Iteration patterns you will use forever"
        },
        {
          "note": {
            "t": "info",
            "title": "No C-style loops",
            "text": "There is no <code>for(i=0; i&lt;n; i++)</code> in Python. Need a counter? <code>range()</code>. Need the index? <code>enumerate()</code>. Need parallel lists? <code>zip()</code>. The loop body reads like English on purpose."
          }
        },
        {
          "h": "while, break, continue — and the loop else"
        },
        {
          "code": "# Allow up to 3 PIN attempts; lock only if the loop exhausts without a break\nattempts = 0\npin = \"4321\"\n\nwhile attempts < 3:\n    entered = input(\"PIN: \")\n    # Break skips the while-else block when the correct PIN is entered\n    if entered == pin:\n        print(\"Unlocked\")\n        break\n    attempts += 1\nelse:                       # runs only if the loop NEVER hit break\n    print(\"Account locked — too many attempts\")\n",
          "lang": "python",
          "label": "while + else (a Python specialty)"
        },
        {
          "list": [
            "<code>break</code> exits the loop immediately; <code>continue</code> skips to the next iteration.",
            "The <code>else</code> block on a loop runs only when the loop finished without <code>break</code> — perfect for 'searched everything, found nothing'."
          ]
        },
        {
          "h": "Ternary expression — if on one line"
        },
        {
          "code": "# Evaluate inline conditional expression choosing between 'adult' and 'minor'\nage = 20\nstatus = \"adult\" if age >= 18 else \"minor\"\n\n# chains work but stop being cute after two levels\n# Right-associative chained ternary classifies temperature t into three bands\nlabel = \"hot\" if t > 35 else \"warm\" if t > 25 else \"cold\"\n",
          "lang": "python",
          "label": "Conditional expression"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "fold": "Second pass · pattern matching and compact expressions"
        },
        {
          "h": "match — structural pattern matching (3.10+)"
        },
        {
          "code": "# Structurally match event dictionaries by shape, literal values, and optional guard\ndef handle(event: dict) -> str:\n    match event:\n        # Match click events and bind button name\n        case {\"type\": \"click\", \"button\": btn}:\n            return f\"clicked {btn}\"\n        # Apply an extra guard condition on Enter keypresses\n        case {\"type\": \"key\", \"key\": k} if k == \"Enter\":   # guard\n            return \"submitted\"\n        # Fallback for any other dict carrying a 'type' key, then wildcard\n        case {\"type\": t}:                                  # capture variable\n            return f\"unknown event: {t}\"\n        case _:                                            # wildcard\n            return \"ignored\"\n\n# Dispatch a click event and an unhandled scroll event\nprint(handle({\"type\": \"click\", \"button\": \"left\"}))   # clicked left\nprint(handle({\"type\": \"scroll\"}))                     # unknown event: scroll\n",
          "lang": "python",
          "label": "match-case is not a switch"
        },
        {
          "p": "<code>match</code> destructures data — it checks <i>shape</i>, not just equality. For ML pipelines that consume JSON events, configs, or API payloads, match-case replaces chains of <code>if \"type\" in event and event[\"type\"] == ...</code> with something readable."
        },
        {
          "h": "The walrus operator := — assign inside a condition"
        },
        {
          "code": "# Import random and use := walrus operator to assign and test inside while/if\nimport random\n\n# assignment AND test in one expression — kills double calls\nwhile (chunk := read_next_batch()) is not None:\n    process(chunk)\n\n# before walrus you wrote this in three lines\n# Compute len(data) once, bind n, and check threshold > 1000\nif (n := len(data)) > 1000:\n    print(f\"Big dataset: {n} rows\")\n",
          "lang": "python",
          "label": "Named expressions (3.8+)"
        },
        {
          "h": "Unpacking in comprehensions — new in Python 3.15"
        },
        {
          "code": "# Sample list of 2-tuples to flatten into a single sequence\npairs = [(1, \"a\"), (2, \"b\"), (3, \"c\")]\n\n# 3.15: star-unpacking inside a comprehension flattens each item\nflat = [*x for x in pairs]\nprint(flat)                     # [1, 'a', 2, 'b', 3, 'c']\n\n# the 3.14-and-earlier equivalent needed nested loops\n# Pre-3.15 equivalent using a nested comprehension clause\nflat_old = [v for x in pairs for v in x]\n",
          "lang": "python",
          "label": "PEP 798 — flatten inside comprehensions"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Structural matching on classes and sequences"
        },
        {
          "code": "# Import dataclass to define typed job payloads for structural pattern matching\nfrom dataclasses import dataclass\n\n@dataclass\nclass TrainJob:\n    model: str\n    epochs: int\n\n# Second job variant evaluated by the router\n@dataclass\nclass EvalJob:\n    model: str\n    dataset: str\n\n# Route job instances by class type, fields, and epoch threshold guard\ndef route(job) -> str:\n    match job:\n        case TrainJob(model=m, epochs=e) if e > 50:\n            return f\"queue on GPU node — {m} for {e} epochs\"\n        # Route smaller training jobs to CPU and evaluation jobs to eval runner\n        case TrainJob(model=m):\n            return f\"queue on CPU node — {m}\"\n        case EvalJob(model=m, dataset=d):\n            return f\"eval {m} on {d}\"\n        case _:\n            return \"reject\"\n\n# Verify routing of a 60-epoch training job onto the GPU queue\nprint(route(TrainJob(\"bert\", 60)))   # queue on GPU node — bert for 60 epochs\n",
          "lang": "python",
          "label": "match in real ML routing code"
        },
        {
          "h": "Loop performance truth table"
        },
        {
          "table": {
            "head": [
              "Construct",
              "Cost",
              "Note"
            ],
            "rows": [
              [
                "<code>for x in lst</code>",
                "O(n)",
                "The default — always fine"
              ],
              [
                "<code>while</code> with manual counter",
                "O(n)",
                "Slower mentally, not physically — but off-by-one bugs live here"
              ],
              [
                "<code>x in list</code> inside a loop",
                "O(n) each → O(n²)",
                "Convert the list to a <code>set</code> first → O(1) lookups"
              ],
              [
                "<code>range()</code>",
                "O(1) memory",
                "Lazy — a range of a billion ints is still ~48 bytes"
              ],
              [
                "Nested <code>for</code> over big lists",
                "O(n²)",
                "The #1 performance beginner bug — see DSA chapter"
              ]
            ],
            "cap": "If a loop 'feels slow', look for an <code>in list</code> check inside it before blaming Python."
          }
        },
        {
          "p": "<a style=\"color:var(--acc)\" target=\"_blank\" rel=\"noopener\" href=\"https://peps.python.org/pep-0798/\">PEP 798 · unpacking in comprehensions ↗</a>"
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "What does the else clause on a loop do?",
              "a": "It runs only when the loop completes without break. It is used for search loops: for/else prints 'not found' without a flag variable."
            },
            {
              "q": "When do you choose match over if/elif?",
              "a": "When branching on the shape of data — dict keys, dataclass types, tuple structures — not just scalar values. match destructures and binds in the pattern itself."
            },
            {
              "q": "What is the walrus operator and when is it useful?",
              "a": ":= is a named expression — assignment inside an expression. It shines when a computed value is needed both in a condition and in the body (while (chunk := get()) is not None), avoiding duplicate calls or pre-assignment."
            },
            {
              "q": "Why is `for x in items` preferred over indexing with range(len(items))?",
              "a": "It works on any iterable (files, generators, sets), is immune to off-by-one errors, and reads declaratively. Index loops are only needed when you must mutate the sequence in place by position."
            }
          ]
        },
        {
          "hw": [
            "FizzBuzz — but with <code>match (n % 3, n % 5)</code> instead of if-chains.",
            "Write a PIN gate (3 attempts, loop-else prints 'locked'), then extend it: after lockout, print remaining attempts with a walrus inside an f-string.",
            "Flatten a list of (id, name) tuples two ways: PEP 798 <code>[*x for x in pairs]</code> and nested-loop comprehension. Benchmark both with <code>timeit</code>."
          ]
        }
      ],
      "check": [
        "A for loop over an empty batch has an else clause. Does else run?",
        "Yes",
        "No",
        "Loop else runs on normal exhaustion, including zero iterations. A break skips it.",
        0
      ],
      "quiz": [
        "Control Flow",
        [
          "A data contract specifies accepted values. A unit test makes each expectation executable, including rejection cases.",
          "Control flow decides which instructions run. Use if for decisions and for to repeat work over records.",
          "A decorator wraps a callable. A generator yields one result at a time and resumes when asked."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "1": "Evaluate 78 before assigning score. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Enter this branch only if score >= 90 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Evaluate 'A+' before assigning grade. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Enter this branch only if score >= 75 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Evaluate 'A' before assigning grade. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Enter this branch only if score >= 60 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Evaluate 'B' before assigning grade. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate 'C' before assigning grade. Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Functions",
      "definition": "A function is a named operation. Parameters receive inputs and return hands a result to the caller.",
      "mins": 34,
      "tags": [
        "def",
        "*args/**kwargs",
        "closures",
        "LEGB",
        "type hints"
      ],
      "blocks": [
        {
          "p": "A function is a named, reusable block of behaviour. In AI code everything is a function first: a preprocessing step, a scoring rule, a prompt builder. Master parameters, scoping and return values here, and later chapters (decorators, generators, FastAPI) become obvious."
        },
        {
          "fig": {
            "t": "Scope — the LEGB lookup rule",
            "cap": "Python resolves a name Inner → Outer → Global → Built-in. Names are looked up at call time, not definition time.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"250\" y=\"30\" width=\"360\" height=\"230\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"149.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">module (GLOBAL)</text><rect x=\"300\" y=\"70\" width=\"260\" height=\"160\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"154.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">outer fn (ENCLOSING)</text><rect x=\"345\" y=\"115\" width=\"170\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"164.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">inner fn (LOCAL)</text><line x1=\"430\" y1=\"205\" x2=\"430\" y2=\"180\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430.0\" y=\"185.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">1 LOCAL</text><line x1=\"470\" y1=\"190\" x2=\"505\" y2=\"150\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"487.5\" y=\"163.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">2 ENCLOSING</text><line x1=\"520\" y1=\"110\" x2=\"560\" y2=\"75\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"540.0\" y=\"85.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">3 GLOBAL</text><line x1=\"600\" y1=\"60\" x2=\"640\" y2=\"45\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"620.0\" y=\"45.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">4 BUILT-IN</text><rect x=\"700\" y=\"25\" width=\"130\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"765.0\" y=\"42.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">len, print, range</text><text x=\"765.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">BUILT-IN</text><text x=\"430\" y=\"282\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">first match wins — a local x shadows a global x</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "def — define and call"
        },
        {
          "code": "# Define a function with one required parameter and one default parameter\ndef greet(name, greeting=\"Hello\"):      # parameters with a default\n    \"\"\"Return a greeting line. (Docstring = first string.)\"\"\"\n    return f\"{greeting}, {name}!\"       # return sends a value back\n\n# Invoke greet using positional, mixed, and keyword-only argument forms\nprint(greet(\"Aarav\"))                   # positional call\nprint(greet(\"Aarav\", greeting=\"Namaste\"))  # keyword call\nprint(greet(name=\"Diya\"))               # fully keyword call\n\n# Functions that omit a return statement implicitly return None\ndef no_return():\n    x = 1 + 1                           # functions without return\n                                        # give back None\nprint(no_return())                      # None\n",
          "lang": "python",
          "label": "Anatomy of a function"
        },
        {
          "list": [
            "Parameters are the names in the <code>def</code>; arguments are the values you pass when calling.",
            "Default values make parameters optional. Keyword calls (<code>name=</code>) make call sites self-documenting.",
            "A function with no <code>return</code> returns <code>None</code> — which is why <code>lst = mylist.sort()</code> is always <code>None</code> (sort sorts in place!)."
          ]
        },
        {
          "h": "Return multiple values — tuples in disguise"
        },
        {
          "code": "# Return both min and max as a packed tuple and unpack directly into lo, hi\ndef min_max(nums):\n    return min(nums), max(nums)        # returns ONE tuple\n\nlo, hi = min_max([3, 9, 1])\nprint(lo, hi)                          # 1 9\n",
          "lang": "python",
          "label": "Tuple unpacking return"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "*args and **kwargs — functions that accept anything"
        },
        {
          "code": "# Accept fixed level, arbitrary positional *tags, and arbitrary keyword **details\ndef log_event(level, *tags, **details):\n    print(f\"[{level}]\", *tags)\n    for k, v in details.items():\n        print(f\"   {k} = {v}\")\n\n# Pass two positional tags and two keyword metadata fields\nlog_event(\"INFO\", \"ml\", \"train\", model=\"bert\", epochs=3)\n# [INFO] ml train\n#    model = bert\n#    epochs = 3\n",
          "lang": "python",
          "label": "Variadic functions"
        },
        {
          "code": "# Sum three positional arguments\ndef add(a, b, c):\n    return a + b + c\n\n# Unpack a list into positional args (*) and a dict into keyword args (**)\nnums = [1, 2, 3]\nprint(add(*nums))                       # 6 — list unpacked to positions\n\nkw = {\"a\": 1, \"b\": 2, \"c\": 3}\nprint(add(**kw))                        # 6 — dict unpacked to keywords\n",
          "lang": "python",
          "label": "Unpacking at the CALL site — the same stars, opposite direction"
        },
        {
          "h": "Enforcing the API — / and * in the signature"
        },
        {
          "code": "# Enforce x as positional-only (before /) and z as keyword-only (after *)\ndef probe(x, /, y, *, z=0):\n    \"\"\"x positional-only | y either | z keyword-only\"\"\"\n    return x, y, z\n\n# Passing x by keyword raises TypeError; y accepts either style\nprint(probe(1, 2, z=3))        # OK\nprint(probe(x=1, y=2, z=3))    # TypeError — x is positional-only\nprint(probe(1, y=2, z=3))      # OK\n",
          "lang": "python",
          "label": "Positional-only and keyword-only parameters"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why enforce?",
            "text": "Positional-only parameters (<code>/</code>) let libraries rename parameters without breaking callers. Keyword-only (<code>*</code>) stops boolean-flag soup like <code>f(1, 2, True, False)</code> — callers must write <code>f(1, 2, verbose=True, cache=False)</code>. FastAPI and sklearn use this heavily."
          }
        },
        {
          "h": "Scope rules — LEGB in code"
        },
        {
          "code": "# Module-level counter showing local shadowing vs. global vs. closure nonlocal\ncount = 0                    # global\n\n# Assigning count locally leaves module-level count untouched\ndef inc_bad():\n    count = 0                # creates a LOCAL — the global never changes\n    count += 1\n\n# Explicit global declaration mutates module-level count\ndef inc_global():\n    global count             # declare intent\n    count += 1\n\n# Factory returning a closure that mutates enclosing variable n via nonlocal\ndef make_counter():\n    n = 0                    # enclosing scope\n    def counter():\n        nonlocal n           # reach into make_counter's scope\n        n += 1\n        return n\n    return counter\n\n# Each call increments the private closed-over state (1, 2, 3)\nc = make_counter()           # a CLOSURE — counter carries n with it\nprint(c(), c(), c())         # 1 2 3\n",
          "lang": "python",
          "label": "global and nonlocal (use sparingly)"
        },
        {
          "note": {
            "t": "danger",
            "title": "The mutable default trap — memorise this",
            "text": "Defaults are evaluated <b>once</b>, at <code>def</code> time — so one list is shared across all calls. The fix is always <code>None</code> + create inside."
          }
        },
        {
          "code": "# Anti-pattern: default list is evaluated once at def time and shared across calls\ndef add_item_bad(item, basket=[]):     # BUG: shared across calls\n    basket.append(item)\n    return basket\n\n# Second call unexpectedly retains 'a' from the first call\nprint(add_item_bad(\"a\"))   # ['a']\nprint(add_item_bad(\"b\"))   # ['a', 'b']  ← NOT ['b']\n\n# Safe pattern: default to None and allocate a fresh list inside the call\ndef add_item(item, basket=None):       # CORRECT pattern\n    if basket is None:\n        basket = []\n    basket.append(item)\n    return basket\n",
          "lang": "python",
          "label": "Bug and fix"
        },
        {
          "h": "lambda — tiny anonymous functions"
        },
        {
          "code": "# Sort (name, age) pairs in place using an inline lambda key on age\nusers = [(\"Aarav\", 24), (\"Diya\", 19), (\"Kabir\", 31)]\nusers.sort(key=lambda u: u[1])          # sort by age\nprint(users)                            # [('Diya', 19), ('Aarav', 24), ('Kabir', 31)]\n\n# rule: if the lambda needs a name or two lines, write a def instead\n# Prefer 'def' over assigning a lambda to a variable name\nsquare = lambda x: x * x                # legal, but frowned upon\n",
          "lang": "python",
          "label": "lambda as a sort key"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Closures — functions that remember"
        },
        {
          "code": "# Late-binding bug: closures look up loop variable i at call time (final value 2)\nfns = []\nfor i in range(3):\n    fns.append(lambda: i)              # all three capture the SAME i\n\nprint([f() for f in fns])              # [2, 2, 2]  ← surprise!\n\n# Fix: bind current loop value via a default argument i=i at creation time\nfns_fixed = []\nfor i in range(3):\n    fns_fixed.append(lambda i=i: i)    # default freezes the value\n\nprint([f() for f in fns_fixed])        # [0, 1, 2]\n",
          "lang": "python",
          "label": "The late-binding loop trap"
        },
        {
          "p": "Closures capture <i>variables</i>, not values — the loop's <code>i</code> is one shared cell that ends at <code>2</code>. Binding it as a default argument (<code>i=i</code>) snapshots the value at definition time. This exact trap appears in callbacks, event handlers and torch <code>lambda</code> losses."
        },
        {
          "h": "Type hints, properly"
        },
        {
          "code": "# Import abstract collection interfaces for iterable input and callable callback\nfrom collections.abc import Callable, Iterable\n\n# Map an int->int function over any iterable of ints and return a list\ndef apply_all(nums: Iterable[int],\n              fn: Callable[[int], int]) -> list[int]:\n    return [fn(n) for n in nums]\n\n# Square [1, 2, 3] using an inline lambda\nprint(apply_all([1, 2, 3], lambda n: n ** 2))    # [1, 4, 9]\n",
          "lang": "python",
          "label": "Modern signatures"
        },
        {
          "table": {
            "head": [
              "Hint",
              "Means"
            ],
            "rows": [
              [
                "<code>x: int</code>",
                "int — checked by mypy/pyright, not at runtime"
              ],
              [
                "<code>x: str | None = None</code>",
                "optional string (3.10+ union syntax)"
              ],
              [
                "<code>xs: list[float]</code>",
                "list of floats (PEP 585 — use this, not typing.List)"
              ],
              [
                "<code>fn: Callable[[int], str]</code>",
                "function int → str"
              ],
              [
                "<code>-> None</code>",
                "returns nothing — say it explicitly"
              ]
            ],
            "cap": "Since PEP 649 (Python 3.14) annotations are evaluated lazily, so forward references and heavy types no longer cost import time."
          }
        },
        {
          "iq": [
            {
              "q": "Why is `def f(x=[])` dangerous and what is the fix?",
              "a": "Default arguments are evaluated once at definition time, so every call shares the same list and mutations leak across calls. The fix: default to None, create the list inside the function."
            },
            {
              "q": "What is a closure?",
              "a": "An inner function that remembers variables from its enclosing scope even after that scope finished. Closures power decorators, callbacks and factories; watch for late binding when capturing loop variables."
            },
            {
              "q": "Difference between *args and **kwargs?",
              "a": "*args collects extra positional arguments into a tuple; **kwargs collects extra keyword arguments into a dict. The same operators unpack at the call site — *seq and **mapping."
            },
            {
              "q": "What does `global` do and why is it usually a smell?",
              "a": "It lets a function rebind a module-level name. It couples the function to global state, harms testability and thread safety. Prefer parameters, return values, or classes."
            },
            {
              "q": "What does `-> None` on a function mean?",
              "a": "Static documentation that the function returns nothing useful. Tools flag code that uses its result. Functions without a return statement return None at runtime regardless of hints."
            }
          ]
        },
        {
          "hw": [
            "Write <code>harvest(*files, sep=",
            ", **opts)</code> that reads text files and returns one joined string; prove <code>*</code>/<code>**</code> unpacking by calling it with a list and a dict.",
            "Build <code>make_multiplier(n)</code> returning a closure; then reproduce the late-binding loop trap and its <code>i=i</code> fix.",
            "Take any three functions you have written and add: full type hints, keyword-only flags, and docstrings. Run Pylance until clean."
          ]
        },
        {
          "h": "Refactor a reconciliation job"
        },
        {
          "p": "A support export contains quoted commas, repeated rows and zero-padded identifiers. Separate parsing from reconciliation so each step can be tested without touching disk. Define a conflict before writing code. Here repeats are safe only when the payload matches. A revision system would need a sequence number."
        },
        {
          "code": "# Import csv and io to parse in-memory CSV streams\nimport csv, io\n# Validate CSV header/rows and reject conflicting id->queue mappings\ndef reconcile(source):\n    rows = csv.DictReader(source)\n    if rows.fieldnames != [\"id\",\"queue\"]:\n        raise ValueError(\"header\")\n    seen = {}\n    for r in rows:\n        # Reject missing fields or extra unkeyed columns (None key in DictReader)\n        key, name = r[\"id\"], r[\"queue\"]\n        if not key or not name or None in r:\n            raise ValueError(rows.line_num)\n        # Allow idempotent duplicates while raising on conflicting queue values\n        if seen.setdefault(key, name) != name:\n            raise ValueError(f\"conflict on line {rows.line_num}\")\n    return seen\n# Verify quoted comma fields and identical duplicate rows reconcile cleanly\ndata = 'id,queue\\n001,\"sales, east\"\\n001,\"sales, east\"\\n'\nassert reconcile(io.StringIO(data)) == {\"001\":\"sales, east\"}\nprint(reconcile(io.StringIO(data)))",
          "label": "Refactor a reconciliation job",
          "lang": "python",
          "verify": "run",
          "out": "{'001': 'sales, east'}"
        },
        {
          "task": "Replace the second queue with support. Where should a reviewer look?",
          "solution": "The second delivery conflicts at physical line three. Keep the first record and log a rejected revision in a production import. Add a test for duplicate headers."
        }
      ],
      "check": [
        "A function uses cache={} as a default. Two calls unexpectedly share entries. When was that dictionary made?",
        "When def executed",
        "At each call",
        "Default expressions are evaluated once per function definition. Use None and allocate inside the function for fresh state.",
        0
      ],
      "quiz": [
        "A repeated ID has a changed queue. What should reconciliation do?",
        [
          "Report a conflict with the source line.",
          "Silently keep the last value.",
          "Count both deliveries as new customers."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Return f'{greeting}, {name}!' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Compute 1 and 1 before applying Add. Track units or tensor dimensions, then write the result beside x."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Data Structures",
      "definition": "A collection groups values. Lists preserve order, sets remove duplicates and dictionaries look up values by key.",
      "mins": 26,
      "tags": [
        "list",
        "dict",
        "set",
        "tuple",
        "comprehensions",
        "collections"
      ],
      "blocks": [
        {
          "p": "Choosing the right data structure is the difference between O(n) and O(1), between 4 lines and 40. Python gives you four workhorses — list, tuple, dict, set — plus the <code>collections</code> module for specialists. And since Python 3.15, <code>frozendict</code> is a built-in."
        },
        {
          "fig": {
            "t": "Which structure do I reach for?",
            "cap": "Follow the questions left to right.",
            "svg": "<svg viewBox=\"0 0 860 330\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"20\" y=\"130\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"105.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Ordered sequence?</text><text x=\"105.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">index by position</text><line x1=\"190\" y1=\"160\" x2=\"240\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"215.0\" y=\"123.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">yes → mutate?</text><rect x=\"245\" y=\"70\" width=\"140\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"315.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">list</text><text x=\"315.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">grow & change</text><rect x=\"245\" y=\"195\" width=\"140\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"315.0\" y=\"220.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">tuple</text><text x=\"315.0\" y=\"238.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fixed record</text><line x1=\"190\" y1=\"160\" x2=\"240\" y2=\"160\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"385\" y1=\"98\" x2=\"440\" y2=\"160\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"412.5\" y=\"122.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">lookup by key?</text><rect x=\"445\" y=\"130\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"530.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">dict</text><text x=\"530.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">key → value, O(1)</text><line x1=\"615\" y1=\"160\" x2=\"665\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"640.0\" y=\"123.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">uniqueness?</text><rect x=\"670\" y=\"70\" width=\"160\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"750.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">set</text><text x=\"750.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">dedupe, membership</text><rect x=\"670\" y=\"195\" width=\"160\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"750.0\" y=\"220.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">frozendict/set</text><text x=\"750.0\" y=\"238.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">hashable, frozen</text><text x=\"430\" y=\"312\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">mutable+ordered=list · immutable+ordered=tuple · keyed=dict · unique=set · hashable-container=frozendict</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "list — the ordered, mutable workhorse"
        },
        {
          "code": "# Create a list and mutate elements at end, front, and specific index\nskills = [\"python\", \"sql\", \"git\"]\n\nskills.append(\"docker\")            # add at end            O(1)\nskills.insert(0, \"linux\")          # insert at index       O(n) — shifts!\nskills[0] = \"Linux\"                # replace               O(1)\n# Index from front/back, slice sublists, and check O(n) membership\nprint(skills[1], skills[-1])       # index, negative index\nprint(skills[1:3])                 # slice → new list\nprint(\"sql\" in skills)             # membership            O(n)\n# Remove by value, pop last element, and print remaining length and items\nskills.remove(\"git\")               # remove by value       O(n)\nlast = skills.pop()                # remove & return last  O(1)\nprint(len(skills), skills)\n",
          "lang": "python",
          "label": "list essentials"
        },
        {
          "h": "tuple — the immutable record"
        },
        {
          "code": "# Store fixed (lat, lon) pair as a tuple and unpack into variables\npoint = (28.61, 77.20)             # lat, lon\nlat, lon = point                   # unpacking\nprint(f\"{lat=}, {lon=}\")\n\n# Return multiple summary metrics packed as a tuple and unpack at call site\ndef stats(nums):\n    return min(nums), max(nums), sum(nums) / len(nums)\n\nlo, hi, avg = stats([2, 4, 9])     # functions love returning tuples\nprint(lo, hi, round(avg, 2))\n\n# Immutable tuples can serve directly as dictionary keys\nsizes = {(1, 2): \"small\"}          # tuples are hashable → dict keys\nprint(sizes[(1, 2)])\n",
          "lang": "python",
          "label": "tuples everywhere"
        },
        {
          "h": "dict — the O(1) key→value machine"
        },
        {
          "code": "# Initialize a dictionary mapping model metadata fields\nmodel = {\"name\": \"bert-base\", \"params\": 110_000_000, \"task\": \"ner\"}\n\n# Direct indexing vs. safe .get() fallback, then update and delete keys\nprint(model[\"name\"])               # KeyError if missing\nprint(model.get(\"lr\", 1e-4))       # .get avoids KeyError — default\nmodel[\"lr\"] = 3e-5                 # add / overwrite\ndel model[\"task\"]\n\n# Iterate over keys and values in insertion order and test O(1) key lookup\nfor key, value in model.items():   # insertion order is guaranteed (3.7+)\n    print(f\"{key}: {value}\")\n\nprint(\"params\" in model)           # membership checks KEYS, O(1)\n",
          "lang": "python",
          "label": "dict essentials"
        },
        {
          "h": "set — uniqueness and fast membership"
        },
        {
          "code": "# Compute set union (|), intersection (&), and difference (-) in O(n)\npy_devs = {\"aarav\", \"diya\", \"kabir\"}\nml_devs = {\"diya\", \"om\"}\n\nprint(py_devs | ml_devs)           # union\nprint(py_devs & ml_devs)           # intersection → {'diya'}\nprint(py_devs - ml_devs)           # difference\n\n# Deduplicate a list with set() and contrast O(n) list scan vs. O(1) set lookup\ntags = [\"py\", \"ml\", \"py\", \"dl\", \"py\"]\nprint(set(tags))                   # instant dedupe\nprint(\"ml\" in tags, \"ml\" in set(tags))   # O(n) vs O(1)\n",
          "lang": "python",
          "label": "set operations"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Slicing — the [start:stop:step] language"
        },
        {
          "code": "# Slice ranges with half-open [start:stop], omitted endpoints, step, and reverse step\nxs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]\n\nprint(xs[2:5])        # [2, 3, 4]         stop is EXCLUSIVE\nprint(xs[:3])         # first three\nprint(xs[-3:])        # last three\n# Stride by 2, reverse the full list, and slice backwards from index 5 down to 3\nprint(xs[::2])        # every 2nd → [0, 2, 4, 6, 8]\nprint(xs[::-1])       # reversed copy\nprint(xs[5:2:-1])     # [5, 4, 3]         negative step walks backwards\n",
          "lang": "python",
          "label": "slice like a surgeon"
        },
        {
          "h": "Comprehensions — the Python superpower"
        },
        {
          "code": "# Build lists via map, filter, and combined map+filter comprehensions\nnums = [1, 2, 3, 4, 5, 6]\n\nsquares          = [n * n for n in nums]                 # transform\nevens            = [n for n in nums if n % 2 == 0]       # filter\nlabels           = [str(n) for n in nums if n % 2]       # both\n\n# Build dictionary, set, and flattened 2D list comprehensions\nname_len         = {w: len(w) for w in [\"ml\", \"python\"]} # dict comp\nunique_lens      = {len(w) for w in [\"ml\", \"dl\", \"nlp\"]} # set comp\nflat             = [v for row in [[1, 2], [3, 4]] for v in row]   # nested\n\n# Transpose a 2x3 matrix into 3x2 by unpacking rows into zip()\nmatrix = [[1, 2, 3], [4, 5, 6]]\ntransposed       = [list(col) for col in zip(*matrix)]   # transpose!\nprint(transposed)       # [[1, 4], [2, 5], [3, 6]]\n",
          "lang": "python",
          "label": "list / dict / set comprehensions"
        },
        {
          "note": {
            "t": "tip",
            "title": "Readability rule",
            "text": "One <code>for</code> + one <code>if</code> reads beautifully. Three nested comprehensions read terribly — that is the moment to write a real loop or a function. Comprehensions are for the reader, not to show off."
          }
        },
        {
          "h": "collections — the specialist kit"
        },
        {
          "code": "# Import specialized containers from collections\nfrom collections import Counter, defaultdict, deque, namedtuple\n\n# Tally item frequencies and fetch the top 2 counts\nvotes = [\"ml\", \"dl\", \"ml\", \"cv\", \"ml\", \"dl\"]\nprint(Counter(votes).most_common(2))    # [('ml', 3), ('dl', 2)]\n\n# Auto-initialize empty lists for unseen keys when grouping pairs\ngrouped = defaultdict(list)             # missing key auto-creates []\nfor lang, dev in [(\"py\", \"A\"), (\"ml\", \"B\"), (\"py\", \"C\")]:\n    grouped[lang].append(dev)\nprint(dict(grouped))                    # {'py': ['A', 'C'], 'ml': ['B']}\n\n# Maintain a fixed-size sliding window that automatically drops oldest items\nwindow = deque(maxlen=3)                # sliding window, O(1) both ends\nfor x in [1, 2, 3, 4]:\n    window.append(x)\nprint(window)                           # deque([2, 3, 4], maxlen=3)\n\n# Create a lightweight immutable Point tuple subclass with named fields\nPoint = namedtuple(\"Point\", [\"x\", \"y\"])\np = Point(3, 4)\nprint(p.x, p.y)                         # 3 4 — tuple with names\n",
          "lang": "python",
          "label": "Counter, defaultdict, deque, namedtuple"
        },
        {
          "h": "Unpacking & star expressions"
        },
        {
          "code": "# Starred unpacking captures arbitrary middle, prefix, or suffix slices\nfirst, *rest = [1, 2, 3, 4]        # 1 [2, 3, 4]\n*init, last = [1, 2, 3, 4]         # [1, 2, 3] 4\na, (b, c) = 1, (2, 3)              # nested\n\n# Star-unpack works on any iterable, including strings\nhead, *body, tail = \"preprocessing\"     # p, recomputing…, g\nprint(head, body, tail)\n\n# Merge dictionaries with ** unpacking; later keys override earlier ones\nd1 = {\"lr\": 3e-5, \"epochs\": 3}\ncfg = {**d1, \"epochs\": 5, \"seed\": 42}   # merge + override\nprint(cfg)\n",
          "lang": "python",
          "label": "modern unpacking"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "frozendict — the 3.15 built-in"
        },
        {
          "code": "# Wrap hyperparameters in an immutable, hashable frozendict\nconfig = frozendict({\"model\": \"bert\", \"lr\": 3e-5})\n\n# Reading works like a normal dict, while item assignment raises TypeError\nprint(config[\"lr\"])          # 3e-05\n# config[\"lr\"] = 1e-4        # TypeError — frozen\n\n# hashable → can be a dict key or a set member (plain dict cannot)\n# Use frozen config directly as a cache dictionary key\ncache = {config: \"v1 result\"}\nprint(cache[config])\n",
          "lang": "python",
          "label": "immutable dictionaries (PEP 814)"
        },
        {
          "p": "Before 3.15 you hacked this with <code>types.MappingProxyType</code> or tuples-of-pairs. Now config objects, prompt templates and cache keys can be immutable <i>and</i> hashable natively — a small change that removes a whole class of 'who mutated my config' bugs in training pipelines."
        },
        {
          "h": "Choosing right — the performance view"
        },
        {
          "table": {
            "head": [
              "Operation",
              "list",
              "dict",
              "set",
              "deque"
            ],
            "rows": [
              [
                "Access by index / key",
                "O(1)",
                "O(1)",
                "—",
                "O(n)"
              ],
              [
                "Search for value",
                "O(n)",
                "—",
                "O(1)",
                "O(n)"
              ],
              [
                "Add / remove at end",
                "O(1) append / O(n) pop(0)",
                "O(1)",
                "O(1)",
                "O(1) both ends"
              ],
              [
                "Insert in middle",
                "O(n)",
                "—",
                "—",
                "O(n)"
              ],
              [
                "Deduplicate",
                "O(n) via set",
                "—",
                "built-in",
                "—"
              ],
              [
                "Memory",
                "compact",
                "heaviest",
                "medium",
                "medium"
              ]
            ],
            "cap": "The two that fix real bugs: swap <code>x in big_list</code> → <code>x in big_set</code>, and <code>list.pop(0)</code> → <code>deque.popleft()</code>."
          }
        },
        {
          "iq": [
            {
              "q": "When tuple over list?",
              "a": "Fixed-shape records, dict keys / set members (hashable), multiple return values, and any data you promise not to mutate. Signals intent and prevents accidental writes."
            },
            {
              "q": "How does a dict achieve O(1) lookup?",
              "a": "A hash table: key → hash() → bucket index → direct slot. Collisions are resolved by probing/sharing buckets. Average O(1), worst O(n) with pathological collisions; keys must be hashable (immutable)."
            },
            {
              "q": "Why is dict order guaranteed since 3.7?",
              "a": "The compact-dict implementation stores entries in insertion order as a language guarantee — code can rely on iteration order matching insertion order."
            },
            {
              "q": "List comprehension vs for-loop with append — which and why?",
              "a": "Same asymptotic cost; the comprehension avoids repeated .append attribute lookups and bytecode overhead, so it is measurably faster, and more importantly it reads as a single expression. Use loops when logic needs multiple statements."
            },
            {
              "q": "What is the difference between list.pop(0) and deque.popleft()?",
              "a": "list.pop(0) shifts every remaining element — O(n); deque.popleft() rotates a doubly-linked block structure — O(1). For queues and sliding windows, deque is the correct tool."
            }
          ]
        },
        {
          "hw": [
            "Word stats: given a paragraph, produce top-3 words with <code>Counter</code>, unique-word count with <code>set</code>, and a <code>dict</code> mapping word → first position — all in comprehensions where sensible.",
            "Transpose a 4×3 matrix using <code>zip(*matrix)</code>, then again with pure indexing; confirm both give the same result.",
            "Build a sliding 'last 5 requests' logger with <code>deque(maxlen=5)</code> and prove old entries fall off; then explain in a comment why a list would be worse."
          ]
        }
      ],
      "check": [
        "Keep the first occurrence of every string in input order. Which expression meets both requirements?",
        "list(dict.fromkeys(words))",
        "list(set(words))",
        "Dictionary keys preserve insertion order. Set iteration order is not a first-seen guarantee.",
        1
      ],
      "quiz": [
        "Data Structures",
        [
          "A file stores bytes. Text mode decodes them into characters using an encoding such as UTF-8.",
          "Control flow decides which instructions run. Use if for decisions and for to repeat work over records.",
          "A collection groups values. Lists preserve order, sets remove duplicates and dictionaries look up values by key."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "1": "Evaluate ['python', 'sql', 'git'] before assigning skills. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Call skills.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Call skills.insert and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "5": "Evaluate 'Linux' before assigning skills[0]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Call skills.remove and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Evaluate the arguments to skills.pop and call it before binding last. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "OOP & Classes",
      "definition": "A class defines how instances store data and behave. Two tickets can share methods while keeping separate status.",
      "mins": 26,
      "tags": [
        "class",
        "dunder",
        "inheritance",
        "MRO",
        "dataclass",
        "property"
      ],
      "blocks": [
        {
          "p": "Object-Oriented Programming bundles <b>data + behaviour</b> into objects. In AI code you meet OOP constantly: <code>nn.Module</code>, sklearn's <code>.fit()/.predict()</code>, LangChain's <code>BaseModel</code> chain. You do not need deep OOP theory — you need to read and design small classes confidently."
        },
        {
          "fig": {
            "t": "Inheritance and the MRO",
            "cap": "Method resolution order is the linear order Python searches for a method. Python uses C3 linearisation — left-to-right, depth-first, no class twice.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"350\" y=\"25\" width=\"160\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"47.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BaseModel</text><text x=\"430.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fit() · save()</text><line x1=\"430\" y1=\"75\" x2=\"330\" y2=\"115\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"430\" y1=\"75\" x2=\"530\" y2=\"115\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"250\" y=\"120\" width=\"160\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"330.0\" y=\"142.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Sklearn-ish</text><text x=\"330.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">predict()</text><rect x=\"450\" y=\"120\" width=\"160\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"530.0\" y=\"142.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Torch-ish</text><text x=\"530.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">forward()</text><line x1=\"330\" y1=\"170\" x2=\"400\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"530\" y1=\"170\" x2=\"470\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"370\" y=\"210\" width=\"140\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"440.0\" y=\"232.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">MyModel</text><text x=\"440.0\" y=\"250.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">super().__init__()</text><rect x=\"620\" y=\"210\" width=\"210\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"725.0\" y=\"232.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">MRO: MyModel → Torch-ish</text><text x=\"725.0\" y=\"250.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">→ Sklearn-ish → BaseModel</text><text x=\"430\" y=\"295\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">inspect it: MyModel.__mro__</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "class, __init__, self — the trio"
        },
        {
          "code": "# Define a class encapsulating model name and parameter count\nclass ModelCard:\n    \"\"\"A tiny container — every AI team tracks models like this.\"\"\"\n\n    # Store instance-specific state on self during object construction\n    def __init__(self, name: str, params_m: float):\n        self.name = name            # instance attribute\n        self.params_m = params_m\n\n    # Format a human-readable summary using instance attributes\n    def summary(self) -> str:       # a method — note self is first\n        return f\"{self.name}: {self.params_m}M params\"\n\n# Instantiate ModelCard and invoke its method and attribute\nm = ModelCard(\"resnet18\", 11.7)     # __init__ runs; self binds to m\nprint(m.summary())                  # resnet18: 11.7M params\nprint(m.name)                       # attribute access\n",
          "lang": "python",
          "label": "Your first class"
        },
        {
          "note": {
            "t": "info",
            "title": "What is self, honestly?",
            "text": "<code>self</code> is just the instance. <code>m.summary()</code> is sugar for <code>ModelCard.summary(m)</code>. Nothing magic — and that is why forgetting <code>self</code> in the parameter list is the classic beginner <code>TypeError</code>."
          }
        },
        {
          "h": "Instance vs class attributes"
        },
        {
          "code": "# Contrast class-level shared attributes with per-instance attributes\nclass ModelCard:\n    framework = \"pytorch\"           # CLASS attribute — shared by all\n\n    def __init__(self, name):\n        self.name = name            # INSTANCE attribute — per object\n\n# Setting a.framework creates an instance attribute shadowing the class value only on a\na = ModelCard(\"bert\")\nb = ModelCard(\"resnet\")\nprint(a.framework, b.framework)     # pytorch pytorch — same object\na.framework = \"sklearn\"             # this creates an INSTANCE attr on a\nprint(a.framework, b.framework)     # sklearn pytorch — b untouched\n",
          "lang": "python",
          "label": "Where the data lives"
        },
        {
          "h": "@property — computed attributes"
        },
        {
          "code": "# Expose a computed read-only attribute via @property\nclass ModelCard:\n    def __init__(self, name, params_m):\n        self.name = name\n        self.params_m = params_m\n\n    # Convert millions of parameters into exact integer count on access\n    @property\n    def params(self) -> int:\n        return int(self.params_m * 1_000_000)\n\n# Access m.params like a field; assigning fails without a setter\nm = ModelCard(\"resnet18\", 11.7)\nprint(m.params)          # 11700000 — looks like an attribute\n# m.params = 5           # AttributeError — no setter, and that's the point\n",
          "lang": "python",
          "label": "Getter without getter ceremony"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Dunder methods — teach your objects Python's syntax"
        },
        {
          "table": {
            "head": [
              "Dunder",
              "You write",
              "Python calls"
            ],
            "rows": [
              [
                "<code>__init__</code>",
                "<code>ModelCard(...)</code>",
                "on construction"
              ],
              [
                "<code>__repr__</code>",
                "<code>repr(m)</code>, REPL echo",
                "debug string — unambiguous"
              ],
              [
                "<code>__str__</code>",
                "<code>str(m)</code>, <code>print(m)</code>",
                "pretty string"
              ],
              [
                "<code>__eq__</code>",
                "<code>a == b</code>",
                "value equality"
              ],
              [
                "<code>__len__</code>",
                "<code>len(dataset)</code>",
                "collection size"
              ],
              [
                "<code>__getitem__</code>",
                "<code>dataset[3]</code>, slices",
                "indexing"
              ],
              [
                "<code>__call__</code>",
                "<code>model(x)</code>",
                "object as a function"
              ],
              [
                "<code>__iter__</code>",
                "<code>for x in obj</code>",
                "iteration"
              ],
              [
                "<code>__enter__/__exit__</code>",
                "<code>with obj:</code>",
                "context manager"
              ]
            ],
            "cap": "Implementing a few of these makes a class feel native — PyTorch's Dataset is just __len__ + __getitem__."
          }
        },
        {
          "code": "# Implement __len__, __getitem__, and __repr__ dunder methods for sequence protocol\nclass Dataset:\n    def __init__(self, rows: list[dict]):\n        self.rows = rows\n\n    # Enable len(ds) and ds[i] indexing syntax\n    def __len__(self) -> int:\n        return len(self.rows)\n\n    def __getitem__(self, i: int) -> dict:\n        return self.rows[i]\n\n    # Control developer-facing string representation\n    def __repr__(self) -> str:\n        return f\"Dataset({len(self.rows)} rows)\"\n\n# Exercise repr, indexing, and len() on a 3-row Dataset\nds = Dataset([{\"text\": \"a\"}, {\"text\": \"b\"}, {\"text\": \"c\"}])\nprint(ds)            # Dataset(3 rows)\nprint(ds[1])         # {'text': 'b'}\nprint(len(ds))       # 3\n",
          "lang": "python",
          "label": "A tiny Dataset — the pattern PyTorch formalised"
        },
        {
          "h": "Inheritance and super()"
        },
        {
          "code": "# Base class defining shared model name and training state\nclass Model:\n    def __init__(self, name: str):\n        self.name = name\n        self.trained = False\n\n    # Mark model trained and return status message\n    def train(self):\n        self.trained = True\n        return f\"{self.name} trained\"\n\n# Subclass reusing parent setup and extending train() via super()\nclass BertModel(Model):\n    def __init__(self, layers: int):\n        super().__init__(\"bert\")    # call parent __init__\n        self.layers = layers\n\n    # Call parent train() first, then append layer metadata\n    def train(self):                # OVERRIDE + extend\n        base = super().train()      # reuse parent behaviour\n        return base + f\" ({self.layers} layers)\"\n\n# Instantiate subclass, invoke overridden train(), and verify inheritance\nm = BertModel(layers=12)\nprint(m.train())        # bert trained (12 layers)\nprint(isinstance(m, Model))         # True\n",
          "lang": "python",
          "label": "Extending instead of copying"
        },
        {
          "h": "classmethod, staticmethod, and when to use which"
        },
        {
          "code": "# Contrast instance constructor, @classmethod factory, and @staticmethod helper\nclass ModelCard:\n    registry = {}\n\n    def __init__(self, name):\n        self.name = name\n\n    # Receive cls so subclasses can construct instances from a config dict\n    @classmethod\n    def from_config(cls, cfg: dict):          # alternative constructor\n        return cls(cfg[\"name\"])\n\n    # Pure utility attached to the class namespace with no self or cls\n    @staticmethod\n    def is_big(params_m: float) -> bool:      # pure utility — no self/cls\n        return params_m > 1000\n\n# Construct via classmethod and call static check directly on ModelCard\nm = ModelCard.from_config({\"name\": \"llama-8b\"})\nprint(m.name, ModelCard.is_big(8000))       # llama-8b True\n",
          "lang": "python",
          "label": "Three kinds of methods"
        },
        {
          "table": {
            "head": [
              "Decorator",
              "First arg",
              "Use for"
            ],
            "rows": [
              [
                "(none)",
                "<code>self</code>",
                " behaviour on one instance"
              ],
              [
                "<code>@classmethod</code>",
                "<code>cls</code>",
                "alternative constructors, registry hooks"
              ],
              [
                "<code>@staticmethod</code>",
                "—",
                "pure helpers that belong to the class's namespace"
              ]
            ]
          }
        },
        {
          "h": "dataclass — classes without boilerplate"
        },
        {
          "code": "# Import dataclass and field() to safely define mutable defaults\nfrom dataclasses import dataclass, field\n\n# Auto-generate __init__, __repr__, and __eq__ for configuration holders\n@dataclass\nclass TrainConfig:\n    model: str\n    lr: float = 3e-5\n    epochs: int = 3\n    # default_factory=list creates a separate list per instance\n    tags: list[str] = field(default_factory=list)   # mutable default, safely\n\n# Verify automatic __repr__ formatting and structural equality\ncfg = TrainConfig(model=\"bert\")\nprint(cfg)                       # TrainConfig(model='bert', lr=3e-05, ...)  free __repr__\nprint(cfg == TrainConfig(\"bert\"))   # True — free __eq__\n",
          "lang": "python",
          "label": "The 2026 default for data holders"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Composition over inheritance"
        },
        {
          "code": "# Component class encapsulating text-to-codepoint encoding\nclass Tokenizer:\n    def encode(self, text: str) -> list[int]:\n        return [ord(c) for c in text]\n\n# Compose a Tokenizer instance instead of inheriting from it\nclass Model:\n    def __init__(self, tokenizer: Tokenizer):   # composition\n        self.tokenizer = tokenizer\n\n    # Delegate encoding calls to the injected tokenizer component\n    def encode(self, text):\n        return self.tokenizer.encode(text)\n\n# Inject Tokenizer at construction and encode sample text\nm = Model(Tokenizer())\nprint(m.encode(\"hi\"))               # [104, 105]\n",
          "lang": "python",
          "label": "HAS-A beats IS-A for behaviour reuse"
        },
        {
          "p": "Inheritance is for <i>is-a</i> (BertModel <b>is a</b> Model). Composition is for <i>has-a</i> (Model <b>has a</b> Tokenizer). Deep inheritance trees freeze your design; composition lets you swap parts — which is exactly how Hugging Face pipelines assemble tokenizers, models and post-processors."
        },
        {
          "h": "Protocols — duck typing with static checking"
        },
        {
          "code": "# Import Protocol for structural (duck-typed) static interfaces\nfrom typing import Protocol\n\n# Any class exposing train() -> str satisfies Trainable without inheriting\nclass Trainable(Protocol):\n    def train(self) -> str: ...\n\ndef run(job: Trainable) -> str:     # any object WITH train() fits\n    return job.train()\n\n# Mini conforms structurally by implementing matching train() method\nclass Mini:                         # no inheritance needed\n    def train(self) -> str:\n        return \"mini trained\"\n\nprint(run(Mini()))                  # duck typing, but type-checked\n",
          "lang": "python",
          "label": "typing.Protocol (PEP 544)"
        },
        {
          "h": "__slots__ and small performance wins"
        },
        {
          "code": "# Restrict instance attributes to fixed __slots__ to save memory per object\nclass Row:\n    __slots__ = (\"id\", \"text\")      # no per-instance __dict__\n\n    def __init__(self, id, text):\n        self.id, self.text = id, text\n\n# Existing slot attributes work normally; unlisted attributes raise AttributeError\nr = Row(1, \"hello\")\n# r.extra = 5                        # AttributeError — slots reject new attrs\n",
          "lang": "python",
          "label": "memory-lean instances"
        },
        {
          "note": {
            "t": "tip",
            "title": "When slots matter",
            "text": "Millions of small objects (dataset rows, tokens, graph nodes) drop ~30-50% memory with <code>__slots__</code>. For a handful of config objects it is pointless noise. Measure, then apply."
          }
        },
        {
          "iq": [
            {
              "q": "What is the MRO and why does it exist?",
              "a": "The Method Resolution Order — a C3-linearised search path for attributes across the inheritance graph. It resolves diamond hierarchies deterministically: left-to-right, depth-first, each class once. Inspect with cls.__mro__."
            },
            {
              "q": "__new__ vs __init__?",
              "a": "__new__ creates and returns the instance (a static method on the class); __init__ initialises the already-created instance. __new__ matters for immutables, singletons and subclassing str/int/tuple."
            },
            {
              "q": "@classmethod vs @staticmethod?",
              "a": "classmethod receives the class (cls) and is the standard alternative-constructor pattern; staticmethod receives nothing implicit and is a namespaced pure function. Instance methods receive self."
            },
            {
              "q": "Why prefer dataclasses over manual __init__?",
              "a": "They generate __init__, __repr__, __eq__ from annotations, cut boilerplate and bugs, and support frozen=True for immutability and field(default_factory=...) for safe mutable defaults."
            },
            {
              "q": "What is duck typing and how do Protocols change it?",
              "a": "Duck typing: any object with the right methods works, no inheritance required. typing.Protocol lets static checkers verify that structural contract while keeping the flexibility."
            },
            {
              "q": "When is inheritance the wrong tool?",
              "a": "When the relationship is has-a, when the parent changes often, or when you reach 2+ levels deep just to reuse one method — use composition there."
            }
          ]
        },
        {
          "hw": [
            "Build a <code>ChatSession</code> class: messages list, <code>send(text)</code>, <code>history()</code>, and <code>__len__</code>/<code>__repr__</code>; add a <code>@classmethod from_log(file)</code> constructor.",
            "Model an ML pipeline as classes: <code>Dataset</code> (len/getitem), <code>Preprocessor</code>, <code>Trainer</code> composing them; write the MRO of a small diamond hierarchy and verify with <code>__mro__</code>.",
            "Convert a messy dict-based config you wrote earlier into a frozen <code>@dataclass</code> with defaults and a property for derived values."
          ]
        }
      ],
      "check": [
        "Two trainers share a history list declared in the class body. Where should an independent list live?",
        "self.history inside __init__",
        "Trainer.history inside __init__",
        "Mutating a class attribute affects instances that resolve to the same object. Each instance needs its own allocation.",
        0
      ],
      "quiz": [
        "OOP & Classes",
        [
          "A variable is a name referring to a value. Its type determines whether + adds numbers or joins text.",
          "A module is importable code. pip installs packages into a chosen interpreter’s environment.",
          "A class defines how instances store data and behave. Two tickets can share methods while keeping separate status."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "14": "Evaluate the arguments to ModelCard and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Bind self.name to the same object as name. Rebinding one name and changing a shared object have different effects.",
          "7": "Bind self.params_m to the same object as params_m. Rebinding one name and changing a shared object have different effects.",
          "11": "Return f'{self.name}: {self.params_m}M params' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Modules & pip",
      "definition": "A module is importable code. pip installs packages into a chosen interpreter’s environment.",
      "mins": 24,
      "tags": [
        "imports",
        "pip 26",
        "uv 0.14",
        "venv",
        "pyproject.toml"
      ],
      "blocks": [
        {
          "p": "Real projects are never one file. This topic covers how Python <b>imports</b> code, how packages are structured, and how 2026-grade tooling — <b>pip 26.3</b> and <b>uv 0.14</b> — installs dependencies into isolated environments. This is the topic that stops 'it works on my laptop' forever."
        },
        {
          "fig": {
            "t": "The import resolution flow",
            "cap": "When you write `import langchain`, Python walks sys.path in order. First match wins — which is why a stray top-level .py file can shadow a library.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"120\" width=\"170\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"115.0\" y=\"145.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">import pandas</text><text x=\"115.0\" y=\"163.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">in your_module.py</text><line x1=\"205\" y1=\"148\" x2=\"265\" y2=\"148\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"235.0\" y=\"141.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">search</text><rect x=\"270\" y=\"30\" width=\"240\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"52.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">1. sys.modules cache</text><text x=\"390.0\" y=\"70.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">already imported? reuse</text><rect x=\"270\" y=\"95\" width=\"240\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">2. built-in modules</text><text x=\"390.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">sys, math, json…</text><rect x=\"270\" y=\"160\" width=\"240\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"182.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">3. sys.path entries</text><text x=\"390.0\" y=\"200.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">project dir, .venv site-packages</text><rect x=\"270\" y=\"225\" width=\"240\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"247.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">4. ModuleNotFoundError</text><text x=\"390.0\" y=\"265.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">nothing matched</text><line x1=\"515\" y1=\"148\" x2=\"575\" y2=\"148\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"580\" y=\"120\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"700.0\" y=\"145.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">module object created</text><text x=\"700.0\" y=\"163.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">code executed once, cached</text><text x=\"430\" y=\"288\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">print(sys.path) to see your order — venv site-packages sits near the front</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Imports — four forms"
        },
        {
          "code": "# Import full stdlib module and use conventional aliases or selective imports\nimport math                          # whole module\nprint(math.sqrt(2))\n\n# Bind conventional alias (np) and import specific symbols from submodules\nimport numpy as np                   # module with an alias (community names!)\nfrom pathlib import Path             # one object from a module\nfrom collections.abc import Callable # from a subpackage\n\n# NEVER do this in real code: from x import *  — pollutes the namespace\n",
          "lang": "python",
          "label": "import styles"
        },
        {
          "h": "Your own modules and packages"
        },
        {
          "code": "mlproject/\n├─ pyproject.toml          # project metadata + dependencies (the modern standard)\n├─ README.md\n├─ src/\n│  └─ mlproject/\n│     ├─ __init__.py       # marks the package (empty is fine)\n│     ├─ data.py           # module\n│     └─ models/\n│        ├─ __init__.py\n│        └─ train.py       # submodule\n└─ tests/\n",
          "lang": "text",
          "label": "A standard project layout (2026)"
        },
        {
          "code": "# Import specific functions or alias a submodule from a src-layout package\nfrom mlproject.data import load_csv\nfrom mlproject.models.train import train_model\nimport mlproject.data as data_mod\n",
          "lang": "python",
          "label": "importing inside that layout"
        },
        {
          "h": "__name__ == \"__main__\" — script vs import"
        },
        {
          "code": "# Public training entry point exposed for callers\ndef train_model():\n    print(\"training…\")\n\n# Leading underscore marks internal helper not part of public API\ndef _demo():\n    train_model()                       # private helper, underscore = internal\n\n# Guard ensures _demo() runs only as a script, not when imported\nif __name__ == \"__main__\":              # True ONLY when run directly\n    _demo()\n",
          "lang": "python",
          "label": "train.py"
        },
        {
          "code": "\n# Running directly executes __main__ block; importing skips it\npy src\\mlproject\\models\\train.py   # __name__ == \"__main__\" → demo runs\npy -c \"import mlproject.models.train\"   # imported → demo skipped\n",
          "lang": "powershell",
          "label": "Both behaviours"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Environments — why and how"
        },
        {
          "note": {
            "t": "danger",
            "title": "The rule",
            "text": "<b>Never install project packages into your global Python.</b> One project needs numpy 1.x, another numpy 2.x — a global site-packages cannot satisfy both. Every project gets its own <b>virtual environment</b>, in the project folder."
          }
        },
        {
          "code": "\n# Enter project root, create .venv, and activate it in PowerShell\ncd C:\\code\\mlproject\npy -m venv .venv                          # create the environment\n.venv\\Scripts\\Activate.ps1                # activate (PowerShell)\n# Upgrade pip inside .venv, install packages, inspect installed list, and exit\npy -m pip install --upgrade pip           # pip 26.3.x inside the venv\npip install pandas scikit-learn\npip list\ndeactivate                                # leave the environment\n",
          "lang": "powershell",
          "label": "venv on Windows — the commands you will type weekly"
        },
        {
          "note": {
            "t": "win",
            "title": "If activation fails with 'running scripts is disabled'",
            "text": "PowerShell's execution policy blocks Activate.ps1 by default. One-time fix for your user only:<br><code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> — then rerun the activation. This is a Windows guardrail, not a Python error."
          }
        },
        {
          "code": "# on disk\n.venv\\\n ├─ Scripts\\            # python.exe, pip.exe, Activate.ps1 (Windows: Scripts, not bin)\n └─ Lib\\site-packages\\  # your installed packages live HERE only\n\n# activate = prepend .venv\\Scripts to PATH so `python`/`pip`\n# resolve to the venv copies. Nothing else changes on your machine.\n",
          "lang": "text",
          "label": "What activation actually does"
        },
        {
          "h": "pip 26 — installing and pinning"
        },
        {
          "code": "\n# Install latest, bounded-range, exact-pinned, and requirements.txt dependencies\npip install requests                 # latest version\npip install \"numpy>=2.0,<3\"          # version range — read it: numpy 2.x only\npip install \"pandas==2.3.4\"          # exact pin\npip install -r requirements.txt      # from a file\n# Audit outdated packages, inspect metadata, uninstall, and upgrade pip safely\npip list --outdated                  # what can be upgraded\npip show pandas                      # version, deps, location\npip uninstall pandas\npy -m pip install --upgrade pip      # upgrade pip itself (best practice form)\n",
          "lang": "powershell",
          "label": "pip essentials (Dec 2026 → pip 26.3.x)"
        },
        {
          "code": "# pip freeze > requirements.txt   (inside the venv)\nnumpy==2.3.2\npandas==2.3.4\nscikit-learn==1.8.0\n",
          "lang": "text",
          "label": "requirements.txt — generated and reproducible"
        },
        {
          "note": {
            "t": "info",
            "title": "Why <code>py -m pip</code>?",
            "text": "<code>pip</code> alone can resolve to the wrong environment's pip; <code>py -m pip</code> guarantees pip installs into <i>that interpreter</i>. Same logic as <code>python -m pip</code> everywhere else. Senior habit, one extra word."
          }
        },
        {
          "h": "pyproject.toml — the modern project file"
        },
        {
          "code": "[project]\nname = \"mlproject\"\nversion = \"0.1.0\"\nrequires-python = \">=3.13\"\ndependencies = [\n    \"numpy>=2.3\",\n    \"pandas>=2.3\",\n]\n\n[project.optional-dependencies]\ndev = [\"ruff>=0.14\", \"pytest>=9\"]\n\n[tool.ruff]\nline-length = 100\n",
          "lang": "text",
          "label": "pyproject.toml"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "uv 0.14 — the 2026 default for serious projects"
        },
        {
          "p": "<b>uv</b> (Astral, version 0.14.0 as of 17 December 2026) is a Rust-based drop-in replacement for pip + venv + pyenv that is 10-100× faster and manages Python versions too. Startups and most new ML repos in 2026 default to uv. Learn pip first (it is universal), then move to uv."
        },
        {
          "code": "\n# Install uv on Windows via the official PowerShell installer\npowershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"\n\n# Initialize a uv project on Python 3.13, add locked deps, and run directly\ncd C:\\code\\mlproject\nuv init --python 3.13        # create project metadata for the practice version\nuv add pandas scikit-learn   # resolves + installs + writes lockfile (uv.lock)\nuv run train.py              # runs IN the project venv, no activation needed\nuv python install 3.13       # even manages Python versions\n",
          "lang": "powershell",
          "label": "uv on Windows"
        },
        {
          "table": {
            "head": [
              "Task",
              "pip + venv (classic)",
              "uv (2026 default)"
            ],
            "rows": [
              [
                "Create environment",
                "<code>py -m venv .venv</code> + activate",
                "<code>uv init</code> / <code>uv venv</code> — no activation"
              ],
              [
                "Install packages",
                "<code>pip install pkg</code>",
                "<code>uv add pkg</code> (writes uv.lock)"
              ],
              [
                "Run script",
                "activate, then <code>py app.py</code>",
                "<code>uv run app.py</code>"
              ],
              [
                "Pin everything",
                "<code>pip freeze &gt; reqs.txt</code>",
                "uv.lock — cross-machine reproducible"
              ],
              [
                "Manage Pythons",
                "winget / installer per version",
                "<code>uv python install 3.13</code>"
              ],
              [
                "Speed",
                "baseline",
                "10-100× faster (parallel, cached)"
              ]
            ],
            "cap": "Both are correct answers in an interview. 'I use uv for speed and reproducibility, but I know pip/venv fundamentals' is the senior phrasing."
          }
        },
        {
          "h": "Wheels, sdists and why some installs compile"
        },
        {
          "list": [
            "<b>wheel (.whl)</b> — prebuilt binary package; installs in seconds. numpy/pandas ship wheels for Windows + CPython 3.15.",
            "<b>sdist (.tar.gz)</b> — source distribution; pip builds it locally (needs a compiler). Happens mainly for niche/unmaintained packages.",
            "Since mid-2025, PyPI enforces <b>trusted publishing</b> for uploads and pip 26 verifies wheel metadata more strictly — a quieter, safer supply chain. Still: pin versions, and never <code>pip install</code> a random URL."
          ]
        },
        {
          "iq": [
            {
              "q": "Why must every project use a virtual environment?",
              "a": "Dependency conflicts: two projects needing different versions of one package cannot coexist in global site-packages. A venv isolates each project's interpreter paths and packages, keeping machines clean and builds reproducible."
            },
            {
              "q": "What is the difference between pip freeze and a pyproject.toml dependency list?",
              "a": "pip freeze dumps the full transitive closure with exact versions (a lockfile snapshot); pyproject.toml declares direct dependencies with ranges (intent). Modern projects declare intent in pyproject.toml and lock with uv.lock."
            },
            {
              "q": "Why does `import mymodule.py` fail but `import mymodule` work?",
              "a": "Import statements take module names, not file paths. The extension is implicit; with the .py suffix Python looks for a package named 'mymodule' containing 'py'."
            },
            {
              "q": "How does Python decide where to look for imports?",
              "a": "sys.path in order: script directory (or cwd for -m), then PYTHONPATH entries, then venv/stdlib site-packages. First match wins, so local files can shadow libraries — a classic debugging gotcha."
            },
            {
              "q": "What does `uv run` do that manual activation does not?",
              "a": "It guarantees execution inside the project's locked environment — syncing the venv to uv.lock first if needed — without mutating your shell PATH. Activation is shell state; uv run is process-scoped and reproducible."
            }
          ]
        },
        {
          "hw": [
            "Create <code>tools/</code> with <code>textutils.py</code> (a <code>clean(text)</code> function), import it from <code>main.py</code>, and add an <code>if __name__ == '__main__'</code> demo to both.",
            "Spin up a venv, install pandas + scikit-learn, <code>pip freeze</code> into requirements.txt, delete the venv, recreate it, and reinstall from the file — a full reproducibility drill.",
            "Convert the same project to uv: <code>uv init</code>, <code>uv add</code>, <code>uv run</code>. Compare uv.lock against your requirements.txt and note the difference in a README line."
          ]
        }
      ],
      "check": [
        "Importing train.py starts a six-hour job. What should guard the entry point?",
        "if __name__ == \"__main__\"",
        "if __file__",
        "Both imports and direct execution can define __file__. The main guard separates the two paths.",
        1
      ],
      "quiz": [
        "Modules & pip",
        [
          "A function is a named operation. Parameters receive inputs and return hands a result to the caller.",
          "A module is importable code. pip installs packages into a chosen interpreter’s environment.",
          "Control flow decides which instructions run. Use if for decisions and for to repeat work over records."
        ],
        1
      ],
      "workshop": {
        "block": 9,
        "line": 6,
        "guide": {
          "9": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Call train_model and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call _demo and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "File Handling",
      "definition": "A file stores bytes. Text mode decodes them into characters using an encoding such as UTF-8.",
      "mins": 22,
      "tags": [
        "open()",
        "pathlib",
        "json",
        "csv",
        "UTF-8"
      ],
      "blocks": [
        {
          "p": "ML engineering is mostly moving data around: datasets in, results out, configs from disk, logs to files. Python's file tools — <code>open()</code>, <code>pathlib</code>, <code>json</code>, <code>csv</code> — are small but must be used precisely. On Windows, paths and encodings are where the bugs live; Python 3.15's UTF-8 default (PEP 686) finally fixed the encoding half."
        },
        {
          "fig": {
            "t": "Text mode vs binary mode",
            "cap": "open() has two layers: buffering (binary bytes) and, in text mode, decoding into str. Every encoding bug happens at the text layer.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"95\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"115.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">your code</text><text x=\"115.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">f.read()</text><line x1=\"195\" y1=\"123\" x2=\"250\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"255\" y=\"95\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"355.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TextIOWrapper</text><text x=\"355.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">bytes → str (UTF-8)</text><line x1=\"460\" y1=\"123\" x2=\"515\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"520\" y=\"95\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"595.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BufferedReader</text><text x=\"595.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">raw bytes</text><line x1=\"675\" y1=\"123\" x2=\"730\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"735\" y=\"95\" width=\"100\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"785.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">file</text><text x=\"785.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">on disk</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">mode=\"r\" → both layers · mode=\"rb\" → skip the decoder (images, npy, parquet)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "open() + with — the only pattern you need"
        },
        {
          "code": "# write — \"w\" truncates; \"a\" appends\nwith open(\"notes.txt\", \"w\", encoding=\"utf-8\") as f:\n    f.write(\"line 1\\n\")\n    f.write(\"line 2\\n\")\n\n# read whole file\nwith open(\"notes.txt\", encoding=\"utf-8\") as f:\n    text = f.read()\n\n# read line by line — streams, safe for 10 GB files\nwith open(\"notes.txt\", encoding=\"utf-8\") as f:\n    for line in f:\n        # Strip trailing newline before printing\n        print(line.rstrip())\n\n# read all lines into a list (small files only)\nwith open(\"notes.txt\", encoding=\"utf-8\") as f:\n    lines = f.readlines()\n",
          "lang": "python",
          "label": "read and write text"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why `with`?",
            "text": "<code>with</code> is a context manager: it guarantees <code>f.close()</code> even if your code crashes mid-block. Unclosed files lock handles on Windows and can lose buffered writes. <code>with</code> is not optional style — it is the correct API."
          }
        },
        {
          "table": {
            "head": [
              "Mode",
              "Meaning",
              "Position"
            ],
            "rows": [
              [
                "<code>r</code>",
                "read text (default)",
                "start; error if missing"
              ],
              [
                "<code>w</code>",
                "write text — <b>truncates existing!</b>",
                "start; creates if missing"
              ],
              [
                "<code>a</code>",
                "append text",
                "end; creates if missing"
              ],
              [
                "<code>x</code>",
                "exclusive create — fails if exists",
                "start"
              ],
              [
                "<code>r+</code>",
                "read + write",
                "start"
              ],
              [
                "<code>rb / wb / ab</code>",
                "binary variants — images, npz, models",
                "—"
              ]
            ],
            "cap": "The classic bug: opening <code>w</code> to 'add a line' and wiping the file. Append is <code>a</code>."
          }
        },
        {
          "h": "pathlib — modern paths (and a Windows favourite)"
        },
        {
          "code": "# Import Path for object-oriented filesystem path manipulation\nfrom pathlib import Path\n\n# Use raw string r\"...\" for Windows backslashes and inspect path attributes\np = Path(r\"C:\\code\\mlproject\\data\\train.csv\")   # raw string — backslashes safe\nprint(p.exists(), p.suffix, p.stem)             # True .csv train\nprint(p.parent)                                  # C:\\code\\mlproject\\data\n\n# build paths portably — / operator, never string concat\n# Glob all CSV files under data/ and print each file's byte size\ndata_dir = Path(\"data\")\ncsvs = sorted(data_dir.glob(\"*.csv\"))            # pattern search\nfor f in csvs:\n    print(f.name, f.stat().st_size, \"bytes\")\n\n# Join output path, create missing parent directories, and read UTF-8 text\nout = data_dir / \"processed\" / \"clean.csv\"\nout.parent.mkdir(parents=True, exist_ok=True)    # make dirs in one call\ntext = out.read_text(encoding=\"utf-8\")           # one-liner read\n",
          "lang": "python",
          "label": "Path objects do everything"
        },
        {
          "note": {
            "t": "win",
            "title": "Backslashes",
            "text": "Windows paths contain <code>\\</code>, which Python strings treat as escapes (<code>\\n</code>, <code>\\t</code>). Two fixes: raw strings <code>r\"C:\\code\\new\"</code>, or <code>pathlib</code> with forward slashes — <code>Path(\"C:/code/new\")</code> works fine on Windows. Never hand-concatenate with <code>+</code>."
          }
        },
        {
          "h": "JSON — configs, API payloads, model cards"
        },
        {
          "code": "# Import json for file and string serialization\nimport json\n\nconfig = {\"model\": \"bert\", \"lr\": 3e-5, \"layers\": [12, 768]}\n\n# Serialize dictionary to formatted JSON on disk, then read it back\nwith open(\"config.json\", \"w\", encoding=\"utf-8\") as f:\n    json.dump(config, f, indent=2)               # object → file\n\nwith open(\"config.json\", encoding=\"utf-8\") as f:\n    loaded = json.load(f)                        # file → object\n\n# Round-trip through an in-memory JSON string and inspect parsed float type\ns = json.dumps(config)                           # object → str\nback = json.loads(s)                             # str → object\nprint(type(loaded[\"lr\"]))                        # float — JSON has no tuples/None→null\n",
          "lang": "python",
          "label": "json round-trip"
        },
        {
          "table": {
            "head": [
              "Python",
              "JSON",
              "Note"
            ],
            "rows": [
              [
                "<code>dict</code>",
                "object",
                "keys must be str"
              ],
              [
                "<code>list, tuple</code>",
                "array",
                "tuple comes back as list"
              ],
              [
                "<code>str</code>",
                "string",
                "always UTF-8"
              ],
              [
                "<code>int / float</code>",
                "number",
                "big ints OK"
              ],
              [
                "<code>True / False</code>",
                "true / false",
                "lowercase"
              ],
              [
                "<code>None</code>",
                "null",
                "—"
              ]
            ]
          }
        },
        {
          "h": "CSV — the dataset format"
        },
        {
          "code": "# Import csv and Path for header-keyed tabular reading and writing\nimport csv\nfrom pathlib import Path\n\nrows = [\n    {\"name\": \"Aarav\", \"score\": 91.5},\n    {\"name\": \"Diya\",  \"score\": 88.0},\n]\n\n# Write rows with DictWriter using newline=\"\" so Windows does not double line endings\nwith open(\"scores.csv\", \"w\", newline=\"\", encoding=\"utf-8\") as f:\n    w = csv.DictWriter(f, fieldnames=[\"name\", \"score\"])\n    w.writeheader()\n    w.writerows(rows)\n\n# Stream rows back as dicts and parse string numeric fields with float()\nwith open(\"scores.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    for row in csv.DictReader(f):\n        print(row[\"name\"], float(row[\"score\"]) + 1)\n\n# NOTE: newline=\"\" is REQUIRED on Windows or you get blank rows in Excel.\n",
          "lang": "python",
          "label": "csv module — DictReader is the good part"
        },
        {
          "note": {
            "t": "info",
            "title": "When to graduate to pandas",
            "text": "<code>csv</code> is for plumbing; the moment you want analysis — filtering, grouping, stats — switch to <b>pandas</b> (Level 2 chapter). Knowing the stdlib version makes pandas feel like a luxury, not magic."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Encoding — the full 2026 picture"
        },
        {
          "p": "A text file is bytes + an agreement about how bytes map to characters. UTF-8 is that agreement for the internet and, since <b>PEP 686 in Python 3.15</b>, the default for Python itself on every OS — including Windows, which historically opened files in <code>cp1252</code> and crashed on anything non-ASCII. Rule for code you write: <b>always pass <code>encoding=\"utf-8\"</code> anyway</b> — it is documentation, and it keeps your script correct even on Python 3.12 machines."
        },
        {
          "code": "# Decode UTF-8 bytes correctly vs. misdecoding them as latin-1 (mojibake)\nraw = b\"caf\\xc3\\xa9\"                 # UTF-8 bytes\nprint(raw.decode(\"utf-8\"))           # café\nprint(raw.decode(\"latin-1\"))         # cafÃ©  — mojibake: wrong agreement\n\n# Legacy files you cannot fix? Degrade, don't crash:\n# Replace invalid byte sequences with U+FFFD instead of raising UnicodeDecodeError\ndata = b\"\\xff\\xfe unknown bytes\"\nprint(data.decode(\"utf-8\", errors=\"replace\"))    # ��� unknown bytes\n",
          "lang": "python",
          "label": "decode errors, handled like an engineer"
        },
        {
          "h": "Safe writes — never corrupt the only copy"
        },
        {
          "code": "# Import os, tempfile, and Path for crash-safe atomic file replacement\nimport os, tempfile\nfrom pathlib import Path\n\n# Write to a same-directory temp file, then atomically swap into place\ndef atomic_write(path: Path, text: str) -> None:\n    \"\"\"Write to a temp file, then swap — readers never see half a file.\"\"\"\n    fd, tmp = tempfile.mkstemp(dir=path.parent, suffix=\".tmp\")\n    try:\n        with os.fdopen(fd, \"w\", encoding=\"utf-8\") as f:\n            f.write(text)\n        os.replace(tmp, path)        # atomic on Windows (3.3+) and POSIX\n    except BaseException:\n        # Clean up orphan temp file if writing or replacing fails\n        os.unlink(tmp)\n        raise\n\natomic_write(Path(\"results.json\"), '{\"acc\": 0.93}')\n",
          "lang": "python",
          "label": "atomic write pattern"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why this matters",
            "text": "If a training run dies mid-write, <code>open('results.json','w')</code> leaves a truncated file that quietly poisons the next run. Atomic swap = readers always see either the old file or the new one, never garbage. This is the pattern behind real checkpoint savers."
          }
        },
        {
          "h": "Binary files and the rest of the toolbox"
        },
        {
          "code": "# binary: images, .npy tensors, model weights — no encoding layer\n# Write raw PNG magic bytes in binary mode and read back the first 8 bytes\nwith open(\"blob.bin\", \"wb\") as f:\n    f.write(b\"\\x89PNG\\r\\n\\x1a\\n\")\n\nwith open(\"blob.bin\", \"rb\") as f:\n    head = f.read(8)\nprint(head[:4])                      # b'\\x89PNG'\n\n# Copy files and zip entire directories using shutil\nimport shutil\nshutil.copy(\"blob.bin\", \"backup.bin\")            # file copy\nshutil.make_archive(\"run1\", \"zip\", \"data\")       # zip a folder\n\n# Create an auto-deleted temporary scratch directory via context manager\nimport tempfile\nwith tempfile.TemporaryDirectory() as td:        # self-cleaning scratch space\n    scratch = __import__(\"pathlib\").Path(td) / \"x.txt\"\n    scratch.write_text(\"temp\")\n    print(scratch.exists())          # True\nprint(\"cleaned automatically\")\n",
          "lang": "python",
          "label": "binary + friends"
        },
        {
          "iq": [
            {
              "q": "Why use `with` to open files?",
              "a": "It is the context-manager contract: the file is closed deterministically even on exceptions. Without it, buffered data can be lost and Windows keeps file handles locked until GC happens to close them."
            },
            {
              "q": "What changed about encodings in Python 3.15?",
              "a": "PEP 686 made UTF-8 the default text encoding on all platforms, ending Windows' cp1252 default. Passing encoding='utf-8' explicitly is still best practice for cross-version clarity."
            },
            {
              "q": "What does mode 'w' do that surprises beginners?",
              "a": "It truncates the file to zero length immediately on open — 'w' means overwrite, not modify. Appending is 'a'; refusing to clobber is 'x'."
            },
            {
              "q": "Path('C:/data') vs 'C:\\\\data' string concat — why does pathlib win?",
              "a": "Path objects join with the / operator using OS-correct separators, parse extensions/suffixes, glob, and give mkdir/stat/rename as methods. String concatenation is where missing backslashes and double-slash bugs come from."
            },
            {
              "q": "How would you read a 20 GB log file without running out of RAM?",
              "a": "Iterate the file object line by line (streams), or chunk it with f.read(size) in a loop, process and discard. Never .read() or .readlines() — they load everything into memory."
            }
          ]
        },
        {
          "hw": [
            "Build <code>log_tool.py</code>: append timestamped lines to <code>run.log</code>, then read only the last 5 with a streaming loop (no readlines()).",
            "Write a config round-trip: save a nested dict to <code>config.json</code>, load it back, assert equality, and deliberately break the JSON to read the JSONDecodeError.",
            "Implement <code>atomic_write</code> and prove it: raise inside the write block and show the original file survived intact."
          ]
        }
      ],
      "check": [
        "A 20 GB log exceeds RAM. How do you count matching records with bounded extra space for ordinary short lines?",
        "Iterate over the open file",
        "Use readlines() then iterate",
        "The file iterator supplies one line at a time. readlines materialises every line before counting begins.",
        1
      ],
      "quiz": [
        "File Handling",
        [
          "A file stores bytes. Text mode decodes them into characters using an encoding such as UTF-8.",
          "A data contract specifies accepted values. A unit test makes each expectation executable, including rejection cases.",
          "An exception signals that an operation failed. Catch the specific failure you can recover from."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "2": "Call f.write and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "3": "Call f.write and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Evaluate the arguments to f.read and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "11": "Bind line to each item of f. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "17": "Evaluate the arguments to f.readlines and call it before binding lines. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Exceptions",
      "definition": "An exception signals that an operation failed. Catch the specific failure you can recover from.",
      "mins": 20,
      "tags": [
        "try/except",
        "raise",
        "custom exceptions",
        "EAFP"
      ],
      "blocks": [
        {
          "p": "Things fail: files are missing, APIs time out, users type nonsense. <b>Exceptions</b> are Python's way of turning failure into a value you can handle. The skill is not 'wrapping everything in try/except' — it is failing fast, handling what you can fix, and letting everything else crash loudly."
        },
        {
          "fig": {
            "t": "Exception control flow",
            "cap": "try → error? jump to matching except → finally always runs. No matching handler? the exception propagates up the call stack and crashes the program.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"110\" width=\"140\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"100.0\" y=\"137.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">try:</text><text x=\"100.0\" y=\"155.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">risky code</text><line x1=\"175\" y1=\"140\" x2=\"225\" y2=\"90\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"200.0\" y=\"108.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">no error</text><line x1=\"175\" y1=\"140\" x2=\"225\" y2=\"190\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"200.0\" y=\"158.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">error raised</text><rect x=\"230\" y=\"60\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"305.0\" y=\"85.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">else</text><text x=\"305.0\" y=\"103.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">runs on success</text><rect x=\"230\" y=\"175\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"305.0\" y=\"200.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">except E:</text><text x=\"305.0\" y=\"218.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">handle it</text><line x1=\"385\" y1=\"88\" x2=\"440\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"385\" y1=\"203\" x2=\"440\" y2=\"160\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"445\" y=\"125\" width=\"140\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"515.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">finally</text><text x=\"515.0\" y=\"168.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">ALWAYS runs</text><line x1=\"590\" y1=\"153\" x2=\"640\" y2=\"153\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"615.0\" y=\"146.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">cleanup done</text><rect x=\"645\" y=\"125\" width=\"180\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"735.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">program continues</text><text x=\"735.0\" y=\"168.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">or crashes loudly</text><text x=\"430\" y=\"275\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">finally executes even during return / break / unhandled crash</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "try / except — catch what you can handle"
        },
        {
          "code": "# Catch ZeroDivisionError specifically and return None on divide-by-zero\ndef safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        print(\"cannot divide by zero\")\n        return None\n\n# Verify normal division and guarded zero-denominator handling\nprint(safe_div(10, 2))    # 5.0\nprint(safe_div(10, 0))    # cannot divide by zero → None\n",
          "lang": "python",
          "label": "the basic pattern"
        },
        {
          "list": [
            "Catch the <b>specific</b> exception — <code>except ValueError:</code>, never a bare <code>except:</code>.",
            "Multiple types: <code>except (ValueError, TypeError) as e:</code>.",
            "An unhandled exception stops the program with a <b>traceback</b> — read it bottom-up: the last line is the error type + message, the lines above are the path your code took to get there."
          ]
        },
        {
          "h": "The exception family tree"
        },
        {
          "code": "BaseException\n ├─ SystemExit / KeyboardInterrupt   # not your everyday errors\n └─ Exception                        # ← catch from here downward\n     ├─ ValueError                   # right type, wrong value — int(\"abc\")\n     ├─ TypeError                    # wrong type — \"a\" + 5\n     ├─ KeyError / IndexError        # missing dict key / list index\n     ├─ FileNotFoundError            # OSError family\n     ├─ ZeroDivisionError\n     └─ RuntimeError → ...           # e.g. RuntimeError in torch loops\n",
          "lang": "text",
          "label": "BaseException → what you actually catch"
        },
        {
          "note": {
            "t": "danger",
            "title": "Why bare except is a bug, not style",
            "text": "<code>except:</code> also swallows <code>KeyboardInterrupt</code> and <code>SystemExit</code> — your program becomes unkillable mid-training and errors vanish silently. Minimum bar: <code>except Exception:</code>, and even that only at a boundary where you log and re-raise or recover."
          }
        },
        {
          "h": "raise — failing on purpose"
        },
        {
          "code": "# Reject non-positive learning rates immediately with a clear ValueError\ndef set_lr(value):\n    if value <= 0:\n        raise ValueError(f\"lr must be > 0, got {value}\")   # fail FAST\n    return value\n\n# Valid call succeeds; negative value triggers immediate traceback\nset_lr(3e-5)\nset_lr(-1)      # ValueError: lr must be > 0, got -1  ← the best kind of crash\n",
          "lang": "python",
          "label": "raise with intent"
        },
        {
          "note": {
            "t": "tip",
            "title": "Fail fast, fail loud",
            "text": "A function that silently continues with bad input produces garbage two hours later in training. A <code>ValueError</code> at the boundary pinpoints the bug in seconds. Senior code raises early and often; beginner code hides errors with <code>print</code> and moves on."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "else and finally"
        },
        {
          "code": "# Import json and Path for structured config loading with full try/except/else/finally\nimport json\nfrom pathlib import Path\n\ndef load_config(path: str) -> dict:\n    try:\n        text = Path(path).read_text(encoding=\"utf-8\")\n        return json.loads(text)\n    # Recover gracefully if missing, but re-raise if JSON syntax is corrupt\n    except FileNotFoundError:\n        print(f\"{path} missing — using defaults\")\n        return {}\n    except json.JSONDecodeError as e:\n        print(f\"bad JSON in {path}: {e}\")\n        raise                      # re-raise: corrupt config is fatal, not mine to fix\n    # Execute else on success only, and finally unconditionally\n    else:\n        print(\"config loaded\")     # runs only when NO exception happened\n    finally:\n        print(\"always — audit log, close handles…\")\n",
          "lang": "python",
          "label": "full form"
        },
        {
          "note": {
            "t": "info",
            "title": "else vs finally",
            "text": "<code>else</code> = 'no error happened' (keeps try-block minimal so you don't accidentally catch errors from your own handling code). <code>finally</code> = cleanup that must run regardless — file/socket closes, lock releases."
          }
        },
        {
          "h": "Custom exceptions — design your failure vocabulary"
        },
        {
          "code": "# Define a domain-specific exception tree rooted at AppError\nclass AppError(Exception):\n    \"\"\"Base for everything this app raises.\"\"\"      # catching AppError = catching all\n\nclass ConfigError(AppError): pass\nclass DataError(AppError): pass\n\nclass EmptyDatasetError(DataError): pass\n\n# Raise specific leaf error while allowing callers to catch AppError broadly\ndef load_rows(rows):\n    if not rows:\n        raise EmptyDatasetError(f\"0 rows — check the ingestion step\")\n    return rows\n\n# Catch any application error via the shared AppError base class\ntry:\n    load_rows([])\nexcept AppError as e:               # one handler for the whole family\n    print(f\"app failure: {e}\")\n",
          "lang": "python",
          "label": "an exception hierarchy for your app"
        },
        {
          "h": "Exception chaining — raise from"
        },
        {
          "code": "# Wrap low-level FileNotFoundError in a domain ConfigError while preserving cause\ndef load_user(path):\n    try:\n        import json\n        return json.loads(open(path, encoding=\"utf-8\").read())\n    # Chain original exception with 'from e' so root cause stays visible\n    except FileNotFoundError as e:\n        raise ConfigError(f\"user file missing: {path}\") from e\n        # traceback now shows BOTH errors, chained by\n        # \"The above exception was the direct cause…\"\n",
          "lang": "python",
          "label": "keep the original crime scene"
        },
        {
          "h": "EAFP — Python's philosophical edge"
        },
        {
          "code": "# LBYL — Look Before You Leap (checks first)\nif \"lr\" in cfg and isinstance(cfg[\"lr\"], (int, float)):\n    lr = cfg[\"lr\"]\nelse:\n    lr = 3e-5\n\n# EAFP — easier to ask forgiveness (Pythonic, race-free, usually faster)\ntry:\n    # Attempt float conversion directly and fall back on missing/invalid values\n    lr = float(cfg[\"lr\"])\nexcept (KeyError, TypeError, ValueError):\n    lr = 3e-5\n",
          "lang": "python",
          "label": "Ask forgiveness, not permission"
        },
        {
          "map": "python:8"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Logging vs print — separating signal from noise"
        },
        {
          "code": "# Configure structured logging with timestamps, severity, logger name, and message\nimport logging\n\nlogging.basicConfig(\n    level=logging.INFO,\n    format=\"%(asctime)s %(levelname)-7s %(name)s: %(message)s\",\n)\nlog = logging.getLogger(\"train\")\n\n# Log full stack trace automatically via log.exception() before re-raising\ntry:\n    raise RuntimeError(\"CUDA out of memory\")\nexcept RuntimeError:\n    log.exception(\"training failed\")     # exception() auto-attaches traceback\n    raise\n",
          "lang": "python",
          "label": "logging — the grown-up print"
        },
        {
          "table": {
            "head": [
              "Level",
              "When to use"
            ],
            "rows": [
              [
                "<code>DEBUG</code>",
                "variable dumps, loop internals — off in production"
              ],
              [
                "<code>INFO</code>",
                "epoch done, model saved — the heartbeat"
              ],
              [
                "<code>WARNING</code>",
                "degraded but continuing: retry succeeded, data looks odd"
              ],
              [
                "<code>ERROR</code>",
                "operation failed, handled — the job dies but the app lives"
              ],
              [
                "<code>CRITICAL</code>",
                "the process is toast"
              ]
            ]
          }
        },
        {
          "h": "Exception groups — parallel failures (3.11+)"
        },
        {
          "code": "# Raise an ExceptionGroup bundling multiple independent validation failures\ndef check(a, b):\n    raise ExceptionGroup(\"batch check\", [\n        ValueError(f\"a={a} invalid\"),\n        TypeError(f\"b={b} wrong type\"),\n    ])\n\n# Handle subsets of errors cleanly by type using except* blocks\ntry:\n    check(-1, \"x\")\nexcept* ValueError as eg:      # handles the ValueErrors in the group\n    print(\"value issues:\", [str(e) for e in eg.exceptions])\nexcept* TypeError as eg:\n    print(\"type issues:\", [str(e) for e in eg.exceptions])\n",
          "lang": "python",
          "label": "except* for concurrent work"
        },
        {
          "note": {
            "t": "info",
            "title": "Why groups exist",
            "text": "When 8 threads or async tasks fail at once, you want <i>all</i> their errors, not the first. ExceptionGroup + <code>except*</code> is how asyncio.gather reports multiple task failures — you will meet it in the Async topic."
          }
        },
        {
          "iq": [
            {
              "q": "Bare `except:` vs `except Exception:` — what's the difference and why does it matter?",
              "a": "Bare except also catches SystemExit and KeyboardInterrupt, so Ctrl+C gets swallowed and shutdown bugs hide. except Exception stops at the base of ordinary errors. Best practice is catching the narrowest type that you can actually handle."
            },
            {
              "q": "When do you re-raise an exception you caught?",
              "a": "When the current layer understands the context but cannot fix it — wrap it (raise NewError(...) from e) to add context while preserving the original traceback."
            },
            {
              "q": "What runs if the try block returns a value — does finally still execute?",
              "a": "Yes. finally runs even during return, break and unhandled exceptions — only interpreter death (os._exit, power loss) skips it."
            },
            {
              "q": "What is EAFP and why is it idiomatic Python?",
              "a": "Easier to Ask Forgiveness than Permission: attempt the operation and handle the failure. It avoids TOCTOU races of check-then-act, usually wins on performance when failures are rare, and reads cleaner for dict access."
            },
            {
              "q": "How do custom exception hierarchies help real projects?",
              "a": "They turn error handling into design: one except AppError at the API boundary handles your whole failure family, while specific subclasses let deep code react precisely. Frameworks like FastAPI map exception classes to HTTP responses."
            },
            {
              "q": "What is an ExceptionGroup and except*?",
              "a": "Introduced in 3.11: a group carrying multiple simultaneous exceptions, surfaced by concurrent code (asyncio, TaskGroup). except* filters the group by type, letting you handle each error family separately."
            }
          ]
        },
        {
          "hw": [
            "Build <code>safe_open_json(path)</code> handling FileNotFoundError + JSONDecodeError separately, re-raising decode errors with <code>raise ... from e</code>.",
            "Design <code>AppError → ApiError / ModelError → specific</code> hierarchy and prove one <code>except AppError</code> catches all three.",
            "Replace every <code>print</code> in your earlier scripts with <code>logging</code> at the right levels, and crash one deliberately to see <code>log.exception</code> print the traceback."
          ]
        }
      ],
      "check": [
        "A parser catches ValueError and raises BadRecord. How do you keep the explicit cause?",
        "raise BadRecord() from exc",
        "raise BadRecord() from None",
        "Explicit chaining preserves which conversion failed. from None suppresses the previous exception in the default display.",
        1
      ],
      "quiz": [
        "Exceptions",
        [
          "A data contract specifies accepted values. A unit test makes each expectation executable, including rejection cases.",
          "A coroutine can pause at await so another task can run while the first waits for I/O.",
          "An exception signals that an operation failed. Catch the specific failure you can recover from."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Return a / b to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Decorators & Generators",
      "definition": "A decorator wraps a callable. A generator yields one result at a time and resumes when asked.",
      "mins": 26,
      "tags": [
        "@decorator",
        "yield",
        "itertools",
        "lazy evaluation"
      ],
      "blocks": [
        {
          "p": "Decorators and generators are the two 'advanced-looking' features you meet daily in ML code — <code>@torch.no_grad()</code>, <code>@property</code>, <code>@app.get()</code> on one side; data pipelines streaming batches with <code>yield</code> on the other. Both are just functions used slightly unusually. Master them and framework code stops looking like magic."
        },
        {
          "fig": {
            "t": "What a decorator really is",
            "cap": "A decorator wraps your function in another function. The name stays the same; calls go through the wrapper first.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"95\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"115.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">@timer</text><text x=\"115.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">wraps the target</text><line x1=\"195\" y1=\"125\" x2=\"250\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"222.5\" y=\"118.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">returns</text><rect x=\"255\" y=\"95\" width=\"180\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"345.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">wrapper()</text><text x=\"345.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">runs BEFORE</text><line x1=\"440\" y1=\"125\" x2=\"495\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"500\" y=\"95\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"580.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">your fn</text><text x=\"580.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the real work</text><line x1=\"665\" y1=\"125\" x2=\"720\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"725\" y=\"95\" width=\"110\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"780.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">return</text><text x=\"780.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">wrapper adds AFTER</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">my_func = timer(my_func) — that one line is the entire concept</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Functions are objects — the prerequisite"
        },
        {
          "code": "# Define two string-transforming functions to pass as first-class objects\ndef shout(s):  return s.upper()\ndef whisper(s): return s.lower()\n\n# Store functions in a tuple and invoke each through a loop variable\nfor fn in (shout, whisper):        # functions in a list\n    print(fn(\"Hello World\"))        # calling through a variable\n\n# Accept a function as a parameter and invoke it on x\ndef apply(fn, x):\n    return fn(x)\n\nprint(apply(shout, \"ml\"))          # ML\n",
          "lang": "python",
          "label": "pass functions around"
        },
        {
          "h": "Your first decorator"
        },
        {
          "code": "# Import perf_counter and wraps to preserve wrapped function metadata\nimport time\nfrom functools import wraps\n\n# Decorator measuring wall-clock execution time in milliseconds\ndef timer(fn):\n    @wraps(fn)                      # preserves fn's name/docstring\n    def wrapper(*args, **kwargs):\n        t0 = time.perf_counter()\n        result = fn(*args, **kwargs)\n        # Report elapsed milliseconds before returning the wrapped result\n        ms = (time.perf_counter() - t0) * 1000\n        print(f\"{fn.__name__} took {ms:.1f} ms\")\n        return result\n    return wrapper\n\n# Apply @timer so calling preprocess() automatically times execution\n@timer                              # = preprocess = timer(preprocess)\ndef preprocess(rows):\n    return [r.strip().lower() for r in rows]\n\npreprocess([\"  A \", \"B \", \"c \"])    # preprocess took 0.0 ms\n",
          "lang": "python",
          "label": "hand-rolled @timer"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why @wraps",
            "text": "Without it, the wrapper hides the original name/docstring — breaking debuggers, <code>help()</code> and tools like FastAPI that read signatures. One line, always."
          }
        },
        {
          "h": "Generators — lazy sequences"
        },
        {
          "code": "# Generator function yielding integers from n down to 1 on demand\ndef countdown(n):\n    print(\"start\")\n    while n > 0:\n        yield n            # pause HERE, hand out n\n        n -= 1             # resume HERE on next()\n\n# Iterate over yielded values lazily with a for loop\nfor x in countdown(3):     # for drives next() for you\n    print(x)\n# start\n# 3 2 1\n",
          "lang": "python",
          "label": "yield pauses and resumes"
        },
        {
          "code": "# Import sys to compare memory footprints of eager list vs. lazy generator\nimport sys\n\nnums_list = [x * x for x in range(1_000_000)]      # eager — all in RAM\nnums_gen  = (x * x for x in range(1_000_000))      # lazy — one at a time\n\n# Inspect object sizes in bytes and sum the generator in one streaming pass\nprint(sys.getsizeof(nums_list))   # ~4,000,056 bytes\nprint(sys.getsizeof(nums_gen))    # ~200 bytes\nprint(sum(nums_gen))              # consumed once, then exhausted\n",
          "lang": "python",
          "label": "memory: list vs generator"
        },
        {
          "note": {
            "t": "info",
            "title": "The one-line rule",
            "text": "<code>[]</code> comprehension = materialise everything now. <code>()</code> generator expression = produce on demand. Pipelines over big datasets (think: millions of text rows) live on generator expressions."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Decorators with arguments — three levels of nesting"
        },
        {
          "code": "# Import time and wraps to build a parameterized retry decorator\nimport time\nfrom functools import wraps\n\n# Retry a flaky callable up to 'times' attempts with fixed sleep delay\ndef retry(times, delay=1.0):\n    def decorator(fn):\n        @wraps(fn)\n        def wrapper(*args, **kwargs):\n            for attempt in range(1, times + 1):\n                # Return immediately on success; re-raise on final failed attempt\n                try:\n                    return fn(*args, **kwargs)\n                except Exception as e:\n                    print(f\"attempt {attempt}/{times} failed: {e}\")\n                    if attempt == times:\n                        raise           # out of tries — fail for real\n                    time.sleep(delay)\n        return wrapper\n    return decorator\n\n# Decorate a simulated unreliable API call with 3 attempts and 0.5s backoff\n@retry(times=3, delay=0.5)\ndef flaky_api():\n    import random\n    if random.random() < 0.5:\n        raise ConnectionError(\"timeout\")\n    return \"ok\"\n\nprint(flaky_api())\n",
          "lang": "python",
          "label": "@retry(times=3) — the production pattern"
        },
        {
          "h": "itertools — the generator toolbox"
        },
        {
          "code": "# Import itertools for lazy slicing, chaining, batching, and Cartesian products\nimport itertools as it\n\n# Take first 3 elements from a generator, then concatenate two lists\nprint(list(it.islice(countdown := (x for x in range(100)), 3)))   # [0, 1, 2]\nprint(list(it.chain([1, 2], [3, 4])))              # [1, 2, 3, 4]\n# Chunk a range into size-3 tuples and form Cartesian product of 'AB' x '12'\nprint(list(it.batched(range(7), 3)))               # [(0,1,2), (3,4,5), (6,)]  (3.12+)\nprint(list(it.product(\"AB\", \"12\")))                # cartesian: A1 A2 B1 B2\n",
          "lang": "python",
          "label": "the four you will actually use"
        },
        {
          "code": "# Stage 1 generator: stream lines sequentially across multiple files\ndef read_lines(paths):\n    for p in paths:\n        for line in open(p, encoding=\"utf-8\"):\n            yield line\n\n# Stage 2 generator: strip whitespace, lowercase, and drop blank lines\ndef clean(lines):\n    for line in lines:\n        line = line.strip().lower()\n        if line:\n            yield line\n\n# Stage 3 generator: group cleaned lines into fixed-size batches\ndef batch(lines, size=4):\n    bucket = []\n    for line in lines:\n        bucket.append(line)\n        # Emit full batch and reset accumulator\n        if len(bucket) == size:\n            yield bucket\n            bucket = []\n    if bucket:\n        yield bucket\n\n# Compose lazy stages so RAM stays constant regardless of file sizes\npaths = [\"notes.txt\", \"scores.csv\"]\npipeline = batch(clean(read_lines(paths)), size=3)\n\nfor b in pipeline:                  # memory stays flat no matter the corpus size\n    print(\"batch:\", b)\n",
          "lang": "python",
          "label": "generator pipelines — compose stages"
        },
        {
          "fig": {
            "t": "The generator pipeline",
            "cap": "Each stage pulls from the previous one — no list is ever fully materialised.",
            "svg": "<svg viewBox=\"0 0 860 220\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"80\" width=\"170\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"115.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">read_lines()</text><text x=\"115.0\" y=\"123.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">yields raw lines</text><line x1=\"205\" y1=\"108\" x2=\"250\" y2=\"108\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"227.5\" y=\"101.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">pull</text><rect x=\"255\" y=\"80\" width=\"170\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"340.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">clean()</text><text x=\"340.0\" y=\"123.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">strip, filter</text><line x1=\"430\" y1=\"108\" x2=\"475\" y2=\"108\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"452.5\" y=\"101.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">pull</text><rect x=\"480\" y=\"80\" width=\"160\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"560.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">batch()</text><text x=\"560.0\" y=\"123.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">size=3</text><line x1=\"645\" y1=\"108\" x2=\"690\" y2=\"108\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"695\" y=\"80\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"760.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">consumer</text><text x=\"760.0\" y=\"123.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">for b in …</text><text x=\"430\" y=\"185\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">lazy at every stage — one record flows at a time</text></svg>"
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Generators as coroutines — send() (know it exists)"
        },
        {
          "code": "# Coroutine-style generator maintaining a running average from sent values\ndef averager():\n    total = count = 0\n    avg = None\n    while True:\n        # Pause to yield current average and receive next value via .send()\n        x = yield avg              # receives a value too\n        if x is None:\n            break\n        total += x; count += 1\n        avg = total / count\n\n# Prime generator to first yield, send samples 10 and 20, then close\ng = averager()\nnext(g)                            # prime to first yield\nprint(g.send(10))                  # 10.0\nprint(g.send(20))                  # 15.0\ng.close()                          # end it\n",
          "lang": "python",
          "label": "two-way generators"
        },
        {
          "p": "This send-in pattern is the ancestor of <code>async def</code> coroutines. In modern code you will rarely drive <code>send()</code> by hand — but async/await, LangChain streaming and torch DataLoader workers are all built on this machinery. Recognition beats usage here."
        },
        {
          "h": "Real decorators from the frameworks you will use"
        },
        {
          "table": {
            "head": [
              "Decorator",
              "Framework",
              "What it does"
            ],
            "rows": [
              [
                "<code>@torch.no_grad()</code>",
                "PyTorch",
                "disables autograd inside the block — eval/inference"
              ],
              [
                "<code>@property / @staticmethod</code>",
                "stdlib",
                "computed attrs, namespace helpers"
              ],
              [
                "<code>@app.get(\"/predict\")</code>",
                "FastAPI",
                "registers an HTTP route"
              ],
              [
                "<code>@pytest.fixture</code>",
                "pytest",
                "injects reusable test setup"
              ],
              [
                "<code>@llm.cache()</code>",
                "caching libs",
                "memoises LLM calls to disk"
              ],
              [
                "<code>@lru_cache(maxsize=…)</code>",
                "stdlib functools",
                "memoise a pure function"
              ]
            ],
            "cap": "Every one of these is the same three-level nesting you wrote above. Read the source of <code>functools.lru_cache</code> once — it demystifies all of them."
          }
        },
        {
          "iq": [
            {
              "q": "What is a decorator, in one sentence?",
              "a": "A callable that takes a function and returns a (usually enhanced) replacement, applied with @ so the call site stays clean — syntactic sugar for fn = decorator(fn)."
            },
            {
              "q": "Why must decorators with arguments have three nested levels?",
              "a": "retry(times=3) is called first and must return the actual decorator; that decorator receives fn; the wrapper receives call arguments. Each level captures one layer of state."
            },
            {
              "q": "Generator vs list comprehension — when is which right?",
              "a": "List when you need the whole result, reuse it, or index it. Generator for single-pass streaming over large or infinite data where you want O(1) memory. Generators can be consumed only once."
            },
            {
              "q": "How does a generator remember state between yields?",
              "a": "Calling a generator function returns a generator object that carries its own frozen stack frame; yield suspends execution, and next()/for resumes exactly where it paused, with locals intact."
            },
            {
              "q": "Why is @functools.wraps needed on wrappers?",
              "a": "It copies __name__, __doc__, __wrapped__ etc. from the original to the wrapper, keeping introspection, debugging and tooling (FastAPI docs, pytest) working on the decorated function."
            },
            {
              "q": "How do decorators power ML code you already use?",
              "a": "@torch.no_grad() swaps autograd tracking off for the wrapped call; @lru_cache memoises expensive pure computations; framework routers (@app.get) register functions at import time — all the same wrapper pattern."
            }
          ]
        },
        {
          "hw": [
            "Write <code>@timeit(repeats=5)</code> that runs a function N times and reports mean/min; verify it preserves the wrapped function's name with <code>__name__</code>.",
            "Build a 3-stage generator pipeline: read a big text file → clean → batch into 64-line chunks; print <code>sys.getsizeof</code> of the pipeline object to prove laziness.",
            "Reimplement <code>functools.lru_cache</code> for a single argument using a dict, decorate a slow fib, and show the second call is instant."
          ]
        }
      ],
      "check": [
        "A generator feeds a training pass and then an evaluation pass. Evaluation sees zero rows. Why?",
        "The iterator was exhausted",
        "yield emptied the original list",
        "A generator keeps a cursor. Construct a fresh generator for the second pass or store the data if it fits.",
        1
      ],
      "quiz": [
        "Decorators & Generators",
        [
          "A decorator wraps a callable. A generator yields one result at a time and resumes when asked.",
          "A class defines how instances store data and behave. Two tickets can share methods while keeping separate status.",
          "A collection groups values. Lists preserve order, sets remove duplicates and dictionaries look up values by key."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Bind fn to each item of (shout, whisper). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "1": "Return s.upper() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "2": "Return s.lower() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Return fn(x) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Async Python",
      "definition": "A coroutine can pause at await so another task can run while the first waits for I/O.",
      "mins": 24,
      "tags": [
        "asyncio",
        "await",
        "GIL",
        "free-threading",
        "concurrency"
      ],
      "blocks": [
        {
          "p": "Concurrency in 2026 Python has three tools: <b>asyncio</b> (one thread, many waiting tasks — for I/O), <b>threads</b> (for blocking libraries), and <b>processes / free-threading</b> (for CPU work). Picking the right one is a genuine interview question and a real production skill — your RAG pipeline will be async; your model training will be multiprocessing or free-threaded."
        },
        {
          "fig": {
            "t": "Three concurrency models",
            "cap": "Same 4 tasks, three machines of thought. I/O waits (network, disk) are where async shines; CPU work needs parallel cores.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"20\" y=\"20\" width=\"250\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"145.0\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">asyncio — 1 thread, event loop</text><rect x=\"20\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"47.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">t1</text><text x=\"47.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">await</text><rect x=\"80\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"107.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">t2</text><text x=\"107.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">await</text><rect x=\"140\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"167.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">t3</text><text x=\"167.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">await</text><rect x=\"200\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"227.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">t4</text><text x=\"227.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">await</text><text x=\"145\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">tasks interleave while waiting on I/O</text><rect x=\"300\" y=\"20\" width=\"250\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"425.0\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">threads — GIL serialises bytecode</text><rect x=\"300\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"327.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">th1</text><text x=\"327.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">run</text><rect x=\"360\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"387.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">th2</text><text x=\"387.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">wait</text><rect x=\"420\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"447.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">th3</text><text x=\"447.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">run</text><rect x=\"480\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"507.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">th4</text><text x=\"507.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">wait</text><text x=\"425\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">great for blocking I/O libs (DB drivers, requests)</text><rect x=\"580\" y=\"20\" width=\"260\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"710.0\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">processes / free-threaded — true cores</text><rect x=\"580\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"607.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">p1</text><text x=\"607.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">100%</text><rect x=\"640\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"667.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">p2</text><text x=\"667.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">100%</text><rect x=\"700\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"727.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">p3</text><text x=\"727.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">100%</text><rect x=\"760\" y=\"70\" width=\"55\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"787.5\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">p4</text><text x=\"787.5\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">100%</text><text x=\"710\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">CPU-bound: numpy releases the GIL; free-threaded 3.15 needs neither</text><rect x=\"20\" y=\"150\" width=\"820\" height=\"1\" fill=\"rgba(255,255,255,.15)\"/><rect x=\"60\" y=\"180\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"160.0\" y=\"205.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">I/O-bound task</text><text x=\"160.0\" y=\"223.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">API calls, scraping, DB</text><line x1=\"265\" y1=\"208\" x2=\"320\" y2=\"208\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"292.5\" y=\"201.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">→ asyncio</text><rect x=\"330\" y=\"180\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"205.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CPU-bound task</text><text x=\"430.0\" y=\"223.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">pure-python math, parsing</text><line x1=\"535\" y1=\"208\" x2=\"590\" y2=\"208\" stroke=\"#eab308\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"562.5\" y=\"201.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">→ processes</text><rect x=\"600\" y=\"180\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"700.0\" y=\"205.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">numpy/torch ops</text><text x=\"700.0\" y=\"223.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">vectorised C code</text><line x1=\"805\" y1=\"208\" x2=\"845\" y2=\"208\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"825.0\" y=\"201.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">→ nothing!</text><text x=\"430\" y=\"285\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">surprise: vectorised NumPy/torch already runs parallel C — looping in Python threads often gains nothing</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "What async actually fixes"
        },
        {
          "p": "When your code calls an API, the CPU sits idle for 300 ms waiting for the network. Sequential code waits 300 ms × 100 calls = 30 s. Async code <b>switches to other work during every wait</b> — 100 calls finish in barely more than the slowest one. It is a scheduling trick for <i>waiting</i>, not a speed boost for computation."
        },
        {
          "code": "# Import asyncio and perf_counter to compare sequential vs. concurrent awaits\nimport asyncio, time\n\n# Simulate an asynchronous 1-second I/O call\nasync def fetch(i):\n    await asyncio.sleep(1)\n    return f\"done {i}\"\n\nasync def main():\n    # Sequential awaits sum latencies (~3s for 3 fetches)\n    t0 = time.perf_counter()\n    serial = [await fetch(i) for i in range(3)]\n    print(serial, f\"sequential {time.perf_counter()-t0:.1f}s\")\n    # asyncio.gather schedules all 3 coroutines concurrently (~1s total)\n    t0 = time.perf_counter()\n    results = await asyncio.gather(*(fetch(i) for i in range(3)))\n    print(results, f\"concurrent {time.perf_counter()-t0:.1f}s\")\n    assert results == serial\n\nasyncio.run(main())",
          "lang": "python",
          "label": "sync vs async — the same 3 fetches",
          "verify": "smoke"
        },
        {
          "note": {
            "t": "tip",
            "title": "Reading async code",
            "text": "<code>async def</code> defines a coroutine; calling it builds one (nothing runs yet). <code>await</code> = 'this may pause; run other tasks meanwhile'. Only <code>await</code> inside <code>async def</code>. Entry point = <code>asyncio.run(main())</code>, once, from sync code."
          }
        },
        {
          "h": "Tasks — start now, await later"
        },
        {
          "code": "# Import asyncio to schedule concurrent background tasks\nimport asyncio\n\n# Coroutine that sleeps for a given duration before returning\nasync def worker(name, delay):\n    await asyncio.sleep(delay)\n    return f\"{name} finished\"\n\nasync def main():\n    # Launch both tasks immediately on the event loop before awaiting either\n    t1 = asyncio.create_task(worker(\"a\", 2))   # starts immediately\n    t2 = asyncio.create_task(worker(\"b\", 1))   # starts immediately\n\n    # Await shorter task first, then longer task\n    print(await t2)                            # b finished   (first)\n    print(await t1)                            # a finished\n\nasyncio.run(main())\n",
          "lang": "python",
          "label": "asyncio.create_task"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Timeouts, cancellation and error handling"
        },
        {
          "code": "# Import asyncio for timeouts and exception-safe gather patterns\nimport asyncio\n\n# Simulate a slow upstream call that takes 10 seconds\nasync def slow_api():\n    await asyncio.sleep(10)\n    return \"payload\"\n\nasync def main():\n    # timeout — never let a call hang forever\n    # Cancel slow_api() automatically if it exceeds 2.0 seconds\n    try:\n        async with asyncio.timeout(2.0):        # 3.11+\n            print(await slow_api())\n    except TimeoutError:\n        print(\"api timed out — circuit break\")\n\n    # one failure among many? gather(return_exceptions=True)\n    # Collect exceptions as return values instead of cancelling sibling tasks\n    async def boom():\n        raise ValueError(\"bad input\")\n    results = await asyncio.gather(slow_api(), boom(), return_exceptions=True)\n    for r in results:\n        print(type(r).__name__, r)\n\nasyncio.run(main())\n",
          "lang": "python",
          "label": "production-grade patterns"
        },
        {
          "h": "The GIL — what it is, and 2026 status"
        },
        {
          "p": "The <b>Global Interpreter Lock</b> lets only one thread execute Python bytecode at a time — so threads cannot parallelise pure-Python CPU work. Two 2026 facts interviewers love: (1) since <b>3.14 the free-threaded build is officially supported</b>, and <b>3.15 gives it a stable ABI (PEP 803)</b> — install 'Python 3.15 (free-threaded)' from the Windows installer and threads truly run in parallel; (2) heavyweight libraries like NumPy and PyTorch <b>release the GIL</b> inside their C code, which is why threads help there even on classic builds."
        },
        {
          "code": "# Import sys to inspect interpreter version and runtime GIL status\nimport sys\nprint(sys.version)\nprint(\"GIL enabled:\", sys._is_gil_enabled())   # False on free-threaded 3.15\n",
          "lang": "python",
          "label": "detecting your GIL status"
        },
        {
          "table": {
            "head": [
              "Workload",
              "Tool",
              "Why"
            ],
            "rows": [
              [
                "100 API calls / scraping / chat streaming",
                "<b>asyncio</b> + httpx/aiohttp",
                "I/O waits dominate; one thread, huge concurrency"
              ],
              [
                "Blocking library without async support (old DB driver, requests)",
                "<b>threads</b> (or asyncio.to_thread)",
                "GIL released during the C-level I/O wait"
              ],
              [
                "Pure-Python CPU (parsing, feature loops)",
                "<b>ProcessPoolExecutor</b> or free-threaded build",
                "processes bypass the GIL; free-threading removes it"
              ],
              [
                "NumPy / pandas / torch operations",
                "<b>neither</b> — vectorise",
                "C/Fortran kernels already use all cores"
              ]
            ],
            "cap": "The decision table. Memorise the left column's examples — interviews ask exactly this."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Async + the executor escape hatches"
        },
        {
          "code": "# Import asyncio and time to offload CPU-bound work off the event loop\nimport asyncio, time\n\n# Pure-Python CPU loop that would block async tasks if run on the loop thread\ndef cpu_hash(n):                    # blocking, pure-Python CPU work\n    x = 0\n    for i in range(n): x = (x * 31 + i) % 10**9\n    return x\n\nasync def main():\n    # run blocking code without freezing the event loop\n    # Offload cpu_hash to a worker thread via asyncio.to_thread\n    r = await asyncio.to_thread(cpu_hash, 20_000_000)        # one-off thread\n    print(\"thread:\", r)\n\n    # Equivalent lower-level API using the loop's default executor\n    loop = asyncio.get_running_loop()\n    r2 = await loop.run_in_executor(None, cpu_hash, 20_000_000)\n    print(\"executor:\", r2)\n\nasyncio.run(main())\n",
          "lang": "python",
          "label": "mixing blocking and async worlds"
        },
        {
          "note": {
            "t": "danger",
            "title": "Event loop blocking — the classic async bug",
            "text": "Calling a slow blocking function (requests.get, time.sleep, heavy CPU) directly inside <code>async def</code> freezes <b>every</b> task, because they share that one thread. Symptom: your 'concurrent' pipeline is mysteriously sequential. Fix: await an async library (httpx, aiobotocore) or offload with <code>asyncio.to_thread</code>."
          }
        },
        {
          "h": "A realistic async pipeline — embeddings at scale"
        },
        {
          "code": "# Import asyncio, random, and time for semaphore-bounded concurrency\nimport asyncio, random, time\n\n# Acquire a semaphore slot before simulating variable API latency\nasync def embed(text: str, sem: asyncio.Semaphore) -> tuple[str, int]:\n    async with sem:                        # max 5 concurrent calls\n        await asyncio.sleep(random.uniform(0.1, 0.3))   # fake API latency\n        return text, random.randint(1, 100)\n\nasync def main():\n    # Cap 50 embedding requests to at most 5 in flight simultaneously\n    docs = [f\"doc-{i}\" for i in range(50)]\n    sem = asyncio.Semaphore(5)             # polite to the API + avoids rate limits\n    t0 = time.perf_counter()\n    pairs = await asyncio.gather(*(embed(d, sem) for d in docs))\n    # Report throughput without triggering rate-limit errors\n    print(f\"{len(pairs)} docs in {time.perf_counter() - t0:.1f}s \"\n          f\"(unbounded would risk 429s)\")\n\nasyncio.run(main())\n",
          "lang": "python",
          "label": "bounded concurrency — semaphores"
        },
        {
          "h": "Where async meets your AI stack"
        },
        {
          "list": [
            "<b>FastAPI</b> — async endpoints scale to many concurrent users; sync endpoints run in a threadpool automatically.",
            "<b>LangChain / LangGraph</b> — every Runnable has <code>.ainvoke()</code> / <code>.astream()</code>; streaming tokens is async-first.",
            "<b>MCP & agents</b> — tool servers speak async I/O; agent loops wait on LLM APIs constantly.",
            "<b>Data ingestion</b> — downloading 10k PDFs? asyncio + httpx with a semaphore beats a 10-hour for-loop."
          ]
        },
        {
          "iq": [
            {
              "q": "What problem does asyncio solve — and what does it NOT solve?",
              "a": "It multiplexes many I/O waits onto one thread, so thousands of network-bound tasks share cheaply. It does not add CPU parallelism; pure-Python computation blocks the loop no matter how many tasks you spawn."
            },
            {
              "q": "What is the GIL and when does it actually hurt you?",
              "a": "A mutex letting one thread run Python bytecode at a time. It hurts for pure-Python CPU-bound loops on multicore machines. It does not hurt I/O-bound threads (released during waits) or NumPy/torch code (C kernels release it)."
            },
            {
              "q": "What changed with free-threading by December 2026?",
              "a": "Officially supported since 3.14, stable ABI in 3.15 (PEP 803); Windows installer offers it as a separate build. Threads parallelise pure-Python CPU work without multiprocessing, at some single-thread overhead."
            },
            {
              "q": "asyncio.gather vs asyncio.create_task?",
              "a": "gather schedules a list and awaits all results in order (with return_exceptions=True to collect failures); create_task starts one coroutine immediately and returns a handle you can await later — better when you want work to begin before you need the result."
            },
            {
              "q": "How do you call blocking code from async without freezing the loop?",
              "a": "asyncio.to_thread(fn, ...) for one-offs, or loop.run_in_executor with a ThreadPool/ProcessPool for pools. Never time.sleep/requests inside async def."
            },
            {
              "q": "Why does an async pipeline need a semaphore?",
              "a": "Unbounded concurrency hammering an API triggers rate limits and memory spikes. A Semaphore caps simultaneous tasks — the standard production pattern for LLM/embedding calls."
            }
          ]
        },
        {
          "hw": [
            "Rewrite a sequential 20-URL (or fake-URL) downloader as <code>asyncio.gather</code> with a <code>Semaphore(4)</code>; print total time vs sequential time.",
            "Prove GIL behaviour: time a pure-Python loop on 1 vs 4 threads (no speedup), then the same loop via <code>ProcessPoolExecutor</code> (≈4× speedup).",
            "Add <code>asyncio.timeout(2.0)</code> + graceful cancellation to one API call, logging TimeoutError instead of crashing."
          ]
        }
      ],
      "check": [
        "An async handler calls time.sleep(1). Other tasks freeze. Which replacement yields control?",
        "await asyncio.sleep(1)",
        "asyncio.sleep(1) alone",
        "Calling an async function creates a coroutine. Awaiting the sleep suspends this task so the loop can schedule others.",
        0
      ],
      "quiz": [
        "Async Python",
        [
          "An interpreter reads your program. Syntax is the grammar it accepts. Indented lines form a block.",
          "A coroutine can pause at await so another task can run while the first waits for I/O.",
          "A decorator wraps a callable. A generator yields one result at a time and resumes when asked."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 15,
        "guide": {
          "11": "Await one operation before starting the next. Expect about three seconds.",
          "15": "Schedule all three waits together. Results preserve input order even if completion order changes."
        }
      }
    },
    {
      "title": "Test a data contract with unittest",
      "definition": "A data contract specifies accepted values. A unit test makes each expectation executable, including rejection cases.",
      "blocks": [
        {
          "p": "A scoring function accepts probabilities. Your dashboard quietly loses rows when NaN slips into it. Write the contract before the implementation. Accept finite Python integers and floats from zero through one, reject booleans, then classify at an inclusive cutoff of 0.7."
        },
        {
          "flow": [
            [
              "Raw value",
              "True, 0.7 or NaN"
            ],
            [
              "Type guard",
              "Reject flags and text"
            ],
            [
              "Range check",
              "Require 0 ≤ p ≤ 1"
            ],
            [
              "Decision",
              "0.7 enters review"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Python treats True as an integer subclass. A broad isinstance test would admit it as probability one. The exact-type guard here deliberately restricts this small interface to built-in numbers. A separate adapter can convert NumPy scalars when needed."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "python"
        },
        {
          "code": "# Import unittest to verify probability-gating behavior and error contracts\nimport unittest\n\n# Enforce numeric (non-bool) input in [0, 1] and return True when p >= 0.7\ndef review(p):\n    if type(p) not in (float, int):\n        raise TypeError(\"expected a number\")\n    if not 0 <= p <= 1:\n        raise ValueError(\"invalid probability\")\n    return p >= 0.7\n\n# Unit tests covering boundary probabilities, NaN, out-of-range, and bool inputs\nclass Contract(unittest.TestCase):\n    def test_edges(self):\n        self.assertFalse(review(0))\n        self.assertTrue(review(0.7))\n        self.assertTrue(review(1))\n\n    # Confirm NaN and out-of-bounds raise ValueError while bool raises TypeError\n    def test_bad_inputs(self):\n        for p in (float(\"nan\"), -0.1, 1.1):\n            with self.assertRaises(ValueError):\n                review(p)\n        with self.assertRaises(TypeError):\n            review(True)\n\n# Run the test suite programmatically and assert zero errors or failures\nresult = unittest.TestResult()\nContractSuite = unittest.defaultTestLoader.loadTestsFromTestCase(Contract)\nContractSuite.run(result)\nprint(result.testsRun, \"tests,\", len(result.failures), \"failures\")\nassert result.wasSuccessful(), (result.errors, result.failures)",
          "lang": "python",
          "label": "lab_python.py",
          "out": "2 tests, 0 failures"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "A test should distinguish your implementation from a plausible bug. A happy-path value of 0.9 cannot distinguish &gt; from ≥. A value exactly on the boundary can. Use explicit exceptions for validation because optimized Python can remove assert statements."
        },
        {
          "task": "Make the upper limit exclusive. Which existing test should fail, and what rule does that test protect?",
          "solution": "The endpoint check for 1 fails. A probability of exactly one is valid under the original contract. Restore the inclusive upper bound and add a rejected 1.01 case."
        },
        {
          "bridge": "python:8",
          "name": "Exceptions",
          "source": [
            "Python · unittest",
            "https://docs.python.org/3/library/unittest.html"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "unit testing",
        "NaN",
        "boundary values"
      ],
      "check": [
        "Which single value exposes a change from >= 0.7 to > 0.7?",
        "0.7",
        "0.71",
        "Only equality changes when the comparator becomes strict.",
        0
      ],
      "quiz": [
        "Test a data contract with unittest",
        [
          "A variable is a name referring to a value. Its type determines whether + adds numbers or joins text.",
          "A data contract specifies accepted values. A unit test makes each expectation executable, including rejection cases.",
          "A coroutine can pause at await so another task can run while the first waits for I/O."
        ],
        1
      ],
      "transfer": [
        "a = [[1]], b = a.copy(). After b[0].append(2) and b.append([3]), what is len(a[0])?",
        "Draw two outer lists pointing at one inner list.",
        2.0,
        "The nested list is shared. The outer append changes only b. Compare id(a[0]) with id(b[0]), then try copying each inner list."
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "27": "Evaluate the arguments to unittest.TestResult and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "28": "Evaluate the arguments to unittest.defaultTestLoader.loadTestsFromTestCase and call it before binding ContractSuite. Check the returned type. A function that mutates in place may return None.",
          "29": "Call ContractSuite.run and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "The invariant is result.wasSuccessful(). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "5": "Enter this branch only if type(p) not in (float, int) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Enter this branch only if not 0 <= p <= 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Return p >= 0.7 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Stop the normal path with TypeError('expected a number'). Follow the nearest matching handler and check what state has already been written.",
          "8": "Stop the normal path with ValueError('invalid probability'). Follow the nearest matching handler and check what state has already been written.",
          "14": "Call self.assertFalse and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call self.assertTrue and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call self.assertTrue and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Bind p to each item of (float('nan'), -0.1, 1.1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Call review and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call review and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
