# ml

A private study site for data science competitions, in English and Indonesian. Every page is behind one login.

Phase 1 of 9 is done: the login and the roadmap outline.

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
    node tests/e2e/server.mjs      # then, in another terminal:
    python tests/e2e/login.py
