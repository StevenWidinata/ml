import numpy as np
import pandas as pd
from catboost import CatBoostClassifier
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def features(d):
    return d.drop(columns="id").assign(
        calls_new=d.support_calls * (d.tenure_months < 18),
        fee_per_hour=d.monthly_fee / (d.hours_watched + 1),
        big_discount=((d.discount_pct >= 25) & (d.tenure_months > 10)).astype(int))

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train.pop("churned").to_numpy()
X, T = features(train), features(test)
text = X.select_dtypes("object").columns.tolist()
numbers = [c for c in X if c not in text]

def linear(seed):
    prepare = make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
        (OneHotEncoder(handle_unknown="ignore", min_frequency=5), text))
    return make_pipeline(prepare, LogisticRegression(C=0.3, max_iter=2000))

def boosted(seed):
    return CatBoostClassifier(iterations=350, learning_rate=0.04, depth=5, cat_features=text, random_seed=seed,
                              verbose=0, allow_writing_files=False, thread_count=3)

def run(make, seeds):
    oof, new = np.zeros(len(X)), np.zeros(len(T))
    for seed in seeds:
        for a, b in StratifiedKFold(5, shuffle=True, random_state=seed).split(X, y):
            model = make(seed).fit(X.iloc[a], y[a])
            oof[b] += model.predict_proba(X.iloc[b])[:, 1] / len(seeds)
            new += model.predict_proba(T)[:, 1] / (5 * len(seeds))
    return oof, new

rank = lambda p: pd.Series(p).rank(pct=True).to_numpy()
a, b = run(linear, [0]), run(boosted, [0])  # add seeds here for a steadier score
print(f"linear {roc_auc_score(y, a[0]):.4f}  CatBoost {roc_auc_score(y, b[0]):.4f}")
print(f"blend  {roc_auc_score(y, rank(a[0]) + rank(b[0])):.4f}")
pd.DataFrame({"id": test["id"], "churned": (rank(a[1]) + rank(b[1])) / 2}).to_csv("submission.csv", index=False)
