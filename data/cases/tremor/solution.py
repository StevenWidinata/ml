import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss
from sklearn.model_selection import GroupKFold, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y, patient = train.pop("tremor").to_numpy(), train["patient"]
sensors = ["heart_rate", "skin_temp", "shake_power", "shake_hz", "wrist_turns"]

def raw(d):
    return d.drop(columns=["id", "patient"]).assign(device=d.device.astype("category"))

def own_normal(d):
    """Each reading minus the same person's usual reading. Test patients bring all their recordings, so it works for them too."""
    d = d.assign(shake_power=np.log(d.shake_power), wrist_turns=np.log1p(d.wrist_turns))
    out = d[["hours_since_dose", "hour"]].copy()
    for c in sensors:
        out[c] = d[c] - d.groupby("patient")[c].transform("median")
        around = out[c].groupby(d.patient)                             # two recordings before and two after
        out[c + "_near"] = around.transform(lambda v: v.rolling(5, center=True, min_periods=1).mean())
    return out

def linear():
    return make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(C=0.05, max_iter=2000))
def boosted(trees=130, leaves=5):
    return LGBMClassifier(n_estimators=trees, learning_rate=0.03, num_leaves=leaves, min_child_samples=30, subsample=0.8,
                          subsample_freq=1, colsample_bytree=0.7, random_state=0, verbose=-1, n_jobs=3)

def run(make, X, T, folds):
    oof, new = np.zeros(len(X)), np.zeros(len(T))
    for a, b in folds:
        model = make().fit(X.iloc[a], y[a])
        oof[b] = model.predict_proba(X.iloc[b])[:, 1]
        new += model.predict_proba(T)[:, 1] / len(folds)
    return oof, new

mixed = list(StratifiedKFold(5, shuffle=True, random_state=0).split(train, y))
people = list(GroupKFold(5).split(train, y, groups=patient))
big = lambda: boosted(400, 31)
print("same model, random folds   ", round(log_loss(y, run(big, raw(train), raw(test), mixed)[0]), 4))
print("same model, whole patients ", round(log_loss(y, run(big, raw(train), raw(test), people)[0]), 4))

X, T = own_normal(train), own_normal(test)
print("own normal, LightGBM       ", round(log_loss(y, run(boosted, X, T, people)[0]), 4))
oof, new = run(linear, X, T, people)
print("own normal, linear         ", round(log_loss(y, oof), 4))
pd.DataFrame({"id": test["id"], "tremor": new}).to_csv("submission.csv", index=False)
