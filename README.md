# ml

A private study site for data science competitions, in English and Indonesian. Every page is behind one login.

Phases 1 to 4 of 9 are done: the login, the 3D home page, the roadmap with saved progress, search, the winners page, 24 lessons on classic models, trees and ensembles, and four practice competitions with charts and a scored submission box.

## Where things come from

- `research/winners`: the study of winning write-ups (match_links, stream_messages, compare, build, usage)
- `research/lessons`: the recorded experiments in every lesson (bench, sweeps) and the scikit-learn answers the browser models are tested against (reference)
- `research/cases`: the made-up practice data (make), its charts (profile) and the worked solutions (solve)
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
    npx vitest run tests/snippets.test.ts && python tests/snippets.py   # runs the code of every lesson
    python tests/practice.py       # runs and scores the practice scripts
    npm run build
    bash tests/e2e/run.sh          # browser tests, after a build
