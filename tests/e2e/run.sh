#!/usr/bin/env bash
# Builds are not included: run "npm run build" first.
cd "$(dirname "$0")/../.." && mkdir -p test-output
node tests/e2e/server.mjs > test-output/server.log 2>&1 & server=$!
trap 'kill $server' EXIT
for _ in $(seq 40); do curl -s -o /dev/null localhost:3210/login && break; sleep .25; done
# Login first: its timing checks fail when the 3D pages keep the processor busy.
timeout 80 python tests/e2e/login.py > test-output/login.txt 2>&1; login=$?
timeout 420 python tests/e2e/app.py > test-output/app.txt 2>&1; app=$?
cut -c1-400 test-output/login.txt test-output/app.txt | grep -v "^  File"
exit $((login + app))
