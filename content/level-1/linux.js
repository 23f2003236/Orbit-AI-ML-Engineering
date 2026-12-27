registerChapter({
  "id": "linux",
  "icon": "🐧",
  "level": "L1",
  "name": "Linux & Terminal",
  "desc": "Servers, GPUs and cloud machines all run Linux. AI engineers live in the terminal.",
  "intro": [
    "The shell runs programs and connects them. With three lines of log output, a pipe can pass those lines to a filter without a temporary file. Begin in a scratch directory and inspect the current path.",
    "Count only lines containing ERROR. Compare the result with the original input.",
    "printf 'OK\\nERROR\\nOK\\n' | grep -c ERROR"
  ],
  "synopsis": "Navigate the shell, manage files and automate everyday tasks with Bash.",
  "lessons": [
    {
      "title": "Shell Basics",
      "definition": "A shell interprets commands, expands names and connects standard input, output and error streams.",
      "mins": 20,
      "tags": [
        "WSL",
        "Windows Terminal",
        "Ubuntu",
        "shell"
      ],
      "blocks": [
        {
          "p": "Servers, GPU clusters and every cloud ML instance run Linux — so AI engineers live in the terminal. The Windows-first way to learn it is <b>WSL (Windows Subsystem for Linux)</b>: a real Ubuntu running inside Windows 11, with files shared both ways. You keep your Windows machine and gain the Linux skills interviews and jobs demand."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Install WSL — five minutes, one command"
        },
        {
          "code": "\n# Install WSL2 with Ubuntu, update the WSL kernel, and verify version 2\nwsl --install                 # installs WSL2 + Ubuntu (default distro) + requires restart\nwsl --update                  # keep the WSL engine current\nwsl --status                  # verify: Default Version: 2\n\n# List installed Linux distributions and optionally install Ubuntu 24.04\nwsl --list --verbose          # see installed distros\nwsl --install -d Ubuntu-24.04 # optional: pin a specific distro\n",
          "lang": "powershell",
          "label": "PowerShell as Administrator"
        },
        {
          "note": {
            "t": "win",
            "title": "After the restart",
            "text": "Ubuntu opens and asks for a <b>Unix username + password</b> (this is Linux's own password — different from your Windows login; you'll type it for <code>sudo</code>). From now on: Ubuntu launches from the Start menu, from Windows Terminal's dropdown, or by typing <code>wsl</code> in PowerShell."
          }
        },
        {
          "h": "What a shell actually is"
        },
        {
          "fig": {
            "t": "The layers between you and the metal",
            "cap": "Terminal = the window. Shell = the program reading your commands (bash/zsh on Linux, PowerShell on Windows).",
            "svg": "<svg viewBox=\"0 0 860 220\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"70\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Terminal</text><text x=\"125.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Windows Terminal — the window</text><line x1=\"215\" y1=\"100\" x2=\"270\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"275\" y=\"70\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"360.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Shell</text><text x=\"360.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">bash — reads & runs commands</text><line x1=\"450\" y1=\"100\" x2=\"505\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"510\" y=\"70\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"590.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Kernel</text><text x=\"590.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Linux core — syscall layer</text><line x1=\"675\" y1=\"100\" x2=\"725\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"730\" y=\"70\" width=\"100\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"780.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Hardware</text><text x=\"780.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">CPU · RAM · disk</text><text x=\"430\" y=\"185\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">PowerShell = Windows shell · bash = Linux shell — same concepts, different syntax</text></svg>"
          }
        },
        {
          "h": "First commands — the universal five"
        },
        {
          "code": "\n# Identify the active user, working directory, and print a test message\nwhoami        # your Linux username\npwd           # print working directory — where am I?  (/home/<you>)\necho \"hi\"     # print text\n# List directory contents and open the ls manual page\nls            # list files here\nman ls        # the manual — press q to quit (the most important command)\n",
          "lang": "bash",
          "label": "inside WSL (Ubuntu)"
        },
        {
          "note": {
            "t": "tip",
            "title": "The help ladder",
            "text": "Stuck on any command: 1) <code>&lt;cmd&gt; --help</code> (quick), 2) <code>man &lt;cmd&gt;</code> (full book, arrows scroll, /search, q quit), 3) the internet. Reading --help first is a senior reflex."
          }
        },
        {
          "h": "Productivity keys that change everything"
        },
        {
          "list": [
            "<b>Tab</b> — complete filenames/commands. The single biggest speed gain; use it constantly.",
            "<b>↑ / ↓</b> — history navigation. <code>history</code> prints the list; <code>!!</code> reruns the last command.",
            "<b>Ctrl+C</b> — kill the running command. <b>Ctrl+L</b> — clear screen. <b>Ctrl+R</b> — search history interactively.",
            "<b>Ctrl+Shift+C / Ctrl+Shift+V</b> — copy/paste in Windows Terminal (note the Shift — plain Ctrl+C kills the process!)."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Windows ↔ Linux interop — the WSL superpower"
        },
        {
          "code": "\n# Navigate to the Windows C: drive mount inside WSL and list its files\ncd /mnt/c/code/mlproject     # C:\\code\\mlproject from inside Linux\nls                            # same files, Linux view\n\n# and from PowerShell, Linux files live here:\n# \\\\wsl$\\Ubuntu\\home\\<you>\\\n\n# Launch Windows Explorer or VS Code Remote-WSL on the current Linux directory\nexplorer.exe .                # open the current Linux folder in Windows Explorer\ncode .                        # open it in VS Code (Remote-WSL auto-connects)\n",
          "lang": "bash",
          "label": "your Windows files are right there"
        },
        {
          "note": {
            "t": "info",
            "title": "Where to put projects",
            "text": "Speed rule: Linux-side tools are fastest on Linux paths (<code>/home/&lt;you&gt;/...</code>). Keep WSL projects in the Linux filesystem and open them with VS Code's WSL remote — Git and Python get noticeably faster than working on /mnt/c."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "How WSL actually works"
        },
        {
          "p": "WSL2 runs a real Linux kernel in a lightweight VM managed by Windows — not an emulator (WSL1 translated syscalls, slow and leaky). Consequences worth knowing: Docker Desktop uses WSL2 as its backend; GPU CUDA passthrough works (train PyTorch in WSL on your NVIDIA card); <code>wsl --shutdown</code> restarts the whole subsystem when something wedges."
        },
        {
          "iq": [
            {
              "q": "Why do AI engineers need Linux if they develop on Windows?",
              "a": "Deployment targets are Linux: cloud VMs, Kaggle/Colab images, GPU clusters, Docker containers. Every deployment script, Dockerfile and CUDA setup assumes Linux conventions — learning it now removes the biggest onboarding cliff."
            },
            {
              "q": "What is the difference between a terminal and a shell?",
              "a": "The terminal is the window/app hosting a text session (Windows Terminal); the shell is the program inside it interpreting commands (bash, zsh, PowerShell). You can run any shell in any terminal."
            },
            {
              "q": "WSL1 vs WSL2 — why does the version matter?",
              "a": "WSL2 runs a real Linux kernel in a VM: full syscall compatibility, Docker support, GPU/CUDA passthrough and much faster file I/O on Linux paths. Everything in this book assumes WSL2."
            }
          ]
        },
        {
          "hw": [
            "Install WSL, run through the five commands, then open the same folder via /mnt/c and via \\wsl$ from Windows — prove both directions in a screenshot."
          ]
        }
      ],
      "check": [
        "A path contains spaces. Which expansion passes it as one argument in Bash?",
        "\"$path\"",
        "$path",
        "Unquoted expansion can split words and expand wildcard characters. Double quotes keep the path together.",
        1
      ],
      "quiz": [
        "Shell Basics",
        [
          "A Bash script saves shell commands as a reusable program with arguments and exit status.",
          "A package manager resolves dependencies and installs versioned software from configured repositories.",
          "A shell interprets commands, expands names and connects standard input, output and error streams."
        ],
        2
      ],
      "workshop": {
        "block": 8,
        "line": 3,
        "guide": {}
      }
    },
    {
      "title": "File System",
      "definition": "The filesystem is a tree rooted at /. A relative path starts at your current directory.",
      "mins": 18,
      "tags": [
        "/ hierarchy",
        "ls",
        "cd",
        "paths"
      ],
      "blocks": [
        {
          "p": "Linux has one root, no drive letters — everything hangs from <code>/</code>. Once the tree makes sense, every command stops feeling arbitrary. This topic: navigate it, and learn the directories that matter for AI work."
        },
        {
          "fig": {
            "t": "The tree — and the directories you'll actually touch",
            "cap": "No C:\\ — a single tree rooted at /. Users' stuff lives under /home; system config under /etc.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"400\" y=\"20\" width=\"60\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"37.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/</text><text x=\"430.0\" y=\"55.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">root</text><line x1=\"420\" y1=\"60\" x2=\"220\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"430\" y1=\"60\" x2=\"430\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"445\" y1=\"60\" x2=\"645\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"160\" y=\"105\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"220.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/home</text><text x=\"220.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">users' files</text><rect x=\"370\" y=\"105\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/etc</text><text x=\"430.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">system config</text><rect x=\"590\" y=\"105\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"650.0\" y=\"122.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/var</text><text x=\"650.0\" y=\"140.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">logs, runtime</text><line x1=\"220\" y1=\"145\" x2=\"220\" y2=\"175\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"160\" y=\"180\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"220.0\" y=\"197.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/home/you</text><text x=\"220.0\" y=\"215.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">YOUR world</text><rect x=\"370\" y=\"180\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"197.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/usr</text><text x=\"430.0\" y=\"215.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">installed programs</text><rect x=\"590\" y=\"180\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"650.0\" y=\"197.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">/tmp</text><text x=\"650.0\" y=\"215.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">disposable</text><rect x=\"370\" y=\"250\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"267.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">/opt</text><text x=\"430.0\" y=\"285.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">big apps (conda)</text><text x=\"430\" y=\"308\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">/mnt/c = your Windows C:\\ drive (in WSL) — the bridge between worlds</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Navigation — cd, ls, pwd"
        },
        {
          "code": "\n# Print current directory, then navigate using relative, absolute, parent, home, and previous paths\npwd                    # /home/you\ncd projects            # relative — into a child\ncd /etc                # absolute — anywhere, instantly\ncd ..                  # up one level\ncd ~                   # home (/home/you) — also just: cd\ncd -                   # previous directory (toggle between two spots)\n\n# List files in compact, long-metadata, hidden-included, and human-readable forms\nls                     # names\nls -l                  # long: permissions, owner, size, date\nls -a                  # ALL — including hidden (dot) files: .bashrc, .git/\nls -lah                # human-readable sizes — the everyday combo\nls -lah ~/projects/ml  # any path, fully specified\n",
          "lang": "bash",
          "label": "move around like you own the place"
        },
        {
          "note": {
            "t": "tip",
            "title": "Tab completion = zero typos",
            "text": "Type <code>cd pro&lt;TAB&gt;</code> → completes to <code>projects/</code>. Double-TAB lists all matches. Walking the tree without Tab is how beginners 'hate Linux'; with it, the tree is fast."
          }
        },
        {
          "h": "Hidden files and the dot convention"
        },
        {
          "code": "\n# Reveal hidden dotfiles in the current directory and inspect bash startup config\nls -a                  # .bashrc  .gitconfig  .ssh/  .venv/\ncat ~/.bashrc          # your shell's startup config (aliases live here)\n",
          "lang": "bash",
          "label": "dotfiles configure everything"
        },
        {
          "list": [
            "Names starting with <code>.</code> are hidden from plain <code>ls</code> — a convention, not magic.",
            "The config ecosystem lives in dotfiles: <code>~/.bashrc</code> (shell), <code>~/.ssh/</code> (keys), <code>~/.gitconfig</code>."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Absolute vs relative — and the path symbols"
        },
        {
          "table": {
            "head": [
              "Symbol",
              "Meaning",
              "Example"
            ],
            "rows": [
              [
                "<code>/</code>",
                "root of everything",
                "<code>cd /var/log</code>"
              ],
              [
                "<code>~</code>",
                "your home",
                "<code>cd ~/data</code>"
              ],
              [
                "<code>.</code>",
                "this directory",
                "<code>./script.sh</code>"
              ],
              [
                "<code>..</code>",
                "parent directory",
                "<code>cd ../sibling</code>"
              ],
              [
                "<code>-</code>",
                "previous directory",
                "<code>cd -</code>"
              ]
            ]
          }
        },
        {
          "note": {
            "t": "win",
            "title": "The mental shift from Windows",
            "text": "Linux uses <code>/</code> not <code>\\</code>; no drive letters — Windows drives appear under <code>/mnt/c</code> in WSL; case matters (<code>Data.txt</code> ≠ <code>data.txt</code>); and no 'Program Files' — software lives across <code>/usr</code>, <code>/opt</code>, <code>/etc</code>."
          }
        },
        {
          "h": "Where AI stuff actually lives"
        },
        {
          "list": [
            "<code>/home/you</code> — your projects, venvs, datasets. 90% of your life.",
            "<code>/etc</code> — configuration (SSH at <code>/etc/ssh/sshd_config</code>). Read, rarely write.",
            "<code>/var/log</code> — service logs; <code>/var/log/syslog</code> is the firehose.",
            "<code>/opt</code> — large self-contained installs (conda, some CUDA toolkits).",
            "<code>/tmp</code> — wiped on reboot; fine for scratch, never for results."
          ]
        },
        {
          "iq": [
            {
              "q": "Why does Linux have no C:\\ or D:\\ drives?",
              "a": "Everything mounts into one tree at /. Additional drives are mounted at directories (in WSL, /mnt/c). Paths are locations in one namespace, not per-volume addresses — scripts become drive-agnostic."
            },
            {
              "q": "What are dotfiles and why do engineers obsess over them?",
              "a": "Hidden config files (~/.bashrc, ~/.gitconfig). Teams version them in 'dotfiles repos' so any new machine gets their exact environment in minutes."
            }
          ]
        },
        {
          "hw": [
            "Draw the tree from memory with the 8 directories and their one-line jobs; then navigate only with Tab + absolute paths to place 3 files, proving pwd after each."
          ]
        }
      ],
      "check": [
        "A scheduled run cannot find ./data. Relative to what is it resolved?",
        "The process working directory",
        "Always the script directory",
        "Log pwd at entry. Resolve data from a declared project root so launching from elsewhere is predictable.",
        1
      ],
      "quiz": [
        "File System",
        [
          "A process is a running program. A shell job tracks one or more related processes.",
          "The filesystem is a tree rooted at /. A relative path starts at your current directory.",
          "A shell interprets commands, expands names and connects standard input, output and error streams."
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
      "title": "File Operations",
      "definition": "File operations create, copy, rename or remove directory entries and data. Check the source and destination first.",
      "mins": 18,
      "tags": [
        "cp",
        "mv",
        "rm",
        "find",
        "ln"
      ],
      "blocks": [
        {
          "p": "The file commands are muscle memory: copy, move/rename, delete, inspect. They're short because Unix philosophy says: many small sharp tools, combined with pipes. Includes the two commands with real danger — <code>rm -rf</code> and <code>sudo</code> — used with intent, never reflex."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "copy · move · rename · delete"
        },
        {
          "code": "\n# Copy files or directories, and move/rename items with mv\ncp a.txt b.txt              # copy file\ncp -r src/ backup/          # copy a whole directory (recursive!)\nmv a.txt b.txt              # rename\nmv a.txt /tmp/              # move (across folders — no separate 'move')\n# Delete files or directories, create nested folders, and create/touch an empty file\nrm a.txt                    # delete file\nrm -r old/                  # delete directory (recursive)\nmkdir -p data/raw/2026      # create nested dirs in one shot\ntouch notes.md              # create empty file / update timestamp\n",
          "lang": "bash",
          "label": "the core quartet"
        },
        {
          "note": {
            "t": "danger",
            "title": "rm has no recycle bin",
            "text": "Deleted means deleted. Two habits that save careers: <code>rm -i</code> (asks per file) while learning, and <b>never</b> <code>sudo rm -rf</code> anything you can't spell out loud. The famous <code>rm -rf /</code> destroys the entire OS — modern shells refuse it, respect why."
          }
        },
        {
          "h": "Look inside files — cat, less, head, tail, wc"
        },
        {
          "code": "\n# Print small files or stream/page through larger files and logs\ncat notes.md               # dump whole file (small files only)\nless +F train.log          # pager: arrows/space scroll, /search, q quit\n# Inspect the first/last 20 lines, follow live log appends, and count total lines\nhead -n 20 data.csv        # first 20 lines — dataset sanity check\ntail -n 20 train.log       # last 20 lines — what happened lately?\ntail -f train.log          # FOLLOW a growing log — the ML training companion\nwc -l data.csv             # count lines (rows!)\n",
          "lang": "bash",
          "label": "reading without opening an editor"
        },
        {
          "note": {
            "t": "tip",
            "title": "tail -f is how you watch training",
            "text": "Training jobs write logs for hours. <code>tail -f run.log</code> streams them live; Ctrl+C stops watching (not the training). Combined with tmux (Processes topic) it's remote-training life support."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "find — locate anything"
        },
        {
          "code": "\n# Recursively locate files by name pattern, recent modification time, or size\nfind . -name \"*.csv\"                 # every CSV under here\nfind /home/you -name \"*.py\" -mtime -7   # Python files changed in last 7 days\n# Find files larger than 100 MB, or delete matching temporary files directly\nfind . -size +100M                   # files over 100 MB (disk hogs)\nfind . -name \"*.tmp\" -delete         # delete matches (verify find output FIRST!)\n",
          "lang": "bash",
          "label": "find by name, size, age"
        },
        {
          "h": "links, size and disk usage"
        },
        {
          "code": "\n# Create a symbolic link to an external dataset drive and verify the target\nln -s /mnt/d/datasets data        # symlink: 'data' points at the big drive\nls -l                             # data -> /mnt/d/datasets\n\n# Summarize directory sizes sorted ascending and check available filesystem disk space\ndu -sh .                          # how big is this folder? (-h human)\ndu -sh */ | sort -h               # biggest folders first\ndf -h                             # free space per mount\n",
          "lang": "bash",
          "label": "symlinks + disk math"
        },
        {
          "note": {
            "t": "win",
            "title": "Symlink use case in WSL",
            "text": "Datasets usually live on a Windows drive (D:\\). Inside a Linux project: <code>ln -s /mnt/d/datasets data</code> keeps code on the fast Linux FS while data stays on the big Windows disk — best of both, no copying."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Globbing — the shell's wildcard language"
        },
        {
          "code": "\n# Demonstrate shell globbing (*, ?) and brace expansion before commands execute\nls *.csv                 # all CSVs\ncp results_?.txt old/    # ? = exactly one char\n# Expand wildcard logs or brace alternatives into multiple filenames\nrm run_2026-*.log        # * = any chars — check with ls FIRST, then rm\nls train_{a,b}.py        # brace expansion → train_a.py train_b.py\n",
          "lang": "bash",
          "label": "wildcards expand BEFORE the command runs"
        },
        {
          "p": "Globbing is shell-level: <code>rm *.csv</code> deletes what the shell expands to — so the safety drill is <code>ls *.csv</code>, read it, arrow-up, change <code>ls</code> to <code>rm</code>. Same command line, verified target list."
        },
        {
          "iq": [
            {
              "q": "cp vs mv — and why is -r needed for directories?",
              "a": "cp duplicates, mv relocates/renames. Directories contain trees, so -r (recursive) walks them; without it both commands refuse. mv on a dir just renames the entry — cheap; cp -r actually copies contents."
            },
            {
              "q": "How do you safely delete with a wildcard?",
              "a": "Run the identical glob with ls first, read the exact list, then arrow-up and swap ls for rm. Never rm -rf an unverified path, and never as sudo reflexively."
            },
            {
              "q": "Why is `tail -f` the ML engineer's favourite command?",
              "a": "Training is long-running and logs continuously; tail -f streams the log live from any machine (great over SSH), showing loss/epoch progress without touching the job."
            }
          ]
        },
        {
          "hw": [
            "Build a dataset folder tree with mkdir -p, symlink a big folder, head/wc three CSVs, then find every file over 50MB and move the two biggest into an archive/ dir — narrate each command in a comment."
          ]
        }
      ],
      "check": [
        "A file named .config is missing after copying with a plain * glob in default Bash. Why?",
        "Leading dots are excluded by default",
        "The file must be empty",
        "Ordinary wildcard expansion skips hidden names by default. Inspect with ls -a before assuming the copy was complete.",
        1
      ],
      "quiz": [
        "File Operations",
        [
          "File operations create, copy, rename or remove directory entries and data. Check the source and destination first.",
          "A shell interprets commands, expands names and connects standard input, output and error streams.",
          "SSH provides an authenticated encrypted connection for running a shell on a remote machine."
        ],
        0
      ],
      "workshop": {
        "block": 16,
        "line": 3,
        "guide": {}
      }
    },
    {
      "title": "Permissions",
      "definition": "Permissions assign read, write and execute rights to the owner, group and others.",
      "mins": 16,
      "tags": [
        "chmod",
        "chown",
        "sudo",
        "umask"
      ],
      "blocks": [
        {
          "p": "Linux permissions answer one question per file: <b>who can read, write, execute?</b> Three owner classes (user/group/others), three rights (r/w/x), one compact notation — <code>rwxr-xr--</code> or <code>754</code>. Understand this and SSH key errors, 'Permission denied' and executable scripts all make sense."
        },
        {
          "fig": {
            "t": "Reading ls -l",
            "cap": "One line, decoded. The 9-bit triplet pattern repeats for user, group, others.",
            "svg": "<svg viewBox=\"0 0 860 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"80\" width=\"800\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">-  rwx   r-x   r--   1  you  devs   2.3K  Dec 22 10:14  train.py</text><rect x=\"60\" y=\"160\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"105.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">type</text><text x=\"105.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">- = file</text><rect x=\"160\" y=\"160\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"220.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">user: rwx</text><text x=\"220.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">you: full</text><rect x=\"290\" y=\"160\" width=\"130\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"355.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">group: r-x</text><text x=\"355.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">read + execute</text><rect x=\"430\" y=\"160\" width=\"130\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"495.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">others: r--</text><text x=\"495.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">read only</text><rect x=\"570\" y=\"160\" width=\"120\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"630.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">owner/group</text><text x=\"630.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">you · devs</text><rect x=\"700\" y=\"160\" width=\"110\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"755.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">name</text><text x=\"755.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">train.py</text><text x=\"430\" y=\"220\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">r=4 · w=2 · x=1  →  rwx=7 · r-x=5 · r--=4  →  chmod 754 train.py</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "chmod — the two notations"
        },
        {
          "code": "\n# Adjust execute and write bits using symbolic chmod notation\nchmod +x script.sh          # add execute for everyone (the everyday one)\nchmod u+x script.sh         # add execute for the user only\nchmod go-w notes.md         # remove write from group+others\n\n# Set exact octal permission masks for executables, data files, and private SSH keys\nchmod 755 script.sh         # rwx r-x r-x — programs/dirs, the classic\nchmod 644 notes.md          # rw- r-- r-- — data files, the classic\nchmod 600 ~/.ssh/id_ed25519 # rw- --- --- — keys MUST be this (SSH enforces!)\n",
          "lang": "bash",
          "label": "symbolic and numeric"
        },
        {
          "table": {
            "head": [
              "Octal",
              "Bits",
              "Meaning",
              "Typical file"
            ],
            "rows": [
              [
                "<code>7</code>",
                "rwx",
                "full control",
                "your scripts (755)"
              ],
              [
                "<code>6</code>",
                "rw-",
                "read + write",
                "your data (644)"
              ],
              [
                "<code>5</code>",
                "r-x",
                "read + execute",
                "shared programs"
              ],
              [
                "<code>4</code>",
                "r--",
                "read only",
                "public configs"
              ],
              [
                "<code>0</code>",
                "---",
                "no access",
                "others on private keys (600)"
              ]
            ]
          }
        },
        {
          "h": "sudo — power with a paper trail"
        },
        {
          "code": "\n# Run a single command as root, open an interactive root shell, or replay last command with sudo\nsudo apt update             # one command as root (asks YOUR password)\nsudo -i                     # a root shell — exit when done\nsudo !!                     # rerun the last command with sudo (the classic)\n",
          "lang": "bash",
          "label": "elevate deliberately"
        },
        {
          "note": {
            "t": "danger",
            "title": "sudo discipline",
            "text": "sudo is for system operations (packages, services, /etc). If a normal file needs sudo to edit, something's off — fix ownership instead of sandbagging every command with sudo. And never run curl | sudo bash without reading what you're installing."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "chown and the real-world failure modes"
        },
        {
          "code": "\n# Transfer file ownership to user and group 'you'\nsudo chown you:you model.pkl      # take ownership (user:group)\n\n# the classics:\n# ./run.sh: Permission denied        → chmod +x run.sh\n# WARNING: UNPROTECTED PRIVATE KEY   → chmod 600 ~/.ssh/key\n# Permission denied writing /etc/... → it's system config: use sudo (or it's not yours)\n",
          "lang": "bash",
          "label": "ownership + the errors you'll actually hit"
        },
        {
          "h": "Executable scripts — the full loop"
        },
        {
          "code": "\n# Write a two-line executable script via a quoted heredoc\ncat > hello.sh <<'EOF'\n#!/usr/bin/env bash        # shebang: which interpreter runs this\necho \"hello $USER\"\nEOF\n# Grant execute permission and invoke the script using explicit ./ path\nchmod +x hello.sh\n./hello.sh                 # run it — the ./ is required (cwd isn't on PATH)\n",
          "lang": "bash",
          "label": "make it run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "umask — default permissions for new files"
        },
        {
          "code": "\n# Inspect the current umask and tighten it to 022 so group/others cannot write new files\numask              # 0002 → subtract from defaults\n# default file 666 − 002 = 664;  default dir 777 − 002 = 775\numask 022          # tighten: files 644, dirs 755 (set in ~/.bashrc)\n",
          "lang": "bash",
          "label": "why new files are 644 not 666"
        },
        {
          "p": "Permissions also decide security stories you'll implement later: an SSH key readable by the group fails auth by design (<code>600</code> only); a web server can't write into a <code>755 root-owned</code> folder; a shared team folder is <code>2775</code> with a common group. The model is small; the consequences are everywhere."
        },
        {
          "iq": [
            {
              "q": "What does 755 mean, bit by bit?",
              "a": "user rwx (7), group r-x (5), others r-x (5) — owner does everything, everyone else can read and run but not write. The standard for executables and directories."
            },
            {
              "q": "Why does SSH refuse a private key with wrong permissions?",
              "a": "A group/world-readable key could leak to other accounts, so sshd hard-fails (UNPROTECTED PRIVATE KEY). chmod 600 fixes it — the error IS the security model working."
            },
            {
              "q": "When do you need sudo and when is it a smell?",
              "a": "System changes: packages, services, /etc, other users' files. Smell: routinely sudo-editing your own project files — that's an ownership problem, fixed with chown."
            }
          ]
        },
        {
          "hw": [
            "Decode five ls -l lines aloud (type, user/group/other bits, octal). Then: write a script, chmod it 700, prove others can't read it, and break-then-fix SSH-key permissions to see the real error."
          ]
        }
      ],
      "check": [
        "A readable file lives under a directory you cannot traverse. Which bit matters on the directory?",
        "Execute",
        "Write",
        "Directory execute permits searching through it. Read lists names and write controls changes to entries with appropriate traversal rights.",
        0
      ],
      "quiz": [
        "Permissions",
        [
          "grep selects matching lines, sed edits streams and awk computes with fields and records.",
          "Permissions assign read, write and execute rights to the owner, group and others.",
          "A Bash script saves shell commands as a reusable program with arguments and exit status."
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
      "title": "Processes & Jobs",
      "definition": "A process is a running program. A shell job tracks one or more related processes.",
      "mins": 18,
      "tags": [
        "ps",
        "top",
        "kill",
        "tmux",
        "nohup"
      ],
      "blocks": [
        {
          "p": "Every running program is a process with a PID, memory footprint and a parent. ML work means long-running processes — training jobs, servers, downloads — so the skills here are: see what's running, keep jobs alive after you disconnect, and kill things cleanly when they misbehave."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Looking at processes"
        },
        {
          "code": "\n# Snapshot active processes and filter for Python jobs\nps aux | head -15         # snapshot: every process (a=all, u=users, x=detached)\nps aux | grep python      # find your Python jobs\n\n# Launch the live interactive process monitor\ntop                       # live dashboard — P sorts by CPU, M by memory, q quits\n# htop: prettier top — sudo apt install htop\n",
          "lang": "bash",
          "label": "ps and the live view"
        },
        {
          "table": {
            "head": [
              "Column",
              "Meaning"
            ],
            "rows": [
              [
                "<code>PID</code>",
                "process ID — its address for kill/renice"
              ],
              [
                "<code>%CPU / %MEM</code>",
                "resource appetite — spot the training job"
              ],
              [
                "<code>STAT</code>",
                "R running · S sleeping · Z zombie · T stopped"
              ],
              [
                "<code>COMMAND</code>",
                "the actual command line"
              ]
            ]
          }
        },
        {
          "h": "Background, foreground, and surviving disconnects"
        },
        {
          "code": "\n# Launch training in the background, inspect jobs, and move jobs between foreground/background\npython train.py &          # run in background now\njobs                        # list my background jobs\nfg %1                       # bring job 1 back to foreground\nCtrl+Z                      # pause the current foreground job\nbg %1                       # resume it in the background\n\n# Detach from SIGHUP and redirect both stdout and stderr to train.log\nnohup python train.py > train.log 2>&1 &   # immune to terminal close\n#      log file ←————————┘  └ stderr joined into it\n",
          "lang": "bash",
          "label": "job control"
        },
        {
          "note": {
            "t": "tip",
            "title": "The nohup one-liner",
            "text": "Read it right-to-left: <code>&amp;</code> backgrounds it, <code>2&gt;&amp;1</code> merges errors into the log, <code>nohup</code> survives terminal logout. This is the quick-and-dirty way to start a long run — tmux below is the professional way."
          }
        },
        {
          "h": "Killing processes — with escalating force"
        },
        {
          "code": "\n# Request graceful termination (SIGTERM) first; escalate to SIGKILL (-9) or pattern kills\nkill 12345                 # SIGTERM — polite: process may clean up\nkill -9 12345              # SIGKILL — force, no cleanup (last resort)\npkill -f train.py          # kill by pattern (all matching processes)\nkillall python             # kill by exact name\n",
          "lang": "bash",
          "label": "SIGTERM first, SIGKILL last"
        },
        {
          "table": {
            "head": [
              "Signal",
              "Number",
              "Behaviour"
            ],
            "rows": [
              [
                "<code>SIGTERM</code>",
                "15",
                "default for kill — process can save state and exit cleanly"
              ],
              [
                "<code>SIGINT</code>",
                "2",
                "what Ctrl+C sends — interrupt"
              ],
              [
                "<code>SIGKILL</code>",
                "9",
                "uncatchable execution by the kernel — data loss possible"
              ],
              [
                "<code>SIGHUP</code>",
                "1",
                "sent on terminal close — what nohup ignores"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "tmux — sessions that outlive terminals"
        },
        {
          "code": "\n# Install tmux and start a named persistent session for training\nsudo apt install tmux\ntmux new -s training       # named session — you're 'inside' it\npython train.py            # start the long job\n\n# Ctrl+B, then D   → detach (job KEEPS RUNNING server-side)\n# List active tmux sessions and reattach to the training session\ntmux ls                     # list sessions\ntmux attach -t training     # reattach from anywhere — even after SSH drop\n# inside tmux: Ctrl+B % split · Ctrl+B arrows move panes · Ctrl+B d detach\n",
          "lang": "bash",
          "label": "the training companion"
        },
        {
          "note": {
            "t": "danger",
            "title": "The real lesson",
            "text": "A crashed SSH connection kills plain background jobs; a tmux session shrugs it off. Rule: <b>anything running longer than your attention span runs inside tmux.</b> This is the difference between 'training died at epoch 9 of 100' and 'checked in, epoch 34, all good'."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Priorities and services"
        },
        {
          "code": "\n# Lower scheduling priority at launch or adjust priority of a running PID\nnice -n 10 python infer.py        # lower priority (nicer to other jobs)\nrenice -n 5 -p 12345              # change a running process's priority\n\n# Inspect, restart, and tail systemd service logs\nsystemctl status ssh              # services = managed processes\nsudo systemctl restart nginx      # start/stop/restart/status/enable\njournalctl -u nginx -n 50         # service logs, last 50 lines\n",
          "lang": "bash",
          "label": "nice values + systemd in one breath"
        },
        {
          "iq": [
            {
              "q": "SIGTERM vs SIGKILL — when is -9 justified?",
              "a": "SIGTERM lets the process run handlers (flush buffers, save checkpoints, close files). SIGKILL is kernel-level murder — justified only when the process is wedged and ignoring TERM; repeated -9 on your own jobs usually masks a bug."
            },
            {
              "q": "Why does a background job die when the terminal closes, and what are the two fixes?",
              "a": "The shell sends SIGHUP on exit. Fixes: nohup (ignore HUP, log to file) or tmux/screen (detachable session — the professional choice, since you can reattach and interact)."
            },
            {
              "q": "Your GPU training over SSH dies when wifi drops — the full fix?",
              "a": "Run inside tmux: tmux new -s train → start job → detach with Ctrl+B d. Reattach later from any connection. Logs via tail -f. Nothing depends on your laptop staying awake."
            }
          ]
        },
        {
          "hw": [
            "Start a 5-minute nohup job with logging, disconnect-proof it with tmux, kill it with SIGTERM after checking ps/top, then prove pkill -f finds nothing — all in one narrated terminal session."
          ]
        }
      ],
      "check": [
        "A background job has a PID. Does that guarantee it will survive terminal closure?",
        "No",
        "Yes",
        "Backgrounding changes scheduling in the shell. Session lifetime and hangup handling are separate.",
        0
      ],
      "quiz": [
        "Processes & Jobs",
        [
          "The filesystem is a tree rooted at /. A relative path starts at your current directory.",
          "A streaming filter processes each record as it arrives, bounding memory when the input is large.",
          "A process is a running program. A shell job tracks one or more related processes."
        ],
        2
      ],
      "workshop": {
        "block": 13,
        "line": 9,
        "guide": {}
      }
    },
    {
      "title": "grep · sed · awk",
      "definition": "grep selects matching lines, sed edits streams and awk computes with fields and records.",
      "mins": 20,
      "tags": [
        "grep",
        "sed",
        "awk",
        "pipes"
      ],
      "blocks": [
        {
          "p": "Three text tools power everything from log triage to dataset cleaning: <b>grep</b> finds lines, <b>sed</b> edits them, <b>awk</b> computes on columns. Combined with pipes they're a data-processing language you can use over SSH with zero setup — before reaching for pandas, these solve half the jobs."
        },
        {
          "fig": {
            "t": "The pipeline",
            "cap": "Each stage transforms a stream; the shell connects them with |. Streams stay small and fast.",
            "svg": "<svg viewBox=\"0 0 860 200\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"70\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"105.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">train.log</text><text x=\"105.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">raw lines</text><line x1=\"185\" y1=\"98\" x2=\"225\" y2=\"98\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"205.0\" y=\"91.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">|</text><rect x=\"230\" y=\"70\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"305.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">grep ERROR</text><text x=\"305.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">keeps matches</text><line x1=\"385\" y1=\"98\" x2=\"425\" y2=\"98\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"405.0\" y=\"91.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">|</text><rect x=\"430\" y=\"70\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"505.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">awk '{print $5}'</text><text x=\"505.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">column 5</text><line x1=\"585\" y1=\"98\" x2=\"625\" y2=\"98\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"605.0\" y=\"91.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">|</text><rect x=\"630\" y=\"70\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"695.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">sort / uniq -c</text><text x=\"695.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">count patterns</text><text x=\"430\" y=\"170\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">stdout of one command = stdin of the next — that is the whole Unix philosophy</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "grep — search inside files"
        },
        {
          "code": "\n# Search logs for matching lines (exact, case-insensitive, numbered, or recursive)\ngrep \"ERROR\" train.log              # lines containing ERROR\ngrep -i \"error\" train.log           # case-insensitive\ngrep -n \"epoch\" train.log           # show line numbers\ngrep -r \"learning_rate\" src/        # recursive — search a whole codebase\n# Invert matches, count occurrences, or match with extended regex alternation\ngrep -v \"DEBUG\" run.log             # invert: everything EXCEPT DEBUG\ngrep -c \"OOM\" train.log             # just count matches\ngrep -E \"epoch (10|20)\" train.log   # extended regex\n",
          "lang": "bash",
          "label": "the everyday forms"
        },
        {
          "note": {
            "t": "tip",
            "title": "grep -rn is your codebase X-ray",
            "text": "<code>grep -rn 'TODO' .</code> or <code>grep -rn 'def train_model' src/</code> — before IDE search existed, this was (and still is, over SSH) how engineers navigate unfamiliar repos."
          }
        },
        {
          "h": "sed — edit streams and files"
        },
        {
          "code": "\n# Replace text in a stream (first match vs. global) or edit a file in-place\nsed 's/2025/2026/' report.txt            # first match per line → stdout only\nsed 's/2025/2026/g' report.txt           # every match per line\nsed -i 's/bert-base/bert-large/g' cfg.py # -i edits the file IN PLACE\n# Print a specific line range or strip comment lines starting with #\nsed -n '10,20p' train.log                # print lines 10-20\nsed '/^#/d' script.sh                    # delete comment lines\n",
          "lang": "bash",
          "label": "substitute (s) with global flag (g)"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "awk — columns and math"
        },
        {
          "code": "\n# Extract whitespace- or comma-delimited columns using awk field variables\nawk '{print $1}' data.txt                 # first column\nawk -F',' '{print $2, $5}' data.csv       # CSV: comma separator, cols 2 & 5\n# Sum column 3 skipping the header row, filter rows by threshold, or count fields\nawk -F',' 'NR>1 {sum+=$3} END {print sum}' data.csv   # skip header, sum col 3\nawk -F',' '$4 > 0.9 {print $1}' preds.csv # filter rows by a column value\nawk '{print NF}' data.txt                 # how many fields per line\n",
          "lang": "bash",
          "label": "awk thinks in fields: $1, $2 … NF, NR"
        },
        {
          "h": "The full pipeline — a real log triage"
        },
        {
          "code": "\n# Filter ERROR/WARN lines, tally the 3rd field by frequency descending, and take top 5\ngrep -E \"ERROR|WARN\" train.log \\\n  | awk '{print $3}' \\            # 3rd field = error class\n  | sort | uniq -c | sort -nr \\   # count, biggest first\n  | head -5                        # top 5\n\n# one-liner dataset peek: average of CSV column 4, skipping header\nawk -F',' 'NR>1 {s+=$4; n++} END {print s/n}' preds.csv\n",
          "lang": "bash",
          "label": "top-5 error types from a training log"
        },
        {
          "note": {
            "t": "tip",
            "title": "tee — watch AND save",
            "text": "<code>python train.py 2&gt;&amp;1 | tee train.log</code> prints to your screen while writing the file. Standard trick for long runs you want to monitor live and keep."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When to graduate to real tools"
        },
        {
          "table": {
            "head": [
              "Job",
              "Text tools",
              "Better tool"
            ],
            "rows": [
              [
                "Quick log triage over SSH",
                "<b>grep/awk</b>",
                "— (this IS the right tool)"
              ],
              [
                "Repeatable cleaning of a 2 GB CSV",
                "fragile quoting",
                "<b>pandas</b> — typed columns, tests"
              ],
              [
                "Regex surgery across 200 files",
                "sed -i + git",
                "sed, committed via git diff"
              ],
              [
                "Anything with schemas/units",
                "no",
                "<b>pandas/Polars</b>"
              ]
            ],
            "cap": "The senior answer in interviews: text tools for exploration and plumbing; pandas when data has schema. Both on your belt."
          }
        },
        {
          "iq": [
            {
              "q": "grep vs find — why do people confuse them?",
              "a": "find searches the FILE TREE (names, sizes, dates); grep searches INSIDE file contents. You chain them: find . -name '*.log' | xargs grep ERROR."
            },
            {
              "q": "What does `sort | uniq -c | sort -nr` achieve?",
              "a": "Sorts lines so duplicates are adjacent, counts duplicates, then sorts counts descending — the canonical 'top-N patterns' pipeline, used constantly on logs."
            },
            {
              "q": "Why does `sed -i` scare seniors on Windows-created files?",
              "a": "CRLF line endings: sed patterns must then match \r, and -i rewrites files wholesale without backup (use -i.bak). Prefer running sed on LF files or normalising first (dos2unix)."
            }
          ]
        },
        {
          "hw": [
            "Triage a real log: grep for errors, count classes with sort|uniq -c, extract the worst hour with awk date filtering — then rewrite the same pipeline as 5 lines of pandas and compare readability."
          ]
        }
      ],
      "check": [
        "Which tool can sum the second whitespace-delimited field across matching rows in one pass?",
        "awk",
        "grep alone",
        "awk has fields, arithmetic and an END action. grep is designed to select matching lines.",
        1
      ],
      "quiz": [
        "grep · sed · awk",
        [
          "A streaming filter processes each record as it arrives, bounding memory when the input is large.",
          "grep selects matching lines, sed edits streams and awk computes with fields and records.",
          "A shell interprets commands, expands names and connects standard input, output and error streams."
        ],
        1
      ],
      "workshop": {
        "block": 12,
        "line": 3,
        "guide": {}
      }
    },
    {
      "title": "SSH & Remote",
      "definition": "SSH provides an authenticated encrypted connection for running a shell on a remote machine.",
      "mins": 20,
      "tags": [
        "ssh",
        "scp",
        "port forwarding",
        "VS Code Remote"
      ],
      "blocks": [
        {
          "p": "SSH is the encrypted remote shell — how you reach GPU servers, cloud VMs and lab clusters. Three skills make you productive: key-based login (no passwords), moving files (<code>scp</code>), and <b>port forwarding</b> — the trick that puts a remote Jupyter server in your local browser. On Windows, both PowerShell and WSL speak SSH natively."
        },
        {
          "fig": {
            "t": "Port forwarding in one picture",
            "cap": "ssh -L 8888:localhost:8888 tunnels a remote port into your local browser.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"90\" width=\"180\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Your laptop</text><text x=\"130.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">browser → localhost:8888</text><line x1=\"225\" y1=\"120\" x2=\"425\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"325.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">ssh -L 8888:localhost:8888 user@gpu-box</text><rect x=\"430\" y=\"90\" width=\"180\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"520.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GPU server</text><text x=\"520.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">jupyter on :8888</text><rect x=\"660\" y=\"90\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"740.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">traffic</text><text x=\"740.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">encrypted tunnel</text><text x=\"430\" y=\"200\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">you browse localhost:8888 — it is really the remote notebook. Magic, explained.</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Keys — passwordless, done right"
        },
        {
          "code": "\n# Generate an Ed25519 SSH keypair and print the public key to copy to servers\nssh-keygen -t ed25519 -C \"you@windows\"    # Enter ×3 → C:\\Users\\you\\.ssh\\\ntype $env:USERPROFILE\\.ssh\\id_ed25519.pub    # the .pub is PUBLIC — share freely\n",
          "lang": "powershell",
          "label": "PowerShell — generate the key pair"
        },
        {
          "code": "\n# Create ~/.ssh with strict permissions and append the Windows public key to authorized_keys\nmkdir -p ~/.ssh && chmod 700 ~/.ssh\necho \"ssh-ed25519 AAAA... you@windows\" >> ~/.ssh/authorized_keys\nchmod 600 ~/.ssh/authorized_keys\n# from Windows now: ssh user@gpu-box — no password asked\n",
          "lang": "bash",
          "label": "WSL/remote — install the public key on the server"
        },
        {
          "note": {
            "t": "win",
            "title": "Windows-native option",
            "text": "OpenSSH is built into Windows 11 (<code>ssh</code> works in PowerShell directly). Keys live in <code>C:\\Users\\you\\.ssh\\</code>. If the server rejects the key: server-side <code>chmod 700 ~/.ssh</code> + <code>chmod 600 authorized_keys</code> fixes 90% of cases (Permissions topic, in action)."
          }
        },
        {
          "h": "Everyday SSH"
        },
        {
          "code": "\n# Open an interactive SSH shell (default or custom port) and copy files with scp\nssh user@gpu-box                      # basic login\nssh -p 2222 user@gpu-box              # custom port\n\n# Upload a file, download a file, or recursively copy a checkpoints directory\nscp local.csv user@gpu-box:~/data/    # push a file up\nscp user@gpu-box:~/results.json .     # pull a file down\nscp -r checkpoints/ user@gpu-box:~/   # recursive — whole folder\n",
          "lang": "bash",
          "label": "connect and move files"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "~/.ssh/config — never type long commands again"
        },
        {
          "code": "Host gpu-box\n    HostName 203.0.113.10\n    User jphnk\n    Port 22\n    IdentityFile ~/.ssh/id_ed25519\n    ServerAliveInterval 60      # keeps the connection through NAT timeouts\n\n# now simply:  ssh gpu-box     (scp, VS Code, git all respect it too)\n",
          "lang": "text",
          "label": "C:\\Users\\you\\.ssh\\config (no extension)"
        },
        {
          "h": "Port forwarding — the three flavours"
        },
        {
          "table": {
            "head": [
              "Flag",
              "Direction",
              "Use case"
            ],
            "rows": [
              [
                "<code>-L 8888:localhost:8888</code>",
                "remote → local",
                "open remote Jupyter/TensorBoard in your browser"
              ],
              [
                "<code>-R 8080:localhost:3000</code>",
                "local → remote",
                "show your local dev server to a remote teammate"
              ],
              [
                "<code>-D 1080</code>",
                "dynamic (SOCKS)",
                "browse 'from' the remote network"
              ]
            ],
            "cap": "The first row is 95% of ML work: forward the notebook port, open localhost:8888, done."
          }
        },
        {
          "code": "\n# Forward local port 8888 to the GPU box and run headless Jupyter inside tmux\nssh -L 8888:localhost:8888 gpu-box       # terminal 1: tunnel + login\ntmux new -s jupyter                      # inside: session survives disconnects\njupyter notebook --no-browser --port=8888\n# Windows browser: http://localhost:8888  ← the remote notebook\n",
          "lang": "bash",
          "label": "the full remote-notebook ritual"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "VS Code Remote-SSH — the 2026 way"
        },
        {
          "code": "\n1. Install VS Code extension: \"Remote - SSH\" (ms-vscode-remote.remote-ssh)\n2. Ctrl+Shift+P → \"Remote-SSH: Connect to Host…\" → gpu-box (reads ~/.ssh/config)\n3. VS Code reopens INSIDE the server: its terminal, Python, debugger all run remote\n4. Your extension set auto-installs remotely; files never leave the server\n\nEditing, debugging and notebooks on a GPU box with local-UI smoothness —\nthis is why ~/.ssh/config is worth setting up properly.\n",
          "lang": "text",
          "label": "The workflow seniors actually use"
        },
        {
          "iq": [
            {
              "q": "Why keys instead of passwords for SSH?",
              "a": "Ed25519 keys are cryptographically stronger, immune to password guessing, and enable automation (scripts, CI, VS Code). The server holds only the public half, so nothing secret is stored remotely."
            },
            {
              "q": "Explain -L port forwarding to a teammate.",
              "a": "ssh -L 8888:localhost:8888 host opens a local listener on 8888 tunnelling through SSH to port 8888 on the remote machine — your browser hits localhost:8888 but the service actually runs remotely, encrypted end to end."
            },
            {
              "q": "How do you keep a remote Jupyter session alive across reconnects?",
              "a": "Run Jupyter inside tmux on the server (it survives disconnects), and connect through an -L tunnel each time. VS Code Remote keeps its own session state too."
            }
          ]
        },
        {
          "hw": [
            "Key up a VM (cloud free tier or a second WSL distro as 'server'): ssh in key-only, scp a dataset up, forward port 8888 and run a notebook remotely — then repeat everything through ~/.ssh/config with a two-word command."
          ]
        }
      ],
      "check": [
        "You run pwd after opening an SSH shell. Whose working directory do you see?",
        "The remote shell’s",
        "The local terminal’s previous directory",
        "Commands entered in the remote session run on that host. Verify hostname before diagnosing missing files.",
        0
      ],
      "quiz": [
        "SSH & Remote",
        [
          "The filesystem is a tree rooted at /. A relative path starts at your current directory.",
          "grep selects matching lines, sed edits streams and awk computes with fields and records.",
          "SSH provides an authenticated encrypted connection for running a shell on a remote machine."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Package Managers",
      "definition": "A package manager resolves dependencies and installs versioned software from configured repositories.",
      "mins": 16,
      "tags": [
        "apt",
        "pip vs apt",
        "PEP 668",
        "uv on Linux"
      ],
      "blocks": [
        {
          "p": "On Linux you install software through package managers — and an AI engineer juggles two layers: the <b>system layer</b> (apt: compilers, CUDA bits, ffmpeg) and the <b>Python layer</b> (pip/uv inside venvs). Knowing which layer a problem belongs to is the difference between a five-second fix and an afternoon of dependency hell."
        },
        {
          "fig": {
            "t": "Two layers, two tools",
            "cap": "apt owns the system + native libs; pip/uv owns Python packages inside project venvs. They must not cross.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"160.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">apt layer (system)</text><text x=\"160.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">build tools, CUDA, ffmpeg, libssl</text><line x1=\"160\" y1=\"100\" x2=\"160\" y2=\"140\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"40\" y=\"145\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"160.0\" y=\"170.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">OS + shared libraries</text><text x=\"160.0\" y=\"188.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Ubuntu 24.04 base</text><rect x=\"420\" y=\"40\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"540.0\" y=\"65.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">pip / uv layer</text><text x=\"540.0\" y=\"83.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">numpy, torch, langchain</text><line x1=\"540\" y1=\"100\" x2=\"540\" y2=\"140\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"420\" y=\"145\" width=\"240\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"540.0\" y=\"170.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">project .venv</text><text x=\"540.0\" y=\"188.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">isolated site-packages</text><rect x=\"360\" y=\"210\" width=\"240\" height=\"1\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"480.0\" y=\"214.5\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\"></text><text x=\"430\" y=\"228\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">rule: python packages → pip/uv in a venv · system stuff → apt · never sudo pip</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "apt — the system layer"
        },
        {
          "code": "\n# Refresh apt metadata, upgrade installed packages, and search for ffmpeg\nsudo apt update                 # refresh package index (metadata only)\nsudo apt upgrade                # upgrade installed packages\napt search ffmpeg               # find packages\n# Install build tools, remove a package, or query installed CUDA packages\nsudo apt install ffmpeg build-essential   # the AI-dev essentials\nsudo apt remove ffmpeg          # uninstall\napt list --installed | grep cuda\n",
          "lang": "bash",
          "label": "the everyday apt loop"
        },
        {
          "note": {
            "t": "tip",
            "title": "The two-command reflex",
            "text": "On a fresh server/VM: <code>sudo apt update</code> then <code>sudo apt install build-essential</code> — compilers and headers that wheels sometimes need. <code>update</code> ≠ <code>upgrade</code>: first refreshes the catalogue, second installs newer versions."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The pip-vs-apt boundary — and PEP 668"
        },
        {
          "note": {
            "t": "danger",
            "title": "Why `sudo pip install` is banned",
            "text": "It dumps Python packages into the system interpreter, fighting apt-managed libraries — breaking <code>apt</code>, <code>ls</code>, sometimes the OS's own Python tooling. Modern Ubuntu marks system Python as <b>externally-managed (PEP 668)</b> and refuses pip outright. The fix is not a flag — it's a venv."
          }
        },
        {
          "code": "\n# Install Python venv tooling via apt, create/activate .venv, then install project packages via pip\nsudo apt install python3-pip python3-venv     # system layer: the tools\npython3 -m venv .venv && source .venv/bin/activate\npip install numpy pandas                       # project layer: inside the venv\n",
          "lang": "bash",
          "label": "the correct layering"
        },
        {
          "h": "uv on Linux — same tool as your Windows projects"
        },
        {
          "code": "\n# Install uv, initialize a project with CUDA 12.8 PyTorch wheels, and run train.py in the locked env\ncurl -LsSf https://astral.sh/uv/install.sh | sh    # one-line installer\nuv init && uv add torch --index-url https://download.pytorch.org/whl/cu128\nuv run train.py                                     # locked, fast, no activation\n",
          "lang": "bash",
          "label": "install + everyday"
        },
        {
          "kgrid": [
            {
              "i": "⚙️",
              "t": "Native libs → apt",
              "d": "CUDA toolkit variants, ffmpeg for video data, libpq for Postgres drivers — system packages."
            },
            {
              "i": "🐍",
              "t": "Python libs → pip/uv",
              "d": "Everything importable, always inside a project venv — locked with uv.lock."
            },
            {
              "i": "📦",
              "t": "Apps → snap/flatpak",
              "d": "Desktop-grade apps (rare for AI work); snaps are Ubuntu's app store."
            },
            {
              "i": "🧸",
              "t": "Conda for science",
              "d": "When MKL/CUDA variants fight: conda owns the whole stack — see the VS Code chapter."
            }
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Reading a dependency error like an engineer"
        },
        {
          "code": "\nERROR: Could not build wheels for psycopg2\n  → it's compiling a C extension (sdist, no wheel for your platform)\n  → fix at the SYSTEM layer:  sudo apt install libpq-dev python3-dev\n  → or use the prebuilt:      pip install psycopg2-binary\n\nERROR: externally-managed-environment\n  → PEP 668 protecting system Python\n  → fix at the PYTHON layer:  python3 -m venv .venv (or uv) — never --break-system-packages\n",
          "lang": "text",
          "label": "decode the classic failure"
        },
        {
          "iq": [
            {
              "q": "Why is sudo pip install dangerous while sudo apt install is normal?",
              "a": "apt installs to system paths with dependency metadata the OS manages; sudo pip overwrites those same paths with no coordination — apt/upgrades then break mysteriously. Python packages belong in project venvs; PEP 668 now enforces this."
            },
            {
              "q": "A pip package fails 'unable to build wheel' — your checklist?",
              "a": "1) Is a newer version with a wheel available (pip index versions)? 2) What native lib does its build need (apt install the -dev package)? 3) Or use the -binary variant. System layer fixes build env; Python layer fixes versions."
            }
          ]
        },
        {
          "hw": [
            "Fresh-VM drill: apt update + install build-essential & ffmpeg, create a uv project, add pandas + psycopg2-binary, deliberately try sudo pip install and read the PEP 668 refusal."
          ]
        }
      ],
      "check": [
        "A system utility and your model need different library versions. Where should the Python project dependency go?",
        "An isolated project environment",
        "The OS-managed Python install",
        "System packages may have their own constraints. Isolation makes per-project dependencies easier to reproduce.",
        1
      ],
      "quiz": [
        "Package Managers",
        [
          "A process is a running program. A shell job tracks one or more related processes.",
          "A package manager resolves dependencies and installs versioned software from configured repositories.",
          "A Bash script saves shell commands as a reusable program with arguments and exit status."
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
      "title": "Bash Scripting",
      "definition": "A Bash script saves shell commands as a reusable program with arguments and exit status.",
      "mins": 20,
      "tags": [
        "shebang",
        "variables",
        "loops",
        "set -euo pipefail"
      ],
      "blocks": [
        {
          "p": "Bash scripting is glue: download → preprocess → train → notify, in one reproducible file. You don't write applications in bash — you write <b> pipelines that survive </b> reboots, cron schedules and fresh servers. 60 minutes here covers 95% of what AI engineering needs."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Anatomy of a script"
        },
        {
          "code": "#!/usr/bin/env bash        # shebang — which interpreter runs this file\n\n# variables: no spaces around =\nNAME=\"ml-pipeline\"\nVERSION=2\n\n# Expand variables and embed subcommand output using $()\necho \"running $NAME v$VERSION\"       # $VAR expands; \"${NAME}\" braces are safer\necho \"the date is $(date)\"           # $( ) = command substitution\n",
          "lang": "bash",
          "label": "hello.sh — run with: chmod +x hello.sh && ./hello.sh"
        },
        {
          "list": [
            "<code>$1 $2 …</code> — positional arguments; <code>$@</code> = all of them; <code>$#</code> = how many.",
            "<code>$?</code> — exit code of the last command (0 = success — zero means success, everything else is failure).",
            "<code>$(...)</code> captures command output into a variable — never legacy backticks."
          ]
        },
        {
          "h": "Decisions and loops"
        },
        {
          "code": "#!/usr/bin/env bash\n# Guard against missing positional arguments by printing usage to stderr and exiting 1\nif [ $# -lt 1 ]; then               # [ ] is the test command\n  echo \"usage: $0 <dataset>\" >&2    # >&2 sends to stderr\n  exit 1                            # non-zero = failure\nfi\n\n# Store first CLI argument and iterate over all CSV files in data/\nDATA=$1\nfor f in data/*.csv; do             # glob loop\n  echo \"processing $f\"\ndone\n\n# Loop over explicit tokens and read lines safely from a file\nfor i in 1 2 3; do echo \"epoch $i\"; done\nwhile read -r line; do echo \"got: $line\"; done < names.txt\n",
          "lang": "bash",
          "label": "if / for / while"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "set -euo pipefail — make failures fatal"
        },
        {
          "code": "#!/usr/bin/env bash\n# Enable strict mode: fail on nonzero exit, unset variables, and pipe failures\nset -euo pipefail\n#  -e   stop on the first failing command (default: bash ignores errors!)\n#  -u   error on unset variables (typos become crashes, not silent empties)\n#  -o pipefail   a pipe fails if ANY stage fails (not just the last)\n\n# Default DATA_DIR to 'data/' when $1 is unset or empty\nDATA_DIR=${1:-\"data/\"}      # ${1:-default} — arg with fallback\necho \"using $DATA_DIR\"\n",
          "lang": "bash",
          "label": "the pro header — explain each flag"
        },
        {
          "note": {
            "t": "danger",
            "title": "Why the default bash behaviour is dangerous",
            "text": "Without <code>-e</code>, a failed <code>download_data.sh</code> still lets <code>train.py</code> run — on stale or missing data — and reports success. Half of all broken 'automations' are missing error discipline. The three-flag header is the standard fix."
          }
        },
        {
          "h": "A real pipeline script"
        },
        {
          "code": "#!/usr/bin/env bash\n# Abort on errors, unset vars, or pipeline failures\nset -euo pipefail\n\n# Read optional positional paths with defaults and build a timestamped log path\nDATA=${1:-\"data/raw\"}\nOUT=${2:-\"data/processed\"}\nLOG=\"logs/run_$(date +%Y%m%d_%H%M%S).log\"\n\n# Ensure output and log directories exist before running stages\nmkdir -p \"$OUT\" logs\n\n# Group all pipeline steps and tee combined stdout/stderr to the log file\n{\n  echo \"=== pipeline start $(date) ===\"\n  echo \"[1/3] downloading…\"\n  # Download the raw dataset archive silently with fail-on-HTTP-error\n  curl -sSfL \"https://example.com/ds.zip\" -o \"$DATA/ds.zip\"\n\n  echo \"[2/3] preprocessing…\"\n  # Transform raw inputs into processed artifacts\n  python preprocess.py --in \"$DATA\" --out \"$OUT\"\n\n  echo \"[3/3] training…\"\n  # Train the model for 5 epochs against the processed dataset\n  python train.py --data \"$OUT\" --epochs 5\n\n  echo \"=== done $(date) ===\"\n} 2>&1 | tee \"$LOG\"                      # screen + log file\n\n# Print final confirmation of where the run log was written\necho \"log saved: $LOG\"\n",
          "lang": "bash",
          "label": "run_pipeline.sh — the daily driver pattern"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Scheduling and quoting mastery"
        },
        {
          "code": "\n# Open the user crontab editor and verify scheduled cron entries\ncrontab -e                # edit my scheduled jobs\n# ┌─ minute ─ hour ─ day ─ month ─ weekday\n# 0 2 * * *   /home/you/pipelines/run_pipeline.sh   # every night 02:00\ncrontab -l                # verify\n",
          "lang": "bash",
          "label": "cron — the scheduler that never forgets"
        },
        {
          "code": "\n# Contrast variable expansion in double quotes vs. literal preservation in single quotes\necho \"$USER\"          # double quotes: expand variables\necho '$USER'          # single quotes: literal $USER\n# Use braces around variable names and quote paths to survive spaces\necho \"path: ${HOME}/data\"   # braces delimit variable names\npython train.py --out \"$OUT_DIR\"   # ALWAYS quote variables holding paths\n",
          "lang": "bash",
          "label": "quoting rules in 30 seconds"
        },
        {
          "iq": [
            {
              "q": "What do set -e, -u and -o pipefail each prevent?",
              "a": "-e stops at the first failing command (no cascading garbage); -u crashes on unset variables (typo detection); pipefail makes a pipeline fail if any stage fails — together they turn 'silently wrong' scripts into loud, early failures."
            },
            {
              "q": "Why is 0 the success exit code?",
              "a": "Convention from C/Unix: zero = no error, non-zero = specific failure codes. Scripts and CI (&&, set -e, GitHub Actions) all depend on this — echo $? after any command to inspect it."
            },
            {
              "q": "When is bash the wrong tool?",
              "a": "Complex logic, data structures, testing needs — beyond ~100 lines or any real parsing, move to Python and keep bash as the thin glue calling it. Bash orchestrates; Python computes."
            }
          ]
        },
        {
          "hw": [
            "Write <code>run_pipeline.sh</code> with the pro header: takes in/out dirs as args, logs with tee to a timestamped file, exits non-zero on any failure — then break step 2 on purpose and verify it stops and reports."
          ]
        }
      ],
      "check": [
        "The producer fails but the last command in a Bash pipeline succeeds. Which option helps expose that failure?",
        "set -o pipefail",
        "set -x alone",
        "Tracing prints commands. With pipefail the pipeline reports the rightmost non-zero status when any stage fails.",
        0
      ],
      "quiz": [
        "Bash Scripting",
        [
          "A Bash script saves shell commands as a reusable program with arguments and exit status.",
          "A process is a running program. A shell job tracks one or more related processes.",
          "The filesystem is a tree rooted at /. A relative path starts at your current directory."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Build a streaming log filter",
      "definition": "A streaming filter processes each record as it arrives, bounding memory when the input is large.",
      "blocks": [
        {
          "p": "An overnight trainer emits one JSON object per line. Another process consumes its mean loss. A single diagnostic printed to the wrong channel makes the next program fail. Design a small filter that separates machine-readable results from operational messages."
        },
        {
          "flow": [
            [
              "Read one line",
              "One JSON record"
            ],
            [
              "Validate",
              "Finite numeric loss"
            ],
            [
              "Accumulate",
              "Count and running sum"
            ],
            [
              "Emit",
              "Result and rejects"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The function accepts iterable text and a diagnostic stream. Two good rows contribute 0.2 and 0.6. Row two is rejected with its line number, so the denominator stays two. Only the accumulator and current record need space regardless of the number of lines."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "linux"
        },
        {
          "code": "# Import StringIO, JSON parser, and math finiteness check\nimport io, json, math\n\n# Stream JSONL rows, rejecting malformed JSON or non-finite numeric losses\ndef summarize(lines, errors):\n    count, total = 0, 0.0\n    for i, line in enumerate(lines, 1):\n        # Parse loss and reject booleans, strings, NaN, and Infinity\n        try:\n            x = json.loads(line)[\"loss\"]\n            if type(x) not in (int, float) or not math.isfinite(x):\n                raise ValueError()\n        except (ValueError, TypeError, KeyError, OverflowError):\n            print(\"Rejected row\", i, file=errors)\n            continue\n        # Accumulate valid losses and track accepted row count\n        total += x\n        count += 1\n    return {\"mean\": total / count if count else None, \"count\": count}\n\n# Exercise summarize() against two valid rows and one malformed line\nerrors = io.StringIO()\nrows = ['{\"loss\":0.2}', 'broken', '{\"loss\":0.6}']\nreport = summarize(rows, errors)\n# Assert exact summary metrics and inspect stderr-captured rejection messages\nassert report == {\"mean\": 0.4, \"count\": 2}\nprint(json.dumps(report))\nprint(errors.getvalue().strip())",
          "lang": "python",
          "label": "lab_linux.py",
          "out": "{\"mean\": 0.4, \"count\": 2}\nRejected row 2"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "For a real command replace the fixture below with result = summarize(sys.stdin, sys.stderr), print json.dumps(result) and exit with status 1 if no valid rows exist. Run python filter.py &lt; train.jsonl &gt; metrics.json 2&gt; rejects.log in Bash. Decide explicitly whether any rejection should fail the job."
        },
        {
          "task": "Add a row with a JSON null instead of an object and one with loss set to false. What should change?",
          "solution": "Both are rejected, so the result stays 0.4. Inspect the diagnostic line numbers. The exact-type check prevents false from being counted as zero."
        },
        {
          "bridge": "python:9",
          "name": "Decorators & Generators",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "stdin",
        "stderr",
        "exit status"
      ],
      "check": [
        "If every row is invalid, what should the mean be?",
        "Missing, with an explicit error signal",
        "Zero",
        "Zero would look like a perfect loss even though no observation was usable.",
        1
      ],
      "quiz": [
        "Build a streaming log filter",
        [
          "The filesystem is a tree rooted at /. A relative path starts at your current directory.",
          "A Bash script saves shell commands as a reusable program with arguments and exit status.",
          "A streaming filter processes each record as it arrives, bounding memory when the input is large."
        ],
        2
      ],
      "transfer": [
        "An input file has 11 newline-terminated rows including one header. A filter keeps half the data rows. How many output rows without a header?",
        "Remove the header first.",
        5.0,
        "Apply tail -n +2 before the predicate. wc -l counts newline characters, so check the final newline when validating real exports."
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "21": "Evaluate the arguments to io.StringIO and call it before binding errors. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate ['{\"loss\":0.2}', 'broken', '{\"loss\":0.6}'] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Evaluate the arguments to summarize and call it before binding report. Check the returned type. A function that mutates in place may return None.",
          "25": "The invariant is report == {'mean': 0.4, 'count': 2}. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate (0, 0.0) before assigning (count, total). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Bind (i, line) to each item of enumerate(lines, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Return {'mean': total / count if count else None, 'count': count} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Update total using x. Compare before and after. Mutable objects may also change through another reference.",
          "17": "Update count using 1. Compare before and after. Mutable objects may also change through another reference.",
          "9": "Evaluate json.loads(line)['loss'] before assigning x. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Enter this branch only if type(x) not in (int, float) or not math.isfinite(x) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "11": "Stop the normal path with ValueError(). Follow the nearest matching handler and check what state has already been written.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
