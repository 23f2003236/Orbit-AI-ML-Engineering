registerChapter({
  "id": "git",
  "icon": "🌿",
  "level": "L1",
  "name": "Git & GitHub",
  "desc": "Version control is non-negotiable in every job — learn Git, GitHub and team workflows.",
  "intro": [
    "Think of a commit as a named checkpoint. Editing a file changes your working copy. Staging chooses what goes into the next checkpoint. A commit records that selection locally.",
    "Change two files, stage one, then verify exactly which lines will land in the commit.",
    "git diff --staged"
  ],
  "synopsis": "Track changes, resolve conflicts and collaborate through pull requests.",
  "lessons": [
    {
      "title": "Git Basics",
      "definition": "Git records snapshots and links them into a history. A repository holds the project and its history.",
      "mins": 20,
      "tags": [
        "init",
        "add",
        "commit",
        "staging area"
      ],
      "blocks": [
        {
          "p": "Git is version control for code — a time machine that records every state of your project and lets teams work in parallel without overwriting each other. GitHub is where those histories live online. Every job description you will ever read assumes this. Windows setup first, then the mental model."
        },
        {
          "fig": {
            "t": "The three areas of Git",
            "cap": "Files flow left to right. The staging area is what makes commits clean: you choose exactly what goes in.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"90\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Working Directory</text><text x=\"125.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the files you edit</text><line x1=\"225\" y1=\"120\" x2=\"285\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"255.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">git add</text><rect x=\"290\" y=\"90\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"385.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Staging Area (Index)</text><text x=\"385.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">next commit's snapshot</text><line x1=\"485\" y1=\"120\" x2=\"545\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"515.0\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">git commit</text><rect x=\"550\" y=\"90\" width=\"190\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"645.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Local Repository</text><text x=\"645.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">.git — full history</text><line x1=\"745\" y1=\"120\" x2=\"800\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"772.5\" y=\"113.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">git push</text><rect x=\"770\" y=\"170\" width=\"70\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"805.0\" y=\"187.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GitHub</text><text x=\"805.0\" y=\"205.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">remote</text><text x=\"430\" y=\"210\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">git restore --staged = unstage · git checkout/restore = discard working edits</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Install & configure once"
        },
        {
          "code": "\n# Install Git on Windows via winget\nwinget install -e --id Git.Git\n# reopen terminal, then:\ngit --version                      # git version 2.5x (Git for Windows)\n# Set global commit author identity used on every commit\ngit config --global user.name \"Your Name\"\ngit config --global user.email \"you@example.com\"     # use your GitHub email\n# Default new repositories to 'main' and open VS Code for commit messages\ngit config --global init.defaultBranch main\ngit config --global core.editor \"code --wait\"        # VS Code writes commit msgs\ngit config --global --list                          # verify everything\n",
          "lang": "powershell",
          "label": "PowerShell — one-time setup"
        },
        {
          "note": {
            "t": "win",
            "title": "Windows specifics",
            "text": "Git for Windows bundles <b>Git Bash</b> (a Unix-like shell — ignore it for now, PowerShell is our shell) and integrates with Windows Credential Manager: the first push opens a browser login and stores a token, so you never retype passwords."
          }
        },
        {
          "h": "Your first repository"
        },
        {
          "code": "\n# Enter the project folder and initialize an empty Git repository\ncd C:\\code\\my-first-repo\ngit init                              # birth: creates .git (hidden folder)\ngit status                            # \"nothing to commit\" — clean start\n\n# create a file, then:\ngit status                            # red: \"Untracked files: hello.py\"\n# Stage hello.py into the index and confirm it is ready to commit\ngit add hello.py                      # stage it\ngit status                            # green: \"Changes to be committed\"\n# Record the staged snapshot and view the single-line commit log\ngit commit -m \"Add hello script\"      # permanent snapshot\ngit log --oneline                     # see the history\n",
          "lang": "powershell",
          "label": "init → add → commit — the daily trinity"
        },
        {
          "note": {
            "t": "tip",
            "title": "Read status like a pro",
            "text": "<code>git status</code> before and after every operation — it tells you exactly which area each file sits in (the figure above). Beginners commit without staging ('nothing to commit'), seniors check status reflexively."
          }
        },
        {
          "h": "The commit — a permanent checkpoint"
        },
        {
          "list": [
            "A commit is a <b>snapshot of the staged area</b> + metadata (author, timestamp, parent commit) + a message.",
            "Commits are <b>immutable</b>: you never edit history, you add new commits on top (amend is the exception, before pushing).",
            "Hashes (<code>a1b2c3d</code>) are names for commits — the first 7 characters identify one forever."
          ]
        },
        {
          "code": "\n# Display a compact ASCII branch graph across all branches\ngit log --oneline --graph --all       # pretty one-line graph of every branch\n# Inspect the metadata and diff of HEAD or a specific commit hash\ngit show HEAD                         # last commit + its diff\ngit show a1b2c3d                      # any commit by hash\n",
          "lang": "powershell",
          "label": "Inspecting history"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Commit messages that don't embarrass you"
        },
        {
          "code": "\nfeat: add tokenizer caching to preprocess\nfix: handle empty batch in dataloader\ndocs: explain venv setup in README\nrefactor: extract scoring logic into metrics.py\ntest: add edge cases for safe_div\nchore: bump numpy to 2.3.2\n\n# pattern: <type>: <imperative summary, ≤50 chars, no period>\n# body (optional, after blank line): WHY, not what — the diff shows what.\n",
          "lang": "text",
          "label": "Conventional Commits — the 2026 industry default"
        },
        {
          "table": {
            "head": [
              "Type",
              "Meaning"
            ],
            "rows": [
              [
                "<code>feat</code>",
                "new capability"
              ],
              [
                "<code>fix</code>",
                "bug fix"
              ],
              [
                "<code>docs</code>",
                "documentation only"
              ],
              [
                "<code>refactor</code>",
                "code change, no behaviour change"
              ],
              [
                "<code>test</code>",
                "tests only"
              ],
              [
                "<code>chore</code>",
                "tooling, deps, config"
              ]
            ],
            "cap": "Many teams gate merges on this — and GitHub can auto-bump versions from it. Free professionalism."
          }
        },
        {
          "iq": [
            {
              "q": "What is the staging area and why does it exist?",
              "a": "A draft of the next commit: git add selects exactly which changes are snapshotted. It lets you split a messy working directory into clean, logical commits — one concern per commit."
            },
            {
              "q": "What does git init actually create?",
              "a": "A .git directory: the object database (blobs, trees, commits), config and hooks. Your working files are untouched; deleting .git deletes only the history, not the code."
            },
            {
              "q": "Why `git add` at all — why not commit everything automatically?",
              "a": "Automatic commits would snapshot half-finished work and unrelated changes together. Staging is the deliberate curation step that keeps histories reviewable and revertable."
            }
          ]
        },
        {
          "hw": [
            "Repo drill: init a project, write 3 files, make 3 separate commits (one file each) — then draw the flow (workdir → staging → repo) from memory in the README."
          ]
        }
      ],
      "check": [
        "You stage v1, edit to v2 and commit without additional flags. Which version enters history?",
        "v1",
        "v2",
        "The index holds a snapshot. Editing the working copy does not update that snapshot automatically.",
        1
      ],
      "quiz": [
        "Git Basics",
        [
          "Git records snapshots and links them into a history. A repository holds the project and its history.",
          "Bisection repeatedly tests a midpoint to narrow the first bad revision between known good and bad commits.",
          "Ignore rules omit matching untracked files. A README explains how another person can reproduce your work."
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
      "title": "Commits & History",
      "definition": "A commit identifies a snapshot, its parent history and metadata. Its message explains why the change exists.",
      "mins": 20,
      "tags": [
        "log",
        "diff",
        "restore",
        "reset",
        "revert",
        "reflog"
      ],
      "blocks": [
        {
          "p": "History is Git's superpower: you can inspect any past state, undo mistakes at any granularity, and — when everything seems lost — <code>reflog</code> still remembers. This topic is the command set for moving <i>backwards</i> safely."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Reading history"
        },
        {
          "code": "\n# Show compact commit graph with branch pointers and per-commit diffs for train.py\ngit log --oneline --graph --all --decorate    # the map of everything\ngit log -p src/train.py                       # full diffs, one file's story\n# Compare working tree vs. staging area, and staging area vs. last commit\ngit diff                                      # working dir vs staging\ngit diff --staged                             # staging vs last commit (what commit will capture)\n# Compare working tree against HEAD and inspect the grandparent commit\ngit diff HEAD                                 # working dir vs last commit\ngit show HEAD~2                               # what the commit 2 back looked like\n",
          "lang": "powershell",
          "label": "log + diff — the archaeology tools"
        },
        {
          "h": "Undo, three granularities"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Command",
              "Effect"
            ],
            "rows": [
              [
                "Unstage a file",
                "<code>git restore --staged f.py</code>",
                "keeps edits, leaves staging"
              ],
              [
                "Discard working edits",
                "<code>git restore f.py</code>",
                "<b>destroys</b> uncommitted changes"
              ],
              [
                "Fix the last commit's files",
                "edit + <code>git add</code> + <code>git commit --amend</code>",
                "replaces the last commit (safe only if unpushed)"
              ],
              [
                "Undo a commit, keep changes",
                "<code>git reset --soft HEAD~1</code>",
                "changes return to staging"
              ],
              [
                "Undo a commit, keep changes unstaged",
                "<code>git reset --mixed HEAD~1</code> (default)",
                "changes return to working dir"
              ],
              [
                "Undo a commit, delete changes",
                "<code>git reset --hard HEAD~1</code>",
                "<b>destroys</b> the changes too"
              ],
              [
                "Undo a <b>pushed</b> commit",
                "<code>git revert &lt;hash&gt;</code>",
                "new commit that reverses it — history-safe"
              ]
            ],
            "cap": "The reset table is an interview staple. The golden rule: never rewrite pushed history — revert it."
          }
        },
        {
          "note": {
            "t": "danger",
            "title": "--hard is a chainsaw",
            "text": "<code>git reset --hard</code> deletes commits AND working changes. If you lost work with it, breathe: <code>git reflog</code> still lists the orphaned commit — rescue it with <code>git reset --hard &lt;hash&gt;</code> (next section)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "amend — correcting the unpushed last commit"
        },
        {
          "code": "\n# forgot a file:\ngit add forgotten.py\n# Fold the newly staged file into the previous commit without changing its message\ngit commit --amend --no-edit                  # same message, new snapshot\n\n# fix the message itself:\ngit commit --amend -m \"feat: add tokenizer caching\"\n",
          "lang": "powershell",
          "label": "Two common uses"
        },
        {
          "h": "restore/reset/revert — pick the right undo"
        },
        {
          "code": "\n# Discard working-tree changes or unstage file.py without losing edits\ngit restore file.py                    # trash uncommitted edits (working dir)\ngit restore --staged file.py           # unstage only\n# Undo the last commit while keeping changes staged or unstaged locally\ngit reset --soft HEAD~1                # uncommit, keep work staged\ngit reset HEAD~1                       # uncommit, work back in working dir\n# Create a new inverse commit for shared/pushed history\ngit revert abc1234                     # published? NEVER reset — revert\n",
          "lang": "powershell",
          "label": "The decision tree as commands"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "reflog — the safety net under everything"
        },
        {
          "p": "Git records every movement of <b>HEAD</b> (the 'you are here' pointer) in the reflog — including resets, amends and merges. Commits are not deleted by reset; they are merely unreferenced and stay recoverable for ~90 days."
        },
        {
          "code": "\n# Simulate accidentally discarding two commits with a hard reset\ngit reset --hard HEAD~2                # oops — lost two commits\n# Query the local reflog to locate the previous HEAD position and restore it\ngit reflog                             # find them, e.g. HEAD@{1}: commit: feat: ...\ngit reset --hard HEAD@{1}              # everything back. git does not lose committed work\n",
          "lang": "powershell",
          "label": "the rescue sequence"
        },
        {
          "fig": {
            "t": "What reset does to branches",
            "cap": "reset moves the branch pointer; revert adds a counter-commit. History rewritten vs history preserved.",
            "svg": "<svg viewBox=\"0 0 860 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"90\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"85.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A</text><rect x=\"140\" y=\"90\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"185.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">B</text><rect x=\"240\" y=\"90\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"285.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">C</text><line x1=\"132\" y1=\"110\" x2=\"140\" y2=\"110\" stroke=\"#9a9a9a\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"232\" y1=\"110\" x2=\"240\" y2=\"110\" stroke=\"#9a9a9a\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"365\" y=\"40\" width=\"210\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"470.0\" y=\"57.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">reset --hard HEAD~1</text><text x=\"470.0\" y=\"75.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">main → B · C orphaned</text><line x1=\"340\" y1=\"110\" x2=\"370\" y2=\"62\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"365\" y=\"140\" width=\"210\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"470.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">revert C</text><text x=\"470.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">new commit D undoes C</text><line x1=\"340\" y1=\"110\" x2=\"370\" y2=\"158\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"620\" y=\"40\" width=\"190\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"57.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A → B</text><text x=\"715.0\" y=\"75.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">C gone from history</text><rect x=\"620\" y=\"140\" width=\"190\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A → B → C → D</text><text x=\"715.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">C stays in history</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">rule: unpushed → reset is fine · pushed → always revert</text></svg>"
          }
        },
        {
          "iq": [
            {
              "q": "When do you use revert instead of reset?",
              "a": "Whenever the commit is already pushed or shared: revert adds a new inverse commit, so everyone's history stays consistent. Reset rewrites history and forces painful merges on collaborators."
            },
            {
              "q": "Explain the three reset modes.",
              "a": "--soft: move branch pointer, keep changes staged. --mixed (default): pointer moves, changes stay in working dir. --hard: pointer moves and working tree resets — the destructive one."
            },
            {
              "q": "You ran a hard reset and lost work — what now?",
              "a": "git reflog lists HEAD movements with the pre-reset hash; git reset --hard &lt;hash&gt; or a new branch at that hash restores everything. Committed work is almost never truly lost."
            }
          ]
        },
        {
          "hw": [
            "Make 5 commits, then: amend the last, reset --soft one back, revert the oldest (it's 'pushed' in this story) — narrate each in a gist."
          ]
        }
      ],
      "check": [
        "Which view tells you why a specific line changed?",
        "Inspect its attributed commit and diff",
        "Read only the newest commit message",
        "Line attribution gives a starting point. Inspect the patch and surrounding discussion because formatting can obscure intent.",
        0
      ],
      "quiz": [
        "Commits & History",
        [
          "A commit identifies a snapshot, its parent history and metadata. Its message explains why the change exists.",
          "A remote names another repository. Fetch downloads history and push publishes selected references.",
          "A pull request proposes integrating a branch. Reviewers compare the diff and inspect automated checks."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Branching",
      "definition": "A branch is a movable name for a commit. New work moves that branch forward.",
      "mins": 18,
      "tags": [
        "branch",
        "checkout",
        "HEAD",
        "merge"
      ],
      "blocks": [
        {
          "p": "A branch is just a movable label on one commit — 41 bytes on disk. That tiny mechanism is what lets you build a feature, try a wild idea, and fix an urgent bug simultaneously without the lines ever touching. Branching is also the backbone of pull requests (two topics ahead)."
        },
        {
          "fig": {
            "t": "Branches are pointers",
            "cap": "main and feature/score point at commits; HEAD points at where YOU are. A commit moves the current branch forward.",
            "svg": "<svg viewBox=\"0 0 860 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"100\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"85.0\" y=\"124.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A</text><rect x=\"150\" y=\"100\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"195.0\" y=\"124.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">B</text><rect x=\"260\" y=\"100\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"305.0\" y=\"124.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">C</text><rect x=\"370\" y=\"30\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"415.0\" y=\"54.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">D</text><rect x=\"480\" y=\"30\" width=\"90\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"525.0\" y=\"54.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">E</text><line x1=\"332\" y1=\"110\" x2=\"375\" y2=\"55\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"353.5\" y=\"75.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">feature commits</text><rect x=\"370\" y=\"170\" width=\"170\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"455.0\" y=\"191.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">feature/score ← HEAD</text><rect x=\"150\" y=\"170\" width=\"150\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"225.0\" y=\"191.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">main</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">git switch main → HEAD rides back to the main line; feature keeps its commits</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Branch commands"
        },
        {
          "code": "\n# List local branches, then create and switch to a new feature branch\ngit branch                              # list (star = current)\ngit switch -c feature/score-fix         # create + switch (modern form)\n# Return to main and delete merged or unmerged branches\ngit switch main                         # switch back\ngit branch -d feature/score-fix         # delete after merge\ngit branch -D feature/abandoned         # force-delete unmerged work\n\n# legacy (still everywhere): git checkout -b feature/score-fix\n",
          "lang": "powershell",
          "label": "create · switch · list · delete"
        },
        {
          "note": {
            "t": "tip",
            "title": "switch vs checkout",
            "text": "Since Git 2.23: <code>switch</code> changes branches, <code>restore</code> discards changes — <code>checkout</code> historically did both, which is why it confused everyone. Learn <code>switch/restore</code>; recognise <code>checkout</code> in older tutorials."
          }
        },
        {
          "h": "Naming — the team vocabulary"
        },
        {
          "code": "\nfeature/prompt-templates      # new work\nfix/venv-activation           # bugfix\nchore/requirements-update     # tooling\nexperiment/qlora-8bit         # research spikes — cheap to throw away\n",
          "lang": "text",
          "label": "Conventional branch names"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Merging — fast-forward vs merge commit"
        },
        {
          "code": "\n# Switch to main and integrate the feature branch (fast-forward if main is unchanged)\ngit switch main\ngit merge feature/score-fix        # if main never moved: fast-forward\n# Force an explicit merge commit and inspect the resulting branch graph\ngit merge --no-ff feature/idea     # force a merge commit (keeps the branch visible in history)\ngit log --oneline --graph          # always eyeball the result\n",
          "lang": "powershell",
          "label": "bring feature work into main"
        },
        {
          "table": {
            "head": [
              "Scenario",
              "Result",
              "History looks like"
            ],
            "rows": [
              [
                "main untouched since branch",
                "<b>fast-forward</b> — pointer just slides to the tip",
                "A → B → C (linear)"
              ],
              [
                "both branches got commits",
                "<b>three-way merge</b> — Git combines and creates a merge commit",
                "diamond shape with two parents"
              ],
              [
                "same lines changed on both",
                "<b>conflict</b> — you resolve (next topic)",
                "paused mid-merge"
              ]
            ]
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "HEAD — the concept that unlocks everything"
        },
        {
          "p": "<b>HEAD</b> is Git's 'you are here' pointer: normally a symbolic reference to the current branch. Every commit moves it forward; every switch moves it elsewhere. <code>git checkout HEAD~2</code> detaches HEAD to visit old states (great for debugging regressions — <code>git bisect</code> automates this). Understanding HEAD explains reset, reflog and amend — they all manipulate HEAD and the refs it rides on."
        },
        {
          "iq": [
            {
              "q": "What actually IS a branch in Git?",
              "a": "A 41-byte file containing one commit hash — a movable pointer, not a copy of the project. This is why creating and switching branches is instant, unlike older VCS systems."
            },
            {
              "q": "Fast-forward vs three-way merge?",
              "a": "If the target branch has no new commits since the fork, Git just slides the pointer (fast-forward, linear history). Otherwise Git merges the two commit chains with a three-way algorithm and records a merge commit with two parents."
            },
            {
              "q": "What does detached HEAD mean?",
              "a": "HEAD points directly at a commit instead of a branch. Fine for inspecting old states or bisecting; new commits there are orphaned unless you create a branch for them."
            }
          ]
        },
        {
          "hw": [
            "Three-branch drill: main + feature/a + feature/b, interleave commits across all three, merge both into main with --no-ff, and draw the resulting graph by hand from <code>git log --graph</code>."
          ]
        }
      ],
      "check": [
        "Two branches point at the same commit. A new commit lands on the current branch. What moves?",
        "Only the current branch pointer",
        "Both branch pointers",
        "Branches are independent references. Their histories still share the earlier commit.",
        1
      ],
      "quiz": [
        "Branching",
        [
          "Bisection repeatedly tests a midpoint to narrow the first bad revision between known good and bad commits.",
          "A branch is a movable name for a commit. New work moves that branch forward.",
          "Continuous integration runs checks in a fresh environment when selected repository events occur."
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
      "title": "Merge Conflicts",
      "definition": "A conflict means Git needs a human decision about competing changes. Resolve the intended behaviour, then test.",
      "mins": 18,
      "tags": [
        "conflict markers",
        "ours/theirs",
        "abort",
        "rebase"
      ],
      "blocks": [
        {
          "p": "A conflict is not an error — it is Git honestly saying 'two branches changed the same lines; I refuse to guess.' Resolving is a 3-minute skill once you have seen the markers. This topic shows the anatomy, the VS Code-assisted resolution, and how to make conflicts rare."
        },
        {
          "fig": {
            "t": "How a conflict happens",
            "cap": "main and feature both edit line 3 of the same file after branching. The merge stops mid-way; the file carries markers.",
            "svg": "<svg viewBox=\"0 0 860 270\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"180\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">base: lr = 3e-5</text><text x=\"120.0\" y=\"78.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">common ancestor</text><line x1=\"120\" y1=\"90\" x2=\"130\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"30\" y=\"135\" width=\"180\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"155.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">main: lr = 1e-4</text><text x=\"120.0\" y=\"173.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">collab changed it</text><rect x=\"250\" y=\"135\" width=\"180\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"340.0\" y=\"155.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">feature: lr = 3e-4</text><text x=\"340.0\" y=\"173.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">you changed it too</text><line x1=\"215\" y1=\"158\" x2=\"250\" y2=\"158\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"120\" y1=\"135\" x2=\"120\" y2=\"90\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"460\" y=\"100\" width=\"200\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"560.0\" y=\"125.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">git merge feature</text><text x=\"560.0\" y=\"143.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">CONFLICT (content)</text><rect x=\"700\" y=\"100\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"765.0\" y=\"125.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">you decide</text><text x=\"765.0\" y=\"143.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">pick / combine</text><line x1=\"665\" y1=\"128\" x2=\"700\" y2=\"128\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">git status shows “both modified” — resolve, git add, git commit</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Anatomy of the markers"
        },
        {
          "code": "# Unconflicted parameter shared by both branches\nlearning_rate = 1e-4      # ← HEAD / CURRENT / \"ours\"  (the branch you're ON)\n# Conflict markers delimit the differing epochs values between HEAD and feature/tune\n<<<<<<< HEAD\nepochs = 5\n=======\nepochs = 10\n>>>>>>> feature/tune\n#                  ↑ the incoming branch / \"theirs\"\n",
          "lang": "python",
          "label": "config.py — mid-conflict"
        },
        {
          "steps": [
            "<code>git status</code> → <b>both modified</b> files are the conflict zone.",
            "Open each file, find <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> blocks, decide line by line: keep ours, keep theirs, or blend.",
            "<b>Delete the marker lines</b> (<code>&lt;&lt;&lt;</code>, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) — leaving any in is the classic broken commit.",
            "<code>git add resolved.py</code> → <code>git commit</code> (Git pre-writes the merge message)."
          ]
        },
        {
          "note": {
            "t": "tip",
            "title": "VS Code does the clicking",
            "text": "In the merge diff view, each block shows buttons: <b>Accept Current</b> | <b>Accept Incoming</b> | <b>Accept Both</b> | Compare. For whole-file decisions, the Source Control pane lists per-file actions. Still read what you accept — you own the result."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "ours vs theirs — which side am I?"
        },
        {
          "code": "\n# Attempt a merge that produces a conflict in config.py\ngit merge feature/tune            # conflict!\n# ours   = the branch you are ON (main)\n# theirs = the branch you are merging IN (feature/tune)\n\n# Pick one side entirely and mark config.py resolved in the staging area\ngit checkout --ours config.py     # take main's version wholesale\ngit checkout --theirs config.py   # take feature's version wholesale\ngit add config.py\n\n# Or abort the merge cleanly or launch the configured 3-way merge tool\ngit merge --abort                 # nuke the whole merge, try again calmer\ngit mergetool                     # Windows opens VS Code's 3-way view\n",
          "lang": "powershell",
          "label": "during a merge"
        },
        {
          "note": {
            "t": "danger",
            "title": "Rebase flips the words",
            "text": "During <code>git rebase main</code> from a feature branch, <b>ours = main's code</b>, <b>theirs = your feature commits being replayed</b>. Same words, opposite meaning — the top-1 confusion in conflict land. When in doubt, read the actual code, not the label."
          }
        },
        {
          "h": "Making conflicts rare"
        },
        {
          "list": [
            "Pull/rebase on main <b>daily</b> — small drift, small conflicts.",
            "Keep branches short-lived (days, not months) and scoped to one concern.",
            "One feature per branch — parallel edits to the same file are how conflicts breed.",
            "Format with Ruff everywhere — most 'conflicts' are actually formatting noise, and identical formatting removes them."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "merge vs rebase — the eternal decision"
        },
        {
          "table": {
            "head": [
              "",
              "merge",
              "rebase"
            ],
            "rows": [
              [
                "History",
                "preserved as-is + merge commit",
                "rewritten as a clean straight line"
              ],
              [
                "Safety",
                "always safe (never rewrites)",
                "never rebase <b>pushed/shared</b> branches"
              ],
              [
                "Conflicts",
                "one batch, one resolution",
                "potentially per replayed commit"
              ],
              [
                "Use when",
                "integrating shared/feature work",
                "updating YOUR branch with main's latest"
              ]
            ],
            "cap": "Team rule of thumb: rebase your own local work onto main; merge (via PR) into main."
          }
        },
        {
          "iq": [
            {
              "q": "What does a merge conflict actually represent?",
              "a": "Two branches changed the same region since their common ancestor, and Git's three-way merge cannot decide the intent. It pauses with markers so a human who knows the intent resolves them."
            },
            {
              "q": "During rebase, why do ours/theirs feel reversed?",
              "a": "Rebase replays YOUR commits onto the base, so 'ours' is the base (main) and 'theirs' is your own work being replayed. Always verify by reading code, not by trusting the labels."
            },
            {
              "q": "You're mid-conflict and panicking — what resets everything?",
              "a": "git merge --abort (or git rebase --abort) returns the repo to the exact pre-merge state. Conflicts are never destructive to committed history."
            }
          ]
        },
        {
          "hw": [
            "Stage a conflict on purpose: branch, edit the same lines differently on both, merge, resolve via VS Code buttons, commit — then repeat using --theirs."
          ]
        }
      ],
      "check": [
        "Both sides changed the label mapping. The merged file parses. What still needs checking?",
        "Agreement between training and inference IDs",
        "Only that conflict markers are gone",
        "A syntactically valid merge can silently invert class meanings. Test representative labels end to end.",
        0
      ],
      "quiz": [
        "Merge Conflicts",
        [
          "A pull request proposes integrating a branch. Reviewers compare the diff and inspect automated checks.",
          "Ignore rules omit matching untracked files. A README explains how another person can reproduce your work.",
          "A conflict means Git needs a human decision about competing changes. Resolve the intended behaviour, then test."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {}
      }
    },
    {
      "title": "Remote & GitHub",
      "definition": "A remote names another repository. Fetch downloads history and push publishes selected references.",
      "mins": 20,
      "tags": [
        "remote",
        "push",
        "pull",
        "SSH keys",
        "PAT"
      ],
      "blocks": [
        {
          "p": "A remote is a copy of your repo on another machine — in practice, GitHub. Push publishes your commits; pull brings others' commits in. This topic sets up the Windows connection (HTTPS + credential manager, or SSH keys), and the fetch/pull/push mental model."
        },
        {
          "fig": {
            "t": "Local ↔ remote",
            "cap": "fetch downloads without merging; pull = fetch + merge; push sends commits up. Clones start aligned.",
            "svg": "<svg viewBox=\"0 0 860 220\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"80\" width=\"220\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"170.0\" y=\"107.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Your machine</text><text x=\"170.0\" y=\"125.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">local repo + working dir</text><rect x=\"560\" y=\"80\" width=\"220\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"670.0\" y=\"107.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">github.com/you/repo</text><text x=\"670.0\" y=\"125.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the remote (origin)</text><line x1=\"285\" y1=\"95\" x2=\"555\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"420.0\" y=\"88.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">push — upload commits</text><line x1=\"555\" y1=\"125\" x2=\"285\" y2=\"125\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"420.0\" y=\"118.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">pull — download + merge</text><text x=\"430\" y=\"185\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">git remote -v shows origin · commits only travel via these three verbs</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Connect and publish — HTTPS route (simplest on Windows)"
        },
        {
          "code": "\n# Enter the local repository and register the GitHub remote URL as 'origin'\ncd C:\\code\\my-first-repo\ngit remote add origin https://github.com/<you>/my-first-repo.git\ngit remote -v                              # verify\n# Push main and set upstream tracking so future pushes need no arguments\ngit push -u origin main                    # -u links this branch to origin/main\ngit push                                   # every next time: just push\n",
          "lang": "powershell",
          "label": "first push of a local repo"
        },
        {
          "note": {
            "t": "win",
            "title": "Authentication in 2026",
            "text": "Passwords are dead for git; HTTPS uses a browser popup + <b>Windows Credential Manager</b> (stored token, zero typing afterwards). Alternatives: <b>Personal Access Token</b> as the password (Settings → Developer settings → PATs), or SSH keys (below). If pushes suddenly fail with auth errors, it's almost always an expired PAT."
          }
        },
        {
          "h": "clone, fetch, pull — and how they differ"
        },
        {
          "code": "\n# Clone a remote repository or fetch new commits without modifying local branches\ngit clone https://github.com/you/repo.git    # full copy + history + origin wired\ngit fetch origin                             # download new commits ONLY — safe look\n# Inspect incoming commits on origin/main, or fetch and merge in one step\ngit log origin/main --oneline -5             # inspect what came in\ngit pull origin main                         # fetch + merge into your current branch\n",
          "lang": "powershell",
          "label": "the remote verbs"
        },
        {
          "note": {
            "t": "tip",
            "title": "fetch ≠ pull",
            "text": "<code>fetch</code> updates the remote-tracking branches (<code>origin/main</code>) without touching your work — the polite way to see teammates' progress. <code>pull</code> is fetch + merge, which is why it can surprise you with conflicts. Senior habit: fetch, look, then pull or rebase deliberately."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "SSH keys — the no-popup route"
        },
        {
          "code": "\n# Generate an Ed25519 SSH keypair and copy the public key to the clipboard\nssh-keygen -t ed25519 -C \"you@example.com\"    # Enter ×3 → saved in C:\\Users\\you\\.ssh\\\ntype $env:USERPROFILE\\.ssh\\id_ed25519.pub | clip   # copy the PUBLIC key\n# github.com → Settings → SSH and GPG keys → New SSH key → paste → Add\n\n# Test SSH authentication against GitHub and update origin to use the SSH URL\nssh -T git@github.com                          # test → \"Hi <you>! You've successfully authenticated.\"\ngit remote set-url origin git@github.com:you/my-first-repo.git   # switch the remote to SSH\n",
          "lang": "powershell",
          "label": "generate + register on Windows"
        },
        {
          "note": {
            "t": "info",
            "title": "Which to choose?",
            "text": "HTTPS + credential manager: zero config, works behind corporate proxies. SSH: no browser popups, standard on servers and CI. Both are completely normal; pick one and stay consistent."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Remote-tracking and a clean sync loop"
        },
        {
          "code": "\n# Show local branches alongside their upstream tracking branch and ahead/behind counts\ngit branch -vv                    # local branches + what they track\n# main abc1234 [origin/main: ahead 2] feat: ...   ← you have 2 unpushed commits\n\n# Fetch remote updates, inspect divergence, replay local commits on top, and push\ngit fetch origin\ngit status                        # \"Your branch is behind 'origin/main'\"\ngit rebase origin/main            # linear update (your unpushed work replays on top)\ngit push\n",
          "lang": "powershell",
          "label": "understanding origin/main"
        },
        {
          "list": [
            "<code>origin/main</code> is your local <i>bookmark</i> of the remote's state — it only moves on fetch/pull. Thinking in these bookmarks explains every 'behind/ahead' message.",
            "Push rejects (<code>! [rejected]</code>) mean the remote moved: fetch first, integrate (merge or rebase), push again. Never <code>--force</code> on shared branches — <code>--force-with-lease</code> at most, on your own branches."
          ]
        },
        {
          "iq": [
            {
              "q": "fetch vs pull — and why do seniors fetch first?",
              "a": "fetch downloads remote commits into origin/* without touching your branch; pull additionally merges into your branch. Fetching first lets you inspect and choose how to integrate — no surprise conflicts."
            },
            {
              "q": "What does -u in `git push -u origin main` do?",
              "a": "Sets the upstream: links local main to origin/main so future push/pull need no arguments, and status can report ahead/behind."
            },
            {
              "q": "Why did password auth stop working for GitHub?",
              "a": "GitHub removed password support for git in 2021 (and granular PATs replaced classic ones) — the fixes are browser-based credential manager (HTTPS) or SSH keys."
            }
          ]
        },
        {
          "hw": [
            "Publish the chapter-1 repo via HTTPS, then switch it to SSH and push again — keeping both working means you understood both auth paths."
          ]
        }
      ],
      "check": [
        "You want to inspect upstream commits before integrating them. Which action suits that goal?",
        "Fetch then compare",
        "Pull immediately",
        "Fetch updates remote-tracking references. Pull also starts an integration step according to configuration.",
        1
      ],
      "quiz": [
        "Remote & GitHub",
        [
          "A workflow defines when to branch, review, test and integrate changes across a team.",
          "A branch is a movable name for a commit. New work moves that branch forward.",
          "A remote names another repository. Fetch downloads history and push publishes selected references."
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
      "title": "Pull Requests",
      "definition": "A pull request proposes integrating a branch. Reviewers compare the diff and inspect automated checks.",
      "mins": 18,
      "tags": [
        "PR flow",
        "review",
        "squash",
        "draft PR"
      ],
      "blocks": [
        {
          "p": "A pull request (PR) is how code enters a team repo: you push a branch, GitHub shows the diff, teammates review, CI runs, and a maintainer merges. For freshers the PR is also a portfolio piece — a clean PR reads like documentation of your thinking."
        },
        {
          "fig": {
            "t": "The PR lifecycle",
            "cap": "Branch → push → open PR → review cycle → CI green → merge → delete branch.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"90\" width=\"140\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"100.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">git switch -c</text><text x=\"100.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">feature/pipeline</text><line x1=\"175\" y1=\"118\" x2=\"220\" y2=\"118\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"197.5\" y=\"111.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">push</text><rect x=\"225\" y=\"90\" width=\"140\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"295.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">open PR</text><text x=\"295.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">compare & pull request</text><line x1=\"370\" y1=\"118\" x2=\"415\" y2=\"118\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"420\" y=\"90\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"495.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">review cycle</text><text x=\"495.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">comments → fixes pushed</text><line x1=\"575\" y1=\"118\" x2=\"620\" y2=\"118\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"597.5\" y=\"111.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">approved + CI ✓</text><rect x=\"625\" y=\"90\" width=\"160\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"705.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">merge</text><text x=\"705.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">squash / merge commit</text><text x=\"430\" y=\"195\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">branch deleted after merge · PR page keeps the discussion forever</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Opening a good PR"
        },
        {
          "code": "## What\nAdds tokenizer caching to the preprocessing pipeline (cuts cold-start ~40%).\n\n## Why\nIssue #42 — training restarts were re-tokenising the full corpus each time.\n\n## How\n- functools.lru_cache on tokenize()\n- cache dir under .cache/ (gitignored)\n- tests: 3 new cases incl. empty-corpus edge case\n\n## Screenshots / before-after\nlocal: 38s → 23s on 1M rows\n",
          "lang": "text",
          "label": "The PR description template that gets fast approvals"
        },
        {
          "list": [
            "Small PRs (≤ ~400 changed lines) get reviewed in hours; 2,000-line PRs rot for days.",
            "Link the issue (<code>Fixes #42</code> in the description) — GitHub auto-closes it on merge.",
            "One PR = one concern. 'And also fixed the CSS' is a new PR."
          ]
        },
        {
          "h": "Review etiquette (both directions)"
        },
        {
          "kgrid": [
            {
              "i": "👁️",
              "t": "As author",
              "d": "Self-review the diff first — you'll catch half the comments before they're written. Respond to every comment, even with just 'done'."
            },
            {
              "i": "⭐",
              "t": "As reviewer",
              "d": "Comment on code, not people ('this could NPE' not 'you forgot'). Distinguish blocking vs nit. Approve when good — speed matters."
            },
            {
              "i": "📝",
              "t": "Nit vs block",
              "d": "Prefix with <code>nit:</code> for style preferences; keep <code>Blocking:</code> for correctness/security. Reviewers who nitpick everything train authors to ignore reviews."
            },
            {
              "i": "🔄",
              "t": "The loop",
              "d": "Push fixes to the SAME branch — the PR updates automatically. Never open a second PR for review fixes."
            }
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Draft PRs and merge strategies"
        },
        {
          "code": "\nConvert to draft      → open early (\"WIP\"), CI runs, no review pressure yet\nReady for review      → flip when the tests pass\nSquash and merge      → N commits become ONE clean commit on main   ← most teams' default\nMerge commit          → preserves all branch commits + merge node\nRebase and merge      → replays commits linearly onto main\n",
          "lang": "text",
          "label": "Workflow buttons on the PR page"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why squash wins for teams",
            "text": "Your branch may contain 14 'wip', 'fix typo', 'actually fix' commits. Squash lands exactly one readable commit on main — history stays an interview-quality story while your messy process stays in the PR."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "PR hygiene at scale"
        },
        {
          "list": [
            "<b>Protected main</b> — require PR reviews + passing CI before merge (Settings → Branches). Every serious repo has this.",
            "<b>CODEOWNERS</b> — a file auto-requesting review from the right team per path; reviewers route themselves.",
            "<b>Branch protection + branch cleanup</b> — delete branches after merge; stale branches are how accidental re-merges happen.",
            "<b>Labels & linked issues</b> — <code>bug</code>, <code>enhancement</code>, release notes assemble themselves."
          ]
        },
        {
          "iq": [
            {
              "q": "Why do teams require PRs even for one-line changes?",
              "a": "PRs institutionalise second pairs of eyes, CI gates and searchable discussion. The one-line fix that breaks prod is exactly the one nobody reviewed."
            },
            {
              "q": "Squash vs merge commit — what's the trade-off?",
              "a": "Squash gives one clean commit per PR (readable main) but flattens intra-branch history; merge commits preserve everything but clutter the graph. Most product teams squash; some platform teams merge."
            },
            {
              "q": "How do you keep a long-lived PR reviewable?",
              "a": "Keep it one concern, push review fixes promptly, respond to every comment, and use draft PRs to surface direction early — big PRs die from review fatigue, not code quality."
            }
          ]
        },
        {
          "hw": [
            "Open a PR on your own repo: branch → 2 commits → PR with the full template → self-review one nit → squash-merge → verify main's history shows exactly one clean commit."
          ]
        }
      ],
      "check": [
        "A PR changes a metric and an algorithm. How do you attribute improvement?",
        "Score both algorithms under the same metric",
        "Compare the old and new headline numbers",
        "A moving definition changes the quantity being compared. Separate metric changes into a reviewable step.",
        1
      ],
      "quiz": [
        "Pull Requests",
        [
          "Ignore rules omit matching untracked files. A README explains how another person can reproduce your work.",
          "A pull request proposes integrating a branch. Reviewers compare the diff and inspect automated checks.",
          "A branch is a movable name for a commit. New work moves that branch forward."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Gitignore & README",
      "definition": "Ignore rules omit matching untracked files. A README explains how another person can reproduce your work.",
      "mins": 16,
      "tags": [
        ".gitignore patterns",
        ".env secrets",
        "README"
      ],
      "blocks": [
        {
          "p": "Two files decide whether a repo looks professional: <code>.gitignore</code> keeps junk, secrets and terabytes of data out of history; <code>README.md</code> is the front door recruiters and teammates read first. Both take ten minutes — and both signal seniority instantly."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": ".gitignore — the patterns that matter"
        },
        {
          "code": "# environments & caches\n.venv/\nvenv/\n__pycache__/\n*.pyc\n.pytest_cache/\n.ruff_cache/\n\n# secrets — NEVER commit these\n.env\n*.key\ncredentials.json\n\n# data & model weights (git is for code, not gigabytes)\ndata/\n*.csv\n*.parquet\n*.npy\n*.ckpt\n*.pt\nmodels/\n\n# editor / OS noise\n.vscode/          # (drop this line if the team commits shared settings)\n.DS_Store\nThumbs.db\n",
          "lang": "text",
          "label": ".gitignore — the Python/AI starter set"
        },
        {
          "note": {
            "t": "danger",
            "title": "Secrets in history are forever",
            "text": "Deleting a file in a later commit does NOT remove it from history — every clone still contains it. If a key ever gets committed: revoke/rotate it immediately, then clean history (git filter-repo). Prevention beats cleanup: <code>.env</code> is gitignored from commit zero, and a committed <code>.env.example</code> documents the needed keys."
          }
        },
        {
          "h": "Pattern grammar"
        },
        {
          "code": "\nlogs/           # directory anywhere in the tree\nbuild/          # (trailing slash = dir)\n*.log           # every .log file\ndebug?.py       # ? = one char; debug1.py, debugA.py\n!keep.me        # ! = exception (track it despite other rules)\ndata/raw/*      # contents of a specific path\n",
          "lang": "text",
          "label": "The five rules you need"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Un-tracking files that are already committed"
        },
        {
          "code": "\n# Stop tracking .env in Git without deleting the local file on disk\ngit rm --cached .env          # remove from index; file stays on disk\ngit commit -m \"chore: stop tracking .env\"\ngit push\n\n# Untrack all currently ignored files, restage remaining files, and commit\ngit rm --cached -r --ignored .   # mass-untrack everything now ignored\ngit add .\ngit commit -m \"chore: apply gitignore retroactively\"\n",
          "lang": "powershell",
          "label": "stop tracking but keep locally"
        },
        {
          "note": {
            "t": "tip",
            "title": "Global ignore for personal junk",
            "text": "One ignore file for YOUR machine's noise (idea files, .DS_Store): <code>git config --global core.excludesFile ~/.gitignore_global</code>. Keeps project .gitignore clean and team-focused."
          }
        },
        {
          "h": "README.md — the front door"
        },
        {
          "code": "# Sentiment API\n\nFine-tuned DistilBERT served with FastAPI. Live demo: https://…\n\n## Features\n- 92% F1 on SST-2 · 30ms p95 latency · Docker image 210MB\n\n## Quickstart (Windows)\n```powershell\npy -m venv .venv && .venv\\Scripts\\Activate.ps1\npip install -r requirements.txt\nuvicorn app:app --reload\n```\n\n## Project structure\nsrc/ · tests/ · docs/architecture.png\n\n## Results\n| Model | F1 | Latency |\n|---|---|---|\n| DistilBERT | 0.92 | 30ms |\n",
          "lang": "markdown",
          "label": "The skeleton that sells a project"
        },
        {
          "kgrid": [
            {
              "i": "🚀",
              "t": "Quickstart first",
              "d": "A stranger must run it in ≤ 60 seconds. Exact commands, Windows-first for this book."
            },
            {
              "i": "📊",
              "t": "Numbers up top",
              "d": "Metrics, latency, dataset size — recruiters skim; numbers stop the skim."
            },
            {
              "i": "🖼️",
              "t": "One image",
              "d": "An architecture diagram or demo GIF. Plain-text walls get skipped."
            },
            {
              "i": "🗂️",
              "t": "Structure map",
              "d": "Where things live + where the interesting logic is. Signals you can organise."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "How do you stop tracking a file you accidentally committed?",
              "a": "git rm --cached &lt;file&gt; removes it from the index while keeping it on disk, commit, push. Add the pattern to .gitignore in the same commit. History still contains the old version — for secrets, rotate them and rewrite history."
            },
            {
              "q": "What belongs in .env vs .env.example?",
              "a": ".env holds real secrets and is gitignored; .env.example is committed and lists every required variable with empty/placeholder values — the recipe without the ingredients."
            }
          ]
        },
        {
          "hw": [
            "Retro-fit one of your repos: add the full gitignore, untrack anything cached, and rewrite the README to the skeleton above with a real Quickstart someone else can run."
          ]
        }
      ],
      "check": [
        "A tracked dataset now matches .gitignore. Will future edits disappear from the tracked diff automatically?",
        "No",
        "Yes",
        "Ignore patterns apply to untracked files. Tracking state and existing history are separate concerns.",
        1
      ],
      "quiz": [
        "Gitignore & README",
        [
          "A pull request proposes integrating a branch. Reviewers compare the diff and inspect automated checks.",
          "Ignore rules omit matching untracked files. A README explains how another person can reproduce your work.",
          "A remote names another repository. Fetch downloads history and push publishes selected references."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "GitHub Actions — CI",
      "definition": "Continuous integration runs checks in a fresh environment when selected repository events occur.",
      "mins": 20,
      "tags": [
        "workflows",
        "YAML",
        "windows-latest",
        "secrets"
      ],
      "blocks": [
        {
          "p": "GitHub Actions is free CI/CD built into every repo: on every push or PR, GitHub spins up a clean VM, runs your workflow (a YAML file), and reports green ✅ or red ❌ on the PR. CI is what makes 'works on my machine' irrelevant — the pipeline is the machine that counts."
        },
        {
          "fig": {
            "t": "Anatomy of a workflow",
            "cap": "Repository → workflow triggers → jobs → steps. Each job runs on a fresh runner VM; steps run your commands or community actions.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"95\" width=\"160\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"110.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">push / PR</text><text x=\"110.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the trigger (on:)</text><line x1=\"195\" y1=\"123\" x2=\"245\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"250\" y=\"95\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"325.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">workflow</text><text x=\"325.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">.github/workflows/ci.yml</text><line x1=\"405\" y1=\"123\" x2=\"455\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"460\" y=\"60\" width=\"170\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"545.0\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">job 1 — lint</text><text x=\"545.0\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">runs ruff</text><rect x=\"460\" y=\"130\" width=\"170\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"545.0\" y=\"152.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">job 2 — tests</text><text x=\"545.0\" y=\"170.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">runs pytest</text><line x1=\"635\" y1=\"85\" x2=\"690\" y2=\"110\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"635\" y1=\"155\" x2=\"690\" y2=\"140\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"695\" y=\"100\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"760.0\" y=\"125.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">✅ / ❌</text><text x=\"760.0\" y=\"143.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">on the PR page</text><text x=\"430\" y=\"225\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">jobs run in parallel on fresh VMs; steps run top-to-bottom inside a job</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Your first workflow — lint + tests on a Windows runner"
        },
        {
          "code": "# Workflow display name shown in the GitHub Actions tab\nname: CI\n\n# Trigger CI on pushes to main and on every pull request\non:                    # when to run\n  push:\n    branches: [main]\n  pull_request:        # every PR — this is where CI earns its keep\n\n# Define independent lint and test jobs that run on Windows runners\njobs:\n  lint:\n    runs-on: windows-latest          # ← Windows VM, matching this book\n    steps:\n      # Check out repository code into the runner workspace\n      - uses: actions/checkout@v4    # step 1: clone the repo\n\n      # Provision Python 3.15 on the Windows runner\n      - uses: actions/setup-python@v5   # step 2: install Python\n        with:\n          python-version: \"3.15\"\n\n      # Upgrade pip and install ruff plus project dependencies\n      - name: Install dependencies\n        run: |\n          py -m pip install --upgrade pip\n          py -m pip install ruff -r requirements.txt\n\n      # Run ruff linter across the entire repository\n      - name: Lint\n        run: ruff check .\n\n  # Second job runs the pytest suite in a clean environment\n  test:\n    runs-on: windows-latest\n    steps:\n      # Check out code and install Python 3.15\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: \"3.15\"\n      # Install the package in editable mode with pytest, then run verbose tests\n      - run: py -m pip install -e . pytest\n      - name: Run tests\n        run: py -m pytest -v\n",
          "lang": "yaml",
          "label": ".github/workflows/ci.yml"
        },
        {
          "note": {
            "t": "info",
            "title": "Reading the YAML",
            "text": "<code>on:</code> = triggers. <code>jobs:</code> = parallel VMs. <code>runs-on:</code> = which OS image. <code>steps</code> = sequential commands; <code>uses:</code> runs a reusable community action (checkout, setup-python). Indentation errors are the #1 YAML bug — 2 spaces, never tabs."
          }
        },
        {
          "h": "Windows runner specifics"
        },
        {
          "list": [
            "<code>runs-on: windows-latest</code> gives a Windows Server VM — your shell steps default to <b>PowerShell</b>, so <code>py</code> and backslash paths just work.",
            "Python versions come from <code>actions/setup-python</code>, not the VM preinstalls — always declare it.",
            "Need bash on the Windows runner? Add <code>shell: bash</code> to a step. Linux (<code>ubuntu-latest</code>) is the faster default most teams use for CI; choose Windows when your code is Windows-sensitive (paths, encoding)."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Matrix builds and caching"
        },
        {
          "code": "# Define a matrix test job across multiple Python versions\njobs:\n  test:\n    runs-on: windows-latest\n    # Spawn parallel jobs for Python 3.14 and 3.15\n    strategy:\n      matrix:\n        python-version: [\"3.14\", \"3.15\"]     # one job per version, parallel\n    steps:\n      # Check out repo and configure Python with pip wheel caching\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ matrix.python-version }}\n          cache: pip                          # caches wheels between runs\n      # Install package with pytest and execute tests\n      - run: py -m pip install -e . pytest\n      - run: py -m pytest -v\n",
          "lang": "yaml",
          "label": "test across versions + cache pip"
        },
        {
          "h": "Secrets — env vars the safe way"
        },
        {
          "code": "# Settings → Secrets and variables → Actions → New repository secret\n# Name: HF_TOKEN   (never paste real tokens into the YAML — it's public!)\n# Inject the encrypted HF_TOKEN secret as an environment variable for this step\n- name: Download dataset\n  env:\n    HF_TOKEN: ${{ secrets.HF_TOKEN }}\n  run: py scripts/pull_data.py\n",
          "lang": "yaml",
          "label": "using a repo secret"
        },
        {
          "note": {
            "t": "danger",
            "title": "Secrets hygiene",
            "text": "Anything in the repo is public the moment the repo is. Secrets flow ONLY through <code>secrets.*</code> → <code>env:</code>. PRs from forks don't get secrets (a good thing). If a token lands in a log, revoke it immediately."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Status badges and the PR gate"
        },
        {
          "code": "![CI](https://github.com/<you>/<repo>/actions/workflows/ci.yml/badge.svg)\n",
          "lang": "markdown",
          "label": "README badge — CI status at a glance"
        },
        {
          "p": "With branch protection (Settings → Branches → Require status checks), a red CI literally blocks merge — your future team's exact setup. The fresher habit that transfers perfectly: every repo you own gets a lint+test workflow in the first commit."
        },
        {
          "iq": [
            {
              "q": "What is CI and why does it matter for a fresher's repo?",
              "a": "Continuous Integration runs tests/lints on a clean VM for every push and PR, catching breakage before merge. A repo with green CI proves your code runs outside your machine — the first thing reviewers check."
            },
            {
              "q": "What do `uses:` and `run:` do in a workflow?",
              "a": "uses: executes a reusable action (checkout, setup-python) pinned by version; run: executes shell commands on the runner. Steps compose them."
            },
            {
              "q": "How do you use an API token in Actions safely?",
              "a": "Store it as a repository secret, reference ${{ secrets.NAME }} into an env var, and never echo it. Fork PRs don't receive secrets by design."
            }
          ]
        },
        {
          "hw": [
            "Add ci.yml to a real repo (lint + pytest, windows-latest), push, and watch it go red on purpose (break one test) — then fix it and watch green. Screenshot both."
          ]
        }
      ],
      "check": [
        "A CI job passes even when a check fails. What should the check propagate?",
        "A non-zero exit status",
        "A red line in stdout",
        "The runner uses process status. A caught exception followed by normal exit can turn a failed check green.",
        0
      ],
      "quiz": [
        "GitHub Actions — CI",
        [
          "A pull request proposes integrating a branch. Reviewers compare the diff and inspect automated checks.",
          "A commit identifies a snapshot, its parent history and metadata. Its message explains why the change exists.",
          "Continuous integration runs checks in a fresh environment when selected repository events occur."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {}
      }
    },
    {
      "title": "Team Workflows",
      "definition": "A workflow defines when to branch, review, test and integrate changes across a team.",
      "mins": 18,
      "tags": [
        "GitHub Flow",
        "trunk-based",
        "versioning",
        "protected branches"
      ],
      "blocks": [
        {
          "p": "Individual git is commands; team git is a <b>workflow</b> — who branches from where, when PRs merge, how releases happen. Interviews ask 'how did your team work?' and 'why this flow?'. Here are the three dominant 2026 workflows and how to choose."
        },
        {
          "fig": {
            "t": "Three workflows at a glance",
            "cap": "Feature lifetime and release pressure decide the model.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"30\" width=\"250\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"155.0\" y=\"50.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GitHub Flow</text><text x=\"155.0\" y=\"68.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">main + short-lived feature branches</text><rect x=\"90\" y=\"95\" width=\"60\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">feat</text><rect x=\"170\" y=\"95\" width=\"60\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"200.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">feat</text><rect x=\"30\" y=\"135\" width=\"250\" height=\"1\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"155.0\" y=\"139.5\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\"></text><rect x=\"300\" y=\"30\" width=\"250\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"425.0\" y=\"50.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Trunk-Based</text><text x=\"425.0\" y=\"68.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">everyone merges to main daily</text><rect x=\"360\" y=\"95\" width=\"60\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\"><2d</text><rect x=\"440\" y=\"95\" width=\"60\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"470.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\"><2d</text><rect x=\"570\" y=\"30\" width=\"250\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"695.0\" y=\"50.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Git Flow</text><text x=\"695.0\" y=\"68.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">main + develop + release/hotfix</text><rect x=\"630\" y=\"95\" width=\"60\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"660.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">dev</text><rect x=\"710\" y=\"95\" width=\"60\" height=\"30\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"740.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">rel</text><rect x=\"60\" y=\"190\" width=\"220\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"170.0\" y=\"215.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">small teams · SaaS · your portfolio</text><text x=\"170.0\" y=\"233.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">PRs + CI gate every merge</text><rect x=\"330\" y=\"190\" width=\"220\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"440.0\" y=\"215.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">CI/CD-mature teams</text><text x=\"440.0\" y=\"233.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">feature flags + fast deploys</text><rect x=\"600\" y=\"190\" width=\"220\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"710.0\" y=\"215.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">versioned products · releases</text><text x=\"710.0\" y=\"233.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">mobile, on-prem, SDKs</text><text x=\"430\" y=\"278\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">fresher answer: “we used GitHub Flow — short branches, PR review, CI required, squash merges”</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "GitHub Flow — the default you should master"
        },
        {
          "steps": [
            "Branch from main: <code>git switch -c feature/short-name</code>.",
            "Commit small and often on the branch.",
            "Push → open a <b>PR</b> → CI runs automatically.",
            "Review loop: fix comments by pushing to the same branch.",
            "Approve + CI green → <b>squash merge</b> → delete branch.",
            "main is always deployable — the whole contract of GitHub Flow."
          ]
        },
        {
          "h": "Semantic versioning — how releases are named"
        },
        {
          "code": "\nMAJOR  breaking changes        v1.x → v2.0.0\nMINOR  new features, backwards-compatible   v2.0 → v2.1.0\nPATCH  bugfixes                v2.1.0 → v2.1.1\n\ngit tag v1.0.0                 # mark a release commit\ngit push origin v1.0.0         # tags (and GitHub Releases) drive real deployments\n",
          "lang": "text",
          "label": "MAJOR.MINOR.PATCH  →  v2.3.1"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The team habits that prevent disasters"
        },
        {
          "list": [
            "<b>Protected main</b>: no direct pushes — PR + approval + CI required. Accidental breakage becomes impossible.",
            "<b>Never rewrite shared history</b>: rebase your own unpushed branches freely; force-push to shared branches never.",
            "<b>Small PRs, fast reviews</b>: a 200-line PR merges today; a 2,000-line PR merges never.",
            "<b>Issues drive branches</b>: one issue → one branch → one PR (<code>fix/#42-null-input</code>) — history explains itself.",
            "<b>Feature flags over long-lived branches</b>: merge incomplete features dark (flag off) instead of letting branches rot for weeks."
          ]
        },
        {
          "h": "Which workflow does YOUR team need?"
        },
        {
          "table": {
            "head": [
              "Team",
              "Workflow",
              "Why"
            ],
            "rows": [
              [
                "Your portfolio / small team",
                "GitHub Flow",
                "Lowest ceremony; PRs + CI give safety without process weight"
              ],
              [
                "Deploying daily to prod (SaaS)",
                "Trunk-based + feature flags",
                "Branches are the enemy when you ship hourly"
              ],
              [
                "Versioned releases (mobile, SDK, on-prem)",
                "Git Flow (or GitHub Flow + release branches)",
                "Needs parallel maintenance of old versions"
              ],
              [
                "Open source",
                "Fork + PR",
                "Contributors can't push to the main repo"
              ]
            ],
            "cap": "Interview move: say which your project used, then name the trade-off — 'we chose GitHub Flow because deploys are continuous and team is small; Git Flow's release branches would be overhead'"
          }
        },
        {
          "iq": [
            {
              "q": "Your team ships to production daily — which branching model and why?",
              "a": "Trunk-based (or GitHub Flow with very short branches): long-lived branches mean huge merges and delayed integration. Daily shipping needs small, flag-gated changes merged into main continuously."
            },
            {
              "q": "What does 'main is always deployable' mean in practice?",
              "a": "Every merge to main passes CI and review, so main can go live at any moment. Releases are just tags on deployable commits — no integration panic at release time."
            },
            {
              "q": "How do feature flags interact with branching strategy?",
              "a": "Flags let incomplete features merge into main dark (off), enabling trunk-based development without release branches — the flag, not the branch, hides the unfinished work."
            }
          ]
        },
        {
          "hw": [
            "Run a 2-branch simulation solo: main (protected mentally), feature/a and feature/b with interleaved commits, two PRs with reviews-notes, squash both — then write a 10-line 'team workflow doc' you could hand a new teammate."
          ]
        }
      ],
      "check": [
        "A teammate based work on a shared branch. Why coordinate before rebasing it?",
        "Rewriting commits changes their identities",
        "Rebase deletes all branch names",
        "Their work references the original history. Rewriting publicly shared commits can force everyone to reconcile it.",
        0
      ],
      "quiz": [
        "Team Workflows",
        [
          "A remote names another repository. Fetch downloads history and push publishes selected references.",
          "A workflow defines when to branch, review, test and integrate changes across a team.",
          "Bisection repeatedly tests a midpoint to narrow the first bad revision between known good and bad commits."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Bisect a metric regression",
      "definition": "Bisection repeatedly tests a midpoint to narrow the first bad revision between known good and bad commits.",
      "blocks": [
        {
          "p": "A precision test passed at revision A and fails at H. Each full training run takes an hour. Freeze eight validation examples and run a cheap regression check against selected revisions. Binary search works here because the failure, once introduced, persists."
        },
        {
          "flow": [
            [
              "Bracket",
              "A passes, H fails"
            ],
            [
              "Probe D",
              "Pass moves left bound"
            ],
            [
              "Probe F",
              "Fail moves right bound"
            ],
            [
              "Probe E",
              "First failing revision"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Track a known pass on the left and a known failure on the right. D passes, leaving D through H. F fails, leaving D through F. E fails, so D and E are adjacent and the change is isolated. Seven candidate changes needed only three new tests."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "git"
        },
        {
          "code": "# Simulated evaluation scores across 8 commits (A-H) where E drops below 0.90\nscores = [.94, .94, .92, .91, .81, .83, .81, .79]\nrevs = \"ABCDEFGH\"\n# Initialize binary-search bounds with lo passing (>=0.90) and hi failing (<0.90)\nlo, hi = 0, len(scores) - 1\nassert scores[lo] >= .90 > scores[hi]\n# Narrow the interval until lo and hi are adjacent commits\nwhile hi - lo > 1:\n    mid = (lo + hi) // 2\n    passed = scores[mid] >= .90\n    print(revs[mid], \"pass\" if passed else \"fail\")\n    # Advance lo when mid passes, otherwise pull hi back to mid\n    if passed:\n        lo = mid\n    else:\n        hi = mid\n# Verify hi points to commit E, the first regression\nassert revs[hi] == \"E\"\nprint(\"Inspect\", revs[hi])",
          "lang": "python",
          "label": "lab_git.py",
          "out": "D pass\nF fail\nE fail\nInspect E"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "In a clean disposable clone with a linear history, use git bisect start BAD GOOD with the actual commit IDs. Run git bisect run python check_metric.py using an independent fixture. The check exits 0 for pass, 1 for failure and 125 for an untestable revision. Finish with git bisect reset. A flaky check can discard the correct half. Repeat noisy measurements before classifying them."
        },
        {
          "task": "Change revision C to a failure but leave D passing. Does this search still find the earliest failure?",
          "solution": "No. The D pass discards C. Split the history into stable intervals or scan all revisions when regressions can be repaired and reintroduced."
        },
        {
          "bridge": "evaluation:1",
          "name": "Accuracy · Precision · Recall",
          "source": [
            "Git · bisect",
            "https://git-scm.com/docs/git-bisect"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "git bisect",
        "monotonicity",
        "reproducibility"
      ],
      "check": [
        "What should a missing dependency mean to the check?",
        "Skip an untestable revision",
        "Always label it a metric regression",
        "An environment failure supplies no evidence about precision. Classify it separately.",
        0
      ],
      "quiz": [
        "Bisect a metric regression",
        [
          "Bisection repeatedly tests a midpoint to narrow the first bad revision between known good and bad commits.",
          "Ignore rules omit matching untracked files. A README explains how another person can reproduce your work.",
          "A branch is a movable name for a commit. New work moves that branch forward."
        ],
        0
      ],
      "transfer": [
        "Commit A contains 3 tests. You add 2 and stage the file, then add 4 more without staging. How many tests enter a plain git commit?",
        "Inspect git diff --cached.",
        5.0,
        "The index holds 3 + 2. The remaining 4 stay in the working tree. A commit using -a would instead pick up tracked edits."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "1": "Evaluate [0.94, 0.94, 0.92, 0.91, 0.81, 0.83, 0.81, 0.79] before assigning scores. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 'ABCDEFGH' before assigning revs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate (0, len(scores) - 1) before assigning (lo, hi). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "The invariant is scores[lo] >= 0.9 > scores[hi]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "7": "Recheck hi - lo > 1 before every iteration. Identify the update or exit that guarantees termination.",
          "17": "The invariant is revs[hi] == 'E'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute lo + hi and 2 before applying FloorDiv. Track units or tensor dimensions, then write the result beside mid.",
          "9": "Evaluate scores[mid] >= 0.9 before assigning passed. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Enter this branch only if passed is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "13": "Bind lo to the same object as mid. Rebinding one name and changing a shared object have different effects.",
          "15": "Bind hi to the same object as mid. Rebinding one name and changing a shared object have different effects."
        }
      }
    }
  ]
});
