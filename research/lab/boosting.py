"""Every combination of four LightGBM settings, 5 seeds x 5 folds each. Writes content/lab/boosting.json"""
from common import *
import itertools, time, lightgbm as lgb
from concurrent.futures import ProcessPoolExecutor
CHECK = [10, 25, 50, 100, 150, 200, 300, 400, 600]; GRID = dict(rate=[.02, .05, .15], leaves=[4, 8, 31], sample=[1, .6])
X, y = rows()
def one(c):
    rate, leaves, sample = c; make = lambda s: lgb.LGBMClassifier(n_estimators=CHECK[-1], learning_rate=rate, num_leaves=leaves, min_child_samples=20, subsample=sample, subsample_freq=1, colsample_bytree=sample, verbose=-1, n_jobs=2, random_state=s); at = lambda m, Z: np.array([m.predict_proba(Z, num_iteration=k)[:, 1] for k in CHECK]); F, N = X[:3000], X[3000:]
    oof, new, full, tr = np.zeros((SEEDS, len(CHECK), 3000)), np.zeros((SEEDS, len(CHECK), len(N))), np.zeros((SEEDS, len(CHECK), len(N))), np.zeros(len(CHECK)); t = 0
    for s, folds in enumerate(split(y)):
        for a, b in folds: t0 = time.time(); m = make(s).fit(F.iloc[a], y[a]); t += time.time() - t0; oof[s][:, b] = at(m, F.iloc[b]); new[s] += at(m, N) / FOLDS; tr += np.array([roc_auc_score(y[a], p) for p in at(m, F.iloc[a])]) / (SEEDS * FOLDS)
        full[s] = at(make(s).fit(F, y[:3000]), N)
    return "|".join(f"{v:g}" for v in c), summarise(y, oof, tr, new, full) | {"seconds": round(t / 25, 2)}
if __name__ == "__main__":
    with ProcessPoolExecutor(3) as ex: runs = dict(ex.map(one, itertools.product(*GRID.values())))
    (ROOT / "content/lab/boosting.json").write_text(json.dumps(dict(steps=CHECK, grid=GRID, runs=runs), separators=(",", ":")))
    for k, r in runs.items(): m = np.mean(r["cv"], 0); i = int(m.argmax()); print(k, "best at", CHECK[i], m[i].round(4), "new", np.mean(r["new"], 0)[i].round(4), "seed spread", np.ptp([v[i] for v in r["cv"]]).round(4), r["seconds"])
