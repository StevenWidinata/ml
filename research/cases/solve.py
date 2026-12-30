"""Worked solutions. Scores each step with 5-fold CV and on the hidden public and private rows. Usage: python solve.py [case ...]"""
import json, os, sys, warnings
os.environ["OMP_NUM_THREADS"] = "3"; warnings.filterwarnings("ignore")
from pathlib import Path
import numpy as np, pandas as pd, lightgbm as lgb
from catboost import CatBoostClassifier, CatBoostRegressor
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import average_precision_score, log_loss, roc_auc_score
from sklearn.model_selection import KFold, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
D = Path(__file__).parents[2] / "data" / "cases"
METRIC = {"logloss": log_loss, "auc": roc_auc_score, "ap": average_precision_score, "rmsle": lambda y, p: float(np.sqrt(np.mean((np.log1p(np.maximum(p, 0)) - np.log1p(y)) ** 2)))}
def load(s):
    a = json.loads((D / s / "answers.json").read_text()); return pd.read_csv(D / s / "train.csv"), pd.read_csv(D / s / "test.csv"), np.array(a["y"]), np.array(a["p"]) == 1
def board(slug, metric, steps):
    tr, te, yt, pub = load(slug); f = METRIC[metric]; out = []
    for key, cv, p in steps: out.append(dict(key=key, cv=None if cv is None else round(float(cv), 4), public=round(float(f(yt[pub], p[pub])), 4), private=round(float(f(yt[~pub], p[~pub])), 4))); print(slug, out[-1])
    return out
def lin(X, m): 
    c = X.select_dtypes("object").columns.tolist(); n = [k for k in X if k not in c]
    return make_pipeline(make_column_transformer((make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), n), (OneHotEncoder(handle_unknown="ignore", min_frequency=5), c)), m)
def as_cat(A, B):
    A, B = A.copy(), B.copy()
    for c in A.select_dtypes("object"): k = pd.concat([A[c], B[c]]).astype("category").cat.categories; A[c] = pd.Categorical(A[c], k); B[c] = pd.Categorical(B[c], k)
    return A, B
def folds(make, X, T, y, reg=False, seeds=(0,), split=None):
    oof, te, n = np.zeros(len(y)), np.zeros(len(T)), 0; w = np.zeros(len(y)); g = lambda m, Z: m.predict(Z) if reg else m.predict_proba(Z)[:, 1]
    for s in seeds:
        for a, b in (split or (KFold if reg else StratifiedKFold)(5, shuffle=True, random_state=s).split(X, y)): m = make(s).fit(X.iloc[a], y[a]); oof[b] += g(m, X.iloc[b]); w[b] += 1; te += g(m, T); n += 1
    return np.where(w > 0, oof / np.maximum(w, 1), np.nan), te / n
LG = dict(n_estimators=250, learning_rate=.03, num_leaves=8, min_child_samples=30, subsample=.8, subsample_freq=1, colsample_bytree=.7, verbose=-1, n_jobs=3)
CB = dict(iterations=350, learning_rate=.04, depth=5, verbose=0, thread_count=3, allow_writing_files=False)
r = lambda p: pd.Series(p).rank(pct=True).to_numpy()
def churn():
    tr, te, *_ = load("churn"); y = tr.pop("churned").to_numpy(); X, T = tr.drop(columns="id"), te.drop(columns="id"); S = [("constant", .5, np.zeros(len(T)))]
    a = folds(lambda s: lin(X, LogisticRegression(C=.3, max_iter=2000)), X, T, y); S.append(("linear", roc_auc_score(y, a[0]), a[1]))
    A, B = as_cat(X, T); b = folds(lambda s: lgb.LGBMClassifier(**LG, random_state=s), A, B, y); S.append(("lightgbm", roc_auc_score(y, b[0]), b[1]))
    f = lambda Z: Z.assign(calls_new=Z.support_calls * (Z.tenure_months < 18), fee_per_hour=Z.monthly_fee / (Z.hours_watched + 1), big_discount=((Z.discount_pct >= 25) & (Z.tenure_months > 10)).astype(int)); X2, T2 = f(X), f(T)
    a2 = folds(lambda s: lin(X2, LogisticRegression(C=.3, max_iter=2000)), X2, T2, y); S.append(("features", roc_auc_score(y, a2[0]), a2[1]))
    cc = X2.select_dtypes("object").columns.tolist(); c = folds(lambda s: CatBoostClassifier(**CB, random_seed=s, cat_features=cc), X2, T2, y, seeds=(0, 1)); S.append(("catboost", roc_auc_score(y, c[0]), c[1]))
    S.append(("blend", roc_auc_score(y, r(a2[0]) + r(c[0])), r(a2[1]) + r(c[1]))); return board("churn", "auc", S)
def prices():
    tr, te, *_ = load("prices"); y = tr.pop("price").to_numpy(); X, T = tr.drop(columns="id"), te.drop(columns="id"); f = METRIC["rmsle"]; ly = np.log1p(y); S = [("constant", f(y, np.full(len(y), np.median(y))), np.full(len(T), np.median(y)))]
    a = folds(lambda s: lin(X, Ridge(5)), X, T, y, True); S.append(("linear", f(y, a[0]), a[1]))
    e = np.expm1; a = folds(lambda s: lin(X, Ridge(5)), X, T, ly, True); S.append(("log-target", f(y, e(a[0])), e(a[1])))
    fix = lambda Z: (q := Z.assign(area_m2=np.where(Z.area_m2 / Z.rooms > 100, Z.area_m2 / 10, Z.area_m2))).assign(log_area=np.log(q.area_m2)); X2, T2 = fix(X), fix(T)
    a = folds(lambda s: lin(X2, Ridge(5)), X2, T2, ly, True); S.append(("fix-area", f(y, e(a[0])), e(a[1])))
    A, B = as_cat(X2, T2); K = LG | dict(n_estimators=900, num_leaves=12); b = folds(lambda s: lgb.LGBMRegressor(**K, random_state=s), A, B, ly, True); S.append(("lightgbm", f(y, e(b[0])), e(b[1])))
    cc = X2.select_dtypes("object").columns.tolist(); c = folds(lambda s: CatBoostRegressor(**(CB | dict(iterations=1200)), random_seed=s, cat_features=cc), X2, T2, ly, True); w = .35 * a[0] + .65 * (b[0] + c[0]) / 2; S.append(("blend", f(y, e(w)), e(.35 * a[1] + .65 * (b[1] + c[1]) / 2))); return board("prices", "rmsle", S)
def loan():
    tr, te, *_ = load("loan"); y = tr.pop("defaulted").to_numpy(); X, T = tr.drop(columns="id"), te.drop(columns="id"); S = [("constant", .5, np.zeros(len(T)))]
    A, B = as_cat(X, T); b = folds(lambda s: lgb.LGBMClassifier(**LG, random_state=s), A, B, y); S.append(("leaky", roc_auc_score(y, b[0]), b[1]))
    X, T = X.drop(columns="collection_calls"), T.drop(columns="collection_calls"); A, B = as_cat(X, T); b = folds(lambda s: lgb.LGBMClassifier(**LG, random_state=s), A, B, y); S.append(("no-leak", roc_auc_score(y, b[0]), b[1]))
    f = lambda Z: Z.assign(monthly=Z.loan_amount / Z.term_months, burden=Z.loan_amount / Z.term_months / Z.income, missing=Z.isna().sum(axis=1), no_income=Z.income.isna().astype(int)); X2, T2 = f(X), f(T); A, B = as_cat(X2, T2)
    b = folds(lambda s: lgb.LGBMClassifier(**LG, random_state=s), A, B, y); S.append(("features", roc_auc_score(y, b[0]), b[1])); cc = X2.select_dtypes("object").columns.tolist()
    c = folds(lambda s: CatBoostClassifier(**CB, random_seed=s, cat_features=cc), X2, T2, y, seeds=(0, 1)); a = folds(lambda s: lin(X2, LogisticRegression(C=.3, max_iter=2000)), X2, T2, y); S.append(("blend", roc_auc_score(y, r(a[0]) * .5 + r(b[0]) + r(c[0])), r(a[1]) * .5 + r(b[1]) + r(c[1]))); return board("loan", "auc", S)
def fraud():
    tr, te, *_ = load("fraud"); y = tr.pop("is_fraud").to_numpy(); S = [("constant", y.mean(), np.zeros(len(te)))]; X, T = tr.drop(columns="id"), te.drop(columns="id"); n = len(X); ap = average_precision_score
    cut = np.searchsorted(X.minute, [np.quantile(X.minute, q) for q in (.4, .55, .7, .85, 1)]); sp = [(np.arange(cut[i]), np.arange(cut[i], cut[i + 1])) for i in range(4)]; ev = lambda o: ap(y[~np.isnan(o)], o[~np.isnan(o)]); base = lambda Z: Z.assign(hour=Z.minute // 60 % 24).drop(columns=["minute", "card"])
    A, B = base(X), base(T); a = folds(lambda s: lin(A, LogisticRegression(max_iter=2000)), A, B, y, split=sp); S.append(("linear", ev(a[0]), a[1])); K = LG | dict(n_estimators=200, min_child_samples=60)
    A2, B2 = as_cat(A, B); b = folds(lambda s: lgb.LGBMClassifier(**K, random_state=s), A2, B2, y, split=sp); S.append(("lightgbm", ev(b[0]), b[1]))
    al = pd.concat([X, T]).reset_index(drop=True); g = al.groupby("card"); al["gap"] = g.minute.diff().fillna(1e5); al["gap_next"] = -g.minute.diff(-1).fillna(-1e5); al["mean_before"] = g.amount.transform(lambda v: v.shift().expanding().mean()); al["ratio"] = al.amount / al.mean_before; al["home"] = (al.country == al.country.groupby(al.card).transform(lambda v: v.mode()[0])).astype(int)
    al["last_hour"] = np.concatenate([[(m[i] - m[:i] < 60).sum() for i in range(len(m))] for _, m in ((c, v.to_numpy()) for c, v in al.sort_values(["card", "minute"], kind="stable").groupby("card").minute)])[np.argsort(al.sort_values(["card", "minute"], kind="stable").index)]
    past = al.drop(columns="gap_next"); A3, B3 = as_cat(base(past[:n]), base(past[n:].reset_index(drop=True))); b = folds(lambda s: lgb.LGBMClassifier(**K, random_state=s), A3, B3, y, split=sp); S.append(("card-history", ev(b[0]), b[1]))
    full = lgb.LGBMClassifier; p = np.mean([full(**K, random_state=s).fit(A3, y).predict_proba(B3)[:, 1] for s in range(5)], 0); S.append(("full-data", None, p)); return board("fraud", "ap", S)
def segments():
    from sklearn.cluster import KMeans; from sklearn.metrics import adjusted_rand_score as ari, silhouette_score; from sklearn.mixture import GaussianMixture
    d = pd.read_csv(D / "segments/customers.csv").drop(columns="customer"); a = json.loads((D / "segments/answers.json").read_text()); yt, pub = np.array(a["y"]), np.array(a["p"]) == 1; out = []; z = lambda Z: StandardScaler().fit_transform(Z); km = lambda Z, k: KMeans(k, n_init=10, random_state=0).fit_predict(Z)
    # Without labels the only local score is stability: do two halves of the data lead to the same groups?
    def stable(X, make): return float(np.mean([ari(make(X[i[:1500]]).predict(X), make(X[i[1500:]]).predict(X)) for i in (np.random.default_rng(s).permutation(len(X)) for s in range(6))]))
    K = lambda k: (lambda Z: KMeans(k, n_init=10, random_state=0).fit(Z)); G = lambda Z: GaussianMixture(5, n_init=5, random_state=0).fit(Z)
    keep = ["visits_per_month", "average_basket", "promo_share", "night_share", "days_since_visit", "fresh_share"]; logs = d[keep].assign(**{c: np.log1p(d[c]) for c in ("visits_per_month", "average_basket", "days_since_visit")})
    for key, X, make in [("raw", d.to_numpy(float), K(5)), ("scaled", z(d), K(5)), ("no-codes", z(d[keep]), K(5)), ("logs", z(logs), K(5)), ("mixture", z(logs), G)]:
        p = make(X).predict(X); out.append(dict(key=key, cv=round(stable(X, make), 4), public=round(ari(yt[pub], p[pub]), 4), private=round(ari(yt[~pub], p[~pub]), 4))); print("segments", out[-1])
    X = z(logs); print("choose k", {k: (round(silhouette_score(X, km(X, k)), 3), round(stable(X, K(k)), 3), round(GaussianMixture(k, n_init=3, random_state=0).fit(X).bic(X))) for k in range(2, 9)}); return out
def tremor():
    """Whole patients are hidden. Random folds let the model recognise a person, group folds do not."""
    from sklearn.model_selection import GroupKFold
    tr, te, *_ = load("tremor"); y = tr.pop("tremor").to_numpy(); X, T = tr.drop(columns=["id", "patient"]), te.drop(columns=["id", "patient"]); by = list(GroupKFold(5, shuffle=True, random_state=0).split(X, y, tr.patient)); f = METRIC["logloss"]
    S = [("constant", f(y, np.full(len(y), y.mean())), np.full(len(T), y.mean()))]; A, B = as_cat(X, T); G = lambda s: lgb.LGBMClassifier(**(LG | dict(n_estimators=400, num_leaves=31)), random_state=s); small = lambda s: lgb.LGBMClassifier(**(LG | dict(n_estimators=130, num_leaves=5, min_child_samples=80)), random_state=s)
    a = folds(G, A, B, y); S.append(("random-folds", f(y, a[0]), a[1])); a = folds(G, A, B, y, split=by); S.append(("group-folds", f(y, a[0]), a[1])); a = folds(small, A, B, y, split=by); S.append(("smaller", f(y, a[0]), a[1]))
    sensors = ["heart_rate", "skin_temp", "shake_power", "shake_hz", "wrist_turns"]
    def own(d, near=False):
        """Each reading against the same person's usual reading. Test patients come with all their recordings, so this works for them too."""
        d = d.assign(shake_power=np.log(d.shake_power), wrist_turns=np.log1p(d.wrist_turns)); g = d.groupby("patient"); o = d[["hours_since_dose", "hour"]].copy()
        for c in sensors:
            o[c] = (d[c] - g[c].transform("median")) / d[c].std()
            if near: o[c + "_near"] = o[c].groupby(d.patient).transform(lambda v: v.rolling(5, center=True, min_periods=1).mean())
        return o
    X1, T1 = own(tr), own(te); a = folds(small, X1, T1, y, split=by); S.append(("own-normal", f(y, a[0]), a[1])); X2, T2 = own(tr, True), own(te, True); b = folds(small, X2, T2, y, split=by); S.append(("neighbours", f(y, b[0]), b[1]))
    c = folds(lambda s: lin(X2, LogisticRegression(C=.05, max_iter=2000)), X2, T2, y, split=by); S.append(("linear", f(y, c[0]), c[1])); S.append(("blend", f(y, (b[0] + c[0]) / 2), (b[1] + c[1]) / 2)); print("AUC random/group-own", y.mean()); return board("tremor", "logloss", S)
if __name__ == "__main__":
    f = Path(__file__).with_name("solutions.json"); old = json.loads(f.read_text()) if f.exists() else {}
    for n in sys.argv[1:] or ["churn", "prices", "loan", "fraud", "segments", "tremor"]: old[n] = globals()[n]()
    f.write_text(json.dumps(old, indent=1))
