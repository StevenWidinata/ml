"""Transformer runs for the experiment lab and the text lessons, on the made-up reviews. Usage: python transformer.py grid | labels | cut"""
import os; os.environ["OMP_NUM_THREADS"] = "1"  # one thread per run and several runs at once: twice as fast on models this small
import json, pickle, sys, time
from concurrent.futures import ProcessPoolExecutor
from itertools import repeat
import numpy as np, torch
from common import r4
from tiny_bert import *
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import make_pipeline
torch.set_num_threads(1); OUT = HERE.parents[1] / "content/lab"; A, B, y, yt, size, g, V = data(); saved = torch.load(HERE / "tiny_bert.pt"); assert saved["size"] == size
first = np.array([i for i in range(len(A)) if g[i] not in set(g[:i])])  # leave exact copies out
def start(pre, seed): torch.manual_seed(seed); n = Tiny(size); pre and n.load_state_dict(saved["state"]); return n
X = lambda ids, rows, L, keep="ends": np.array([cut(ids[i], L, keep) for i in rows]); every = range(len(B))


def kept(f, job):
    """Runs f(job) once and keeps the answer in cache/, so a stopped run can go on later."""
    file = HERE / "cache" / f"{f.__name__}-{'-'.join(map(str, job))}.pkl"
    if not file.exists(): file.parent.mkdir(exist_ok=True); v = f(job); t = file.with_suffix(".tmp"); t.write_bytes(pickle.dumps(v)); t.replace(file)
    return pickle.loads(file.read_bytes())
WORKERS = int(os.environ.get("WORKERS", 2))
STEPS, RATES, LENGTHS, SEEDS, K, N = (1, 2, 3, 4, 6, 8), (.0002, .0005, .0015), (16, 32), 5, 3, 1200
def part(job):
    """One seed of one setting: three fold models and one model on all rows."""
    lr, L, pre, s = job; t = time.time(); rows = first[:N]; Z, T, Y = X(A, rows, L), X(B, every, L), y[rows]; C = len(STEPS); oof, new, train = np.zeros((C, N)), np.zeros((C, len(yt))), np.zeros(C)
    for a, b in StratifiedKFold(K, shuffle=True, random_state=100 + s).split(Z, Y):
        for c, (p, q, w) in enumerate(finetune(start(pre, s), Z[a], Y[a], [Z[b], T, Z[a]], STEPS, lr, seed=s)): oof[c, b] = p; new[c] += q / K; train[c] += roc_auc_score(Y[a], w) / K
    return oof, new, np.array([q for q, in finetune(start(pre, s), Z, Y, [T], STEPS, lr, seed=s)]), train, time.time() - t
def grid():
    """Time is that of the fastest seed, because other programs slow the rest down."""
    Y = y[first[:N]]; C = range(len(STEPS)); keys = [(r, L, p) for L in LENGTHS for p in (0, 1) for r in RATES]; runs = {}
    f = lambda Q, u: [r4([roc_auc_score(u, Q[s, c]) for c in C]) for s in range(SEEDS)]; avg = lambda Q, u: [r4([roc_auc_score(u, Q[:n, c].mean(0)) for c in C]) for n in range(1, SEEDS + 1)]
    with ProcessPoolExecutor(WORKERS) as ex:
        done = ex.map(kept, repeat(part), [(*k, s) for k in keys for s in range(SEEDS)])
        for lr, L, pre in keys:
            oof, new, full, train, sec = (np.array(v) for v in zip(*(next(done) for _ in range(SEEDS)))); r = runs[f"{lr:g}|{L}|{pre}"] = dict(cv=f(oof, Y), train=r4(train.mean(0)), new=f(new, yt), full=f(full, yt), cvAvg=avg(oof, Y), newAvg=avg(new, yt), seconds=round(float(sec.min()) / (K + 1), 1)); print(lr, L, pre, np.mean(r["cv"], 0).round(3), np.mean(r["new"], 0).round(3), r["seconds"], flush=True)
    (OUT / "transformer.json").write_text(json.dumps(dict(steps=STEPS, grid=dict(rate=RATES, length=LENGTHS, pretrained=(0, 1)), runs=runs), separators=(",", ":")))


def dots(x, r): return dict(x=list(x), series={k: [round(float(np.mean(v[i])), 4) for i in range(len(x))] for k, v in r.items()}, spread={k: [round(float(np.ptp(v[i])), 4) for i in range(len(x))] for k, v in r.items()})
def labels(x=(100, 300, 1000, 3000), seeds=3):
    import pandas as pd; raw = pd.read_csv(D / "train.csv").text; test = pd.read_csv(D / "test.csv").text; r = {k: [[] for _ in x] for k in ("tfidf", "from-zero", "pretrained")}; T = X(B, every, 64)
    for s in range(seeds):
        rows = np.random.default_rng(s).permutation(first)
        for j, n in enumerate(x):
            i = rows[:n]; r["tfidf"][j].append(roc_auc_score(yt, make_pipeline(TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True), LogisticRegression(C=3, max_iter=1000)).fit(raw[i], y[i]).predict_proba(test)[:, 1]))
            e = max(4, min(20, 6000 // n))
            for k, pre in (("from-zero", 0), ("pretrained", 1)): r[k][j].append(roc_auc_score(yt, finetune(start(pre, s), X(A, i, 64), y[i], [T], [e], 5e-4, seed=s)[0][0]))
        print({k: [np.round(v, 3).tolist() for v in q] for k, q in r.items()}, flush=True)
    return dots(x, r)
def one_cut(job): L, k, s, n = job; i = np.random.default_rng(s).permutation(first)[:n]; return roc_auc_score(yt[LONG], finetune(start(1, s), X(A, i, L, k), y[i], [X(B, LONG, L, k)], [4], 5e-4, seed=s)[0][0])
LONG = np.array([i for i in every if len(B[i]) >= 96])
def cuts(x=(16, 24, 32, 48, 64, 96), seeds=2, n=3000):
    """Scored only on test reviews that are longer than the longest setting. Every setting gets 4 epochs."""
    kinds = ("head", "tail", "ends", "middle"); r = {k: [] for k in kinds}
    with ProcessPoolExecutor(WORKERS) as ex:
        done = ex.map(kept, repeat(one_cut), [(L, k, s, n) for L in x for k in kinds for s in range(seeds)])
        for L in x:
            for k in kinds: r[k].append([next(done) for _ in range(seeds)])
            print(L, {k: np.round(r[k][-1], 3).tolist() for k in kinds}, flush=True)
    return dots(x, r) | dict(rows=len(LONG))
if __name__ == "__main__":
    what = sys.argv[1]
    if what == "grid": grid()
    else: f = HERE / f"text-{what}.json"; f.write_text(json.dumps(dict(labels=labels, cut=cuts)[what](), indent=1))
