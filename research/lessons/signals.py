"""Experiments for the text, picture, sound, time, shop and network lessons, on the practice cases. Writes signals.json. Usage: python signals.py [name ...]"""
import os; os.environ.setdefault("OMP_NUM_THREADS", "2")
import sys, time, warnings; warnings.filterwarnings("ignore")
from pathlib import Path
import numpy as np, pandas as pd
from unsupervised import dots, lines, main
CASES = Path(__file__).parents[1] / "cases"; sys.path.append(str(CASES))
import torch; import solve_more as S; from torch import nn; from more import misspell, picture, SHAPES
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import roc_auc_score as auc
torch.set_num_threads(2); D = S.D
avg = lambda r: {k: [float(np.mean(c)) for c in v] for k, v in r.items()}
def text(): a = S.json.loads((D / "reviews/answers.json").read_text()); return pd.read_csv(D / "reviews/train.csv").drop_duplicates("text").reset_index(drop=True), pd.read_csv(D / "reviews/test.csv"), np.array(a["y"])
LR = lambda: LogisticRegression(C=3, max_iter=1000)


def tfidf():
    """How much do typing mistakes in new reviews hurt? Training text stays as it is."""
    tr, te, y = text(); x = [0, 10, 20, 40, 60]; V = {"words": TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), "characters": TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=3, sublinear_tf=True)}; r = {k: [[] for _ in x] for k in V}
    for k, v in V.items():
        m = LR().fit(v.fit_transform(tr.text), tr.positive)
        for j, p in enumerate(x):
            for s in range(3): g = np.random.default_rng(s); r[k][j].append(auc(y, m.decision_function(v.transform([" ".join(misspell(w, g) if g.random() < p / 100 else w for w in t.split()) for t in te.text]))))
    return lines(x, "misspelled", "reviews", "AUC", avg(r))
def word_vectors():
    """Vectors learned from which words appear near each other, in all reviews and without labels."""
    from sklearn.decomposition import TruncatedSVD
    tr, te, y = text(); al = [S.clean(t).split() for t in list(tr.text) + list(te.text)]; c = CountVectorizer(analyzer=lambda t: t, min_df=5).fit(al); idx = c.vocabulary_; n = len(idx); P = {}
    for t in al:
        w = [idx.get(a, -1) for a in t]
        for i, a in enumerate(w):
            for b in w[max(0, i - 3):i]:
                if a >= 0 and b >= 0: P[a, b] = P.get((a, b), 0) + 1; P[b, a] = P.get((b, a), 0) + 1
    i, j = np.array(list(P)).T; v = np.array(list(P.values()), float); tot = v.sum(); m = np.bincount(i, v, n) + 1; pmi = np.maximum(0, np.log(v * tot / m[i] / m[j] ** .75 / tot ** .25 * 1)); W = TruncatedSVD(60, random_state=0).fit_transform(S.sp.csr_matrix((pmi, (i, j)), (n, n))); W /= np.linalg.norm(W, axis=1, keepdims=True) + 1e-9
    idf = np.log(len(al) / (np.asarray((c.transform(al) > 0).sum(0)).ravel() + 1)); F = np.stack([(W[(k := [idx[a] for a in t if a in idx])] * idf[k, None]).mean(0) if any(a in idx for a in t) else np.zeros(60) for t in al]); A, B = F[:len(tr)], F[len(tr):]; x = [50, 100, 300, 1000, 3000]; r = {k: [[] for _ in x] for k in ("tfidf", "vectors")}
    for s in range(5):
        o = np.random.default_rng(s).permutation(len(tr))
        for q, k in enumerate(x): a = o[:k]; v = TfidfVectorizer(sublinear_tf=True); r["tfidf"][q].append(auc(y, LR().fit(v.fit_transform(tr.text[a]), tr.positive[a]).decision_function(v.transform(te.text)))); sd = A[a].std(0) + 1e-6; r["vectors"][q].append(auc(y, LogisticRegression(C=.05, max_iter=1000).fit(A[a] / sd, tr.positive[a]).decision_function(B / sd)))
    return lines(x, "labels", "reviews", "AUC", avg(r))
class GRU(nn.Module):
    def __init__(s, n, d=48): super().__init__(); s.e = nn.Embedding(n, d, padding_idx=0); s.g = nn.GRU(d, d, batch_first=True, bidirectional=True); s.d = nn.Dropout(.3); s.o = nn.Linear(4 * d, 1)
    def forward(s, x): h, _ = s.g(s.d(s.e(x))); h = h * (x != 0)[..., None]; return s.o(s.d(torch.cat([h.max(1)[0], h.sum(1) / (x != 0).sum(1, keepdim=True)], 1)))[:, 0]
def rnn():
    tr, te, y = text(); A, B = [t.map(S.clean).map(lambda t: S.re.findall(r"[a-z0-9$]+|[.!?|]", S.ends(t))) for t in (tr.text, te.text)]; c = S.re and CountVectorizer(analyzer=lambda t: t, min_df=3).fit(A); V = {w: i + 2 for w, i in c.vocabulary_.items()}; enc = lambda Q: torch.tensor([([V.get(w, 1) for w in t] + [0] * 80)[:80] for t in Q]); X, Z, Y = enc(A), enc(B), torch.tensor(tr.positive.to_numpy(np.float32)); r = {"one-word": [], "word-pairs": [], "gru": []}
    for s in range(3):
        o = np.random.default_rng(s).permutation(len(tr))[:3500]
        for k, g in (("one-word", (1, 1)), ("word-pairs", (1, 2))): v = TfidfVectorizer(ngram_range=g, min_df=2, sublinear_tf=True); a = A.map(" ".join); r[k].append(auc(y, LR().fit(v.fit_transform(a[o]), tr.positive[o]).decision_function(v.transform(B.map(" ".join)))))
        torch.manual_seed(s); net = GRU(len(V) + 2); opt = torch.optim.AdamW(net.parameters(), 2e-3, weight_decay=.01); o = torch.tensor(o)
        for e in range(6):
            net.train()
            for b in o[torch.randperm(len(o))].split(64): loss = nn.functional.binary_cross_entropy_with_logits(net(X[b]), Y[b]); opt.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step()
        net.eval()
        with torch.no_grad(): r["gru"].append(auc(y, net(Z).numpy()))
    return dots("reviews", "AUC", r)


def shapes(): d = pd.read_csv(D / "images/train.csv"); a = S.json.loads((D / "images/answers.json").read_text()); t = pd.read_csv(D / "images/test.csv"); f = lambda q: S.level(q.filter(regex=r"^p\d").to_numpy(np.float32).reshape(-1, 1, 16, 16)); code = {k: i for i, k in enumerate(SHAPES)}; return f(d), d["shape"].map(code).to_numpy(), f(t), np.array([code[k] for k in a["y"]])
def fit(make, X, y, T, yt, epochs, seed): return float((S.fit_net(make, X, y, T, epochs, S.turn, seed).argmax(1) == yt).mean())
def cnn():
    X, y, T, yt = shapes(); x = [100, 300, 1000, 3000]; r = {k: [[] for _ in x] for k in ("lightgbm", "mlp", "cnn")}; dense = lambda: nn.Sequential(nn.Flatten(), nn.Linear(256, 256), nn.ReLU(), nn.Dropout(.2), nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 5))
    for s in range(3):
        o = np.random.default_rng(s).permutation(len(X))
        for j, n in enumerate(x):
            i = o[:n]; e = int(min(40, 24000 // n)); r["cnn"][j].append(fit(S.small, X[i], y[i], T, yt, e, s)); r["mlp"][j].append(fit(dense, X[i], y[i], T, yt, e, s))
            r["lightgbm"][j].append(float((S.lgb.LGBMClassifier(n_estimators=80, num_leaves=15, colsample_bytree=.3, min_child_samples=5, random_state=s, **(S.LG | dict(n_jobs=2))).fit(X[i].reshape(n, -1), y[i]).predict(T.reshape(len(T), -1)) == yt).mean()))
    return lines(x, "pictures", "shapes", "Accuracy", avg(r))
class Deep(nn.Module):
    def __init__(s, depth, skip, w=16): super().__init__(); s.a = S.block(1, w); s.skip = skip; s.b = nn.ModuleList([nn.Sequential(S.block(w, w), nn.Conv2d(w, w, 3, padding=1, bias=False), nn.BatchNorm2d(w)) for _ in range((depth - 2) // 2)]); s.o = nn.Linear(w, 5)
    def forward(s, x):
        x = s.a(x)
        for i, b in enumerate(s.b):
            x = torch.relu(b(x) + x if s.skip else b(x))
            if i in (len(s.b) // 3, 2 * len(s.b) // 3): x = nn.functional.max_pool2d(x, 2)
        return s.o(x.mean((2, 3)))
def resnet():
    X, y, T, yt = shapes(); x = [8, 14, 26, 50]; r = {k: [[] for _ in x] for k in ("plain", "skip")}
    for s in range(2):
        o = np.random.default_rng(s).permutation(len(X))[:1500]
        for j, d in enumerate(x):
            for k in r: r[k][j].append(fit(lambda: Deep(d, k == "skip"), X[o], y[o], T, yt, 12, s))
    return lines(x, "layers", "shapes", "Accuracy", avg(r))
def separable():
    """Same shape of network, with every 3x3 filter split into one filter per channel and a 1x1 mix."""
    X, y, T, yt = shapes(); thin = lambda i, o: nn.Sequential(nn.Conv2d(i, i, 3, padding=1, groups=i, bias=False), nn.Conv2d(i, o, 1, bias=False), nn.BatchNorm2d(o), nn.ReLU())
    def net(kind, w):
        L, i = [S.block(1, w)], w
        for c in (w, 2 * w, 4 * w): f = S.block if kind == "normal" else thin; L += [f(i, c), f(c, c), nn.MaxPool2d(2)]; i = c
        return nn.Sequential(*L, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(i, 5))
    r, size = {}, {}
    for name, kind, w in (("normal-small", "normal", 6), ("separable", "thin", 16), ("normal-large", "normal", 16)):
        size[name] = sum(p.numel() for p in net(kind, w).parameters()); r[name] = [fit(lambda: net(kind, w), X[:2000], y[:2000], T, yt, 14, s) for s in range(3)]
    return dots("shapes", "Accuracy", r) | dict(size=size)
class ViT(nn.Module):
    def __init__(s, d=64, p=4): super().__init__(); s.a = nn.Conv2d(1, d, p, p); s.p = nn.Parameter(torch.randn(1, (16 // p) ** 2, d) * .02); s.b = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 128, .1, "gelu", batch_first=True, norm_first=True), 3, enable_nested_tensor=False); s.o = nn.Sequential(nn.LayerNorm(d), nn.Linear(d, 5))
    def forward(s, x): return s.o(s.b(s.a(x).flatten(2).transpose(1, 2) + s.p).mean(1))
def vit():
    X, y, T, yt = shapes(); g = np.random.default_rng(77); k = g.choice(5, 9000); M = S.level(np.stack([picture(g, SHAPES[j]) for j in k]).astype(np.float32).reshape(-1, 1, 16, 16)); X, y = np.concatenate([X, M]), np.r_[y, k]; x = [300, 1000, 3000, 12000]; r = {q: [[] for _ in x] for q in ("vit", "cnn")}
    for s in range(2):
        o = np.random.default_rng(s).permutation(len(X))
        for j, n in enumerate(x): i = o[:n]; e = int(np.clip(30000 // n, 5, 50)); r["vit"][j].append(fit(ViT, X[i], y[i], T, yt, e, s)); r["cnn"][j].append(fit(S.small, X[i], y[i], T, yt, e, s))
    return lines(x, "pictures", "shapes", "Accuracy", avg(r))
class UNet(nn.Module):
    def __init__(s, skip, w=12): super().__init__(); s.k = skip; s.a, s.b, s.c = S.block(1, w), S.block(w, 2 * w), S.block(2 * w, 4 * w); s.d, s.e = S.block(4 * w + 2 * w * skip, 2 * w), S.block(2 * w + w * skip, w); s.o = nn.Conv2d(w, 1, 1); s.u = nn.Upsample(scale_factor=2)
    def forward(s, x): a = s.a(x); b = s.b(nn.functional.max_pool2d(a, 2)); c = s.u(s.c(nn.functional.max_pool2d(b, 2))); d = s.u(s.d(torch.cat([c, b], 1) if s.k else c)); return s.o(s.e(torch.cat([d, a], 1) if s.k else d))
def unet():
    """Mark the pixels of the shape. Score: overlap divided by union."""
    from scipy.ndimage import gaussian_filter; g = np.random.default_rng(5); y_, x_ = np.mgrid[:32, :32]; I, M = [], []
    for _ in range(1600):
        m = np.zeros((32, 32), bool)
        for _ in range(g.integers(2, 5)): cx, cy = g.uniform(4, 28, 2); a, b = g.uniform(1.2, 5, 2); t = g.uniform(0, np.pi); u, v = (x_ - cx) * np.cos(t) + (y_ - cy) * np.sin(t), -(x_ - cx) * np.sin(t) + (y_ - cy) * np.cos(t); m |= (u / a) ** 2 + (v / b) ** 2 < 1
        I.append(gaussian_filter(m * g.uniform(.5, 1), .6) + gaussian_filter(g.normal(0, 1, (32, 32)), 4) * 2 + g.normal(0, .22, (32, 32))); M.append(m)
    I, M = torch.tensor(np.stack(I), dtype=torch.float32)[:, None], torch.tensor(np.stack(M), dtype=torch.float32)[:, None]; r = {"no-skips": [], "unet": []}
    for s in range(3):
        for k in r:
            torch.manual_seed(s); n = UNet(k == "unet"); o = torch.optim.AdamW(n.parameters(), 3e-3)
            for e in range(12):
                n.train()
                for i in torch.randperm(1200).split(32): p = torch.sigmoid(n(I[i])); loss = nn.functional.binary_cross_entropy(p, M[i]) + 1 - (2 * (p * M[i]).sum() + 1) / (p.sum() + M[i].sum() + 1); o.zero_grad(); loss.backward(); o.step()
            n.eval()
            with torch.no_grad(): p = n(I[1200:]) > 0; q = M[1200:] > 0; r[k].append(float(((p & q).sum((1, 2, 3)) / (p | q).sum((1, 2, 3))).mean()))
    return dots("blobs-masks", "Overlap", r)


def series(): d = pd.read_csv(D / "sales/train.csv", parse_dates=["date"]); g = lambda c: d.pivot_table(index="date", columns=["store", "item"], values=c); return np.log1p(g("sales")).to_numpy(), g("promo").to_numpy(), g("holiday").to_numpy()
def smooth(y, a, b, c, h=28, m=7):
    """Holt-Winters on logs: a level, a damped trend and one correction per weekday."""
    l, t, s = y[:56].mean(0), np.zeros(y.shape[1]), y[:56].reshape(8, 7, -1).mean(0) - y[:56].mean(0); s = s.copy()
    for i, v in enumerate(y): p = l; k = i % m; l = a * (v - s[k]) + (1 - a) * (l + .97 * t); t = b * (l - p) + (1 - b) * .97 * t; s[k] = c * (v - l) + (1 - c) * s[k]
    return np.stack([l + t * sum(.97 ** q for q in range(1, j + 2)) + s[(len(y) + j) % m] for j in range(h)])
def autoreg(y, X, F, p=(1, 2, 3, 4, 5, 6, 7, 14, 21, 28), h=28):
    """An AR model with known promotions and holidays. Each series gets its own weights, and forecasts feed later forecasts."""
    out = []
    for j in range(y.shape[1]):
        v = y[:, j]; k = max(p); A = np.c_[np.stack([v[k - q:len(v) - q] for q in p], 1), np.stack([x[k:, j] for x in X], 1)]; m = Ridge(3).fit(A, v[k:]); w = list(v)
        for t in range(h): w.append(float(m.predict([[*[w[-q] for q in p], *[f[t, j] for f in F]]])[0]))
        out.append(w[-h:])
    return np.array(out).T
def fourier(n, start, X, k=4): t = np.arange(start, start + n); d = np.eye(7)[t % 7]; yr = np.concatenate([[np.sin(2 * np.pi * i * t / 365.25), np.cos(2 * np.pi * i * t / 365.25)] for i in range(1, k + 1)]).T; return np.c_[t / 365, np.maximum(0, t - 240) / 365, np.maximum(0, t - 480) / 365, d, yr, X]
def forecast():
    """Error by week ahead, over 48 series and four hidden months."""
    y, p, hol = series(); n = len(y); r = {k: [[] for _ in range(4)] for k in ("last-week", "smoothing", "autoregression", "trend-season", "lag-boosting")}
    al = pd.read_csv(D / "sales/train.csv", parse_dates=["date"]).sort_values(["store", "item", "date"]).reset_index(drop=True); al["t"] = (al.date - al.date.min()).dt.days; ly = np.log1p(al.sales); g = ly.groupby([al.store, al["item"]]); X = al[["promo", "holiday"]].copy(); X["dow"] = al.date.dt.dayofweek; X["store"], X["item"] = al.store.astype("category"), al["item"].astype("category")
    for k in (28, 35): X[f"l{k}"] = g.shift(k)
    for w in (7, 28, 56): X[f"m{w}"] = g.transform(lambda v: v.shift(28).rolling(w).mean())
    for back in (4, 3, 2, 1):
        c = n - 28 * back; a, f = slice(0, c), slice(c, c + 28); P = {"last-week": np.tile(y[c - 7:c], (4, 1)), "smoothing": smooth(y[a], .15, .02, .1), "autoregression": autoreg(y[a], [p[a], hol[a]], [p[f], hol[f]])}
        P["trend-season"] = np.stack([Ridge(1).fit(fourier(c, 0, np.c_[p[a, j], hol[a, j]]), y[a, j]).predict(fourier(28, c, np.c_[p[f, j], hol[f, j]])) for j in range(48)], 1)
        i, q = al.index[(al.t < c) & (al.t > 84)], al.index[(al.t >= c) & (al.t < c + 28)]; m = np.mean([S.lgb.LGBMRegressor(n_estimators=300, num_leaves=15, min_child_samples=40, colsample_bytree=.8, random_state=s, **(S.LG | dict(n_jobs=2))).fit(X.loc[i], ly[i] - X.m28[i]).predict(X.loc[q]) for s in range(2)], 0) + X.m28[q]; P["lag-boosting"] = m.to_numpy().reshape(48, 28).T
        for k, v in P.items():
            for w in range(4): r[k][w].append(float(np.sqrt(np.mean((v[7 * w:7 * w + 7] - y[f][7 * w:7 * w + 7]) ** 2))))
    return lines([1, 2, 3, 4], "weeks", "sales", "RMSE of log sales", avg(r))
def smoothing_rate():
    y, p, hol = series(); n = len(y); x = [.01, .03, .05, .1, .2, .4, .7]; return lines(x, "alpha", "sales", "RMSE of log sales", {"smoothing": [float(np.mean([np.sqrt(np.mean((smooth(y[:n - 28 * b], a, .02, .1) - y[n - 28 * b:n - 28 * b + 28]) ** 2)) for b in (1, 2, 3, 4, 5, 6)])) for a in x], "last-week": [float(np.mean([np.sqrt(np.mean((np.tile(y[n - 28 * b - 7:n - 28 * b], (4, 1)) - y[n - 28 * b:n - 28 * b + 28]) ** 2)) for b in (1, 2, 3, 4, 5, 6)]))] * len(x)})
def lag_leak():
    """The same model with yesterday's sales as a column. Checked the wrong way, and as it would really run."""
    al = pd.read_csv(D / "sales/train.csv", parse_dates=["date"]).sort_values(["store", "item", "date"]).reset_index(drop=True); al["t"] = (al.date - al.date.min()).dt.days; ly = np.log1p(al.sales); g = ly.groupby([al.store, al["item"]]); X = al[["promo", "holiday"]].copy(); X["dow"] = al.date.dt.dayofweek; X["store"], X["item"] = al.store.astype("category"), al["item"].astype("category"); r = {"promised": [], "delivered": [], "safe": []}
    A = X.assign(l1=g.shift(1), l7=g.shift(7), m7=g.transform(lambda v: v.shift(1).rolling(7).mean())); B = X.assign(l28=g.shift(28), l35=g.shift(35), m7=g.transform(lambda v: v.shift(28).rolling(7).mean()), m28=g.transform(lambda v: v.shift(28).rolling(28).mean()))
    for back in (4, 3, 2, 1):
        c = al.t.max() + 1 - 28 * back; i, q = al.index[(al.t < c) & (al.t > 60)], al.index[(al.t >= c) & (al.t < c + 28)]; f = lambda Z: S.lgb.LGBMRegressor(n_estimators=300, num_leaves=15, min_child_samples=40, **(S.LG | dict(n_jobs=2))).fit(Z.loc[i], ly[i]); e = lambda v: float(np.sqrt(np.mean((v - ly[q]) ** 2))); m = f(A); r["promised"].append(e(m.predict(A.loc[q]))); r["safe"].append(e(f(B).predict(B.loc[q]))); Z = A.loc[q].copy(); last = al.index[al.t == c - 1]
        for col in ("l1", "m7"): Z[col] = np.repeat((ly[last] if col == "l1" else np.array([ly[k - 6:k + 1].mean() for k in last])), 28).astype(float) if col == "m7" else np.repeat(ly[last].to_numpy(), 28)
        Z["l7"] = np.concatenate([np.tile(ly[k - 6:k + 1].to_numpy(), 4) for k in last]); r["delivered"].append(e(m.predict(Z)))
    return dots("sales", "RMSE of log sales", r)


def bought():
    d = pd.read_csv(D / "shop/purchases.csv"); it = pd.read_csv(D / "shop/items.csv"); names = it["item"].to_numpy(); d["i"] = d["item"].map({k: i for i, k in enumerate(names)}); return d, it, names
def factors():
    from sklearn.decomposition import NMF; d, it, names = bought(); x = [1, 2, 4, 8, 16, 32, 64]; r = {k: [[] for _ in x] for k in ("factors", "popular")}
    for day in (92, 99, 106):
        h, w = d[d.day < day], d[(d.day >= day) & (d.day < day + 14)].groupby("customer")["i"].apply(lambda v: " ".join(names[pd.unique(v)])); M = np.zeros((3000, 400)); np.add.at(M, (h.customer, h["i"]), 1); top = lambda s: [" ".join(names[q]) for q in np.argsort(-s[w.index], 1, kind="stable")[:, :10]]; pop = S.ap10(w, top(np.tile(M.sum(0), (3000, 1))))
        for j, k in enumerate(x): f = NMF(k, init="nndsvda", max_iter=120, random_state=0); r["factors"][j].append(S.ap10(w, top(f.fit_transform(np.log1p(M)) @ f.components_))); r["popular"][j].append(pop)
    return lines(x, "factors", "shop", "MAP@10", avg(r))
def candidates():
    """How many of the true purchases are among the candidates, and what the ranker makes of them."""
    d, it, names = bought(); cat = it.category.str[1:].astype(int).to_numpy(); x = [10, 20, 40, 80, 160]; r = {k: [[] for _ in x] for k in ("reachable", "ranker")}
    def signals(h, now): M = np.zeros((3000, 400)); np.add.at(M, (h.customer, h["i"]), 1); hot = np.bincount(h["i"], np.exp(-(now - h.day) / 14), minlength=400); c = np.zeros((3000, 8)); np.add.at(c, (h.customer, cat[h["i"]]), 1); sh = ((c + .3) / (c + .3).sum(1, keepdims=True))[:, cat]; B = (M > 0) * 1.; co = B.T @ B; np.fill_diagonal(co, 0); z = M.sum(0) + 5; co /= np.sqrt(np.outer(z, z)); l = np.zeros((3000, 400)); t = h.groupby("customer").tail(3); l[t.customer, t["i"]] = 1; return [np.tile(hot, (3000, 1)), sh, sh * hot, M, l, l @ co, M @ co, np.tile(np.clip(now - it.first_day.to_numpy(), 0, 200), (3000, 1))]
    for day in (99, 106):
        def make(at, k): h = d[d.day < at]; s = signals(h, at); q = np.argsort(-(s[2] / s[2].max() + s[4] + s[5] / s[5].max()), 1)[:, :k]; w = d[(d.day >= at) & (d.day < at + 14)]; T = np.zeros((3000, 400), bool); T[w.customer, w["i"]] = True; u = np.unique(w.customer); a, b = np.repeat(u, k), q[u].ravel(); return a, b, np.stack([v[a, b] for v in s], 1), T, u
        for j, k in enumerate(x):
            a, b, X, T, u = make(day - 14, k); m = S.lgb.LGBMRanker(n_estimators=120, num_leaves=15, min_child_samples=50, random_state=0, **(S.LG | dict(n_jobs=2))).fit(X, T[a, b].astype(int), group=np.full(len(u), k)); a, b, X, T, u = make(day, k); s = np.full((3000, 400), -np.inf); s[a, b] = m.predict(X); o = np.argsort(-s, 1)[:, :10]; hit = np.take_along_axis(T, o, 1)[u]; r["ranker"][j].append(float(np.mean((hit * hit.cumsum(1) / np.arange(1, 11)).sum(1) / np.minimum(10, T[u].sum(1))))); r["reachable"][j].append(float(T[a, b].sum() / T[u].sum()))
    return lines(x, "candidates", "shop", "Share or MAP@10", avg(r))


def graph():
    """Layers mix a paper with papers further away. 0 layers sees only its own words."""
    sp = S.sp; tr = pd.read_csv(D / "network/train.csv"); te = pd.read_csv(D / "network/test.csv"); a = S.json.loads((D / "network/answers.json").read_text()); al = pd.concat([tr, te]).sort_values("paper"); n = len(al); nm = sorted(tr.field.unique()); y = np.zeros(n, int); y[tr.paper] = [nm.index(f) for f in tr.field]; y[a["id"]] = [nm.index(f) for f in a["y"]]; e = pd.read_csv(D / "network/links.csv").to_numpy(); A = sp.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)) + sp.eye(n); q = np.asarray(A.sum(1)).ravel() ** -.5; C = (sp.diags(q) @ A @ sp.diags(q)).tocoo(); P = torch.sparse_coo_tensor(np.stack([C.row, C.col]), C.data, (n, n)).float().coalesce(); Z = al.filter(like="word_").to_numpy(); Z = torch.tensor((Z - Z.mean(0)) / Z.std(0), dtype=torch.float32); t, u = torch.tensor(tr.paper.to_numpy()), np.array(a["id"]); Y = torch.tensor(y); x = [0, 1, 2, 3, 5, 8, 12]; r = {"gcn": [[] for _ in x]}
    class Net(nn.Module):
        def __init__(s, L): super().__init__(); s.f = nn.ModuleList([nn.Linear(12 if i == 0 else 48, 48 if i < max(L, 1) - 1 else 4) for i in range(max(L, 1))]); s.L = L; s.d = nn.Dropout(.4)
        def forward(s, h):
            for i, f in enumerate(s.f): h = f(s.d(h)); h = P @ h if s.L else h; h = torch.relu(h) if i < len(s.f) - 1 else h
            return h
    for s in range(5):
        for j, L in enumerate(x):
            torch.manual_seed(s); g = Net(L); o = torch.optim.Adam(g.parameters(), .01, weight_decay=5e-4)
            for _ in range(200): g.train(); loss = nn.functional.cross_entropy(g(Z)[t], Y[t]); o.zero_grad(); loss.backward(); o.step()
            r["gcn"][j].append(float((g.eval()(Z).argmax(1).numpy()[u] == y[u]).mean()))
    return lines(x, "layers", "network", "Accuracy", avg(r))
ALL = [tfidf, word_vectors, rnn, cnn, resnet, separable, vit, unet, forecast, smoothing_rate, lag_leak, factors, candidates, graph]
def go(n): t = time.time(); return n, globals()[n](), round(time.time() - t)
if __name__ == "__main__": main(ALL, "signals.json", go)
