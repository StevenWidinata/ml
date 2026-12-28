# ml

A private study site for data science competitions, in English and Indonesian. Every page is behind one login.

Phases 1 to 3 of 9 are done: the login, the 3D home page, the roadmap with saved progress, search, the KNN lesson, and the winners page. Its research can be rerun from `research/winners` (match_links, stream_messages, compare, build).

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
    npm run build
    bash tests/e2e/run.sh          # browser tests, after a build
