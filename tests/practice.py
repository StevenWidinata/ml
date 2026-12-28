"""Runs the starter and solution of each practice case in a scratch folder and scores the file they write. Usage: python tests/practice.py [case ...]"""
import json, os, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.metrics import adjusted_rand_score, average_precision_score, roc_auc_score
root = Path("data/cases"); metric = {"prices": lambda y, p: float(np.sqrt(np.mean((np.log1p(y) - np.log1p(np.maximum(p, 0))) ** 2))), "fraud": average_precision_score, "segments": adjusted_rand_score}
def run(job):
    slug, name = job; d = Path("test-output/practice") / f"{slug}-{name}"; d.mkdir(parents=True, exist_ok=True)
    for f in [x.name for x in (root / slug).glob("*.csv") if x.name != "sample_submission.csv"] + [f"{name}.py"]: shutil.copy(root / slug / f, d)
    t = time.time(); r = subprocess.run([sys.executable, f"{name}.py"], cwd=d, capture_output=True, text=True, encoding="utf8", timeout=300, env=os.environ | {"PYTHONUTF8": "1", "OMP_NUM_THREADS": "3"})
    if r.returncode: return slug, name, r.stderr[-900:], None, 0
    a = json.loads((root / slug / "answers.json").read_text()); s = pd.read_csv(d / "submission.csv"); y, pub, p = np.array(a["y"]), np.array(a["p"]) == 1, s.set_index(s.columns[0]).loc[a["id"]].iloc[:, 0].to_numpy(); m = metric.get(slug, roc_auc_score)
    return slug, name, r.stdout, dict(public=round(float(m(y[pub], p[pub])), 4), private=round(float(m(y[~pub], p[~pub])), 4)), time.time() - t
jobs = [(s, n) for s in (sys.argv[1:] or ["churn", "prices", "loan", "fraud", "segments"]) for n in ("baseline", "solution")]; bad = 0; out = {}
with ThreadPoolExecutor(3) as ex:
    for slug, name, text, score, sec in ex.map(run, jobs): bad += score is None; out.setdefault(slug, {})[name] = score; print(f"{'PASS' if score else 'FAIL'} {slug} {name} {sec:.0f}s {score}\n   " + text.strip().replace("\n", "\n   "))
if not bad: f = Path("research/cases/scripts.json"); f.write_text(json.dumps((json.loads(f.read_text()) if f.exists() else {}) | out, indent=1))
sys.exit(bad > 0)
