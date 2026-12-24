# Orbit · AI/ML Engineering Masterbook

[Open the book](https://23f2003236.github.io/Orbit-AI-ML-Engineering/)

Orbit runs as a static site. GitHub Pages publishes the root of main. No dependencies or build step are required to read the book.

## V5 study tools

Each lesson includes a line reconstruction, scratchpad and self-assessment. Numeric cases are shared by chapter. The first exercise compares text with outer whitespace trimmed. Python walkthroughs use generated notes for selected statements. Use Export JSON before switching sites. Version 5 reads V2–V4 progress and leaves old backups intact.

## Orbit tutor

Local mode ranks lesson text in the browser. On GitHub Pages and the production Worker the optional AI checkbox sends the question, previous AI question and lesson ID to Cloudflare. The Worker resolves the lesson context and sends it to NVIDIA. The app keeps chat in memory only. Avoid sensitive input. Failures fall back to labeled book excerpts.

Cloudflare Workers Builds uses the repository root and `npx wrangler deploy`. The custom build copies index.html, assets, content, css and js into dist. Configure NVIDIA_API_KEY as a runtime Secret in production Worker settings. Never put keys in the source or build variables. Change the GitHub origin and Worker URL together in worker/index.mjs and js/tutor.js when forking. A missing secret disables remote inference.

Run `node --test tools/tutor.test.mjs`, `python tools/workshop-check.py` (Edge and Playwright), and `npx wrangler deploy --dry-run`. These tests simulate NVIDIA responses. Per-location request limits are approximate. The public endpoint requires a provider quota and monitoring before scaling. Add authenticated access and a global spending cap for paid usage.

## Local preview

Open index.html directly with the full project folder available. For HTTP testing, run `python -m http.server 8000 --bind 127.0.0.1` in the repository root and visit http://127.0.0.1:8000/. Progress is local to the browser, origin and path.

## Project layout

| Path | Responsibility |
| --- | --- |
| index.html | Page shell and ordered deferred scripts |
| css/ | Layout, fonts, brand icons, reader, math, practice and responsive overrides |
| assets/ | Logos, cover, fonts, vendored KaTeX and downloadable practice ZIPs |
| content/curriculum.js | Levels, navigation labels and chapter order |
| content/level-0/ through content/level-8/ | One file per chapter, with lesson blocks, definitions, quizzes, labs and associated level project |
| content/ | Shared study plan, interviews, credits and QueueWise model data |
| js/catalog.js | Assembles the lookup tables used by the reader, search and practice tools |
| js/ | Feature scripts for navigation, rendering, quizzes, projects, motion and saved progress |
| tools/check.mjs | Node validation and chapter index maintenance |

## Editing chapters

1. Open the chapter file, for example `content/level-1/python.js`. Keep the chapter ID and existing lesson positions stable. The URL and saved progress use both. The last lesson is the chapter lab.
2. For a new chapter, put a matching file in the level folder, call registerChapter once, and insert its ID in chapterOrder. Run `node tools/check.mjs --write` to refresh the script list and page totals. Check links if you move existing lessons.
3. Run `node tools/check.mjs` with Node 20 or later. It checks chapter registration, lesson references, quizzes, scripts, local assets and the generated index section. Preview the edited lesson, try search and test the lab download before pushing.

Scripts use relative URLs and share an ordered classic-script environment so the same folder works from disk and from a project subpath. Keep new application scripts before js/main.js and after their dependencies. Keep the stylesheet order intact when changing the theme.

## Orbit V5 field projects

Read the [field kit guide](field/README.md) and [three-service runbook](field/RUNBOOK.md). The browser reader runs on Pages. The API, local model adapters, protocol demos and disposable data stores run on the student's computer.

- [Evidence service](content/level-8/desk.js) covers publishing, retrieval comparisons and revocation.
- [Support agent](content/level-8/operator.js) covers approval, replay and verifiable side effects.
- [Streaming gateway](content/level-8/relay.js) covers incremental output, budgets, fallback and disconnection.
- [Release engineering](content/level-8/ship.js) includes an offline CPU adaptation experiment and a blue/green rehearsal.

After editing the field project, update related chapter examples and run `python tools/pack.py` followed by `python tools/pack.py --check`. The published ZIP is built from an allowlist of source, configuration and synthetic data. Keep keys, databases and private fixtures outside this tree. The repository workflow checks the catalog, kit, tests, decision thresholds and rollback rehearsal. Pages still publishes from main. Check the workflow before merging further releases.

Progress uses a versioned browser key. V4 reads V3 or V2 on the same path the first time, preserving the older keys. Use Reading settings to transfer a JSON backup between browser profiles or renamed files.
