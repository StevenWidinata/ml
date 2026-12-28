"""Recorded pictures for the simulators of PCA, SVD, NMF, the autoencoder and t-SNE. Digits: UCI, CC BY 4.0. Writes pictures.json"""
import json, os; os.environ["OMP_NUM_THREADS"] = "3"
from pathlib import Path
import numpy as np, torch
from sklearn.datasets import load_digits
from sklearn.decomposition import NMF, PCA, TruncatedSVD
from sklearn.manifold import TSNE
from torch import nn
X, y = load_digits(return_X_y=True); X = X / 16; R = [1, 2, 4, 8, 16, 32]; show = [int(np.flatnonzero(y == d)[7]) for d in (3, 8, 5, 0)]; enc = lambda A: "".join("0123456789abcdefg"[v] for v in np.clip(np.round(A * 16), 0, 16).astype(int).ravel()); out = {"original": [enc(X[i]) for i in show], "ranks": R, "methods": {}}
def ae(k):
    torch.manual_seed(0); T = torch.tensor(X, dtype=torch.float32); f = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, k), nn.Linear(k, 128), nn.ReLU(), nn.Linear(128, 64), nn.Sigmoid()); o = torch.optim.Adam(f.parameters(), 2e-3)
    for _ in range(150):
        for i in torch.randperm(len(T)).split(128): loss = ((f(T[i]) - T[i]) ** 2).mean(); o.zero_grad(); loss.backward(); o.step()
    with torch.no_grad(): return f(T).numpy(), None
def low(make): m = make; Z = m.fit_transform(X); return m.inverse_transform(Z) if not isinstance(m, NMF) else Z @ m.components_, m.components_
for n, f in {"pca": lambda k: low(PCA(k)), "svd": lambda k: low(TruncatedSVD(k, random_state=0)), "nmf": lambda k: low(NMF(k, init="nndsvda", max_iter=500, random_state=0)), "autoencoder": ae}.items():
    rec = []
    for k in R:
        P, C = f(k); e = dict(error=round(float(np.sqrt(((P - X) ** 2).mean())), 4), images=[enc(P[i]) for i in show])
        if C is not None and k == 8: out["methods"].setdefault(n, {})["parts"] = [[round(float(v), 2) for v in c / np.abs(c).max()] for c in C]
        rec.append(e)
    out["methods"].setdefault(n, {})["steps"] = rec; print(n, [e["error"] for e in rec])
i = np.random.default_rng(0).permutation(len(y))[:400]; maps = {}
for p in [2, 5, 15, 30, 60, 120]: Z = TSNE(2, perplexity=p, init="pca", random_state=0).fit_transform(X[i]); Z -= Z.mean(0); Z /= np.abs(Z).max(); maps[str(p)] = [[round(float(a), 3), round(float(b), 3)] for a, b in Z]
Z = PCA(2).fit_transform(X[i]); Z /= np.abs(Z).max(); out["tsne"] = dict(labels=y[i].tolist(), maps=maps, pca=[[round(float(a), 3), round(float(b), 3)] for a, b in Z])
f = Path(__file__).with_name("pictures.json"); f.write_text(json.dumps(out, separators=(",", ":"))); print(f.stat().st_size)
