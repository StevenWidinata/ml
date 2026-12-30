"""Data for the ensembling lab. Trains ten models on three datasets and saves how their errors move together.
With squared error the score of any blend is exact from this table: error(w) = w' G w, where G[i][j] is the mean of error i times error j.
Usage: python ensemble.py [prices|loan|diabetes ...]"""
import os
for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ[k] = "1"
import gc, json, sys, time, warnings; warnings.filterwarnings("ignore")
sys.path.append(sys.path.pop(0))
from pathlib import Path
import numpy as np, pandas as pd, lightgbm as lgb, xgboost as xgb
from catboost import CatBoostClassifier, CatBoostRegressor
from sklearn.compose import make_column_transformer
from sklearn.datasets import load_diabetes
from sklearn.ensemble import ExtraTreesClassifier, ExtraTreesRegressor, RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.model_selection import KFold, train_test_split
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.neural_network import MLPClassifier, MLPRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.svm import SVR
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
D = Path(__file__).parents[2] / "data" / "cases"; OUT = Path(__file__).parents[2] / "content" / "lab" / "ensemble.json"
def data(name):
    if name == "diabetes":
        X, y = load_diabetes(return_X_y=True, as_frame=True); a, b, c, d = train_test_split(X, y.to_numpy(), test_size=.4, random_state=0); return a.reset_index(drop=True), b, c, d, True
    a, b = pd.read_csv(D / name / "train.csv"), pd.read_csv(D / name / "test.csv"); truth = np.array(json.loads((D / name / "answers.json").read_text())["y"], float)
    if name == "prices":
        y = np.log1p(a.pop("price").to_numpy()); fix = lambda Z: Z.assign(log_area=np.log(np.where(Z.area_m2 / Z.rooms > 100, Z.area_m2 / 10, Z.area_m2))).drop(columns=["id", "area_m2"]); return fix(a), fix(b), y, np.log1p(truth), True
    y = a.pop("defaulted").to_numpy(float); f = lambda Z: Z.assign(burden=Z.loan_amount / Z.term_months / Z.income).drop(columns=["id", "collection_calls"]); return f(a), f(b), y, truth, False
def models(X, reg):
    c = X.select_dtypes("object").columns.tolist(); n = [k for k in X if k not in c]; R = dict(random_state=0); p = lambda a, b: b if reg else a
    pre = lambda z: make_column_transformer((make_pipeline(SimpleImputer(strategy="median", add_indicator=True), *([StandardScaler()] if z else [])), n), (OneHotEncoder(handle_unknown="ignore", min_frequency=5, sparse_output=False), c)); small = len(X) < 1000
    return {
        "linear": lambda: make_pipeline(pre(True), p(LogisticRegression(C=.3, max_iter=2000), Ridge(5))), "knn": lambda: make_pipeline(pre(True), p(KNeighborsClassifier(40), KNeighborsRegressor(15, weights="distance"))),
        "tree": lambda: make_pipeline(pre(False), p(DecisionTreeClassifier, DecisionTreeRegressor)(max_depth=4 if small else 6, min_samples_leaf=10, **R)), "forest": lambda: make_pipeline(pre(False), p(RandomForestClassifier, RandomForestRegressor)(150, min_samples_leaf=4, max_features=.4, **R)),
        "extra": lambda: make_pipeline(pre(False), p(ExtraTreesClassifier, ExtraTreesRegressor)(150, min_samples_leaf=4, max_features=.5, **R)),
        "lightgbm": lambda: make_pipeline(pre(False), p(lgb.LGBMClassifier, lgb.LGBMRegressor)(n_estimators=80 if small else 300, num_leaves=5 if small else 10, learning_rate=.04, subsample=.8, subsample_freq=1, colsample_bytree=.7, verbose=-1, n_jobs=1, **R)),
        "xgboost": lambda: make_pipeline(pre(False), p(xgb.XGBClassifier, xgb.XGBRegressor)(n_estimators=80 if small else 300, max_depth=2 if small else 4, learning_rate=.05, subsample=.8, colsample_bytree=.6, n_jobs=1, **R)),
        "catboost": lambda: make_pipeline(pre(False), p(CatBoostClassifier, CatBoostRegressor)(iterations=150 if small else 400, depth=4 if small else 5, learning_rate=.05, verbose=0, thread_count=1, allow_writing_files=False, random_seed=0)),
        "network": lambda: make_pipeline(pre(True), p(MLPClassifier, MLPRegressor)((32, 16), alpha=1 if small else .1, learning_rate_init=.01 if small else .003, max_iter=300 if small else 60, early_stopping=not small, **R)),
        "average": None}


def run(name):
    X, T, y, z, reg = data(name); folds = list(KFold(5, shuffle=True, random_state=0).split(X)); guess = lambda m, Z: m.predict(Z) if reg else m.predict_proba(Z)[:, 1]; E, F, keys = [], [], []
    for k, make in models(X, reg).items():
        t = time.time(); o, p = np.zeros(len(y)), np.zeros(len(z))
        for a, b in folds:
            if make is None: o[b], p = y[a].mean(), p + y[a].mean() / 5; continue
            m = make().fit(X.iloc[a], y[a]); o[b] = guess(m, X.iloc[b]); p += guess(m, T) / 5; del m; gc.collect()
        E.append(o - y); F.append(p - z); keys.append(k); print(f"{name} {k} {np.sqrt(np.mean((o - y) ** 2)):.4f} {np.sqrt(np.mean((p - z) ** 2)):.4f} {time.time() - t:.0f}s", flush=True)
    E, F = np.array(E), np.array(F); g = lambda M: [[float(f"{v:.6g}") for v in r] for r in M @ M.T / M.shape[1]]
    return dict(rows=[len(y), len(z)], models=keys, folds=[g(E[:, b]) for _, b in folds], sizes=[len(b) for _, b in folds], test=g(F))
if __name__ == "__main__":
    for n in sys.argv[1:] or ["diabetes", "prices", "loan"]: r = run(n); old = json.loads(OUT.read_text()) if OUT.exists() else {}; old[n] = r; OUT.write_text(json.dumps(old, separators=(",", ":")))
