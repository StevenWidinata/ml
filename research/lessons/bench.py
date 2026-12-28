"""Every classic model on the same datasets and folds. Writes bench.json: score per repeat."""
import json, os, sys, time, warnings
os.environ["OMP_NUM_THREADS"] = "2"
warnings.filterwarnings("ignore")
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np, pandas as pd
from sklearn import datasets
from sklearn.compose import make_column_transformer
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis, QuadraticDiscriminantAnalysis
from sklearn.ensemble import *
from sklearn.gaussian_process import GaussianProcessClassifier, GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF, WhiteKernel, ConstantKernel
from sklearn.impute import SimpleImputer
from sklearn.linear_model import *
from sklearn.metrics import roc_auc_score, root_mean_squared_error
from sklearn.model_selection import KFold, StratifiedKFold
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.neural_network import MLPClassifier, MLPRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler, SplineTransformer
from sklearn.svm import SVC, SVR
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
import lightgbm as lgb, xgboost as xgb
from catboost import CatBoostClassifier, CatBoostRegressor

ROOT = Path(__file__).parents[2]
def case(slug, target, log=False, n=3000):
    d = pd.read_csv(ROOT / f"data/cases/{slug}/train.csv").head(n)
    y = d.pop(target); d = d.drop(columns=["id", "collection_calls"], errors="ignore")
    return d, (np.log1p(y) if log else y).to_numpy()
def built(f):
    b = f(as_frame=True); return b.data, b.target.to_numpy()
DATA = {"cancer": ("c", lambda: built(datasets.load_breast_cancer)), "churn": ("c", lambda: case("churn", "churned")), "loan": ("c", lambda: case("loan", "defaulted")),
        "diabetes": ("r", lambda: built(datasets.load_diabetes)), "prices": ("r", lambda: case("prices", "price", True))}
def prep(X, scale=True, extra=None):
    cat = X.select_dtypes("object").columns.tolist(); num = [c for c in X if c not in cat]
    steps = [SimpleImputer(strategy="median")] + ([StandardScaler()] if scale else []) + ([extra] if extra else [])
    return make_column_transformer((make_pipeline(*steps), num), (OneHotEncoder(handle_unknown="ignore", sparse_output=False, min_frequency=5), cat))
def codes(X):
    X = X.copy()
    for c in X.select_dtypes("object"): X[c] = X[c].astype("category")
    return X
class Cat:
    def __init__(s, reg): s.reg = reg
    def fit(s, X, y):
        X = X.copy(); s.c = X.select_dtypes("object").columns.tolist()
        s.m = (CatBoostRegressor if s.reg else CatBoostClassifier)(iterations=400, learning_rate=.05, depth=5, verbose=0, thread_count=2, random_seed=0, cat_features=s.c, allow_writing_files=False).fit(X, y); return s
    def predict(s, X): return s.m.predict(X)
    def predict_proba(s, X): return s.m.predict_proba(X)
class Coded:
    def __init__(s, m): s.m = m
    def fit(s, X, y): s.t = {c: X[c].astype("category").cat.categories for c in X.select_dtypes("object")}; s.m.fit(s.f(X), y); return s
    def f(s, X): return X.assign(**{c: pd.Categorical(X[c], categories=v) for c, v in s.t.items()})
    def predict(s, X): return s.m.predict(s.f(X))
    def predict_proba(s, X): return s.m.predict_proba(s.f(X))
P = lambda X, m, **k: make_pipeline(prep(X, **k), m)
G = dict(n_estimators=300, learning_rate=.04, num_leaves=15, min_child_samples=15, subsample=.8, subsample_freq=1, colsample_bytree=.7, verbose=-1, n_jobs=2, random_state=0)
XG = dict(n_estimators=300, learning_rate=.04, max_depth=4, subsample=.8, colsample_bytree=.7, min_child_weight=5, n_jobs=2, random_state=0, enable_categorical=True, tree_method="hist")
C = {
 "knn": lambda X: P(X, KNeighborsClassifier(25, weights="distance")), "logistic": lambda X: P(X, LogisticRegression(C=.3, max_iter=3000)), "naive-bayes": lambda X: P(X, GaussianNB()),
 "svm": lambda X: P(X, SVC(C=1)), "lda": lambda X: P(X, LinearDiscriminantAnalysis(solver="lsqr", shrinkage="auto")), "qda": lambda X: P(X, QuadraticDiscriminantAnalysis(reg_param=.2)),
 "gam": lambda X: P(X, LogisticRegression(C=.1, max_iter=3000), extra=SplineTransformer(6, degree=3, extrapolation="linear")),
 "tree": lambda X: P(X, DecisionTreeClassifier(max_depth=5, min_samples_leaf=10, random_state=0), scale=False), "bagging": lambda X: P(X, BaggingClassifier(n_estimators=200, random_state=0), scale=False),
 "random-forest": lambda X: P(X, RandomForestClassifier(300, min_samples_leaf=3, random_state=0), scale=False), "extra-trees": lambda X: P(X, ExtraTreesClassifier(300, min_samples_leaf=3, random_state=0), scale=False),
 "adaboost": lambda X: P(X, AdaBoostClassifier(n_estimators=200, learning_rate=.3, random_state=0), scale=False), "gradient-boosting": lambda X: P(X, GradientBoostingClassifier(n_estimators=200, learning_rate=.05, max_depth=3, subsample=.8, random_state=0), scale=False),
 "mlp": lambda X: P(X, MLPClassifier((64, 32), alpha=1, early_stopping=True, max_iter=300, random_state=0)), "lightgbm": lambda X: Coded(lgb.LGBMClassifier(**G)), "xgboost": lambda X: Coded(xgb.XGBClassifier(**XG)), "catboost": lambda X: Cat(False)}
R = {
 "knn": lambda X: P(X, KNeighborsRegressor(15, weights="distance")), "linear": lambda X: P(X, LinearRegression()), "ridge": lambda X: P(X, Ridge(10)), "lasso": lambda X: P(X, LassoCV(cv=4, n_alphas=30)), "elastic-net": lambda X: P(X, ElasticNetCV(l1_ratio=.5, cv=4, n_alphas=30)),
 "svm": lambda X: P(X, SVR(C=(10 if len(X) < 1000 else 1), epsilon=.05)), "gam": lambda X: P(X, Ridge(5), extra=SplineTransformer(6, degree=3, extrapolation="linear")),
 "tree": lambda X: P(X, DecisionTreeRegressor(max_depth=6, min_samples_leaf=10, random_state=0), scale=False), "bagging": lambda X: P(X, BaggingRegressor(n_estimators=200, random_state=0), scale=False), "random-forest": lambda X: P(X, RandomForestRegressor(300, min_samples_leaf=3, max_features=.4, random_state=0), scale=False),
 "extra-trees": lambda X: P(X, ExtraTreesRegressor(300, min_samples_leaf=3, max_features=.6, random_state=0), scale=False), "adaboost": lambda X: P(X, AdaBoostRegressor(n_estimators=100, random_state=0), scale=False), "gradient-boosting": lambda X: P(X, GradientBoostingRegressor(n_estimators=300, learning_rate=.05, max_depth=3, subsample=.8, random_state=0), scale=False),
 "lightgbm": lambda X: Coded(lgb.LGBMRegressor(**G)), "xgboost": lambda X: Coded(xgb.XGBRegressor(**XG)), "catboost": lambda X: Cat(True)}
SEEDS = 4
def run(job):
    name, model = job; kind, load = DATA[name]; X, y = load(); t = time.time(); out = []; oofs = []
    if model == "svm" and kind == "r" and name == "diabetes": pass
    for s in range(SEEDS):
        folds = (StratifiedKFold if kind == "c" else KFold)(5, shuffle=True, random_state=s); oof = np.zeros(len(y))
        for a, b in folds.split(X, y):
            m = (C if kind == "c" else R)[model](X).fit(X.iloc[a], y[a])
            oof[b] = m.predict(X.iloc[b]) if kind == "r" else (m.decision_function(X.iloc[b]) if model == "svm" else m.predict_proba(X.iloc[b])[:, 1])
        out.append(roc_auc_score(y, oof) if kind == "c" else root_mean_squared_error(y, oof)); oofs.append(oof)
    np.savez_compressed(ROOT / f"test-output/oof-{name}-{model}.npz", oof=np.array(oofs), y=y)
    return name, model, out, time.time() - t
if __name__ == "__main__":
    jobs = [(d, m) for d, (k, _) in DATA.items() for m in (C if k == "c" else R)]; slow = {"catboost": 0, "bagging": 1, "random-forest": 2, "gradient-boosting": 2, "svm": 3}
    jobs.sort(key=lambda j: slow.get(j[1], 9)); res = {d: {} for d in DATA}; t = time.time()
    with ProcessPoolExecutor(5) as ex:
        for d, m, s, sec in ex.map(run, jobs): res[d][m] = {"mean": float(np.mean(s)), "min": float(min(s)), "max": float(max(s)), "seconds": round(sec / SEEDS / 5, 2)}
    Path(__file__).with_name("bench.json").write_text(json.dumps(res, indent=1)); print("total", round(time.time() - t))
    for d in res: print(d, " ".join(f"{m}:{v['mean']:.4f}" for m, v in sorted(res[d].items(), key=lambda x: x[1]["mean"] * (-1 if DATA[d][0] == "c" else 1))))
