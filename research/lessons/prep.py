"""Experiments for the preprocessing and validation lessons. Writes prep.json. Usage: python prep.py [name ...]"""
import os; os.environ.setdefault("OMP_NUM_THREADS", "1")
import re, time
from sweeps import *
from unsupervised import main
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.experimental import enable_iterative_imputer  # noqa: F401
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.impute import IterativeImputer, KNNImputer
from sklearn.metrics import average_precision_score, f1_score
from sklearn.model_selection import GroupKFold, RandomizedSearchCV, RepeatedStratifiedKFold, cross_val_score
from sklearn.preprocessing import QuantileTransformer, RobustScaler, TargetEncoder
CASES = ROOT / "data" / "cases"; sys.path.append(str(ROOT / "research" / "cases"))
auc = roc_auc_score; avg = lambda r: {k: [float(np.mean(c)) for c in v] for k, v in r.items()}
def hidden(slug, target):
    a = json.loads((CASES / slug / "answers.json").read_text()); tr, te = [pd.read_csv(CASES / slug / f"{f}.csv") for f in ("train", "test")]
    return tr.drop(columns=target), tr[target].to_numpy(), te, np.array(a["y"])
LR = lambda C=1: LogisticRegression(C=C, max_iter=3000)
SMALL = G | dict(n_estimators=150, n_jobs=1)


def missing_values():
    """Income is empty more often for people who later default."""
    X, y = L("loan"); num = X.select_dtypes("number").columns.tolist(); cat = ["job_type"]
    def lin(imp, D=X): n = [c for c in D if c not in cat]; return lambda: make_pipeline(make_column_transformer((make_pipeline(imp, StandardScaler()), n), (OneHotEncoder(), cat)), LR(.3))
    gone = X.drop(columns="income"); T = Coded
    return dots("loan", "AUC", {"logistic|column-out": cv(lin(SimpleImputer(strategy="median"), gone), gone, y), "logistic|median": cv(lin(SimpleImputer(strategy="median")), X, y), "logistic|knn-fill": cv(lin(make_pipeline(StandardScaler(), KNNImputer(n_neighbors=15))), X, y), "logistic|median-mark": cv(lin(SimpleImputer(strategy="median", add_indicator=True)), X, y),
        "lightgbm|median": cv(lambda: T(lgb.LGBMClassifier(**SMALL)), X.fillna(X[num].median()), y), "lightgbm|as-empty": cv(lambda: T(lgb.LGBMClassifier(**SMALL)), X, y)})


def outliers():
    """A growing share of floor areas typed with one zero too many, in training and in new rows alike."""
    X, y = L("prices"); X = X.assign(area_m2=np.where(X.area_m2 / X.rooms > 100, X.area_m2 / 10, X.area_m2)); x = [0, 1, 2, 5, 10]; r = {k: [[] for _ in x] for k in ("raw", "clipped", "repaired")}
    for j, p in enumerate(x):
        for s in range(3):
            g = np.random.default_rng(s); Z = X.assign(area_m2=np.where(g.random(len(X)) < p / 100, X.area_m2 * 10, X.area_m2)); hi = Z.area_m2.quantile(.99)
            for k, D in (("raw", Z), ("clipped", Z.assign(area_m2=Z.area_m2.clip(upper=min(hi, X.area_m2.max())))), ("repaired", Z.assign(area_m2=np.where(Z.area_m2 / Z.rooms > 100, Z.area_m2 / 10, Z.area_m2)))): r[k][j].append(np.mean(cv(lambda: P(D, Ridge(5)), D, y, True, 1)))
    return lines(x, "typing mistakes", "prices", "RMSE of log price", avg(r))


def duplicates():
    """The same rows stored twice. One copy lands in training, the other in the test fold."""
    X, y = L("loan"); T, yt = X[1500:], y[1500:]; X, y = X[:1500].reset_index(drop=True), y[:1500]; x = [0, 5, 10, 20, 40]; r = {k: [[] for _ in x] for k in ("cv", "whole-groups", "new")}; make = lambda: P(X, ExtraTreesClassifier(200, random_state=0), scale=False)
    for j, p in enumerate(x):
        for s in range(3):
            g = np.random.default_rng(s); i = np.r_[np.arange(1500), g.choice(1500, int(1500 * p / 100), False)]; Z, z = X.iloc[i].reset_index(drop=True), y[i]
            for k, sp in (("cv", StratifiedKFold(5, shuffle=True, random_state=s).split(Z, z)), ("whole-groups", GroupKFold(5, shuffle=True, random_state=s).split(Z, z, i))):
                o = np.zeros(len(z))
                for a, b in sp: o[b] = make().fit(Z.iloc[a], z[a]).predict_proba(Z.iloc[b])[:, 1]
                r[k][j].append(auc(z, o))
            r["new"][j].append(auc(yt, make().fit(Z, z).predict_proba(T)[:, 1]))
    return lines(x, "copied rows", "loan", "AUC", avg(r))


def scaling():
    X, y = L("loan"); X = X.drop(columns="job_type").fillna(X.drop(columns="job_type").median()); out = {}
    S = {"raw": lambda: "passthrough", "standard": StandardScaler, "quantile": lambda: QuantileTransformer(n_quantiles=200, output_distribution="normal", random_state=0)}
    M = {"knn": lambda: KNeighborsClassifier(50), "logistic": lambda: LogisticRegression(C=1, max_iter=300), "mlp": lambda: MLPClassifier((32,), alpha=1, early_stopping=True, max_iter=200, random_state=0), "lightgbm": lambda: lgb.LGBMClassifier(**SMALL)}
    for m, f in M.items():
        for k, sc in S.items(): out[f"{m}|{k}"] = cv(lambda: make_pipeline(sc(), f()), X, y)
    return dots("loan", "AUC", out)


class Count(BaseEstimator, TransformerMixin):
    def fit(s, X, y=None): s.c = [pd.Series(c).value_counts() for c in np.asarray(X).T]; return s
    def transform(s, X): return np.column_stack([pd.Series(c).map(k).fillna(0) for c, k in zip(np.asarray(X).T, s.c)])
def encoding():
    """A city code with 45 values, in churn. Every other column is the same."""
    from sklearn.preprocessing import OrdinalEncoder
    X, y = L("churn"); rest = [c for c in X if c != "city"]; num = X.select_dtypes("number").columns.tolist(); cat = [c for c in rest if c not in num]; out = {}
    E = {"dropped": "drop", "numbers": OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1), "counts": Count(), "onehot": OneHotEncoder(handle_unknown="ignore", min_frequency=5, sparse_output=False), "target": TargetEncoder(random_state=0)}
    for m, f in (("logistic", lambda: LR(.3)), ("lightgbm", lambda: lgb.LGBMClassifier(**SMALL))):
        for k, e in E.items(): out[f"{m}|{k}"] = cv(lambda: make_pipeline(make_column_transformer((SimpleImputer(strategy="median"), num), (OneHotEncoder(sparse_output=False), cat), (e, ["city"])), StandardScaler(), f()), X, y)
    return dots("churn", "AUC", out)


def target_encoding():
    """3,000 rows. The smaller the groups, the more a plain average remembers its own rows."""
    x = [3, 5, 10, 25, 100]; r = {k: [[] for _ in x] for k in ("fold-score", "new-score", "safe-encoding")}
    for j, size in enumerate(x):
        for s in range(6):
            g = np.random.default_rng(s); n = 9000; k = 3000 // size; c = g.integers(0, k, n); e = g.normal(0, .8, k); z = g.normal(size=(n, 2)); y = (g.random(n) < 1 / (1 + np.exp(-(e[c] + .7 * z[:, 0])))).astype(int); a, b = np.arange(3000), np.arange(3000, n); C = pd.Series(c)
            m = pd.Series(y[a]).groupby(c[a]).mean(); naive = C.map(m).fillna(y[a].mean()).to_numpy(); A = np.c_[naive, z]; o = np.zeros(3000)
            for u, v in StratifiedKFold(5, shuffle=True, random_state=s).split(a, y[a]): o[v] = LR().fit(A[u], y[u]).predict_proba(A[v])[:, 1]
            r["fold-score"][j].append(auc(y[a], o)); r["new-score"][j].append(auc(y[b], LR().fit(A[a], y[a]).predict_proba(A[b])[:, 1]))
            t = TargetEncoder(random_state=s); q = np.c_[t.fit_transform(c[a, None], y[a]), z[a]]; r["safe-encoding"][j].append(auc(y[b], LR().fit(q, y[a]).predict_proba(np.c_[t.transform(c[b, None]), z[b]])[:, 1]))
    return lines(x, "rows per value", "made-groups", "AUC", avg(r))


def feature_selection():
    """The target is a coin flip, so the honest answer is 0.5."""
    x = [10, 100, 1000, 5000]; r = {k: [[] for _ in x] for k in ("outside", "inside")}
    for s in range(20):
        g = np.random.default_rng(s); y = g.permutation(np.r_[np.zeros(100, int), np.ones(100, int)]); X = g.normal(size=(200, 5000)); f = StratifiedKFold(5, shuffle=True, random_state=s)
        for j, n in enumerate(x):
            Z = X[:, :n]; best = SelectKBest(f_classif, k=10).fit(Z, y).get_support(); m = lambda: make_pipeline(StandardScaler(), LR(.1))
            r["outside"][j].append(cross_val_score(m(), Z[:, best], y, cv=f, scoring="roc_auc").mean()); r["inside"][j].append(cross_val_score(make_pipeline(SelectKBest(f_classif, k=10), m()), Z, y, cv=f, scoring="roc_auc").mean())
    return lines(x, "noise columns", "coin", "AUC", avg(r))


def imbalance():
    """2% of the rows are positive. Average precision, and how many times too high the average probability is."""
    from sklearn.neighbors import NearestNeighbors
    ap, off = {}, {}; D, Y = datasets.make_classification(40000, 12, n_informative=6, n_redundant=2, n_clusters_per_class=2, weights=[.98], class_sep=.8, flip_y=.004, random_state=2)
    def smote(X, y, g):
        P_ = X[y == 1]; k = min(5, len(P_) - 1); nb = NearestNeighbors(n_neighbors=k + 1).fit(P_).kneighbors(P_)[1][:, 1:]; n = (y == 0).sum() - len(P_); i = g.integers(0, len(P_), n); j = nb[i, g.integers(0, k, n)]; return np.r_[X, P_[i] + g.random((n, 1)) * (P_[j] - P_[i])], np.r_[y, np.ones(n, int)]
    for s in range(6):
        g = np.random.default_rng(s); i = g.permutation(len(Y)); X, y = D[i], Y[i]; a, b = np.arange(8000), np.arange(8000, 40000); neg = g.permutation(np.flatnonzero(y[a] == 0)); keep = np.r_[np.flatnonzero(y[a] == 1), neg[:10 * y[a].sum()]]
        for m, f in (("logistic", lambda w: make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced" if w else None, max_iter=1000))), ("lightgbm", lambda w: lgb.LGBMClassifier(**(SMALL | dict(num_leaves=8)), class_weight="balanced" if w else None))):
            for k, (A, z, w) in {"untouched": (X[a], y[a], 0), "weights": (X[a], y[a], 1), "fewer-negatives": (X[a][keep], y[a][keep], 0), "smote": (*smote(X[a], y[a], g), 0)}.items(): p = f(w).fit(A, z).predict_proba(X[b])[:, 1]; ap.setdefault(f"{m}|{k}", []).append(average_precision_score(y[b], p)); off.setdefault(f"{m}|{k}", []).append(p.mean() / y[b].mean())
    return dots("rare", "Average precision", ap) | {"times_too_high": {k: round(float(np.mean(v)), 2) for k, v in off.items()}}


def reviews():
    X, y, T, yt = hidden("reviews", "positive"); k = ~X.text.duplicated().to_numpy(); return X.text[k].reset_index(drop=True), y[k], T.text, yt
STOP = set("the a an and or but if is are was were be been i you he she it we they this that these those of to in on at for with not no nor do does did have has had my your his her its our their me him them would could should so than too very can will just as from by about yang di ke dari dan ini itu tidak gk saya untuk dengan juga ada bisa".split())
STEPS = {"no-tags": lambda t: re.sub(r"<[^>]+>", " ", t), "no-links": lambda t: re.sub(r"https?://\S+", " ", t), "lowercase": str.lower, "no-stop-words": lambda t: " ".join(w for w in t.split() if w.lower().strip(".,!?") not in STOP)}
def text_cleanup():
    """TF-IDF keeps capitals here, so that lower case is a real step. Trained on 5 different halves, scored on the hidden reviews."""
    A, y, B, yt = reviews(); V = lambda: TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, lowercase=False, token_pattern=r"[^\s.,!?<>/\"=:]+"); out = {}
    alls = lambda t: STEPS["lowercase"](STEPS["no-links"](STEPS["no-tags"](t)))
    for k, f in {"untouched": lambda t: t, **STEPS, "first-three": alls}.items():
        P_, Q = A.map(f), B.map(f)
        for s in range(5): i = np.random.default_rng(s).permutation(len(A))[:2200]; v = V(); out.setdefault(k, []).append(auc(yt, LR(3).fit(v.fit_transform(P_[i]), y[i]).decision_function(v.transform(Q))))
    return dots("reviews", "AUC", out)


def near(w):
    a = "abcdefghijklmnopqrstuvwxyz"; s = [(w[:i], w[i:]) for i in range(len(w) + 1)]
    return {p + q[1:] for p, q in s if q} | {p + q[1] + q[0] + q[2:] for p, q in s if len(q) > 1} | {p + c + q for p, q in s for c in a} | {p + c + q[1:] for p, q in s if q for c in a}
def typos():
    from more import misspell
    A, y, B, yt = reviews(); low = lambda t: re.findall(r"[a-z0-9$]+", STEPS["no-links"](STEPS["no-tags"](t)).lower()); A, B = A.map(low), B.map(low); count = pd.Series([w for t in A for w in t]).value_counts(); good = count[count >= 15].to_dict(); memo = {}
    def fix(w):
        if w in good or len(w) < 4: return w
        if w not in memo: c = [v for v in near(w) if v in good]; memo[w] = max(c, key=good.get) if c else w
        return memo[w]
    x = [0, 10, 20, 40, 60]; r = {k: [[] for _ in x] for k in ("words", "corrected", "characters")}; vec = {"words": TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), "characters": TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=3, sublinear_tf=True)}; vec["corrected"] = TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True); prep_ = {"words": " ".join, "characters": " ".join, "corrected": lambda t: " ".join(map(fix, t))}
    for k, v in vec.items():
        m = LR(3).fit(v.fit_transform(A.map(prep_[k])), y)
        for j, p in enumerate(x):
            for s in range(3): g = np.random.default_rng(s); r[k][j].append(auc(yt, m.decision_function(v.transform(B.map(lambda t: prep_[k]([misspell(w, g) if g.random() < p / 100 else w for w in t]))))))
    return lines(x, "misspelled", "reviews", "AUC", avg(r))


def truncation():
    """Reviews of 100 words or more. The model learns from all reviews, cut the same way."""
    A, y, B, yt = reviews(); low = lambda t: STEPS["no-links"](STEPS["no-tags"](t)).lower().split(); A, B = A.map(low), B.map(low); lon = B.map(len).to_numpy() >= 100; B, yt = B[lon], yt[lon]; x = [10, 20, 40, 80, 160]; r = {k: [[] for _ in x] for k in ("head", "tail", "ends", "windows")}
    cut = {"head": lambda t, n: t[:n], "tail": lambda t, n: t[-n:], "ends": lambda t, n: t if len(t) <= n else t[:n // 2] + t[-(n - n // 2):]}
    V = lambda: TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)
    for j, n in enumerate(x):
        for s in range(3):
            i = np.random.default_rng(s).permutation(len(A))[:3000]
            for k, f in cut.items(): v = V(); m = LR(3).fit(v.fit_transform([" ".join(f(t, n)) for t in A[i]]), y[i]); r[k][j].append(auc(yt, m.decision_function(v.transform([" ".join(f(t, n)) for t in B]))))
            W = lambda T: [(q, " ".join(t[a:a + n])) for q, t in enumerate(T) for a in range(0, max(1, len(t) - n // 2), max(1, n // 2))]
            q, t = zip(*W(A[i])); v = V(); m = LR(3).fit(v.fit_transform(t), y[i][list(q)]); q, t = zip(*W(B)); r["windows"][j].append(auc(yt, pd.Series(m.decision_function(v.transform(t))).groupby(list(q)).mean()))
    return lines(x, "words kept", "long-only", "AUC", avg(r))


def augmentation():
    """Handwritten digits. A shifted 3 is still a 3, a mirrored one is not."""
    import torch; from torch import nn; torch.set_num_threads(1)
    X, y = datasets.load_digits(return_X_y=True); X = torch.tensor(X.reshape(-1, 1, 8, 8) / 16, dtype=torch.float32); y = torch.tensor(y); x = [50, 100, 300, 1000]; r = {k: [[] for _ in x] for k in ("no-copies", "shifts", "mirrors", "mixup")}
    def shift(b): i, j = torch.randint(-1, 2, (2,)).tolist(); return torch.roll(nn.functional.pad(b, (1, 1, 1, 1)), (i, j), (2, 3))[:, :, 1:-1, 1:-1]
    for s in range(3):
        o = torch.tensor(np.random.default_rng(s).permutation(len(X)))
        for j, n in enumerate(x):
            a, b = o[:n], o[1000:]
            for k in r:
                torch.manual_seed(s); net = nn.Sequential(nn.Conv2d(1, 24, 3, padding=1), nn.BatchNorm2d(24), nn.ReLU(), nn.Conv2d(24, 48, 3, padding=1), nn.BatchNorm2d(48), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Dropout(.3), nn.Linear(768, 10)); steps = 600; opt = torch.optim.AdamW(net.parameters(), 2e-3, weight_decay=.01); plan = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=steps)
                for _ in range(steps):
                    i = a[torch.randint(0, n, (32,))]; q, t = X[i], nn.functional.one_hot(y[i], 10).float()
                    if k == "shifts": q = shift(q)
                    if k == "mirrors" and torch.rand(1) < .5: q = q.flip(3)
                    if k == "mixup": w = float(torch.distributions.Beta(.4, .4).sample()); p = torch.randperm(32); q, t = w * q + (1 - w) * q[p], w * t + (1 - w) * t[p]
                    loss = nn.functional.cross_entropy(net(q), t); opt.zero_grad(); loss.backward(); opt.step(); plan.step()
                net.eval()
                with torch.no_grad(): r[k][j].append(float((net(X[b]).argmax(1) == y[b]).float().mean()))
    return lines(x, "pictures", "digits", "Accuracy", avg(r))


def spectrogram():
    """The calls of the sound case, cut into windows of different length. A small CNN reads the picture."""
    import torch; from torch import nn; torch.set_num_threads(1); F = nn.functional
    a = json.loads((CASES / "sounds/answers.json").read_text()); d = pd.read_csv(CASES / "sounds/train.csv"); names, y = np.unique(d.call, return_inverse=True); y = torch.tensor(y); A, B = [np.load(CASES / f"sounds/{f}.npz")["waves"].astype(np.float32) / 127 for f in ("train", "test")]; x = [32, 64, 128, 256, 512]; r = {k: [[] for _ in x] for k in ("loudness", "log-loudness", "log-no-hum")}
    def pic(W, n, k):
        """Every picture gets 32 rows and 32 columns, so the network is the same for each window length."""
        s = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(W, n, axis=1)[:, ::max(1, n // 2)] * np.hanning(n), axis=2)).transpose(0, 2, 1) * 128 / n; hz = np.fft.rfftfreq(n, 1 / 2000); s = s[:, (hz >= 60) & (hz < 860)]
        if k != "loudness": s = np.log(s + .05)
        if k == "log-no-hum": s = s - np.median(s, 2, keepdims=True)
        s = s.astype(np.float32)
        t = F.interpolate(torch.tensor(s)[:, None], (32, 32), mode="area" if s.shape[1] >= 32 else "bilinear"); return (t - t.mean((2, 3), keepdim=True)) / t.std((2, 3), keepdim=True)
    def fit(X, t, seed, steps=260):
        torch.manual_seed(seed); L = lambda i, o: [nn.Conv2d(i, o, 3, padding=1, bias=False), nn.BatchNorm2d(o), nn.ReLU(), nn.MaxPool2d(2)]; net = nn.Sequential(*L(1, 16), *L(16, 32), *L(32, 64), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, len(names))); opt = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=.02); plan = torch.optim.lr_scheduler.OneCycleLR(opt, 6e-3, total_steps=steps)
        for _ in range(steps): i = torch.randint(0, len(X), (48,)); loss = F.cross_entropy(net(X[i]), t[i], label_smoothing=.05); opt.zero_grad(); loss.backward(); opt.step(); plan.step()
        return net.eval()
    for j, n in enumerate(x):
        for k in r:
            P_, Q = pic(A, n, k), pic(B, n, k)
            for s in range(3):
                net = fit(P_, y, s)
                with torch.no_grad(): q = names[net(Q).argmax(1).numpy()]
                r[k][j].append(f1_score(a["y"], q, average="macro"))
    return lines(x, "window", "sounds", "Macro F1", avg(r))


def tremor():
    X, y, T, yt = hidden("tremor", "tremor"); return X, y, T, yt
def group_features():
    """Tremor case, whole patients in each fold. Each step adds columns built from the patient's own recordings."""
    X, y, _, _ = tremor(); S = ["heart_rate", "skin_temp", "shake_power", "shake_hz", "wrist_turns"]; X = X.assign(shake_power=np.log(X.shake_power), wrist_turns=np.log1p(X.wrist_turns)); g = X.groupby("patient")[S]; base = X[["age", "weight_kg", "hour", "hours_since_dose", *S]]; mean = g.transform("median").add_suffix("_usual"); diff = (X[S] - g.transform("median")).add_suffix("_change"); out = {}
    for m, f in (("logistic", lambda: make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LR(.05))), ("lightgbm", lambda: lgb.LGBMClassifier(**(SMALL | dict(num_leaves=5, min_child_samples=80))))):
        for k, D in {"raw-readings": base, "plus-usual": base.join(mean), "plus-change": base.join(diff), "only-change": diff.join(X[["hour", "hours_since_dose"]])}.items():
            for s in range(3):
                o = np.zeros(len(y))
                for a, b in GroupKFold(5, shuffle=True, random_state=s).split(D, y, X.patient): o[b] = f().fit(D.iloc[a], y[a]).predict_proba(D.iloc[b])[:, 1]
                out.setdefault(f"{m}|{k}", []).append(log_loss(y, o))
    return dots("tremor", "Log loss", out)


def store():
    X, y, T, yt = hidden("sales", "sales"); f = lambda d: d.assign(date=pd.to_datetime(d.date)); return f(X), np.log1p(y), f(T), np.log1p(yt)
def dates():
    """Store sales, 28 days in the past hidden three times. Only the date columns change."""
    X, y, _, _ = store(); day = (X.date - X.date.min()).dt.days; end = day.max() + 1; one = lambda c: pd.get_dummies(c, dtype=float); w = X.date.dt.dayofweek; doy = X.date.dt.dayofyear
    base = pd.concat([one(X.store), one(X["item"]).add_prefix("i"), X[["promo", "holiday"]]], axis=1); wave = pd.DataFrame({f"{n}{k}": f(2 * np.pi * k * doy / 365.25) for k in (1, 2) for n, f in (("s", np.sin), ("c", np.cos))})
    F = {"no-date": base, "day-number": base.assign(day=day), "weekday-number": base.assign(day=day, w=w), "weekday-onehot": base.assign(day=day).join(one(w).add_prefix("w")), "plus-waves": base.assign(day=day).join(one(w).add_prefix("w")).join(wave)}; out = {}
    for m, f in (("ridge", lambda: make_pipeline(StandardScaler(), Ridge(1))), ("lightgbm", lambda: lgb.LGBMRegressor(**SMALL))):
        for k, D in F.items():
            for c in (end - 84, end - 56, end - 28): a, b = (day < c).to_numpy(), ((day >= c) & (day < c + 28)).to_numpy(); out.setdefault(f"{m}|{k}", []).append(root_mean_squared_error(y[b], f().fit(D[a], y[a]).predict(D[b])))
    return dots("sales", "RMSE of log sales", out)


def k_fold():
    """How far is the local score from the score on 7,000 other rows? Average distance over 30 draws of the training rows."""
    d = pd.read_csv(CASES / "churn/train.csv"); a = json.loads((CASES / "churn/answers.json").read_text()); t = pd.read_csv(CASES / "churn/test.csv").assign(churned=a["y"]); d = pd.concat([d, t]); y = d.pop("churned").to_numpy(); X = pd.get_dummies(d.drop(columns=["id", "city"]), dtype=float); X = X.fillna(X.median()).to_numpy(); m = lambda: make_pipeline(StandardScaler(), LR(.1)); x = [200, 400, 800, 1600]; r = {k: [[] for _ in x] for k in ("one-split", "five-folds", "five-by-five")}
    for s in range(40):
        i = np.random.default_rng(s).permutation(len(y))
        for j, n in enumerate(x):
            u, v = i[:n], i[-7000:]; true = auc(y[v], m().fit(X[u], y[u]).predict_proba(X[v])[:, 1]); q = cross_val_score(m(), X[u], y[u], cv=RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=s), scoring="roc_auc")
            for k, e in (("one-split", q[0]), ("five-folds", q[:5].mean()), ("five-by-five", q.mean())): r[k][j].append(abs(e - true))
    return lines(x, "training rows", "churn", "Distance in AUC", avg(r))


def group_folds():
    X, y, T, yt = tremor(); cols = [c for c in X if c not in ("id", "patient", "device")]; A, B = X[cols].fillna(5), T[cols].fillna(5); out = {}
    for m, f in (("logistic", lambda s: make_pipeline(StandardScaler(), LR(.1))), ("random-forest", lambda s: RandomForestClassifier(150, min_samples_leaf=5, max_features=.4, random_state=s)), ("lightgbm", lambda s: lgb.LGBMClassifier(**(G | dict(num_leaves=31, n_jobs=1, random_state=s))))):
        for s in range(3):
            for k, sp in (("random-folds", StratifiedKFold(5, shuffle=True, random_state=s).split(A, y)), ("whole-patients", GroupKFold(5, shuffle=True, random_state=s).split(A, y, X.patient))):
                o = np.zeros(len(y))
                for a, b in sp: o[b] = f(s).fit(A.iloc[a], y[a]).predict_proba(A.iloc[b])[:, 1]
                out.setdefault(f"{m}|{k}", []).append(log_loss(y, o))
            out.setdefault(f"{m}|new-patients", []).append(log_loss(yt, f(s).fit(A, y).predict_proba(B)[:, 1]))
    return dots("tremor", "Log loss", out)


def time_splits():
    """12 made-up shops over 400 days. The faster their level wanders, the more a random fold can copy the day before and after."""
    x = [0, 1, 2, 4, 8]; r = {k: [[] for _ in x] for k in ("random-folds", "past-exams", "hidden-month")}; make = lambda: lgb.LGBMRegressor(n_estimators=200, learning_rate=.08, num_leaves=31, min_child_samples=10, verbose=-1, n_jobs=1)
    for s in range(6):
        g = np.random.default_rng(s); step = g.normal(size=(12, 428)); shop, day = [v.ravel() for v in np.meshgrid(np.arange(12), np.arange(428), indexing="ij")]; noise = g.normal(0, .15, len(day)); week = g.normal(0, .25, 7)
        for j, k in enumerate(x):
            y = (np.cumsum(step * k / 100, 1).ravel() + week[day % 7] + noise); X = pd.DataFrame(dict(shop=pd.Categorical(shop), day=day, weekday=day % 7)); old = day < 400; A, z = X[old].reset_index(drop=True), y[old]; o = np.zeros(len(z)); e = []
            for a, b in KFold(5, shuffle=True, random_state=s).split(A): o[b] = make().fit(A.iloc[a], z[a]).predict(A.iloc[b])
            for c in (316, 344, 372): a, b = (A.day < c).to_numpy(), ((A.day >= c) & (A.day < c + 28)).to_numpy(); e.append(root_mean_squared_error(z[b], make().fit(A[a], z[a]).predict(A[b])))
            r["random-folds"][j].append(root_mean_squared_error(z, o)); r["past-exams"][j].append(np.mean(e)); r["hidden-month"][j].append(root_mean_squared_error(y[~old], make().fit(A, z).predict(X[~old])))
    return lines(x, "wander", "wandering", "RMSE of log sales", avg(r))


def nested():
    """150 rows of the loan case. The best of many settings, by its own folds and on 2,000 other rows."""
    X, y = L("loan"); X = pd.get_dummies(X, dtype=float); X = X.fillna(X.median()).to_numpy(); x = [1, 5, 15, 30]; r = {k: [[] for _ in x] for k in ("best-score", "nested-score", "new")}; g = np.random.default_rng(0)
    space = [dict(n_estimators=25, max_depth=int(g.integers(1, 9)), min_samples_leaf=int(g.integers(1, 25)), max_features=float(g.uniform(.15, 1)), random_state=int(g.integers(1000))) for _ in range(30)]
    for s in range(14):
        i = np.random.default_rng(s).permutation(len(y)); a, b = i[:150], i[-2000:]; out = list(StratifiedKFold(5, shuffle=True, random_state=s).split(a, y[a])); S = np.zeros((30, 5)); N = np.zeros((30, 5)); W = np.zeros((30, 5))
        for q, p in enumerate(space):
            for f, (u, v) in enumerate(out):
                m = ExtraTreesClassifier(**p).fit(X[a[u]], y[a[u]]); S[q, f] = auc(y[a[v]], m.predict_proba(X[a[v]])[:, 1]); N[q, f] = np.mean([auc(y[a[u][d]], ExtraTreesClassifier(**p).fit(X[a[u][c]], y[a[u][c]]).predict_proba(X[a[u][d]])[:, 1]) for c, d in StratifiedKFold(3, shuffle=True, random_state=s).split(u, y[a[u]])])
        new = np.array([auc(y[b], ExtraTreesClassifier(**p).fit(X[a], y[a]).predict_proba(X[b])[:, 1]) for p in space])
        for j, n in enumerate(x):
            for t in range(10): k = np.random.default_rng(t).permutation(30)[:n]; q = k[S[k].mean(1).argmax()]; r["best-score"][j].append(S[q].mean()); r["new"][j].append(new[q]); r["nested-score"][j].append(np.mean([S[k[N[k, f].argmax()], f] for f in range(5)]))
    return lines(x, "settings tried", "small-loan", "AUC", avg(r))


def adversarial():
    """Test customers are picked more and more among newcomers. Weights come from the train-or-test model."""
    d = pd.read_csv(CASES / "churn/train.csv"); a = json.loads((CASES / "churn/answers.json").read_text()); d = pd.concat([d, pd.read_csv(CASES / "churn/test.csv").assign(churned=a["y"])]); y = d.pop("churned").to_numpy(); X = pd.get_dummies(d.drop(columns=["id", "city"]), dtype=float); X = X.fillna(X.median()).to_numpy(); ten = (np.argsort(np.argsort(X[:, 0] + np.random.default_rng(0).random(len(y)))) / len(y)); x = [0, 1, 2, 3, 4]; r = {k: [[] for _ in x] for k in ("cv", "weighted", "hidden-score")}; adv = [[] for _ in x]; m = lambda: make_pipeline(StandardScaler(), LR(.1))
    for s in range(8):
        for j, k in enumerate(x):
            g = np.random.default_rng(s); p = np.exp(-k * ten) / (1 + np.exp(-k * ten)); t = g.random(len(y)) < p * .6 / p.mean() * .5; A, B = np.flatnonzero(~t), np.flatnonzero(t); Z, z = np.r_[X[A], X[B]], np.r_[np.zeros(len(A)), np.ones(len(B))]; q = np.zeros(len(z))
            for u, v in StratifiedKFold(5, shuffle=True, random_state=s).split(Z, z): q[v] = lgb.LGBMClassifier(**(SMALL | dict(n_estimators=60, num_leaves=8, random_state=s))).fit(Z[u], z[u]).predict_proba(Z[v])[:, 1]
            adv[j].append(auc(z, q)); w = q[:len(A)] / (1 - q[:len(A)]); o = np.zeros(len(A))
            for u, v in StratifiedKFold(5, shuffle=True, random_state=s).split(A, y[A]): o[v] = m().fit(X[A[u]], y[A[u]]).predict_proba(X[A[v]])[:, 1]
            r["cv"][j].append(auc(y[A], o)); r["weighted"][j].append(auc(y[A], o, sample_weight=w)); r["hidden-score"][j].append(auc(y[B], m().fit(X[A], y[A]).predict_proba(X[B])[:, 1]))
    return lines([round(float(np.mean(v)), 2) for v in adv], "train or test", "shifted-churn", "AUC", avg(r))


def leakage():
    """Four mistakes, each with the score the folds promise and the score on rows that were never touched."""
    out = {}; put = lambda k, p, d: (out.setdefault(f"{k}|fold-score", []).append(p), out.setdefault(f"{k}|new-score", []).append(d)); X, y, T, yt = hidden("loan", "defaulted"); num = [c for c in X.select_dtypes("number") if c != "id"]; A0, B0 = X[num].fillna(X[num].median()), T[num].fillna(X[num].median())
    def fold(M, A, y, s):
        o = np.zeros(len(y))
        for u, v in StratifiedKFold(5, shuffle=True, random_state=s).split(A, y): o[v] = M().fit(A[u], y[u]).predict_proba(A[v])[:, 1]
        return auc(y, o)
    for s in range(4):
        i = np.random.default_rng(s).permutation(len(y))[:600]; A, B, z = A0.to_numpy()[i], B0.to_numpy(), y[i]; no = [q for q, c in enumerate(num) if c != "collection_calls"]; lr = lambda: LR(.3)
        c = StandardScaler().fit(np.r_[A[:, no], B[:, no]]); put("leak-scaler", fold(lr, c.transform(A[:, no]), z, s), auc(yt, lr().fit(c.transform(A[:, no]), z).predict_proba(c.transform(B[:, no]))[:, 1]))
        g = np.random.default_rng(s); N, M = g.normal(size=(600, 2000)), g.normal(size=(len(yt), 2000)); k = SelectKBest(f_classif, k=20).fit(N, z).get_support(); P_, Q = np.c_[c.transform(A[:, no]), N[:, k]], np.c_[c.transform(B[:, no]), M[:, k]]; put("leak-choice", fold(lr, P_, z, s), auc(yt, lr().fit(P_, z).predict_proba(Q)[:, 1]))
        b = np.r_[np.arange(600), g.choice(600, 300)]; f = lambda: ExtraTreesClassifier(150, random_state=s, n_jobs=1); put("leak-copies", fold(f, A[b][:, no], z[b], s), auc(yt, f().fit(A[b][:, no], z[b]).predict_proba(B[:, no])[:, 1]))
        h = StandardScaler().fit(A); put("leak-future", fold(lr, h.transform(A), z, s), auc(yt, lr().fit(h.transform(A), z).predict_proba(h.transform(B))[:, 1]))
    return dots("loan600", "AUC", out)


def leaderboard():
    """200 real LightGBM and linear models on churn. The public part has 300 rows, the private part 2,000."""
    X, y, T, yt = hidden("churn", "churned"); X, T = [pd.get_dummies(d.drop(columns="id"), dtype=float) for d in (X, T)]; T = T.reindex(columns=X.columns, fill_value=0); med = X.median(); X, T = X.fillna(med).to_numpy(), T.fillna(med).to_numpy(); g = np.random.default_rng(0); O, N = [], []
    for q in range(200):
        c = g.permutation(X.shape[1])[:int(X.shape[1] * g.uniform(.4, 1))]; f = (lambda: make_pipeline(StandardScaler(), LR(10 ** p))) if q % 2 else (lambda: lgb.LGBMClassifier(n_estimators=int(p * 40 + 130), num_leaves=6, learning_rate=.05, verbose=-1, n_jobs=1, random_state=q)); p = g.uniform(-3, 0); o = np.zeros(1500); i = np.arange(1500)
        for u, v in StratifiedKFold(5, shuffle=True, random_state=0).split(i, y[i]): o[v] = f().fit(X[i[u]][:, c], y[i[u]]).predict_proba(X[i[v]][:, c])[:, 1]
        O.append(auc(y[i], o)); N.append(f().fit(X[i][:, c], y[i]).predict_proba(T[:, c])[:, 1])
    O, N = np.array(O), np.array(N); x = [1, 3, 10, 30, 100]; r = {k: [[] for _ in x] for k in ("public-best", "private-by-public", "private-by-cv")}
    for s in range(40):
        i = np.random.default_rng(s).permutation(len(yt)); pub, pri = i[:300], i[-2000:]; A = np.array([auc(yt[pub], p[pub]) for p in N]); B = np.array([auc(yt[pri], p[pri]) for p in N])
        for j, n in enumerate(x):
            for t in range(5): k = np.random.default_rng(100 * s + t).permutation(200)[:n]; b = k[A[k].argmax()]; r["public-best"][j].append(A[b]); r["private-by-public"][j].append(B[b]); r["private-by-cv"][j].append(B[k[O[k].argmax()]])
    return lines(x, "submissions", "churn-board", "AUC", avg(r))


ALL = [missing_values, outliers, duplicates, scaling, encoding, target_encoding, feature_selection, imbalance, text_cleanup, typos, truncation, augmentation, spectrogram, group_features, dates, k_fold, group_folds, time_splits, nested, adversarial, leakage, leaderboard]
def go(n): t = time.time(); return n, globals()[n](), round(time.time() - t)
if __name__ == "__main__": main(ALL, "prep.json", go)
