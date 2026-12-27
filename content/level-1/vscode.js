registerChapter({
  "id": "vscode",
  "icon": "🧑‍💻",
  "level": "L1",
  "name": "VS Code & Environments",
  "desc": "Set up a pro workspace from day one — editors, environments, notebooks and debugging.",
  "intro": [
    "The editor changes text, the terminal accepts commands and the interpreter executes Python. If the editor shows a package and the terminal cannot import it, compare the two interpreter paths first.",
    "Run one saved file from the editor and terminal. Compare both paths before installing anything.",
    "python -c \"import sys; print(sys.executable)\""
  ],
  "synopsis": "Set up a workspace, isolate dependencies and debug scripts and notebooks.",
  "lessons": [
    {
      "title": "VS Code Setup",
      "definition": "A workspace is the folder and settings for a project. Choose its interpreter before running a script.",
      "mins": 18,
      "tags": [
        "Windows",
        "winget",
        "settings.json",
        "interpreter"
      ],
      "blocks": [
        {
          "p": "VS Code is the default editor of the AI industry in 2026 — free, fast, and with the deepest Python + Jupyter + Copilot integration. This topic gets you from zero to a pro Windows workspace in ten minutes: install, the 5 settings that matter, and how VS Code finds your Python interpreter."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Install on Windows"
        },
        {
          "code": "\n# Install VS Code, Windows Terminal, and Git on Windows via winget\nwinget install -e --id Microsoft.VisualStudioCode\nwinget install -e --id Microsoft.WindowsTerminal    # modern terminal, tabs, panes\nwinget install -e --id Git.Git                      # needed by VS Code's source control\n# Confirm VS Code CLI is on PATH in a new terminal\ncode --version                                      # verify after reopening terminal\n",
          "lang": "powershell",
          "label": "PowerShell — the whole toolchain in one go"
        },
        {
          "note": {
            "t": "tip",
            "title": "Windows Terminal > old conhost",
            "text": "Set Windows Terminal as your default terminal app (Windows 11 Settings → System → For developers → Terminal). VS Code will embed it too — you get tabs, panes and real colour rendering. PowerShell 7.x (<code>winget install Microsoft.PowerShell</code>) is the recommended shell inside it."
          }
        },
        {
          "h": "The 60-second tour"
        },
        {
          "kgrid": [
            {
              "i": "⌘",
              "t": "Activity Bar (left)",
              "d": "Explorer, Search, Source Control, Run & Debug, Extensions — the five icons you live in."
            },
            {
              "i": "▱",
              "t": "Editor groups",
              "d": "Ctrl+\\ splits the editor; compare files, code on the left, terminal on the bottom (Ctrl+`)."
            },
            {
              "i": "▬",
              "t": "Panel (bottom)",
              "d": "Terminal + Problems + Output + Debug Console. Ctrl+` toggles it; Problems shows every linter error."
            },
            {
              "i": "⬡",
              "t": "Command Palette",
              "d": "Ctrl+Shift+P — every action in VS Code is a command. If you can't find it, it's here."
            }
          ]
        },
        {
          "h": "The 5 settings that make it pro"
        },
        {
          "code": "{\n  \"editor.formatOnSave\": true,\n  \"editor.rulers\": [88, 100],\n  \"files.autoSave\": \"afterDelay\",\n  \"terminal.integrated.defaultProfile.windows\": \"PowerShell\",\n  \"python.terminal.activateEnvironment\": true,\n  \"workbench.colorTheme\": \"Default Dark Modern\"\n}\n",
          "lang": "json",
          "label": "Ctrl+Shift+P → “Preferences: Open User Settings (JSON)”"
        },
        {
          "note": {
            "t": "info",
            "title": "User vs Workspace settings",
            "text": "User settings apply to every project; workspace settings (a <code>.vscode/settings.json</code> folder file) override them per project — where you pin the interpreter, ruff rules, or test paths. Team repos commit <code>.vscode/settings.json</code> so everyone gets the same lints."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Interpreter selection — the #1 beginner bug fixer"
        },
        {
          "steps": [
            "Open a project folder: <b>File → Open Folder</b> (never work over loose files on the Desktop).",
            "Ctrl+Shift+P → <b>Python: Select Interpreter</b>.",
            "Pick the project's <code>.venv</code> — the path shows like <code>Python 3.13.3 ('.venv': venv)</code>.",
            "Open a terminal inside VS Code (Ctrl+`) — the venv auto-activates in it."
          ]
        },
        {
          "fig": {
            "t": "One project, one interpreter",
            "cap": "The status-bar interpreter tells you which Python runs your scripts, your debugger AND your notebook kernel.",
            "svg": "<svg viewBox=\"0 0 860 190\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"60\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"87.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">project A</text><text x=\"125.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">needs numpy 1.x</text><rect x=\"30\" y=\"40\" width=\"190\" height=\"20\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"54.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\"></text><line x1=\"225\" y1=\"90\" x2=\"285\" y2=\"90\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"290\" y=\"60\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"87.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">.venv A</text><text x=\"390.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Python 3.13.3</text><line x1=\"495\" y1=\"90\" x2=\"555\" y2=\"90\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"560\" y=\"60\" width=\"260\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"690.0\" y=\"87.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">VS Code status bar</text><text x=\"690.0\" y=\"105.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Python 3.13.3 ('.venv': venv)</text><text x=\"430\" y=\"165\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">wrong interpreter = “ModuleNotFoundError” with the package installed. Check the status bar FIRST.</text></svg>"
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Profiles — context switching like a senior"
        },
        {
          "p": "Profiles (gear icon → Profiles) swap whole extension sets: a <b>research</b> profile with Jupyter + Copilot, a <b>devops</b> profile with Docker + YAML, a <b>writing</b> profile clean of code tools. Each keeps its own settings and extensions — the 2026 answer to 'my editor has 40 extensions and is slow'."
        },
        {
          "iq": [
            {
              "q": "What is the difference between User and Workspace settings?",
              "a": "User settings apply globally; workspace settings live in .vscode/settings.json and override per project. Teams commit workspace settings for consistent linting/interpreter config."
            },
            {
              "q": "You get ModuleNotFoundError but the package is installed — first move?",
              "a": "Check the selected interpreter in the status bar / Ctrl+Shift+P → Python: Select Interpreter. The editor is probably pointed at global Python while the package lives in the project venv."
            },
            {
              "q": "Why open a folder instead of individual files?",
              "a": "Folder = workspace: search, git, tasks, interpreter and extensions all resolve relative to it; integrated terminals start in its root."
            }
          ]
        },
        {
          "hw": [
            "Install the trio via winget and set PowerShell 7 as the VS Code terminal profile.",
            "Create <code>mlproject</code> with a venv, select it as interpreter, and screenshot-proof: run <code>import sys; print(sys.executable)</code> — it must show <code>.venv</code>."
          ]
        }
      ],
      "check": [
        "The editor imports a package but the terminal fails. Compare what first?",
        "sys.executable in both contexts",
        "The editor colour theme",
        "The editor, terminal and notebook can each select a different Python executable. Compare their paths before reinstalling anything.",
        1
      ],
      "quiz": [
        "VS Code Setup",
        [
          "An AI completion proposes code from surrounding context. You own the tests and review before accepting it.",
          "A workspace is the folder and settings for a project. Choose its interpreter before running a script.",
          "A breakpoint pauses a running program so you can inspect values before the next line executes."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Essential Extensions",
      "definition": "Extensions add editor capabilities. A linter flags suspicious code while a formatter rewrites its layout.",
      "mins": 17,
      "tags": [
        "Pylance",
        "Ruff",
        "Error Lens",
        "GitLens"
      ],
      "blocks": [
        {
          "p": "A bare VS Code is a text editor; extensions make it an AI engineering IDE. This is the minimal 2026 stack — no bloat, each with a reason. Install from the Extensions view (Ctrl+Shift+X)."
        },
        {
          "h": "The core stack"
        },
        {
          "table": {
            "head": [
              "Extension",
              "ID",
              "What it does"
            ],
            "rows": [
              [
                "Python",
                "<code>ms-python.python</code>",
                "Run/debug Python, interpreter picker, test discovery"
              ],
              [
                "Pylance",
                "<code>ms-python.vscode-pylance</code>",
                "Fast type checking + IntelliSense — your real-time code reviewer"
              ],
              [
                "Ruff",
                "<code>charliermarsh.ruff</code>",
                "Linter + formatter in one, 100× faster than flake8+black"
              ],
              [
                "Jupyter",
                "<code>ms-toolsai.jupyter</code>",
                "Notebooks inside VS Code (next topics)"
              ],
              [
                "Error Lens",
                "<code>usernamehw.errorlens</code>",
                "Shows errors inline next to the line — catches bugs at typing time"
              ],
              [
                "GitLens",
                "<code>eamodio.gitlens</code>",
                "Git blame, history and 'who/when' on every line"
              ],
              [
                "indent-rainbow",
                "<code>oderwat.indent-rainbow</code>",
                "Colour-codes indentation — Python is indentation, mistakes are fatal"
              ],
              [
                "Rainbow CSV",
                "<code>mechatroner.rainbow-csv</code>",
                "Columns in CSVs get colours — dataset sanity in one glance"
              ]
            ],
            "cap": "Install order matters not; the first four are non-negotiable for Python work."
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Ruff — one tool for lint + format"
        },
        {
          "code": "\n# Install ruff and check, format, and auto-fix the project\npip install ruff\nruff check .            # lint — finds bugs & style issues\n# Reformat files consistently and apply safe lint auto-fixes\nruff format .           # format — one consistent style, like black\nruff check --fix .      # auto-fix the safe stuff\n",
          "lang": "powershell",
          "label": "Install in the project venv (works standalone too)"
        },
        {
          "code": "# Configure ruff line width and target Python version\n[tool.ruff]\nline-length = 100\ntarget-version = \"py315\"\n\n# Enable core error, pyflakes, import-sorting, bugbear, and pyupgrade rules\n[tool.ruff.lint]\nselect = [\"E\", \"F\", \"I\", \"B\", \"UP\"]     # errors, pyflakes, imports, bugbear, upgrades\nignore = [\"E501\"]                        # line length handled by formatter\n",
          "lang": "toml",
          "label": "pyproject.toml — your project's ruff rules"
        },
        {
          "note": {
            "t": "info",
            "title": "Why Ruff in 2026",
            "text": "It replaced the black + flake8 + isort trio almost everywhere — single tool, single config, Rust speed. On save, VS Code formats with ruff and errors light up via Error Lens. Your code becomes uniform before you even commit."
          }
        },
        {
          "h": "Pylance in action"
        },
        {
          "code": "# Compute mean accuracy across a list of metric dictionaries\ndef score(rows: list[dict]) -> float:\n    return sum(r[\"acc\"] for r in rows) / len(rows)\n\n# Static type/key analysis flags misspelled keys or wrong argument types\nscore([{\"acc\": 0.9}])        # OK\nscore([{\"acx\": 0.9}])        # Pylance (type checking mode: basic+): key \"acx\" not defined\nscore(\"oops\")                # Argument of type \"str\" cannot be assigned to \"list[dict]\"\n",
          "lang": "python",
          "label": "What Pylance catches BEFORE you run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Tune Pylance's strictness"
        },
        {
          "code": "{\n  \"python.analysis.typeCheckingMode\": \"standard\",   // off | basic | standard | strict\n  \"python.analysis.extraPaths\": [\"src\"],\n  \"[python]\": {\n    \"editor.defaultFormatter\": \"charliermarsh.ruff\",\n    \"editor.codeActionsOnSave\": { \"source.organizeImports.ruff\": \"explicit\" }\n  }\n}\n",
          "lang": "json",
          "label": ".vscode/settings.json — per project"
        },
        {
          "iq": [
            {
              "q": "Pylance vs Ruff — do you need both?",
              "a": "Yes, they do different jobs: Pylance is static type analysis (wrong types, missing keys); Ruff is lint + format (style, unused imports, import sorting, bug patterns). Together they replace a whole 2019 toolbox."
            },
            {
              "q": "What does 'format on save' give a team?",
              "a": "Zero diff noise: every file is formatted identically before commit, so pull requests show logic changes, not whitespace fights."
            }
          ]
        },
        {
          "hw": [
            "Install the stack, add the ruff config above, and run <code>ruff check --fix</code> on your python-chapter exercises — commit the diff as proof."
          ]
        }
      ],
      "check": [
        "A formatter makes code look tidy. Does that establish that a function returns the intended type?",
        "No",
        "Yes",
        "Formatting governs layout. A type checker can flag inconsistent annotations and a test can check actual behaviour.",
        0
      ],
      "quiz": [
        "Essential Extensions",
        [
          "A hosted notebook runs code on a remote machine whose local disk and accelerator allocation may disappear.",
          "Extensions add editor capabilities. A linter flags suspicious code while a formatter rewrites its layout.",
          "Source control in the editor shows the differences between saved files, staged changes and commits."
        ],
        1
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "5": "Call score and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Call score and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Call score and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "2": "Return sum((r['acc'] for r in rows)) / len(rows) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Virtual Envs — venv & Conda",
      "definition": "An environment keeps project dependencies separate so two apps can require different library versions.",
      "mins": 20,
      "tags": [
        "venv",
        "conda",
        "uv",
        "PEP 668"
      ],
      "blocks": [
        {
          "p": "Environments were introduced in the Python chapter — here is the operating manual. By the end you can create, select, share and debug them, and you will know when conda earns its place and when <code>venv</code>/<code>uv</code> is the better 2026 answer."
        },
        {
          "fig": {
            "t": "One machine, many worlds",
            "cap": "Each project gets an isolated interpreter + site-packages. Global Python stays untouched forever.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"170\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Global Python 3.13</text><text x=\"125.0\" y=\"80.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">clean — stdlib only</text><rect x=\"300\" y=\"25\" width=\"160\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"380.0\" y=\"45.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">proj-rag</text><text x=\"380.0\" y=\"63.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">.venv: langchain 1.x</text><rect x=\"300\" y=\"100\" width=\"160\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"380.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">proj-cv</text><text x=\"380.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">.venv: torch 2.9</text><rect x=\"300\" y=\"175\" width=\"160\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"380.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">proj-sql</text><text x=\"380.0\" y=\"213.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">.venv: pandas 2.3</text><line x1=\"215\" y1=\"65\" x2=\"295\" y2=\"48\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"215\" y1=\"65\" x2=\"295\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"215\" y1=\"65\" x2=\"295\" y2=\"198\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"560\" y=\"100\" width=\"260\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"690.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">requirements.txt / uv.lock</text><text x=\"690.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the environment's DNA</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">conflict impossible: each .venv has its own site-packages folder</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "venv — the standard library way"
        },
        {
          "code": "\n# Enter the project folder, create .venv, and activate it in PowerShell\ncd C:\\code\\rag-demo\npy -m venv .venv                       # 1. create\n.venv\\Scripts\\Activate.ps1             # 2. activate  (prompt gains (.venv))\n# Upgrade pip inside the venv, install requirements, and deactivate when done\npy -m pip install --upgrade pip        # 3. fresh pip\npip install -r requirements.txt        # 4. restore deps\n# ... work ...\ndeactivate                             # 5. exit\n",
          "lang": "powershell",
          "label": "The Windows lifecycle, start to finish"
        },
        {
          "note": {
            "t": "win",
            "title": "Activation troubleshooting",
            "text": "<b>'running scripts is disabled'</b> → <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> (one-time). <b>'venv not activating in VS Code'</b> → the editor has its own terminal profile; select the interpreter once (Ctrl+Shift+P → Python: Select Interpreter) and new terminals auto-activate."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Conda — when it earns its place"
        },
        {
          "p": "Conda manages <b>both Python and native binaries</b> (CUDA, MKL, HDF5). If you fight with PyTorch GPU installs or scientific native libs, conda solves what pip cannot. Cost: heavier, slower, a second package universe. In 2026 the common compromise: <b>conda for Python + CUDA basics, pip inside for everything else</b>."
        },
        {
          "code": "\n# Install Miniconda and create/activate a dedicated Python 3.13 environment\nwinget install -e --id Anaconda.Miniconda\nconda create -n ml python=3.13        # named env with a pinned Python\nconda activate ml\n# Install binary packages from conda-forge and pure-Python packages with pip\nconda install -c conda-forge numpy pandas\npip install langchain                  # pip inside conda — totally normal\n# Inspect all conda environments and exit the active environment\nconda env list\nconda deactivate\n",
          "lang": "powershell",
          "label": "Miniconda on Windows + the everyday commands"
        },
        {
          "table": {
            "head": [
              "",
              "venv + pip / uv",
              "conda"
            ],
            "rows": [
              [
                "Ships with Python",
                "Yes — zero install",
                "No — separate ~400 MB Miniconda"
              ],
              [
                "Handles CUDA/native libs",
                "No (wheels partially)",
                "Yes — the whole point"
              ],
              [
                "Speed",
                "pip ok / uv 10-100×",
                "slower solver, heavier"
              ],
              [
                "Lockfile story",
                "requirements.txt / uv.lock",
                "environment.yml (looser)"
              ],
              [
                "2026 default for AI/ML apps",
                "Yes — especially with uv",
                "Yes — for GPU-scientific stacks"
              ]
            ]
          }
        },
        {
          "h": "uv venv — the fast path"
        },
        {
          "code": "\n# Initialize a uv project, resolve/lock dependencies into .venv, and run without activating\nuv init rag-demo && cd rag-demo\nuv add langchain langgraph             # creates .venv + resolves + locks automatically\nuv run python script.py                # runs inside the env — NO activation needed\n",
          "lang": "powershell",
          "label": "uv replaces create+activate+install in one mental model"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "PEP 668 — why `pip install` suddenly refuses"
        },
        {
          "note": {
            "t": "danger",
            "title": "externally-managed-environment",
            "text": "Modern Pythons (and distro Pythons) mark the global interpreter as externally managed: <code>pip install</code> errors out with <b>'externally-managed-environment'</b>. That is protection, not a bug — the fix is a venv (or <code>uv</code>), <b>never</b> the <code>--break-system-packages</code> flag."
          }
        },
        {
          "h": "Reproducibility — the senior checklist"
        },
        {
          "list": [
            "Environment lives <b>inside the project</b> (<code>.venv/</code>) — delete it anytime; it is disposable.",
            "Dependencies are <b>declared</b> (<code>pyproject.toml</code>) and <b>locked</b> (<code>uv.lock</code> / <code>requirements.txt</code> with exact versions).",
            "<code>.venv/</code> is <b>never committed</b> — it is in <code>.gitignore</code>. Recreate with one command from the lockfile.",
            "Python version is pinned too (<code>requires-python = \"&gt;=3.13\"</code> or <code>.python-version</code> for uv)."
          ]
        },
        {
          "iq": [
            {
              "q": "venv, conda, uv — how do you choose in 2026?",
              "a": "Default to uv (fast, locks, manages Pythons). Use conda when native binaries (CUDA variants, MKL) are the pain. Know venv/pip cold — it is the universal fallback and the interview baseline."
            },
            {
              "q": "A teammate cloned the repo and imports fail — checklist?",
              "a": "1) venv created and selected in VS Code? 2) dependencies installed from the lockfile? 3) Python version matches requires-python? 90% of 'works on my machine' dies on step 1."
            },
            {
              "q": "Why is .venv never committed to git?",
              "a": "It contains absolute paths and thousands of binary files; it is machine-specific and trivially recreatable from the lockfile. Commit the recipe, not the dish."
            }
          ]
        },
        {
          "hw": [
            "Rebuild one old project twice — once with venv+pip+freeze, once with uv — and write a 5-line README 'how to run' for each.",
            "Create two venvs with conflicting package versions (e.g. numpy 1.x vs 2.x) and prove both work simultaneously in different terminals."
          ]
        }
      ],
      "check": [
        "The terminal prompt says (.venv). How do you confirm the installation target?",
        "python -m pip --version",
        "Check the folder name only",
        "The module form binds pip to that Python. The printed path helps catch a stale shell or alias.",
        1
      ],
      "quiz": [
        "Virtual Envs — venv & Conda",
        [
          "A workspace is the folder and settings for a project. Choose its interpreter before running a script.",
          "An environment keeps project dependencies separate so two apps can require different library versions.",
          "A clean run starts with empty process memory and recreates every required variable in execution order."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Jupyter Notebooks",
      "definition": "A notebook sends cells to a running kernel. Variables can survive even when the cell that created them is deleted.",
      "mins": 18,
      "tags": [
        "cells",
        "kernels",
        "magics",
        "EDA"
      ],
      "blocks": [
        {
          "p": "Notebooks are the lab bench of AI: load data, poke it, plot, iterate. VS Code runs them natively — better than the browser UI for anything serious, with real debugging and git. The skill is knowing when notebooks serve you and when they rot a project."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Setup and the cell model"
        },
        {
          "code": "\n# Install VS Code and ipykernel so notebooks can connect to this venv\nwinget install -e --id Microsoft.VisualStudioCode   # if not done\npip install ipykernel                               # in the project venv — the kernel bridge\n# VS Code extension: ms-toolsai.jupyter (installs with the Python pack)\n",
          "lang": "powershell",
          "label": "Install once"
        },
        {
          "steps": [
            "Create <code>eda.ipynb</code> — VS Code opens the notebook editor.",
            "Top-right: <b>Select Kernel</b> → your project's <code>.venv</code>.",
            "<code>Shift+Enter</code> runs the cell and moves down — the one shortcut to drill.",
            "Cells hold code <i>or</i> Markdown — document as you explore, future-you will thank present-you."
          ]
        },
        {
          "code": "# Import pandas and load the training CSV into a DataFrame\nimport pandas as pd\n\ndf = pd.read_csv(\"data/train.csv\")\n# Evaluate df.head() as the cell's final expression to preview the top rows\ndf.head()                     # last expression auto-displays as a table\n",
          "lang": "python",
          "label": "cell 1 — data in, eyes on"
        },
        {
          "code": "# Inspect row/column dimensions, column dtypes, and missing-value counts in one tuple\ndf.shape, df.dtypes, df.isna().sum()\n",
          "lang": "python",
          "label": "cell 2 — the shape of your data"
        },
        {
          "note": {
            "t": "info",
            "title": "What is a kernel?",
            "text": "The live Python process that executes your cells. It holds all state between runs — variables survive across cells. Confused state is the #1 notebook bug: <b>Restart Kernel → Run All</b> is the honest 'does this actually work end-to-end' test."
          }
        },
        {
          "h": "Magics — the cheat codes"
        },
        {
          "code": "# Benchmark a single line and configure inline retina matplotlib rendering\n%timeit sum(range(1000))            # time one expression precisely\n%matplotlib inline                   # plots render in the output (default in VS Code)\n%config InlineBackend.figure_format = 'retina'\n\n# Measure execution time of the entire groupby aggregation cell\n%%time                                # time the whole cell\ndf.groupby(\"cat\")[\"y\"].mean()\n\n# List all variables currently bound in the interactive namespace\n%who                                  # what variables exist right now\n",
          "lang": "python",
          "label": "line magics (%) and cell magics (%%)"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Notebook hygiene — the difference between lab and mess"
        },
        {
          "list": [
            "<b>Restart → Run All</b> before sharing/committing: if the notebook only works with hidden state, it is broken.",
            "Structure as <code>1-setup → 2-load → 3-explore → 4-model → 5-results</code> Markdown sections.",
            "Keep notebooks <i>stateless-ish</i>: each cell depends only on earlier cells, never on cells you ran out of order.",
            "Never put credentials in cells — they leak into git and outputs.",
            "Big outputs bloat <code>.ipynb</code> JSON — clear outputs before committing (right-click → Clear All Outputs)."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "From notebook to package — the graduation"
        },
        {
          "p": "A notebook is a scratchpad; a repo needs importable modules. The 2026 pattern: develop in the notebook, then move stable logic into <code>src/&lt;pkg&gt;/features.py</code> and <b>import it in the notebook</b>. This keeps exploration fast AND the pipeline testable — exactly how research repos (transformers, langchain examples) are structured."
        },
        {
          "code": "# cell 1 — path bootstrap so src/ imports work inside the notebook\nimport sys\nfrom pathlib import Path\n# Prepend resolved src/ directory to sys.path for local package imports\nsys.path.insert(0, str(Path().resolve() / \"src\"))\n\n# cell 2 — now it's a library call, testable and version-controlled\nfrom mlproj.features import build_features\n# Run reusable feature engineering code on df and preview the result\ndf_feat = build_features(df)\ndf_feat.head()\n",
          "lang": "python",
          "label": "notebook cell importing your own package"
        },
        {
          "iq": [
            {
              "q": "Notebook vs .py for production — where do you draw the line?",
              "a": "Notebooks for exploration, visual EDA and communication. Anything a pipeline calls (features, training, serving) moves to importable modules with tests. The notebook then becomes thin glue calling those modules."
            },
            {
              "q": "Why does a notebook that 'worked yesterday' fail today?",
              "a": "Hidden state: cells executed out of order or deleted-but-not-restarted. Restart Kernel → Run All reproduces reality; if it fails, the notebook was never actually correct."
            }
          ]
        },
        {
          "hw": [
            "Do an EDA notebook on any CSV: 5 sections, one plot minimum, Restart → Run All clean, outputs cleared, committed."
          ]
        }
      ],
      "check": [
        "A notebook passes only after running cell 8 before cell 2. What exposes the dependency?",
        "Restart the kernel and run all in order",
        "Clear the visible outputs",
        "Outputs are a display record. Restarting discards variables still living in kernel memory.",
        1
      ],
      "quiz": [
        "Jupyter Notebooks",
        [
          "Extensions add editor capabilities. A linter flags suspicious code while a formatter rewrites its layout.",
          "A notebook sends cells to a running kernel. Variables can survive even when the cell that created them is deleted.",
          "A breakpoint pauses a running program so you can inspect values before the next line executes."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.read_csv and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "5": "Call df.head and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Colab & Kaggle",
      "definition": "A hosted notebook runs code on a remote machine whose local disk and accelerator allocation may disappear.",
      "mins": 16,
      "tags": [
        "free GPU",
        "Drive",
        "Kaggle API"
      ],
      "blocks": [
        {
          "p": "No GPU at home? Colab and Kaggle give you free cloud notebooks with GPUs — enough to fine-tune small models, run transformers and finish course projects. This topic is the Windows-person's guide: how to log in, get a GPU, move data, and not waste quota."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Colab in five moves"
        },
        {
          "steps": [
            "Go to <code>colab.research.google.com</code> → New notebook (Google account required).",
            "Runtime → Change runtime type → <b>T4 GPU</b> → Save.",
            "Verify: <code>!nvidia-smi</code> in a cell prints the GPU.",
            "Mount your Drive for file persistence (next code block).",
            "Install anything with <code>!pip install ...</code> — Colab preinstalls torch, pandas, sklearn."
          ]
        },
        {
          "code": "# Check assigned Colab GPU model and install Hugging Face libraries silently\n!nvidia-smi                            # what GPU did I get?\n!pip install -q transformers datasets   # install into the Colab VM\n\n# Mount Google Drive into the Colab filesystem for persistent storage\nfrom google.colab import drive\ndrive.mount('/content/drive')           # your Google Drive at /content/drive\n\n# Verify PyTorch sees CUDA and print the GPU device name\nimport torch\nprint(torch.cuda.is_available(), torch.cuda.get_device_name(0))\n# True  Tesla T4\n",
          "lang": "python",
          "label": "Colab essentials"
        },
        {
          "note": {
            "t": "win",
            "title": "Data reality check",
            "text": "The Colab VM is <b>ephemeral</b> — files vanish when the runtime dies. Datasets live in Drive (or are downloaded fresh each session); outputs you care about get copied back to Drive. Locally on Windows, keep the same project in VS Code and sync notebooks via git."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Kaggle — datasets, GPUs and competitions"
        },
        {
          "code": "# 1. kaggle.com → Settings → Create API Token → downloads kaggle.json\n# 2. upload kaggle.json to Colab, then:\nimport os\n# Create the ~/.kaggle directory, copy credentials, and lock file permissions\nos.makedirs(\"/root/.kaggle\", exist_ok=True)\n!cp kaggle.json /root/.kaggle/ && chmod 600 /root/.kaggle/kaggle.json\n\n# Download and extract the student-performance dataset via Kaggle CLI\n!kaggle datasets download -d vjchoudhary7/student-performance --unzip\n",
          "lang": "python",
          "label": "Kaggle API from Colab (or any machine)"
        },
        {
          "kgrid": [
            {
              "i": "🖥️",
              "t": "Kaggle Notebooks",
              "d": "Free GPU (30h/week quota) + persistent attached datasets — best for competitions."
            },
            {
              "i": "📦",
              "t": "Datasets tab",
              "d": "Thousands of clean datasets + public notebooks to fork — read top notebooks, steal patterns."
            },
            {
              "i": "🏆",
              "t": "Competitions",
              "d": "The fastest ML education on earth: leaderboard, forums, real data."
            },
            {
              "i": "⚠️",
              "t": "Quota truth (2026)",
              "d": "Free tiers throttle after hours of continuous GPU; sessions disconnect when idle. Save checkpoints to Drive/Dataset often."
            }
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The hybrid workflow — local + cloud"
        },
        {
          "p": "Serious 2026 flow: <b>develop locally</b> in VS Code (fast iteration, real git), <b>push experiments to Colab/Kaggle</b> only when GPU is needed (training runs, fine-tunes), then pull results back. Code lives in a git repo both sides can reach; data lives in Drive/HF/Kaggle; the cloud notebook is disposable compute, not your home."
        },
        {
          "code": "# Clone the GitHub repository and enter the project directory\n!git clone https://github.com/<you>/ml-project.git\n%cd ml-project\n# Install pinned dependencies and launch GPU training for 3 epochs\n!pip install -q -r requirements.txt\n!python train.py --epochs 3 --device cuda\n",
          "lang": "python",
          "label": "clone your repo straight into Colab"
        },
        {
          "iq": [
            {
              "q": "Colab vs Kaggle vs local — decision rule?",
              "a": "Local = development & small data (fastest iteration, full control). Colab = quick GPU experiments integrated with Drive. Kaggle = long GPU runs on attached datasets and competition work. All three share code via git, never by copy-paste."
            },
            {
              "q": "Why can results vanish in Colab?",
              "a": "The VM is ephemeral — disk resets when the runtime ends or idles out. Persist to Drive, or checkpoint to Hugging Face/Kaggle datasets."
            }
          ]
        },
        {
          "hw": [
            "Train any small model (MNIST CNN) end-to-end on a Colab T4: dataset from Drive, checkpoints saved to Drive, final accuracy logged — then commit the notebook to your repo."
          ]
        }
      ],
      "check": [
        "A training runtime may disappear. Where should a recovery checkpoint live?",
        "On persistent storage outside that runtime",
        "Only in the runtime working directory",
        "Test restoration in a fresh runtime. Save optimizer state and step along with weights to resume training.",
        1
      ],
      "quiz": [
        "Colab & Kaggle",
        [
          "A hosted notebook runs code on a remote machine whose local disk and accelerator allocation may disappear.",
          "A clean run starts with empty process memory and recreates every required variable in execution order.",
          "Extensions add editor capabilities. A linter flags suspicious code while a formatter rewrites its layout."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Debugging in VS Code",
      "definition": "A breakpoint pauses a running program so you can inspect values before the next line executes.",
      "mins": 20,
      "tags": [
        "breakpoints",
        "launch.json",
        "debugpy",
        "watch"
      ],
      "blocks": [
        {
          "p": "Print-debugging is a flashlight; the debugger is an X-ray. VS Code's Python debugger (debugpy) lets you pause a running program, inspect every variable, step through lines, and even fix values live. One hour learning this pays back within a week."
        },
        {
          "fig": {
            "t": "Anatomy of a paused program",
            "cap": "At a breakpoint, execution freezes and you own the state: inspect, mutate, step, resume.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"180\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">breakpoint hit</text><text x=\"130.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">line highlighted, program FROZEN</text><rect x=\"40\" y=\"110\" width=\"180\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"130.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Variables panel</text><text x=\"130.0\" y=\"148.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">locals + globals, live</text><rect x=\"40\" y=\"180\" width=\"180\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"200.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Watch panel</text><text x=\"130.0\" y=\"218.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">expressions you care about</text><rect x=\"300\" y=\"110\" width=\"200\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"400.0\" y=\"130.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Debug Toolbar</text><text x=\"400.0\" y=\"148.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">continue · step over · step into</text><rect x=\"300\" y=\"40\" width=\"200\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"400.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Call Stack</text><text x=\"400.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">who called whom</text><rect x=\"300\" y=\"180\" width=\"200\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"400.0\" y=\"200.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Debug Console</text><text x=\"400.0\" y=\"218.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">REPL inside the paused frame</text><rect x=\"620\" y=\"110\" width=\"200\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"720.0\" y=\"130.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">your brain</text><text x=\"720.0\" y=\"148.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">now forming a hypothesis</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">F5 start · F9 breakpoint · F10 step over · F11 step into · F5 continue</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Your first debugging session"
        },
        {
          "steps": [
            "Click left of a line number → red dot = <b>breakpoint</b> (F9 toggles on the current line).",
            "<b>F5</b> → choose <b>Python File</b> (or Run → Start Debugging).",
            "Program pauses at the dot — Variables panel fills up.",
            "<b>F10</b> = step over (next line, don't enter functions), <b>F11</b> = step into (enter the function), <b>F5</b> = run to next breakpoint.",
            "Hover any variable to peek; open <b>Debug Console</b> to type expressions in the paused state."
          ]
        },
        {
          "code": "# Compute the arithmetic mean of scores (contains an intentional -1 bug)\ndef average(scores):\n    total = 0\n    for s in scores:\n        total += s\n    return total / len(scores) - 1      # BUG: -1 shouldn't be here\n\n# Call average() on sample marks so a breakpoint can inspect the wrong output\nmarks = [91, 78, 85]\nprint(average(marks))                   # prints wrong value. Why?\n",
          "lang": "python",
          "label": "buggy.py — find the bug with the debugger, not prints"
        },
        {
          "note": {
            "t": "tip",
            "title": "The 3-step debugging discipline",
            "text": "1) <b>Reproduce</b> with the smallest input. 2) <b>Pause</b> where the value first looks wrong (breakpoint there). 3) <b>Compare</b> what you expected vs what's in Variables. The bug is between expectation and reality — stepping narrows the gap line by line."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Conditional breakpoints and logpoints"
        },
        {
          "list": [
            "<b>Conditional breakpoint</b> — right-click dot → Edit Breakpoint → expression like <code>len(batch) == 0</code> or <code>i &gt; 500</code>. Only pauses when true — essential for 'crashes on row 12,000 of 30,000'.",
            "<b>Logpoint</b> — right-click dot → Edit Breakpoint → Log Message: <code>batch size = {len(batch)}</code>. Prints <i>without pausing</i> — debugging without stopping the world."
          ]
        },
        {
          "h": "launch.json — repeatable debug configs"
        },
        {
          "code": "{\n  \"version\": \"0.2.0\",\n  \"configurations\": [\n    {\n      \"name\": \"Train (debug)\",\n      \"type\": \"debugpy\",\n      \"request\": \"launch\",\n      \"program\": \"${workspaceFolder}/src/train.py\",\n      \"console\": \"integratedTerminal\",\n      \"cwd\": \"${workspaceFolder}\",\n      \"args\": [\"--epochs\", \"1\", \"--debug\"],\n      \"env\": {\"PYTHONPATH\": \"${workspaceFolder}/src\"},\n      \"justMyCode\": false          // step INTO library code (torch, langchain)\n    }\n  ]\n}\n",
          "lang": "json",
          "label": ".vscode/launch.json"
        },
        {
          "note": {
            "t": "info",
            "title": "justMyCode: false",
            "text": "The single most useful flag: it lets you step into framework internals. When 'the model returns NaN' you can watch shapes flow through torch functions line by line."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Debug console superpowers"
        },
        {
          "code": "\n# inspect\n# Check DataFrame shape/columns and inspect model class & internal attributes\nlen(df), df.columns.tolist()\ntype(model), model.__dict__.keys()\n\n# mutate live — fix a value and continue, no restart needed\nBATCH_SIZE = 8\ndf = df.dropna(subset=[\"target\"])\n\n# call functions\n# Execute a helper function directly in the paused stack frame\nsafe_div(total, len(scores))\n",
          "lang": "python",
          "label": "while paused at a breakpoint — Debug Console"
        },
        {
          "note": {
            "t": "tip",
            "title": "Post-mortem: %debug / pdb",
            "text": "When a script crashes in a terminal, run <code>py -m pdb -c continue buggy.py</code> or drop <code>breakpoint()</code> (the builtin, 3.7+) in code — you land in the pdb prompt at the crime scene: <code>p var</code>, <code>n</code> (next), <code>c</code> (continue), <code>q</code>. Works over SSH where no GUI debugger exists."
          }
        },
        {
          "iq": [
            {
              "q": "When is the debugger strictly better than print statements?",
              "a": "When the failure depends on rich state deep in a call stack — loops over thousands of items, nested objects, library internals. Conditional breakpoints + live mutation find in minutes what takes dozens of print-edit-run cycles."
            },
            {
              "q": "What does justMyCode=false unlock?",
              "a": "Stepping into installed library source (torch, transformers). Essential when you must understand what a framework call actually does to your tensors."
            },
            {
              "q": "What is a logpoint and when do you prefer it?",
              "a": "A breakpoint that logs an expression without pausing — ideal for watching a variable across many iterations while the program keeps running."
            }
          ]
        },
        {
          "hw": [
            "Debug <code>buggy.py</code> above with a conditional breakpoint on <code>s</code>, then fix it. Prove it: screenshot the Variables panel mid-pause.",
            "Write launch.json for a script taking <code>--debug</code> flag, set justMyCode=false, and step into a stdlib function (e.g. json.loads) one level deep."
          ]
        }
      ],
      "check": [
        "Only record 40,001 produces a NaN. How can you inspect its inputs efficiently?",
        "Set a conditional breakpoint before the transform",
        "Step through all earlier records",
        "A condition like index == 40000 stops just before the suspect operation with zero-based indexing.",
        0
      ],
      "quiz": [
        "Debugging in VS Code",
        [
          "An environment keeps project dependencies separate so two apps can require different library versions.",
          "A breakpoint pauses a running program so you can inspect values before the next line executes.",
          "Source control in the editor shows the differences between saved files, staged changes and commits."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "8": "Evaluate [91, 78, 85] before assigning marks. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Evaluate 0 before assigning total. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind s to each item of scores. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Return total / len(scores) - 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "4": "Update total using s. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Git Integration",
      "definition": "Source control in the editor shows the differences between saved files, staged changes and commits.",
      "mins": 16,
      "tags": [
        "Source Control",
        "diff",
        "blame",
        "staging"
      ],
      "blocks": [
        {
          "p": "VS Code turns Git from a memorised command list into a visual, click-through workflow — while still running the same git underneath. This topic covers the everyday loop: stage, commit, push, resolve. The full Git theory lives in the Git & GitHub chapter; here you wire it into the editor."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The Source Control view"
        },
        {
          "steps": [
            "Ctrl+Shift+G opens Source Control — VS Code auto-detects your repo (needs Git installed: <code>winget install -e --id Git.Git</code>).",
            "Modified files appear under <b>Changes</b>; click any file to see the <b>diff</b> — red removed lines, green added lines.",
            "Hover a file → <b>+</b> = stage (moves to 'Staged Changes'), <b>↺</b> = discard (careful: destroys edits).",
            "Type a message → <b>Commit</b> (✔ button). Then <b>Sync Changes</b> to push (pull+push in one)."
          ]
        },
        {
          "note": {
            "t": "tip",
            "title": "Stage hunks, not files",
            "text": "In the diff view, hover lines between changed blocks → 'Stage Selected Ranges'. Commit reviewable, focused changes — the habit that separates clean histories from 'did everything' mega-commits."
          }
        },
        {
          "h": "The three editor integrations you'll use hourly"
        },
        {
          "kgrid": [
            {
              "i": "🔍",
              "t": "Inline blame",
              "d": "GitLens shows on the current line: author, date, commit message — instant history context."
            },
            {
              "i": "⏲",
              "t": "Timeline view",
              "d": "Explorer sidebar → Timeline: local save history AND commits for this file. Recover from dumb mistakes."
            },
            {
              "i": "⇄",
              "t": "Merge helper",
              "d": "During conflicts VS Code renders Accept Current | Accept Incoming | Compare — click, don't hand-edit markers (Git chapter covers the theory)."
            }
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Clone, branch and commit from the UI"
        },
        {
          "code": "\nGit: Clone                     → paste a GitHub URL, pick a folder\nGit: Create Branch…            → feature/score-fix  (auto-checks it out)\nGit: Commit                    → with your staged changes + message\nGit: Push                      → first time asks to publish/upstream\nGit: Checkout to…              → switch branches visually\n",
          "lang": "text",
          "label": "Command Palette (Ctrl+Shift+P) — the git verbs"
        },
        {
          "note": {
            "t": "info",
            "title": "The .gitignore safety net",
            "text": "Right after creating the venv: add <code>.venv/</code> to .gitignore BEFORE the first commit — VS Code's Source Control will otherwise list thousands of files. Commit <code>.gitignore</code> early (full patterns in the Git chapter)."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When the UI isn't enough"
        },
        {
          "p": "VS Code covers ~90% of git life; the rest goes to the terminal (Ctrl+`): interactive rebase, cherry-pick, stash pops, bisect. Senior habit: use the UI for the visual loop (staging, diffs, conflicts) and the terminal for history surgery. Both speak the same repo — the graph never lies in <code>git log --oneline --graph</code>."
        },
        {
          "iq": [
            {
              "q": "Staged vs unstaged changes in the Source Control view?",
              "a": "Changes = modified but not selected for the next commit; Staged Changes = will be included when you hit Commit. Staging is how you build one logical commit out of a messy working tree."
            },
            {
              "q": "'Discard Changes' — why is it dangerous?",
              "a": "It runs checkout/reset on the file, permanently destroying uncommitted edits. Commit or stash first if there is any doubt."
            }
          ]
        },
        {
          "hw": [
            "Repo drill, UI-only: init → .gitignore → commit in 2 staged hunks → branch → edit → commit → merge back — narrate each step in the commit messages."
          ]
        }
      ],
      "check": [
        "Your file has two edits, one unrelated. What exactly will a standard commit include?",
        "The staged snapshot",
        "All changes visible in the editor",
        "Inspect the staged diff. Staging selected ranges lets you keep independent changes out of the same commit.",
        1
      ],
      "quiz": [
        "Git Integration",
        [
          "Extensions add editor capabilities. A linter flags suspicious code while a formatter rewrites its layout.",
          "An AI completion proposes code from surrounding context. You own the tests and review before accepting it.",
          "Source control in the editor shows the differences between saved files, staged changes and commits."
        ],
        2
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Copilot & AI Assist",
      "definition": "An AI completion proposes code from surrounding context. You own the tests and review before accepting it.",
      "mins": 18,
      "tags": [
        "Copilot",
        "chat",
        "agent mode",
        "review discipline"
      ],
      "blocks": [
        {
          "p": "In 2026, AI assistance is standard equipment: GitHub Copilot is built into VS Code with inline completions, a chat sidebar and agent mode. The professional skill is not typing less — it is <b>directing the model and reviewing output like a senior reviewer</b>. This topic covers setup, the three ways to use it, and the discipline that keeps you learning instead of degrading."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Setup on Windows"
        },
        {
          "code": "\n1. VS Code Extensions (Ctrl+Shift+X) → install \"GitHub Copilot\" (ms-toolsai.vscode-copilot… shows as GitHub.copilot + GitHub.copilot-chat).\n2. Sign in with your GitHub account (bottom-right prompt).\n3. Status bar shows the Copilot icon — inline suggestions are live.\n\nFree tier exists (limited completions/chats per month);\nGitHub Student Developer Pack = free Pro while you study.\n",
          "lang": "text",
          "label": "Three steps"
        },
        {
          "kgrid": [
            {
              "i": "⌘⌘",
              "t": "Inline suggestions",
              "d": "Type an intent comment or start a function — grey 'ghost text' appears; <b>Tab</b> accepts, <b>Esc</b> rejects, <b>Alt+]</b> cycles alternatives."
            },
            {
              "i": "💬",
              "t": "Chat sidebar",
              "d": "Ctrl+Ctrl+I / the Copilot icon: ask about the open file, generate tests, explain errors — with your workspace as context."
            },
            {
              "i": "🤖",
              "t": "Agent mode",
              "d": "Chat → mode: Agent. It plans multi-file edits, runs terminal commands and iterates — you approve each step. Powerful; review everything."
            },
            {
              "i": "📝",
              "t": "Inline chat",
              "d": "Ctrl+I inside the editor: 'refactor this to use pathlib' — edits exactly this selection."
            }
          ]
        },
        {
          "h": "Prompting the assistant well"
        },
        {
          "code": "# weak:    # function for data\n# strong:\n\n# Provide a typed signature and docstring so Copilot infers validation and scaling\ndef normalize_scores(\n    scores: list[float],\n    *,\n    # Require lower/upper as keyword-only bounds defaulting to [0.0, 1.0]\n    lower: float = 0.0,\n    upper: float = 1.0,\n) -> list[float]:\n    \"\"\"Clip each score to [lower, upper] and rescale to [0, 1].\n\n    Raises ValueError when upper <= lower.\n    \"\"\"\n    # Copilot completes the body — and the docstring made it correct:\n    # it knows to raise ValueError, handle empty input, and round nothing.\n",
          "lang": "python",
          "label": "weak vs strong steering — same tool"
        },
        {
          "note": {
            "t": "tip",
            "title": "Context is everything",
            "text": "Copilot reads your open tabs, cursor position and chat attachments. Open the relevant files first, keep names meaningful (<code>embedder.py</code>, not <code>utils2.py</code>), and paste the error message into chat instead of describing it from memory."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The review discipline — how you don't become worse"
        },
        {
          "list": [
            "<b>Never accept code you can't explain.</b> If ghost text surprises you, reject it and write it yourself once.",
            "<b>Read the diff before committing.</b> AI code has the same bug classes as junior code: silent exception swallowing, wrong edge cases, invented APIs.",
            "<b>Tests are the referee.</b> Ask Copilot for tests, then verify the tests are real assertions, not tautologies.",
            "<b>Use it to learn, not to skip.</b> Best question in chat: 'why is this approach better than X?' — you keep the knowledge."
          ]
        },
        {
          "note": {
            "t": "danger",
            "title": "Never paste secrets into chat",
            "text": "API keys, tokens, customer data: AI assistants may transmit context to a service. Keep secrets in <code>.env</code> (gitignored) and never in source files — this protects you in every review, AI or human."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Agent mode as a senior tool"
        },
        {
          "p": "Agent mode shines on bounded, verifiable tasks: 'add a pytest suite for <code>features.py</code> and make it pass', 'upgrade the requirements and fix the breaking imports', 'scaffold a FastAPI endpoint for this model with a pydantic schema'. It fails on vague briefs ('build me an app') and on anything without a test signal. Give it: clear scope, the files to touch, and a way to verify."
        },
        {
          "iq": [
            {
              "q": "Does Copilot make junior developers worse?",
              "a": "Only when used as a substitute for understanding. Teams that pair Copilot with review discipline and test coverage ship faster; developers who accept without reading ship faster bugs. The differentiator is whether you can explain every merged line."
            },
            {
              "q": "What's the right way to handle an AI-generated suggestion with an unfamiliar API?",
              "a": "Open the real docs/stdlib source for that call before accepting — confirm it exists, check the signature, run it in the REPL. One minute of verification beats an hour of debugging a hallucinated method."
            }
          ]
        },
        {
          "hw": [
            "Use chat to explain an error you hit this week — paste the traceback, ask for the top-3 causes, then verify the real cause yourself and note which guess was right."
          ]
        }
      ],
      "check": [
        "An assistant writes a sorting function and a matching test. What adds independent evidence?",
        "Check hand-computed ties and empty inputs",
        "Ask it to paraphrase the same test",
        "Both generated artifacts can encode the same mistaken assumption. Derive expected behaviour from the requirement first.",
        0
      ],
      "quiz": [
        "Copilot & AI Assist",
        [
          "A clean run starts with empty process memory and recreates every required variable in execution order.",
          "Source control in the editor shows the differences between saved files, staged changes and commits.",
          "An AI completion proposes code from surrounding context. You own the tests and review before accepting it."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 8,
        "guide": {}
      }
    },
    {
      "title": "Reproduce a notebook run in a clean process",
      "definition": "A clean run starts with empty process memory and recreates every required variable in execution order.",
      "blocks": [
        {
          "p": "A colleague runs your sampling notebook and gets a different split. Separate two possible causes. The process might have a different interpreter, or an earlier cell might already have consumed random draws. Compare a local generator with two fresh processes."
        },
        {
          "flow": [
            [
              "Select kernel",
              "Check sys.executable"
            ],
            [
              "Fix inputs",
              "Rows 0 through 19"
            ],
            [
              "Isolate state",
              "New Random(17)"
            ],
            [
              "Replay twice",
              "Compare selected IDs"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The process below uses the same executable for both children. The -I flag starts Python in isolated mode, which limits ambient import settings. A dedicated Random object isolates this split from unrelated draws. Save the selected row IDs alongside the run if they need to survive library changes."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "vscode"
        },
        {
          "code": "# Import subprocess and sys to launch isolated Python interpreter processes\nimport random, subprocess, sys\n\n# Run a seeded RNG script in -I (isolated) mode to prevent ambient state leakage\ndef clean_run():\n    script = \"import random; print(random.Random(17).sample(range(20), 4))\"\n    return subprocess.check_output(\n        [sys.executable, \"-I\", \"-c\", script], text=True\n    ).strip()\n\n# Verify clean_run produces identical output before and after mutating global RNG\nfirst = clean_run()\n_ = [random.random() for _ in range(100)]\nsecond = clean_run()\n# Cross-check against a fresh local Random(17) instance\nlocal = random.Random(17).sample(range(20), 4)\nassert first == second == str(local)\nprint(\"Replayed\", first)",
          "lang": "python",
          "label": "lab_vscode.py",
          "out": "Replayed [16, 13, 9, 11]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "In VS Code run the first two imports and print(sys.executable, sys.version) in both a notebook cell and the terminal interpreter. If paths differ, select the intended notebook kernel and restart it. If they match, compare the data order, working directory and package versions next. A seed cannot compensate for rearranged rows."
        },
        {
          "task": "Keep the seed fixed but reverse the input sequence. What does identical random sampling of positions now mean?",
          "solution": "With indices 0 through 19 reversed, each selected ID becomes 19 minus its previous value. Preserving the seed alone does not preserve membership. Save stable IDs or canonicalize input order."
        },
        {
          "bridge": "numpy:7",
          "name": "Random Numbers",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "environment fingerprint",
        "random seed",
        "kernel drift"
      ],
      "check": [
        "Two runs share the same seed and different row orders. Do they necessarily select the same IDs?",
        "No",
        "Yes",
        "A pseudorandom sequence chooses positions. It has no knowledge of record identity.",
        0
      ],
      "quiz": [
        "Reproduce a notebook run in a clean process",
        [
          "An AI completion proposes code from surrounding context. You own the tests and review before accepting it.",
          "A notebook sends cells to a running kernel. Variables can survive even when the cell that created them is deleted.",
          "A clean run starts with empty process memory and recreates every required variable in execution order."
        ],
        2
      ],
      "transfer": [
        "Editor, notebook and terminal use paths A, B and A respectively. Packages exist only in A. How many of the three must switch to use A?",
        "Print sys.executable in each runtime.",
        1.0,
        "Select kernel A for the notebook and restart it. Reinstalling in A changes nothing for a process still running B."
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "11": "Evaluate the arguments to clean_run and call it before binding first. Check the returned type. A function that mutates in place may return None.",
          "12": "Build _ by iterating over range(100). Follow one retained item through each filter and into the output.",
          "13": "Evaluate the arguments to clean_run and call it before binding second. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to random.Random(17).sample and call it before binding local. Check the returned type. A function that mutates in place may return None.",
          "16": "The invariant is first == second == str(local). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate 'import random; print(random.Random(17).sample(range(20), 4))' before assigning script. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Return subprocess.check_output([sys.executable, '-I', '-c', script], t… to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
