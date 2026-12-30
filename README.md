# ml

A private study site for data science competitions, in English and Indonesian. Every page is behind one login.

All nine phases are done: the login, the 3D home page, the roadmap with saved progress, search, the winners page, 91 lessons (classic models, trees and ensembles, methods without labels, neural networks for tables, text, images, sound, time series, recommendations and networks, preprocessing and validation), twelve practice competitions with charts and a scored submission box, a cleaning desk for text and tables, a page that reads your own CSV in the browser and suggests a split, an experiment lab for seeds, epochs and repeated runs, and the winning playbook: a model picker, a dated competition checklist, a metric guide, six notebook templates, an ensembling lab and timed runs of every practice case against a board of real models.

A redesign in eight phases is done. Phase 1 is done: a light cream look where blue means you can press it, orange means you can change it, and green or red always come with a sign and a word. The reasons and sources are in `docs/design.md`. Phase 2 is done: the roadmap is now a map of ten areas that gives every lesson and practice case a place, Baku the rhino shows your next stop, and each path has a quiz made from its lessons' own questions. `content/map.ts` decides where every stop goes. Phase 3 is done: five lessons (linear regression, logistic regression, ridge, KNN and naive Bayes) open with a story, a picture that changes as you scroll, a small mission and three questions, and keep the expert part under "Go deeper". Their text is in `content/simple`; a lesson without an entry there keeps the old layout. Phase 4 is done: 43 more lessons have the easy first part (validation, trees, features, and the side paths for curves, building blocks, groups, maps and odd points), so 48 of 91 are ready. UMAP got its first simulator, a simplified one in `lib/sim/web.ts`. Phase 5 is done: the last 43 lessons (mixing models, time, ranking, graphs, learning by trying, text, pictures, sound and all neural networks) have the easy first part too, so all 91 are ready. Lessons without a simulator got a small one in `components/sim/minis`; each runs a small, real version of the idea and says where it is only a stand-in. Phase 6 is done: each lesson has five questions of at least three kinds (choose, true or false, put in order, find the mistake, predict the chart), each path ends in a test of ten that is drawn anew each time, and missed questions come back after 1, 3, 7 and 21 days as a review stop on the map. `/review` also shows which topics are strong or weak. The questions are in `content/quiz` (answers are saved by position, so only append), the rules in `lib/quiz.ts`, and `tests/quiz.test.ts` checks every "predict the chart" answer against the recorded experiment. Phase 7 is done: every area of the map hides one stop behind a riddle about its picture (`content/secrets.ts`, rules of the games in `lib/secrets.ts`, tests in `tests/secrets.test.ts`). The home story has one idea per scroll with words fixed to the 3D picture. Practice, Lab, Playbook and Winners each start with "What do I do here?", and `/glossary` lists every hard word (`content/words.ts`). Phase 8 is done: every easy text was read again in both languages, the first stop now teaches rows, columns and the target on a small real table (`components/practice/first-table.tsx`), and `docs/try-out.md` is a ten-minute test for two people.

## Where things come from

- `research/winners`: the study of winning write-ups (match_links, stream_messages, compare, build, usage)
- `research/lessons`: the recorded experiments in every lesson (bench, sweeps, unsupervised, neural, signals, prep; merge adds the transformer runs) and the scikit-learn answers the browser models are tested against (reference)
- `research/lab`: the 62 recorded training setups behind the experiment lab. `tiny_bert.py` trains the small transformer that `transformer.py` needs
- `research/cases`: the made-up practice data (make, more), its charts (profile, charts) and the worked solutions (solve, solve_more)
- `research/cases/rivals.py`: trains the other teams of the timed runs. `research/lab/ensemble.py`: the ten models behind the ensembling lab
- `data/notebooks`: the notebook templates as plain scripts. The site turns them into `.ipynb` files in the chosen language
- `data/cases`: the practice files. `answers.json` holds the hidden test labels. The site never serves them, but this repo is public, so do not open them before you play

## Run it

    npm install
    npm run login:set     # asks for a username and password, saves a hash to .env.local
    npm run dev

## Put the login on Vercel

    npm run login:push    # copies the three values to the linked project and redeploys

Changing the password signs out every device. To do it, run both commands again.

## Checks

    npm run typecheck
    npm run lint
    npm test
    npx vitest run tests/snippets.test.ts && python tests/snippets.py   # runs the code of every lesson; name lessons to run only those
    npx vitest run tests/table.test.ts tests/clean-code.test.ts   # before snippets.py, writes the generated scripts it also runs
    python tests/practice.py       # runs and scores the practice scripts
    python tests/notebooks.py      # runs every notebook template, the transformer on a tiny stand-in model
    npm run build
    bash tests/e2e/run.sh          # browser tests, after a build
