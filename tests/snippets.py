"""Runs the code of every lesson. Usage: python tests/snippets.py [slug ...] (after `npx vitest run tests/snippets.test.ts`)."""
import os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
files = sorted([*Path("test-output/snippets").rglob("*.py"), *Path("test-output/starters").rglob("*.py")])
files = [f for f in files if not sys.argv[1:] or f.stem.removeprefix('lesson_') in sys.argv[1:]]
def run(f):
    t = time.time()
    try: r = subprocess.run([sys.executable, f.name], cwd=f.parent, capture_output=True, text=True, encoding="utf8", timeout=400, env=os.environ | {"PYTHONUTF8": "1", "OMP_NUM_THREADS": "2"})
    except subprocess.TimeoutExpired: return f.stem, 1, 400, "", "took longer than 400 seconds"
    return f.stem, r.returncode, time.time() - t, r.stdout, r.stderr
bad = 0
with ThreadPoolExecutor(int(os.environ.get("WORKERS", 4))) as ex:
    for name, code, sec, out, err in ex.map(run, files):
        bad += code != 0
        warn = [x for x in err.splitlines() if "Warning" in x]
        print(f"{'PASS' if not code else 'FAIL'} {name} {sec:.0f}s", (" warnings: " + warn[0][-140:]) if warn else ""); print("   " + "\n   ".join((out if not code else err[-600:]).strip().splitlines()[:16]))
sys.exit(bad > 0)
