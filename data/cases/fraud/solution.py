import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.metrics import average_precision_score

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train.pop("is_fraud").to_numpy()
d = pd.concat([train, test], ignore_index=True)   # rows are already in time order

# Every feature looks only at the same card's past, so it is known at the moment of payment.
card = d.groupby("card")
d["gap"] = card.minute.diff().fillna(1e5)
d["mean_before"] = card.amount.transform(lambda v: v.shift().expanding().mean())
d["ratio"] = d.amount / d.mean_before
last_hour = np.zeros(len(d))
for _, rows in card.indices.items():
    m = d.minute.to_numpy()[rows]
    last_hour[rows] = np.arange(len(m)) - np.searchsorted(m, m - 59)
d["last_hour"] = last_hour
seen = card.cumcount()
d["same_country"] = (d.groupby(["card", "country"]).cumcount() / seen.where(seen > 0)).fillna(-1)
d["hour"] = d.minute // 60 % 24
for c in ("category", "country"):
    d[c] = d[c].astype("category")

F = d.drop(columns=["id", "minute", "card"])
X, T = F[:len(train)], F[len(train):]
make = lambda seed: lgb.LGBMClassifier(n_estimators=200, learning_rate=0.03, num_leaves=8, min_child_samples=60, subsample=0.8,
                                       subsample_freq=1, colsample_bytree=0.7, verbose=-1, n_jobs=3, random_state=seed)

cuts = np.searchsorted(train.minute, train.minute.quantile([0.4, 0.55, 0.7, 0.85, 1.0]))
scores = []
for start, stop in zip(cuts, cuts[1:]):
    p = make(0).fit(X[:start], y[:start]).predict_proba(X[start:stop])[:, 1]
    scores.append(average_precision_score(y[start:stop], p))
print("average precision, window by window", np.round(scores, 3).tolist(), "mean", round(float(np.mean(scores)), 4))
print(pd.Series(make(0).set_params(importance_type="gain").fit(X, y).feature_importances_, X.columns).sort_values(ascending=False).round().head(4).to_dict())

p = np.mean([make(seed).fit(X, y).predict_proba(T)[:, 1] for seed in range(5)], axis=0)
pd.DataFrame({"id": test["id"], "is_fraud": p}).to_csv("submission.csv", index=False)
