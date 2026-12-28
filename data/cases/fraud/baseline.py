import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.metrics import average_precision_score

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")

def features(d):
    d = d.assign(hour=d.minute // 60 % 24)
    for c in ("category", "country"):
        d[c] = pd.Categorical(d[c], sorted(train[c].unique()))
    return d[["category", "amount", "country", "hour"]]

y = train["is_fraud"].to_numpy()
X, T = features(train), features(test)
make = lambda: lgb.LGBMClassifier(n_estimators=200, learning_rate=0.03, num_leaves=8, min_child_samples=60, verbose=-1, n_jobs=3, random_state=0)

# The test rows come later in time, so the validation rows must too.
split = train.minute.quantile(0.7)
past, later = np.flatnonzero(train.minute <= split), np.flatnonzero(train.minute > split)
p = make().fit(X.iloc[past], y[past]).predict_proba(X.iloc[later])[:, 1]
print(f"share of fraud {y[later].mean():.4f}  local average precision {average_precision_score(y[later], p):.4f}")

p = make().fit(X, y).predict_proba(T)[:, 1]
pd.DataFrame({"id": test["id"], "is_fraud": p}).to_csv("submission.csv", index=False)
