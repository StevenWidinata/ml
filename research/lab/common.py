"""Rows for the experiment lab: 3,000 loans to train on, 5 folds per seed, and 4,000 loans nobody may touch until the end."""
import os; os.environ.setdefault("OMP_NUM_THREADS", "2")
import json, sys; from pathlib import Path
import numpy as np, pandas as pd
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold
ROOT = Path(__file__).parents[2]; SEEDS, FOLDS = 5, 5
def rows():
    d = pd.read_csv(ROOT / "data/cases/loan/train.csv").drop(columns=["id", "collection_calls"]).sample(frac=1, random_state=7).reset_index(drop=True); y = d.pop("defaulted").to_numpy()
    for c in d.columns[d.isna().any()]: d[c + "_missing"] = d[c].isna().astype(int)
    return pd.get_dummies(d, columns=["job_type"], dtype=float), y
def split(y): return [list(StratifiedKFold(FOLDS, shuffle=True, random_state=100 + s).split(y[:3000], y[:3000])) for s in range(SEEDS)]
r4 = lambda v: [round(float(x), 4) for x in v]
def summarise(y, oof, train, new, full):
    """oof, new and full: seeds x checkpoints x rows of predictions. new averages the five fold models, full is one model on all rows."""
    a = lambda t, p: roc_auc_score(t, p); T, N = y[:3000], y[3000:]; S, C = oof.shape[:2]; avg = lambda P, t: [r4([a(t, P[:k, c].mean(0)) for c in range(C)]) for k in range(1, S + 1)]
    return dict(cv=[r4([a(T, oof[s, c]) for c in range(C)]) for s in range(S)], train=r4(train), new=[r4([a(N, new[s, c]) for c in range(C)]) for s in range(S)], full=[r4([a(N, full[s, c]) for c in range(C)]) for s in range(S)], cvAvg=avg(oof, T), newAvg=avg(new, N))
