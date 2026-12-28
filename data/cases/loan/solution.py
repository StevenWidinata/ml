import lightgbm as lgb
import numpy as np
import pandas as pd
from catboost import CatBoostClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold

def features(d):
    d = d.drop(columns=["id", "collection_calls"])  # calls happen after a default, so the future leaks in
    monthly = d.loan_amount / d.term_months
    return d.assign(monthly=monthly, burden=monthly / d.income, missing=d.isna().sum(axis=1), no_income=d.income.isna().astype(int))

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train.pop("defaulted").to_numpy()
X, T = features(train), features(test)
X["job_type"], T["job_type"] = X["job_type"].astype("category"), T["job_type"].astype("category")

def light(seed):
    return lgb.LGBMClassifier(n_estimators=250, learning_rate=0.03, num_leaves=8, min_child_samples=30, subsample=0.8,
                              subsample_freq=1, colsample_bytree=0.7, verbose=-1, n_jobs=3, random_state=seed)

def cat(seed):
    return CatBoostClassifier(iterations=350, learning_rate=0.04, depth=5, cat_features=["job_type"], random_seed=seed,
                              verbose=0, allow_writing_files=False, thread_count=3)

def run(make, seeds):
    oof, new = np.zeros(len(X)), np.zeros(len(T))
    for seed in seeds:
        for a, b in StratifiedKFold(5, shuffle=True, random_state=seed).split(X, y):
            model = make(seed).fit(X.iloc[a], y[a])
            oof[b] += model.predict_proba(X.iloc[b])[:, 1] / len(seeds)
            new += model.predict_proba(T)[:, 1] / (5 * len(seeds))
    return oof, new

a, b = run(light, [0]), run(cat, [0])  # add seeds here for a steadier score
print(f"LightGBM {roc_auc_score(y, a[0]):.4f}  CatBoost {roc_auc_score(y, b[0]):.4f}  average {roc_auc_score(y, a[0] + b[0]):.4f}")
pd.DataFrame({"id": test["id"], "defaulted": (a[1] + b[1]) / 2}).to_csv("submission.csv", index=False)
