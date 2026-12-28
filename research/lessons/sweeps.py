"""One focused experiment per lesson. Writes sweeps.json. Usage: python sweeps.py [name ...]"""
import json, os, sys, time
from concurrent.futures import as_completed
from bench import *
from sklearn.base import clone
from sklearn.preprocessing import PolynomialFeatures, OrdinalEncoder
from sklearn.metrics import log_loss

REP = 3
def cv(make, X, y, reg=False, reps=REP, train=False):
    """Mean score over repeats: AUC, or RMSE for regression. With train=True also the training score."""
    te, tr = [], []
    for s in range(reps):
        o = np.zeros(len(y)); t = []
        for a, b in (KFold if reg else StratifiedKFold)(5, shuffle=True, random_state=s).split(X, y):
            tk = lambda D, i: D.iloc[i] if hasattr(D, "iloc") else D[i]
            m = make().fit(tk(X, a), y[a]); f = m.predict if reg else (lambda Z: m.predict_proba(Z)[:, 1])
            o[b] = f(tk(X, b)); 
            if train: t.append(root_mean_squared_error(y[a], f(tk(X, a))) if reg else roc_auc_score(y[a], f(tk(X, a))))
        te.append(root_mean_squared_error(y, o) if reg else roc_auc_score(y, o)); tr.append(np.mean(t) if train else 0)
    return (float(np.mean(tr)), float(np.mean(te))) if train else [float(v) for v in te]
def lines(x, x_label, data, metric, series): return dict(type="lines", x=x, xLabel=x_label, data=data, metric=metric, series=series)
def dots(data, metric, rows): return dict(type="dots", data=data, metric=metric, rows={k: dict(mean=float(np.mean(v)), min=float(min(v)), max=float(max(v))) for k, v in rows.items()})
def curve(x, make, X, y, reg=False):
    r = [cv(lambda: make(v), X, y, reg, train=True) for v in x]; return {"train": [a for a, _ in r], "cv": [b for _, b in r]}
L = lambda n: DATA[n][1]()

def linear():
    X, y = L("prices"); fixed = X.assign(area_m2=np.where(X.area_m2 > 600, X.area_m2 / 10, X.area_m2)); logs = fixed.assign(area_m2=np.log(fixed.area_m2))
    return dots("prices", "RMSE of log price", {"raw": cv(lambda: P(X, LinearRegression()), X, y, True), "fixed": cv(lambda: P(X, LinearRegression()), fixed, y, True), "log": cv(lambda: P(X, LinearRegression()), logs, y, True), "lightgbm": cv(lambda: R["lightgbm"](X), X, y, True)})
def ridge():
    X, y = L("diabetes"); x = [.001, .01, .1, 1, 10, 100, 1000, 10000]
    return lines(x, "alpha", "diabetes", "RMSE", curve(x, lambda a: make_pipeline(StandardScaler(), PolynomialFeatures(3, include_bias=False), StandardScaler(), Ridge(a)), X, y, True))
def lasso():
    X, y = L("diabetes"); rng = np.random.default_rng(0); N = rng.normal(size=(len(y), 300)); x = [0, 25, 50, 100, 200, 300]; out = {"linear": [], "ridge": [], "lasso": []}; kept = []
    for k in x:
        Z = np.hstack([X.to_numpy(), N[:, :k]])
        for n, m in (("linear", LinearRegression()), ("ridge", RidgeCV(np.logspace(-1, 4, 12))), ("lasso", LassoCV(cv=4, n_alphas=30))): out[n].append(float(np.mean(cv(lambda: make_pipeline(StandardScaler(), clone(m)), Z, y, True))))
        kept.append(int((make_pipeline(StandardScaler(), LassoCV(cv=4, n_alphas=30)).fit(Z, y)[-1].coef_ != 0).sum()))
    return lines(x, "noise columns", "diabetes", "RMSE", out) | {"kept": kept}
def elastic_net():
    X, y = L("diabetes"); rng = np.random.default_rng(0); Z = np.hstack([X.to_numpy()] + [X.to_numpy() + rng.normal(0, X.std().to_numpy() * .1, X.shape) for _ in range(4)]); res, stab = {}, {}
    for n, m in (("lasso", Lasso(2.)), ("elastic", ElasticNet(.2, l1_ratio=.3)), ("ridge", Ridge(100))):
        res[n] = cv(lambda: make_pipeline(StandardScaler(), clone(m)), Z, y, True, 5); S = []
        for s in range(20):
            i = np.random.default_rng(s).choice(len(y), len(y) // 2, False); S.append(set(np.flatnonzero(np.abs(make_pipeline(StandardScaler(), clone(m)).fit(Z[i], y[i])[-1].coef_) > 1e-6)))
        stab[n] = [round(float(np.mean([len(a & b) / max(1, len(a | b)) for k, a in enumerate(S) for b in S[k + 1:]])), 3), round(float(np.mean([len(a) for a in S])), 1)]
    return dots("diabetes", "RMSE", res) | {"stability": stab}
def logistic():
    X, y = L("churn"); x = [.0001, .001, .01, .1, 1, 10, 100]
    return lines(x, "C", "churn", "AUC", curve(x, lambda c: P(X, LogisticRegression(C=c, max_iter=3000)), X, y))
def sizes(x, models, X, y, reg=False, reps=12):
    out = {k: [] for k in models}
    for n in x:
        s = {k: [] for k in models}
        for r in range(reps):
            i = np.random.default_rng(r).permutation(len(y)); a, b = i[:n], i[-len(y) // 3:]
            if not reg and len(set(y[a])) < 2: continue
            for k, m in models.items():
                m = clone(m).fit(X[a], y[a]); s[k].append(root_mean_squared_error(y[b], m.predict(X[b])) if reg else roc_auc_score(y[b], m.predict_proba(X[b])[:, 1]))
        for k in models: out[k].append(float(np.mean(s[k])))
    return out
def naive_bayes():
    X, y = L("cancer"); x = [10, 20, 40, 80, 160, 350]
    return lines(x, "training rows", "cancer", "AUC", sizes(x, {"naive-bayes": make_pipeline(StandardScaler(), GaussianNB()), "logistic": make_pipeline(StandardScaler(), LogisticRegression(C=1, max_iter=2000)), "tree": DecisionTreeClassifier(max_depth=4, random_state=0)}, X.to_numpy(), y, reps=30))
def svm():
    X, y = L("cancer"); x = [.0001, .001, .01, .03, .1, .3, 1]
    class S(SVC):
        def predict_proba(s, X): d = s.decision_function(X); return np.c_[-d, d]
    return lines(x, "gamma", "cancer", "AUC", curve(x, lambda g: make_pipeline(StandardScaler(), S(gamma=g)), X, y))
def lda_qda():
    X, y = L("cancer"); x = [40, 60, 90, 130, 200, 350]; q = lambda r: make_pipeline(StandardScaler(), QuadraticDiscriminantAnalysis(reg_param=r))
    return lines(x, "training rows", "cancer", "AUC", sizes(x, {"lda": make_pipeline(StandardScaler(), LinearDiscriminantAnalysis(solver="lsqr", shrinkage="auto")), "qda": q(0), "qda-shrunk": q(.2)}, X.to_numpy(), y, reps=20))
def gp():
    X, y = datasets.make_friedman1(900, 5, noise=1, random_state=0); x = [20, 40, 80, 160, 320]
    g = make_pipeline(StandardScaler(), GaussianProcessRegressor(ConstantKernel(10) * RBF(np.ones(5) * 2) + WhiteKernel(1), normalize_y=True, random_state=0)); out = sizes(x, {"gp": g, "ridge": make_pipeline(StandardScaler(), Ridge(1)), "gradient-boosting": GradientBoostingRegressor(n_estimators=200, learning_rate=.05, max_depth=3, random_state=0)}, X, y, True, 5)
    m = clone(g).fit(X[:160], y[:160]); p, s = m.predict(X[600:], return_std=True); return lines(x, "training rows", "friedman", "RMSE", out) | {"coverage90": float(np.mean(np.abs(p - y[600:]) < 1.645 * s))}
def gam():
    r = np.random.default_rng(0); X = pd.DataFrame(r.uniform(-2, 2, (900, 4)), columns=list("abcd")); base = np.sin(2 * X.a) + X.b ** 2 / 2 + .5 * X.c; res = {}
    for n, inter in (("curves", 0), ("interaction", 1.2)):
        y = (base + inter * X.a * X.d * 1.0 + r.normal(0, .4, 900)).to_numpy()
        for m, f in (("linear", lambda: P(X, LinearRegression())), ("gam", lambda: P(X, Ridge(1), extra=SplineTransformer(8))), ("lightgbm", lambda: lgb.LGBMRegressor(**G))): res[f"{n}|{m}"] = cv(f, X, y, True)
    return dots("curves", "RMSE", res)
def tree():
    X, y = L("loan"); x = [1, 2, 3, 4, 5, 6, 8, 10, 14, 20]
    return lines(x, "max_depth", "loan", "AUC", curve(x, lambda d: P(X, DecisionTreeClassifier(max_depth=d, random_state=0), scale=False), X, y))
def bagging():
    X, y = L("loan"); x = [1, 2, 5, 10, 25, 50, 100, 200]
    return lines(x, "trees", "loan", "AUC", {"bagging": [float(np.mean(cv(lambda: P(X, BaggingClassifier(n_estimators=k, random_state=0), scale=False), X, y, reps=2))) for k in x], "random-forest": [float(np.mean(cv(lambda: P(X, RandomForestClassifier(k, random_state=0), scale=False), X, y, reps=2))) for k in x]})
def random_forest():
    X, y = L("loan"); x = [1, 3, 5, 10, 20, 40]
    return lines(x, "min_samples_leaf", "loan", "AUC", {f"max_features={m}": [float(np.mean(cv(lambda: P(X, RandomForestClassifier(150, max_features=m, min_samples_leaf=k, random_state=0), scale=False), X, y, reps=2))) for k in x] for m in (.2, .5, 1.0)})
def extra_trees():
    X, y = L("cancer"); r = np.random.default_rng(0).normal(size=(len(y), 200)); x = [0, 20, 50, 100, 200]; out = {"random-forest": [], "extra-trees": []}; sec = {}
    for k in x:
        Z = np.hstack([X.to_numpy(), r[:, :k]])
        for n, M in (("random-forest", RandomForestClassifier), ("extra-trees", ExtraTreesClassifier)): t = time.time(); out[n].append(float(np.mean(cv(lambda: M(150, random_state=0), Z, y)))); sec[n] = round((time.time() - t) / 15, 2)
    return lines(x, "noise columns", "cancer", "AUC", out) | {"seconds": sec}
def adaboost():
    X, y = L("cancer"); x = [0, .05, .1, .2, .3]; X = X.to_numpy(); out = {"adaboost": [], "gradient-boosting": [], "random-forest": []}
    for q in x:
        for n, m in (("adaboost", AdaBoostClassifier(n_estimators=150, random_state=0)), ("gradient-boosting", GradientBoostingClassifier(n_estimators=100, learning_rate=.05, subsample=.7, random_state=0)), ("random-forest", RandomForestClassifier(150, min_samples_leaf=3, random_state=0))):
            v = []
            for s in range(2):
                o = np.zeros(len(y))
                for a, b in StratifiedKFold(5, shuffle=True, random_state=s).split(X, y):
                    z = y[a].copy(); f = np.random.default_rng(s).random(len(a)) < q; z[f] = 1 - z[f]; o[b] = clone(m).fit(X[a], z).predict_proba(X[b])[:, 1]
                v.append(roc_auc_score(y, o))
            out[n].append(float(np.mean(v)))
    return lines(x, "wrong labels", "cancer", "AUC", out)
def gradient_boosting():
    X, y = L("loan"); Z = codes(X); x = [10, 25, 50, 100, 200, 400, 800, 1600]; out = {}
    for lr in (.3, .1, .02):
        acc = np.zeros(len(x))
        for s in range(REP):
            o = np.zeros((len(x), len(y)))
            for a, b in StratifiedKFold(5, shuffle=True, random_state=s).split(Z, y):
                m = lgb.LGBMClassifier(**(G | dict(n_estimators=x[-1], learning_rate=lr))).fit(Z.iloc[a], y[a])
                for i, k in enumerate(x): o[i, b] = m.predict_proba(Z.iloc[b], num_iteration=k)[:, 1]
            acc += [roc_auc_score(y, v) for v in o]
        out[f"learning_rate={lr}"] = [float(v) for v in acc / REP]
    return lines(x, "trees", "loan", "AUC", out)
def xgboost():
    X, y = L("loan"); Z = codes(X); x = [1, 2, 3, 4, 6, 8, 10]
    return lines(x, "max_depth", "loan", "AUC", curve(x, lambda d: xgb.XGBClassifier(**(XG | dict(max_depth=d, n_estimators=200))), Z, y))
def lightgbm():
    X, y = L("loan"); Z = codes(X); x = [2, 4, 8, 15, 31, 63, 127]
    return lines(x, "num_leaves", "loan", "AUC", curve(x, lambda d: lgb.LGBMClassifier(**(G | dict(num_leaves=d, n_estimators=200))), Z, y))
def catboost():
    X, y = DATA["churn"][1](); cat = X.select_dtypes("object").columns; o = X.copy(); o[cat] = OrdinalEncoder().fit_transform(X[cat]); K = dict(iterations=250, learning_rate=.05, depth=5, verbose=0, thread_count=2, random_seed=0, allow_writing_files=False)
    return dots("churn", "AUC", {"native": cv(lambda: Cat(False), X, y), "numbers": cv(lambda: CatBoostClassifier(**K), o, y), "onehot": cv(lambda: P(X, CatBoostClassifier(**K), scale=False), X, y), "dropped": cv(lambda: Cat(False), X.drop(columns=["city"]), y)})
def oofs(d): return {m: np.load(ROOT / f"test-output/oof-{d}-{m}.npz") for m in (C if DATA[d][0] == "c" else R)}
def score(d, y, p): return float(roc_auc_score(y, p)) if DATA[d][0] == "c" else float(root_mean_squared_error(y, p))
rank = lambda p: pd.Series(p).rank(pct=True).to_numpy()
def voting():
    O = oofs("loan"); y = O["tree"]["y"]; S = ["logistic", "random-forest", "catboost"]; out = {k: [score("loan", y, O[k]["oof"][s]) for s in range(SEEDS)] for k in S}
    out["hard"] = [score("loan", y, sum((O[k]["oof"][s] > np.quantile(O[k]["oof"][s], .77)).astype(int) for k in S)) for s in range(SEEDS)]; out["soft"] = [score("loan", y, sum(O[k]["oof"][s] for k in S)) for s in range(SEEDS)]
    return dots("loan", "AUC", out)
def blending():
    x = [round(i / 10, 1) for i in range(11)]; out, corr = {}, {}
    for a, b, d in (("catboost", "logistic", "loan"), ("catboost", "lightgbm", "loan")):
        O = oofs(d); y = O[a]["y"]; out[b] = [float(np.mean([score(d, y, (1 - w) * O[a]["oof"][s] + w * O[b]["oof"][s]) for s in range(SEEDS)])) for w in x]; corr[b] = float(np.corrcoef(O[a]["oof"][0], O[b]["oof"][0])[0, 1])
    return lines(x, "weight", "loan", "AUC", out) | {"correlation": corr}
def climb(d, y, P, steps, idx):
    cur, picks, path = 0, [], []
    for k in range(steps):
        best = max(P, key=lambda m: score(d, y[idx], ((cur[idx] if k else 0) * k + P[m][idx]) / (k + 1)) * (1 if DATA[d][0] == "c" else -1)); cur = (cur * k + P[best]) / (k + 1); picks.append(best); path.append(cur)
    return picks, path
def hill_climbing():
    O = oofs("loan"); y = O["tree"]["y"]; Q = {m: rank(v["oof"][0]) for m, v in O.items()}; r = np.random.default_rng(0); N = 15; seen, new = np.zeros(N), np.zeros(N)
    for _ in range(20):
        a = r.random(len(y)) < .5; _, path = climb("loan", y, Q, N, np.flatnonzero(a)); seen += [score("loan", y[a], p[a]) for p in path]; new += [score("loan", y[~a], p[~a]) for p in path]
    return lines(list(range(1, N + 1)), "models added", "loan", "AUC", {"seen": [float(v) for v in seen / 20], "new": [float(v) for v in new / 20]}) | {"picks": climb("loan", y, Q, 8, np.arange(len(y)))[0]}
def stacking():
    X, y = L("loan"); names = ["logistic", "random-forest", "catboost"]; res = {"best": [], "average": [], "stack": [], "leaky": []}; leak_cv = []
    for s in range(4):
        a, b = next(StratifiedKFold(4, shuffle=True, random_state=s).split(X, y)); Xa, ya, Xb = X.iloc[a], y[a], X.iloc[b]; oof, ins, te = [], [], []
        for n in names:
            o = np.zeros(len(a))
            for i, j in StratifiedKFold(4, shuffle=True, random_state=s).split(Xa, ya): o[j] = C[n](X).fit(Xa.iloc[i], ya[i]).predict_proba(Xa.iloc[j])[:, 1]
            m = C[n](X).fit(Xa, ya); oof.append(o); ins.append(m.predict_proba(Xa)[:, 1]); te.append(m.predict_proba(Xb)[:, 1])
        lo = lambda p: np.log(np.clip(p, 1e-4, 1 - 1e-4) / (1 - np.clip(p, 1e-4, 1 - 1e-4))); T = lo(np.array(te).T); f = lambda P: LogisticRegression(C=.1).fit(lo(np.array(P).T), ya)
        res["best"].append(max(roc_auc_score(y[b], t) for t in te)); res["average"].append(roc_auc_score(y[b], np.mean(te, 0))); res["stack"].append(roc_auc_score(y[b], f(oof).decision_function(T))); g = f(ins); res["leaky"].append(roc_auc_score(y[b], g.decision_function(T))); leak_cv.append(roc_auc_score(ya, g.decision_function(lo(np.array(ins).T))))
    return dots("loan", "AUC", res) | {"leakyLocal": float(np.mean(leak_cv))}
ALL = [linear, ridge, lasso, elastic_net, logistic, naive_bayes, svm, lda_qda, gp, gam, tree, bagging, random_forest, extra_trees, adaboost, gradient_boosting, xgboost, lightgbm, catboost, voting, blending, hill_climbing, stacking]
def go(n): t = time.time(); r = globals()[n](); return n, r, round(time.time() - t)
if __name__ == "__main__":
    want = sys.argv[1:] or [f.__name__ for f in ALL]; f = Path(__file__).with_name("sweeps.json"); old = json.loads(f.read_text()) if f.exists() else {}; first = ["bagging", "random_forest", "stacking", "catboost", "gradient_boosting"]
    if not sys.argv[1:]: want = [n for n in want if n not in old]  # finished experiments are kept
    with ProcessPoolExecutor(int(os.environ.get("WORKERS", 3))) as ex:
        jobs = {ex.submit(go, n): n for n in sorted(want, key=lambda n: first.index(n) if n in first else 9)}
        for job in as_completed(jobs):
            if job.exception(): print("FAILED", jobs[job], repr(job.exception()), flush=True); continue
            n, r, s = job.result(); old[n] = r; f.write_text(json.dumps(old, indent=1))  # save each one as it lands
            e = {k: v for k, v in r.items() if k not in ("type", "x", "series", "rows", "xLabel", "data", "metric")}
            print(f"[{s}s] {n} {r['data']} {r['metric']}", *([f"\n   x={r['x']}"] + [f"\n   {k}: " + " ".join(f"{v:.4g}" for v in vs) for k, vs in r["series"].items()] if r["type"] == "lines" else [f"\n   {k}: {v['mean']:.4f} [{v['min']:.4f},{v['max']:.4f}]" for k, v in r["rows"].items()]), "\n  ", e or "", flush=True)
