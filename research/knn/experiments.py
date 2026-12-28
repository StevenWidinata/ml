"""Measured results shown in the KNN lesson. Run: python research/knn/experiments.py
Every comparison is paired: all options see the same repeats of the same folds."""
import json, platform, warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import lightgbm, numpy as np, sklearn
from lightgbm import LGBMClassifier
from sklearn.datasets import load_breast_cancer, load_digits, load_wine
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, log_loss
from sklearn.model_selection import StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")
wine, cancer, digits = (f(return_X_y=True) for f in (load_wine, load_breast_cancer, load_digits))
knn = lambda k=5, **a: make_pipeline(StandardScaler(), KNeighborsClassifier(k, **a))


def oof(make, X, y, seed):
    p = np.zeros((len(y), len(np.unique(y))))
    for a, b in StratifiedKFold(5, shuffle=True, random_state=seed).split(X, y):
        p[b] = make(seed).fit(X[a], y[a]).predict_proba(X[b])
    return p


def summary(values):
    return {"mean": round(float(np.mean(values)), 5), "min": round(float(min(values)), 5), "max": round(float(max(values)), 5)}


def acc(make, data, repeats):
    X, y = data
    return [accuracy_score(y, oof(make, X, y, s).argmax(1)) for s in range(repeats)]


def scaling():
    out = []
    for name, data in (("wine", wine), ("breast cancer", cancer)):
        raw = acc(lambda s: KNeighborsClassifier(5), data, 20)
        scaled = acc(lambda s: knn(5), data, 20)
        out.append({"data": name, "raw": summary(raw), "scaled": summary(scaled), "scaledWins": int(sum(b > a for a, b in zip(raw, scaled))), "repeats": 20})
    return out


def noise():
    X, y = wine
    out = []
    for extra in (0, 5, 10, 20, 50, 100, 200):
        Z = np.hstack([X, np.random.default_rng(0).normal(size=(len(X), extra))])
        out.append({"extra": extra, "knn": summary(acc(lambda s: knn(5), (Z, y), 10)),
                    "forest": summary(acc(lambda s: RandomForestClassifier(200, random_state=s), (Z, y), 3))})
    return out


def blend():
    out = []
    boost = lambda s: LGBMClassifier(n_estimators=150, learning_rate=0.07, num_leaves=15, random_state=s, n_jobs=2, verbose=-1)
    for name, (X, y), k in (("breast cancer", cancer, 15), ("digits", digits, 5)):
        rows = {"LightGBM": [], "KNN": [], "Average": []}
        hits = {key: [] for key in rows}
        for s in range(5):
            a, b = oof(boost, X, y, s), oof(lambda s: knn(k, weights="distance"), X, y, s)
            for key, p in (("LightGBM", a), ("KNN", b), ("Average", (a + b) / 2)):
                rows[key].append(log_loss(y, p)); hits[key].append(accuracy_score(y, p.argmax(1)))
        out.append({"data": name, "k": k, "repeats": 5, "models": [
            {"name": n, "logLoss": summary(rows[n]), "accuracy": summary(hits[n])} for n in rows],
            "averageBeatsLightGBM": int(sum(c < a for a, c in zip(rows["LightGBM"], rows["Average"])))})
    return out


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as pool:
        a, b, c = [pool.submit(f) for f in (scaling, noise, blend)]
        result = {"scaling": a.result(), "noise": b.result(), "blend": c.result(),
                  "versions": {"python": platform.python_version(), "scikit-learn": sklearn.__version__, "lightgbm": lightgbm.__version__}}
    path = Path(__file__).with_name("results.json")
    path.write_text(json.dumps(result, indent=1) + "\n", encoding="utf8")
    print(json.dumps(result))
