"""Summaries for the charts on each practice page. Writes content/cases/<slug>.json. Usage: python profile.py [case ...]"""
import json, os, sys, warnings
os.environ["OMP_NUM_THREADS"] = "3"; warnings.filterwarnings("ignore")
sys.path.pop(0)  # this file shares its name with a standard module that other libraries import
from pathlib import Path
import lightgbm as lgb, numpy as np, pandas as pd
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold
ROOT = Path(__file__).parents[2]; TARGET = {"churn": "churned", "prices": "price", "loan": "defaulted", "fraud": "is_fraud", "cancer": "target", "wine": "target", "diabetes": "target", "tremor": "tremor"}
R = lambda v, d=4: None if v is None or not np.isfinite(v) else round(float(v), d)
def real(slug):
    """Public scikit-learn datasets, split at random because they come without a test file."""
    from sklearn import datasets as s
    d = {"cancer": s.load_breast_cancer, "wine": s.load_wine, "diabetes": lambda as_frame: s.load_diabetes(as_frame=True, scaled=False)}[slug](as_frame=True); f = d.frame.copy()
    keep = ["mean radius", "mean texture", "mean smoothness", "mean concavity", "worst radius", "worst texture", "worst smoothness", "worst concavity", "worst area"] if slug == "cancer" else [c for c in f if c != "target"][:10]
    if slug == "cancer": f["target"] = 1 - f["target"]  # 1 means malignant
    f = f[keep + ["target"]].sample(frac=1, random_state=0).reset_index(drop=True); f.insert(0, "id", range(len(f))); n = int(len(f) * .7); return f[:n], f[n:].drop(columns="target")
def summarise(slug, target, idc="id"):
    tr, te = real(slug) if target == "target" else [pd.read_csv(ROOT / f"data/cases/{slug}/{f}.csv") for f in ("train", "test")]; y = tr[target]; cols = []
    for c in tr.columns:
        if c in (idc, target): continue
        a, b = tr[c], te[c]; col = dict(name=c, missing=[R(a.isna().mean()), R(b.isna().mean())], unique=int(a.nunique()), empty=R(y[a.isna()].mean()) if a.isna().any() else None)
        if a.dtype == object:
            top = a.value_counts(dropna=True).index[:12]; col |= dict(type="category", bins=[str(t) for t in top], train=[R((a == t).mean()) for t in top], test=[R((b == t).mean()) for t in top], target=[R(y[a == t].mean()) for t in top], new=R((~b.dropna().isin(a.unique())).mean()))
        else:
            if a.nunique() <= 12: keys = sorted(a.dropna().unique()); f = lambda s: [s == k for k in keys]; names = [f"{k:g}" for k in keys]
            else:
                lo, hi = np.nanquantile(a, [.005, .995]); d = np.linspace(lo, hi, 17); e = d.copy(); e[0], e[-1] = -np.inf, np.inf
                f = lambda s: [(s > e[i]) & (s <= e[i + 1]) for i in range(16)]; names = [f"{(d[i] + d[i + 1]) / 2:.3g}" if abs(hi) < 1000 else f"{(d[i] + d[i + 1]) / 2:.0f}" for i in range(16)]
            A, B = f(a), f(b); col |= dict(type="number", bins=names, train=[R(m.mean()) for m in A], test=[R(m.mean()) for m in B], target=[R(y[m].mean()) if m.sum() >= 10 else None for m in A], range=[R(a.min(), 2), R(a.median(), 2), R(a.max(), 2)])
        cols.append(col)
    num = [c for c in tr.select_dtypes("number") if c != idc]; cor = tr[num].corr("spearman").round(2)
    # Can a model tell train rows from test rows? 0.5 means they look alike.
    Z = pd.concat([tr, te])[[c["name"] for c in cols]].copy(); lab = np.r_[np.zeros(len(tr)), np.ones(len(te))]
    for c in Z.select_dtypes("object"): Z[c] = Z[c].astype("category")
    i = np.random.default_rng(0).permutation(len(Z))[:12000]; Z, lab = Z.iloc[i], lab[i]; oof, imp = np.zeros(len(lab)), 0
    for a, b in StratifiedKFold(3, shuffle=True, random_state=0).split(Z, lab):
        m = lgb.LGBMClassifier(n_estimators=60, num_leaves=8, verbose=-1, n_jobs=3, importance_type="gain").fit(Z.iloc[a], lab[a]); oof[b] = m.predict_proba(Z.iloc[b])[:, 1]; imp = imp + m.feature_importances_
    if y.nunique() <= 12: t = dict(kind="classes", names=[str(v) for v in sorted(y.unique())], share=[R((y == v).mean()) for v in sorted(y.unique())])
    else: h, e = np.histogram(y, 24); hl, el = np.histogram(np.log1p(y), 24); t = dict(kind="number", raw=[int(v) for v in h], rawRange=[R(e[0], 0), R(e[-1], 0)], log=[int(v) for v in hl], logRange=[R(el[0], 1), R(el[-1], 1)])
    out = dict(rows=[len(tr), len(te)], target=t, columns=cols, correlation=dict(names=num, values=cor.to_numpy().tolist()), drift=dict(auc=R(roc_auc_score(lab, oof), 3), top=Z.columns[np.argmax(imp)]), sample=tr.head(6).astype(object).where(tr.head(6).notna(), None).values.tolist(), header=tr.columns.tolist())
    p = ROOT / "content/cases"; p.mkdir(exist_ok=True); (p / f"{slug}.json").write_text(json.dumps(out, separators=(",", ":"), default=lambda v: v.item()), encoding="utf8"); print(slug, "drift", out["drift"], "missing", {c["name"]: c["missing"] for c in cols if max(c["missing"]) > 0}, "size", (p / f"{slug}.json").stat().st_size)
def unlabelled(slug, file, idc):
    """The same summary for one file without a target. Test and target columns stay empty."""
    d = pd.read_csv(ROOT / f"data/cases/{slug}/{file}"); cols = []
    for c in d.columns.drop(idc):
        a = d[c]
        if a.nunique() <= 12: keys = sorted(a.unique()); m = [a == k for k in keys]; names = [f"{k:g}" for k in keys]
        else: e = np.linspace(*np.nanquantile(a, [.005, .995]), 25); mid = (e[:-1] + e[1:]) / 2; e[0], e[-1] = -np.inf, np.inf; m = [(a > e[i]) & (a <= e[i + 1]) for i in range(24)]; names = [f"{v:.3g}" if abs(v) < 1000 else f"{v:.0f}" for v in mid]
        cols.append(dict(name=c, type="number", missing=[R(a.isna().mean()), 0], unique=int(a.nunique()), empty=None, bins=names, train=[R(v.mean()) for v in m], test=[], target=[], range=[R(a.min(), 2), R(a.median(), 2), R(a.max(), 2)]))
    num = d.columns.drop(idc).tolist(); out = dict(rows=[len(d)], target=dict(kind="none"), columns=cols, correlation=dict(names=num, values=d[num].corr("spearman").round(2).to_numpy().tolist()), sample=d.head(6).astype(object).values.tolist(), header=d.columns.tolist())
    (ROOT / f"content/cases/{slug}.json").write_text(json.dumps(out, separators=(",", ":"), default=lambda v: v.item()), encoding="utf8"); print(slug, [(c["name"], c["range"]) for c in cols])
if __name__ == "__main__":
    for s in sys.argv[1:] or [*TARGET, "segments"]: unlabelled(s, "customers.csv", "customer") if s == "segments" else summarise(s, TARGET[s])
