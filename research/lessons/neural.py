"""Neural networks for tables, in plain PyTorch on the CPU. Writes neural.json. Usage: python neural.py [name ...]"""
import os; os.environ.setdefault("OMP_NUM_THREADS", "2")
import copy, sys, time, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd, torch
from pathlib import Path
from sklearn.metrics import roc_auc_score
from sklearn.preprocessing import QuantileTransformer, StandardScaler
from torch import nn
from unsupervised import dots, lines, main
torch.set_num_threads(2); D = Path(__file__).parents[2] / "data/cases"
TARGET = {"churn": "churned", "loan": "defaulted", "prices": "price"}
def table(name, seed=0, n=3000):
    """Training, validation and test rows. Numbers are filled and marked, categories become codes."""
    d = pd.read_csv(D / name / "train.csv").drop(columns=["id", "collection_calls"], errors="ignore").sample(frac=1, random_state=seed).reset_index(drop=True); y = d.pop(TARGET[name]).to_numpy(float)
    if name == "prices": y = np.log(y); d["area_m2"] = np.where(d.area_m2 / d.rooms > 100, d.area_m2 / 10, d.area_m2)
    c = d.select_dtypes("object").columns; K = np.stack([pd.factorize(d[k], sort=True)[0] for k in c], 1); N = d.drop(columns=c); m = N.isna().loc[:, N.isna().any()].astype(float); N = np.c_[N.fillna(N.median()).to_numpy(float), m]
    a, b, t = np.arange(n), np.arange(n, len(d))[: (len(d) - n) // 3], np.arange(n + (len(d) - n) // 3, len(d)); return N, K, y, a, b, t
def onehot(K): return np.concatenate([np.eye(K[:, j].max() + 1)[K[:, j]] for j in range(K.shape[1])], 1)
def scaled(N, a, how="quantile"):
    if how == "raw": return N
    s = StandardScaler() if how == "standard" else QuantileTransformer(output_distribution="normal", n_quantiles=200, random_state=0); return s.fit(N[a]).transform(N)
F = lambda v: torch.tensor(np.asarray(v), dtype=torch.float32)
def train(net, X, y, a, b, t, reg=False, lr=2e-3, wd=1e-3, epochs=60, batch=128, patience=10, seed=0):
    """Early stopping on validation rows, score on test rows. X is a tuple of tensors. Nets may return several predictions per row."""
    torch.manual_seed(seed); Y = F(y); mu, sd = (Y[a].mean(), Y[a].std()) if reg else (0., 1.); Y = (Y - mu) / sd; o = torch.optim.AdamW(net.parameters(), lr, weight_decay=wd); lf = nn.MSELoss() if reg else nn.BCEWithLogitsLoss(); best, state, wait = 1e9, None, 0
    P = lambda i: net(*[x[i] for x in X])
    prob = lambda i: (P(i) if reg else torch.sigmoid(P(i))).mean(-1)
    for _ in range(epochs):
        net.train()
        for i in torch.tensor(a)[torch.randperm(len(a))].split(batch):
            p = P(i); loss = lf(p, Y[i][:, None].expand_as(p)); o.zero_grad(); loss.backward(); o.step()
        net.eval()
        with torch.no_grad(): p = prob(b); v = (nn.functional.mse_loss(p, Y[b]) if reg else nn.functional.binary_cross_entropy(p.clamp(1e-6, 1 - 1e-6), Y[b])).item()
        if v < best - 1e-5: best, state, wait = v, copy.deepcopy(net.state_dict()), 0
        else:
            wait += 1
            if wait >= patience: break
    net.load_state_dict(state); net.eval()
    with torch.no_grad(): p = prob(t).numpy()
    return p * float(sd) + float(mu) if reg else p
def mlp(d, h=128, drop=.1, out=1): return nn.Sequential(nn.Linear(d, h), nn.ReLU(), nn.Dropout(drop), nn.Linear(h, h), nn.ReLU(), nn.Dropout(drop), nn.Linear(h, out))
def score(y, p, reg): return float(np.sqrt(np.mean((y - p) ** 2))) if reg else float(roc_auc_score(y, p))
def boosted(name, seed):
    import lightgbm as lgb; N, K, y, a, b, t = table(name, seed); X = pd.DataFrame(np.c_[N, K]); reg = name == "prices"
    for j in range(N.shape[1], X.shape[1]): X[j] = X[j].astype("category")
    m = (lgb.LGBMRegressor if reg else lgb.LGBMClassifier)(n_estimators=1500, learning_rate=.03, num_leaves=8, min_child_samples=30, colsample_bytree=.7, verbose=-1, n_jobs=2, random_state=seed).fit(X.iloc[a], y[a], eval_set=[(X.iloc[b], y[b])], callbacks=[lgb.early_stopping(60, verbose=False)]); return score(y[t], m.predict(X.iloc[t]) if reg else m.predict_proba(X.iloc[t])[:, 1], reg)
def plain(name, seed, how="quantile", **k): N, K, y, a, b, t = table(name, seed); reg = name == "prices"; X = F(np.c_[scaled(N, a, how), onehot(K)]); torch.manual_seed(seed); return score(y[t], train(mlp(X.shape[1]), (X,), y, a, b, t, reg, seed=seed, **k), reg)
def mlp_scaling(): return dots("prices", "RMSE of log price", {"raw": [plain("prices", s, "raw") for s in range(5)], "standard": [plain("prices", s, "standard") for s in range(5)], "quantile": [plain("prices", s) for s in range(5)], "lightgbm": [boosted("prices", s) for s in range(5)]})
class Embedded(nn.Module):
    def __init__(s, d, sizes, e): super().__init__(); s.e = nn.ModuleList([nn.Embedding(n, e) for n in sizes]); s.f = mlp(d + e * len(sizes)); [nn.init.normal_(m.weight, 0, .1) for m in s.e]
    def forward(s, N, K): return s.f(torch.cat([N] + [m(K[:, j]) for j, m in enumerate(s.e)], 1))
def embeddings():
    r = {"numbers": [], "onehot": [], "embedding": []}
    for s in range(6):
        N, K, y, a, b, t = table("prices", s); N = F(scaled(N, a)); k = torch.tensor(K); z = {"numbers": F(StandardScaler().fit_transform(K)), "onehot": F(onehot(K))}
        for n, Z in z.items(): X = torch.cat([N, Z], 1); torch.manual_seed(s); r[n].append(score(y[t], train(mlp(X.shape[1]), (X,), y, a, b, t, True, seed=s), True))
        torch.manual_seed(s); r["embedding"].append(score(y[t], train(Embedded(N.shape[1], K.max(0) + 1, 8), (N, k), y, a, b, t, True, seed=s), True))
    return dots("prices", "RMSE of log price", r)
class FT(nn.Module):
    """Every column becomes a token, and attention lets the tokens look at each other."""
    def __init__(s, d, sizes, w=32, layers=2):
        super().__init__(); s.w = nn.Parameter(torch.randn(d, w) * .1); s.b = nn.Parameter(torch.randn(d, w) * .1); s.e = nn.ModuleList([nn.Embedding(n, w) for n in sizes]); s.cls = nn.Parameter(torch.zeros(1, 1, w)); s.body = nn.TransformerEncoder(nn.TransformerEncoderLayer(w, 4, w * 2, .1, "gelu", batch_first=True, norm_first=True), layers, enable_nested_tensor=False); s.out = nn.Sequential(nn.LayerNorm(w), nn.Linear(w, 1))
    def forward(s, N, K): return s.out(s.body(torch.cat([s.cls.expand(len(N), -1, -1), N[..., None] * s.w + s.b] + [m(K[:, j])[:, None] for j, m in enumerate(s.e)], 1))[:, 0])
def ft_transformer():
    r = {"lightgbm": [], "mlp": [], "ft-transformer": []}
    for s in range(4):
        N, K, y, a, b, t = table("loan", s); r["lightgbm"].append(boosted("loan", s)); r["mlp"].append(plain("loan", s)); torch.manual_seed(s); r["ft-transformer"].append(score(y[t], train(FT(N.shape[1], K.max(0) + 1), (F(scaled(N, a)), torch.tensor(K)), y, a, b, t, lr=1e-3, epochs=30, patience=6, seed=s), False))
    return dots("loan", "AUC", r)
class Shared(nn.Module):
    """One layer used by k members. Each member only owns two small vectors that rescale its inputs and outputs."""
    def __init__(s, i, o, k, first): super().__init__(); s.l = nn.Linear(i, o, bias=False); s.r = nn.Parameter(torch.randint(0, 2, (k, i)) * 2. - 1 if first else torch.ones(k, i)); s.s = nn.Parameter(torch.ones(k, o)); s.b = nn.Parameter(torch.zeros(k, o))
    def forward(s, x): return s.l(x * s.r) * s.s + s.b
class TabM(nn.Module):
    def __init__(s, d, k, h=128): super().__init__(); s.k = k; s.f = nn.Sequential(Shared(d, h, k, True), nn.ReLU(), nn.Dropout(.1), Shared(h, h, k, False), nn.ReLU(), nn.Dropout(.1)); s.w = nn.Parameter(torch.randn(k, h) * .05); s.b = nn.Parameter(torch.zeros(k))
    def forward(s, x): return (s.f(x[:, None].expand(-1, s.k, -1)) * s.w).sum(-1) + s.b
def tabm():
    x = [1, 2, 4, 8, 16, 32]; r = {"tabm": np.zeros(len(x)), "lightgbm": np.zeros(len(x))}; R = 4
    for s in range(R):
        N, K, y, a, b, t = table("prices", s); X = F(np.c_[scaled(N, a), onehot(K)]); r["lightgbm"] += boosted("prices", s) / R
        for j, k in enumerate(x): torch.manual_seed(s); r["tabm"][j] += score(y[t], train(TabM(X.shape[1], k), (X,), y, a, b, t, True, seed=s), True) / R
    return lines(x, "members", "prices", "RMSE of log price", r)
def go(n): t = time.time(); return n, globals()[n](), round(time.time() - t)
if __name__ == "__main__": main([mlp_scaling, embeddings, ft_transformer, tabm], "neural.json", go)
