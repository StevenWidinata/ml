"""Worked solutions for the cases in more.py, scored like solve.py. Usage: python solve_more.py [case ...]"""
import os; os.environ["OMP_NUM_THREADS"] = "3"
import json, re, sys, warnings; warnings.filterwarnings("ignore")
sys.path.append(sys.path.pop(0))  # profile.py here shares its name with a standard module that torch imports
import lightgbm as lgb, numpy as np, pandas as pd, scipy.sparse as sp, torch
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.model_selection import GroupKFold, StratifiedKFold
from sklearn.pipeline import make_pipeline, make_union
from sklearn.preprocessing import StandardScaler
from torch import nn
from solve import D, Path, folds, load
torch.set_num_threads(3); LG = dict(learning_rate=.05, verbose=-1, n_jobs=3)
def answers(s): a = json.loads((D / s / "answers.json").read_text()); return np.array(a["y"]), np.array(a["p"]) == 1
def put(s, steps, f):
    y, pub = answers(s); out = [dict(key=k, cv=None if cv is None else round(float(cv), 4), public=round(float(f(y[pub], p[pub])), 4), private=round(float(f(y[~pub], p[~pub])), 4)) for k, cv, p in steps]
    for o in out: print(s, o)
    return out


def clean(t):
    t = re.sub(r"<[^>]+>", " ", t); t = re.sub(r"https?://\S+", " ", t).lower(); return re.sub(r"\s+", " ", t).strip()
def ends(t, n=25): w = t.split(); return t if len(w) <= 2 * n else " ".join(w[:n] + ["|"] + w[-n:])
def reviews():
    tr, te, *_ = load("reviews"); y = tr.positive.to_numpy(); S = [("constant", .5, np.zeros(len(te)))]; groups = tr.text.factorize()[0]; sp5 = list(GroupKFold(5).split(tr, y, groups))
    word = lambda: TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True); char = lambda: TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=3, sublinear_tf=True)
    def go(key, v, A, B, C=3):
        o, p = folds(lambda s: make_pipeline(v(), LogisticRegression(C=C, max_iter=2000)), pd.Series(A), pd.Series(B), y, split=sp5); S.append((key, roc_auc_score(y, o), p)); return o, p
    go("words", word, tr.text, te.text); A, B = tr.text.map(clean), te.text.map(clean); go("clean", word, A, B)
    c = go("characters", char, A, B); E, F = A.map(ends), B.map(ends); e = go("ends", char, E, F)
    both = lambda: make_union(word(), char()); o = go("ends-both", both, E, F)
    # Mark whether a word stands in the first or last sentence, and glue a negation to the next word.
    def places(t):
        s = [q for q in re.split(r"(?<=[.!?])\s*", t) if q]; tag = lambda q, m: " ".join(m + w for w in re.sub(r"\b(not|tidak|gk|bisa bilang|call)\b[^.]*?(\w+)[.!?]*$", r"\1 not_\2", q).split()); return " ".join([tag(s[0], "first_"), tag(s[-1], "last_")] + [tag(q, "") for q in s[1:-1]]) if len(s) > 1 else tag(t, "first_")
    P, Q = A.map(places), B.map(places); w = go("places", lambda: TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, token_pattern=r"\S+"), P, Q)
    z = lambda v: np.log(np.clip(v, 1e-6, 1 - 1e-6) / (1 - np.clip(v, 1e-6, 1 - 1e-6))); S.append(("blend", roc_auc_score(y, z(w[0]) + z(o[0])), z(w[1]) + z(o[1]))); return put("reviews", S, roc_auc_score)


def sales():
    tr, te, *_ = load("sales"); f = lambda y, p: float(np.sqrt(np.mean((np.log1p(np.maximum(p, 0)) - np.log1p(y)) ** 2))); al = pd.concat([tr, te]).reset_index(drop=True); al["date"] = pd.to_datetime(al.date); al["t"] = (al.date - al.date.min()).dt.days; al["dow"] = al.date.dt.dayofweek; end = al.t[len(tr) - 1] + 1; key = ["store", "item"]; S = []
    cuts = [end - 28 * i for i in (3, 2, 1)]  # three 28-day exams in the past
    def score(predict):
        r = [f(al.sales[(al.t >= c) & (al.t < c + 28)].to_numpy(), predict(al[al.t < c], al[(al.t >= c) & (al.t < c + 28)])) for c in cuts]; return np.mean(r), predict(al[al.t < end], al[al.t >= end])
    S.append(("last-week", *score(lambda a, b: b[key + ["dow"]].merge(a[a.t >= a.t.max() - 6][key + ["dow", "sales"]], how="left").sales.to_numpy())))
    S.append(("weekday-average", *score(lambda a, b: b[key + ["dow"]].merge(a[a.t > a.t.max() - 56].groupby(key + ["dow"]).sales.median().reset_index(), how="left").sales.to_numpy())))
    al["ly"] = np.log1p(al.sales); g = al.groupby(key); X = al[["promo", "holiday", "dow"]].copy(); X["store"], X["item"] = al.store.astype("category"), al["item"].astype("category"); X["day"], X["month"], X["doy"] = al.date.dt.day, al.date.dt.month, al.date.dt.dayofyear
    cols0 = list(X)
    def model(cols, seeds=1, trend=False, P={}):
        def predict(a, b):
            use = a.index[a.t > 80] if any("lag" in c or "mean" in c for c in cols) else a.index; base = (lambda i: X.loc[i, "mean28"].fillna(X["mean28"].mean())) if trend else (lambda i: 0); y = al.ly[use] - base(use)
            return np.expm1(np.mean([lgb.LGBMRegressor(**(LG | dict(n_estimators=300, num_leaves=15, min_child_samples=40, subsample=.8, subsample_freq=1, colsample_bytree=.8) | P), random_state=s).fit(X.loc[use, cols], y).predict(X.loc[b.index, cols]) for s in range(seeds)], 0) + base(b.index))
        return predict
    S.append(("calendar", *score(model(cols0))))
    for k in (28, 35, 42): X[f"lag{k}"] = g.ly.shift(k)
    for w in (7, 28, 56): X[f"mean{w}"] = g.ly.transform(lambda v: v.shift(28).rolling(w).mean())
    X["same_day"] = al.groupby(key + ["dow"]).ly.transform(lambda v: v.shift(4).rolling(6).mean()); full = list(X)
    S.append(("lags", *score(model(full)))); S.append(("lags-difference", *score(model(full, trend=True)))); S.append(("seeds", *score(model(full, 5, True, dict(n_estimators=500, learning_rate=.03))))); return put("sales", S, f)


def fit_net(make, X, y, T, epochs, augment=None, seed=0, lr=3e-3):
    torch.manual_seed(seed); net = make(); X, y, T = torch.tensor(X, dtype=torch.float32), torch.tensor(y), torch.tensor(T, dtype=torch.float32); steps = epochs * (len(X) // 64 + 1); o = torch.optim.AdamW(net.parameters(), lr, weight_decay=.02); sch = torch.optim.lr_scheduler.OneCycleLR(o, lr, total_steps=steps)
    for _ in range(epochs):
        net.train()
        for i in torch.randperm(len(X)).split(64): b = X[i]; loss = nn.functional.cross_entropy(net(augment(b) if augment else b), y[i], label_smoothing=.05); o.zero_grad(); loss.backward(); o.step(); sch.step()
    net.eval()
    with torch.no_grad(): return torch.cat([net(t).softmax(1) for t in T.split(500)]).numpy()
def cv(make, X, y, T, epochs, augment=None, turns=1, k=3):
    """Out-of-fold and test predictions of k fold models. With turns=4 every picture is also predicted in its other rotations."""
    o, t = np.zeros((turns, len(y), y.max() + 1)), 0
    for a, b in StratifiedKFold(k, shuffle=True, random_state=0).split(X, y):
        Z = np.concatenate([X[b], T]); p = fit_net(make, X[a], y[a], np.concatenate([np.rot90(Z, q, (2, 3)).copy() for q in range(turns)]), epochs, augment).reshape(turns, len(Z), -1); o[:, b] = p[:, :len(b)]; t = t + p[:, len(b):]
    return o, t
def block(i, o): return nn.Sequential(nn.Conv2d(i, o, 3, padding=1, bias=False), nn.BatchNorm2d(o), nn.ReLU())
def small(ch=(16, 32, 64), out=5, drop=.2):
    L, i = [], 1
    for c in ch: L += [block(i, c), block(c, c), nn.MaxPool2d(2)]; i = c
    return nn.Sequential(*L, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(drop), nn.Linear(i, out))
def turn(b): b = torch.rot90(b, int(torch.randint(4, (1,))), (2, 3)); return b.flip(3) if torch.rand(1) < .5 else b
def level(X): m = X.mean((1, 2, 3), keepdims=True); return (X - m) / (X.std((1, 2, 3), keepdims=True) + 1e-3)
def images():
    tr, te, *_ = load("images"); names = np.array(sorted(tr["shape"].unique())); y = tr["shape"].map({n: i for i, n in enumerate(names)}).to_numpy(); X, T = tr.filter(regex=r"^p\d").to_numpy(np.float32), te.filter(regex=r"^p\d").to_numpy(np.float32); S = [("constant", (y == np.bincount(y).argmax()).mean(), np.full(len(T), names[np.bincount(y).argmax()]))]; acc = lambda o, d=slice(None): (o[d].argmax(1) == y[d]).mean()
    o, p = np.zeros((len(y), 5)), 0
    for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(X, y): m = lgb.LGBMClassifier(n_estimators=80, num_leaves=15, colsample_bytree=.3, **LG).fit(X[a], y[a]); o[b] = m.predict_proba(X[b]); p = p + m.predict_proba(T)
    S.append(("boosting-pixels", acc(o), names[p.argmax(1)])); A, B = X.reshape(-1, 1, 16, 16) / 9 - .5, T.reshape(-1, 1, 16, 16) / 9 - .5
    for key, a, b, e, au, q in [("cnn", A, B, 10, None, 1), ("contrast", level(A), level(B), 10, None, 1), ("augment", level(A), level(B), 24, turn, 4)]:
        o, p = cv(small, a, y, b, e, au, q); S.append((key, acc(o[0]), names[p[0].argmax(1)]))
    S.append(("test-time", acc(o.mean(0)), names[p.mean(0).argmax(1)])); return put("images", S, accuracy_score)


def spectrogram(W, n=128, hop=64):
    w = np.lib.stride_tricks.sliding_window_view(W.astype(np.float32) / 127, n, 1)[:, ::hop] * np.hanning(n); s = np.abs(np.fft.rfft(w, axis=2)).transpose(0, 2, 1)[:, 6:54]; return np.log(s + .05)[:, None]
def shift(b):  # move in time, hide a strip of time and one of pitch
    b = torch.roll(b, int(torch.randint(-6, 7, (1,))), 3); b = b.clone(); i, j = int(torch.randint(0, 26, (1,))), int(torch.randint(0, 40, (1,))); b[..., i:i + 4] = 0; b[:, :, j:j + 5] = 0; return b
def sounds():
    tr = pd.read_csv(D / "sounds/train.csv"); W, V = np.load(D / "sounds/train.npz")["waves"], np.load(D / "sounds/test.npz")["waves"]; names = np.array(sorted(tr.call.unique())); y = tr.call.map({n: i for i, n in enumerate(names)}).to_numpy(); F1 = lambda a, b: f1_score(a, b, average="macro"); top = np.bincount(y).argmax()
    S = [("constant", F1(y, np.full(len(y), top)), np.full(len(V), names[top]))]
    def boost(A, B):
        o, p = np.zeros((len(y), 5)), 0
        for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(A, y): m = lgb.LGBMClassifier(n_estimators=120, num_leaves=8, colsample_bytree=.3, **LG).fit(A[a], y[a]); o[b] = m.predict_proba(A[b]); p = p + m.predict_proba(B)
        return F1(y, o.argmax(1)), names[p.argmax(1)]
    S.append(("raw-wave", *boost(W[:, ::2], V[:, ::2]))); P, Q = spectrogram(W), spectrogram(V); st = lambda Z: np.concatenate([Z.mean(3), Z.std(3), Z.max(3)], 2)[:, 0]; S.append(("pitch-summary", *boost(st(P), st(Q))))
    norm = lambda Z: (Z - np.median(Z, 3, keepdims=True)) / Z.std((1, 2, 3), keepdims=True)  # removes the constant hum
    for key, a, b, e, au in [("cnn", (P - P.mean()) / P.std(), (Q - P.mean()) / P.std(), 14, None), ("remove-hum", norm(P), norm(Q), 14, None), ("mask", norm(P), norm(Q), 24, shift)]: o, p = cv(small, a, y, b, e, au); S.append((key, F1(y, o[0].argmax(1)), names[p[0].argmax(1)]))
    return put("sounds", S, F1)


def ap10(truth, guess): return float(np.mean([sum((hits := (hits if i else 0) + (g in w)) / (i + 1) * (g in w) for i, g in enumerate(gs.split()[:10])) / min(10, len(w)) for t, gs in zip(truth, guess) for w in [set(t.split())]]))
def shop():
    d = pd.read_csv(D / "shop/purchases.csv"); it = pd.read_csv(D / "shop/items.csv").set_index("item"); idx = {k: i for i, k in enumerate(it.index)}; d["i"] = d["item"].map(idx); cat = it.category.str[1:].astype(int).to_numpy(); born = it.first_day.to_numpy(); n, m = 3000, 400; names = np.array(it.index)
    def split(day): h = d[d.day < day]; nxt = d[(d.day >= day) & (d.day < day + 14)]; return h, nxt.groupby("customer")["i"].apply(lambda v: " ".join(names[pd.unique(v)]))
    def top(s): return [" ".join(names[r]) for r in np.argsort(-s, 1, kind="stable")[:, :10]]
    def parts(h, now):
        M = sp.csr_matrix((np.ones(len(h)), (h.customer, h["i"])), (n, m)); pop = np.bincount(h["i"], minlength=m); rec = np.bincount(h["i"], np.exp(-(now - h.day) / 14), minlength=m); last = np.zeros((n, m)); np.add.at(last, (h.customer, h["i"]), np.exp(-(now - h.day) / 20))
        mine = M.toarray(); c = np.zeros((n, 8)); np.add.at(c, (h.customer, cat[h["i"]]), 1); share = (c + .3) / (c + .3).sum(1, keepdims=True); B = (M > 0).astype(float); co = (B.T @ B).toarray(); np.fill_diagonal(co, 0); sim = co / np.sqrt(np.outer(pop + 5, pop + 5)); lastk = np.zeros((n, m)); q = h.groupby("customer").tail(3); lastk[q.customer, q["i"]] = 1
        from sklearn.decomposition import NMF; f = NMF(12, init="nndsvda", max_iter=150, random_state=0); W = f.fit_transform(np.log1p(mine)); return dict(pop=np.tile(pop, (n, 1)), recent=np.tile(rec, (n, 1)), again=last, count=mine, share=share[:, cat], both=share[:, cat] * rec, similar=mine @ sim, near=lastk @ sim, last3=lastk, factors=W @ f.components_, age=np.tile(np.clip(now - born, 0, 200), (n, 1)), size=np.tile(np.log1p(mine.sum(1))[:, None], (1, m)))
    h, want = split(106); P, F = parts(h, 106), parts(d, 120); who = want.index.to_numpy(); local = lambda s: ap10(want, np.array(top(s))[who]); S = []
    for key, f in [("popular", lambda p: p["pop"]), ("popular-now", lambda p: p["recent"]), ("own-category", lambda p: p["both"]), ("factors", lambda p: p["factors"]), ("bought-again", lambda p: p["both"] + 8 * p["last3"] * p["share"] * 5 + p["again"] * 4)]: S.append((key, local(f(P)), np.array(top(f(F)))))
    # Learn to rank: 60 candidates per customer, trained on what they bought in an earlier fortnight.
    h2, w2 = split(92); G = parts(h2, 92)
    def rows(p, users): c = np.argsort(-(p["both"] / p["both"].max() + p["last3"] + p["near"] / p["near"].max()), 1)[:, :60][users]; u = np.repeat(users, 60); i = c.ravel(); return u, i, np.stack([p[k][u, i] for k in p], 1)
    def ranker(p, w): us = w.index.to_numpy(); u, i, X = rows(p, us); sets = {a: set(b.split()) for a, b in w.items()}; y = np.array([names[b] in sets[a] for a, b in zip(u, i)]).astype(int); return [lgb.LGBMRanker(n_estimators=200, num_leaves=15, min_child_samples=50, colsample_bytree=.8, random_state=s, **LG).fit(X, y, group=np.full(len(us), 60)) for s in range(3)]
    def use(ms, p): u, i, X = rows(p, np.arange(n)); s = np.full((n, m), -1e9); s[u, i] = sum(k.predict(X) for k in ms); return s
    ms = ranker(G, w2); a = local(use(ms, P)); S.append(("ranker", a, np.array(top(use(ranker(P, want), F))))); return put("shop", S, ap10)


class GCN(nn.Module):
    def __init__(s, d, A, h=48, drop=.5): super().__init__(); s.A, s.a, s.b, s.d = A, nn.Linear(d, h), nn.Linear(h, 4), nn.Dropout(drop)
    def forward(s, X): return s.A @ s.b(s.d(torch.relu(s.A @ s.a(s.d(X)))))
def network():
    tr, te, *_ = load("network"); e = pd.read_csv(D / "network/links.csv").to_numpy(); al = pd.concat([tr, te]).sort_values("paper"); n = len(al); X = al.filter(like="word_").to_numpy(float); names = np.array(sorted(tr.field.unique())); y = np.full(n, -1); y[tr.paper] = tr.field.map({k: i for i, k in enumerate(names)}); known, ask = tr.paper.to_numpy(), te.paper.to_numpy()
    A = sp.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)); deg = np.maximum(1, A.sum(1).A1 if hasattr(A.sum(1), "A1") else np.asarray(A.sum(1)).ravel()); N = sp.diags(1 / deg) @ A; I = A + sp.eye(n); q = np.asarray(I.sum(1)).ravel() ** -.5; norm = sp.diags(q) @ I @ sp.diags(q); F = list(StratifiedKFold(5, shuffle=True, random_state=0).split(known, y[known])); S = []
    def run(key, f):
        o = np.zeros((len(known), 4))
        for a, b in F: o[b] = f(known[a])[known[b]]
        p = f(known)[ask]; S.append((key, (o.argmax(1) == y[known]).mean(), names[p.argmax(1)])); return o, p
    top = np.bincount(y[known]).argmax(); S.append(("constant", (y[known] == top).mean(), np.full(len(ask), names[top]))); lr = lambda Z: (lambda t: LogisticRegression(C=.3, max_iter=2000).fit(Z[t], y[t]).predict_proba(Z)); run("words-only", lr(X))
    def vote(t):
        Y0 = np.zeros((n, 4)); Y0[t, y[t]] = 1; pr = Y0[t].mean(0); Y = np.tile(pr, (n, 1)); Y[t] = Y0[t]
        for _ in range(30): Y = .9 * (N @ Y) + .1 * pr; Y[t] = Y0[t]
        return Y
    run("neighbour-vote", vote); Z = np.c_[X, N @ X, N @ (N @ X)]; run("neighbour-words", lr(Z)); C = norm.tocoo(); T = torch.sparse_coo_tensor(np.stack([C.row, C.col]), C.data, (n, n)).float().coalesce(); Xt = torch.tensor((X - X.mean(0)) / X.std(0), dtype=torch.float32)
    def gcn(t, seeds=3):
        p = 0
        for s in range(seeds):
            torch.manual_seed(s); g = GCN(12, T); o = torch.optim.Adam(g.parameters(), .01, weight_decay=5e-4); t_, yt = torch.tensor(t), torch.tensor(y[t])
            for _ in range(150): g.train(); loss = nn.functional.cross_entropy(g(Xt)[t_], yt); o.zero_grad(); loss.backward(); o.step()
            g.eval(); p = p + g(Xt).softmax(1).detach().numpy() / seeds
        return p
    run("gcn", gcn); run("blend", lambda t: gcn(t) + vote(t) + lr(Z)(t)); return put("network", S, accuracy_score)


if __name__ == "__main__":
    names = sys.argv[1:] or ["reviews", "sales", "images", "sounds", "shop", "network"]; part = Path(__file__).with_name("solutions.json"); new = {n: globals()[n]() for n in names}; old = json.loads(part.read_text()); part.write_text(json.dumps(old | new, indent=1))
