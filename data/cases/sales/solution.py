import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor

train, test = (pd.read_csv(f, parse_dates=["date"]) for f in ("train.csv", "test.csv"))
d = pd.concat([train, test], ignore_index=True)
d["log"] = np.log1p(d.sales)                       # errors in RMSLE are ratios, so work with logs
d["day"] = (d.date - d.date.min()).dt.days
last = d.day[len(train) - 1]
series = ["store", "item"]

X = d[["promo", "holiday"]].copy()
for c in series:
    X[c] = d[c].astype("category")
X["weekday"], X["month"], X["monthday"], X["yearday"] = d.date.dt.dayofweek, d.date.dt.month, d.date.dt.day, d.date.dt.dayofyear
# The test covers 28 days, so on its last day the newest known sale is 28 days old. Every feature obeys that.
g = d.groupby(series).log
for k in (28, 35, 42):
    X[f"lag{k}"] = g.shift(k)
for w in (7, 28, 56):
    X[f"mean{w}"] = g.transform(lambda v: v.shift(28).rolling(w).mean())
X["same_weekday"] = d.groupby([d.store, d.item, X.weekday]).log.transform(lambda v: v.shift(4).rolling(6).mean())

def forecast(first_day, seeds=5):
    """Trains on everything before first_day and predicts the 28 days after. The model learns the change against the recent level."""
    a, b = d.index[(d.day < first_day) & (d.day > 80)], d.index[(d.day >= first_day) & (d.day < first_day + 28)]
    out = 0
    for seed in range(seeds):
        m = LGBMRegressor(n_estimators=500, learning_rate=0.03, num_leaves=15, min_child_samples=40, subsample=0.8, subsample_freq=1,
                          colsample_bytree=0.8, random_state=seed, verbose=-1, n_jobs=3)
        out = out + m.fit(X.loc[a], d.log[a] - X.mean28[a]).predict(X.loc[b]) / seeds
    return b, np.expm1(out + X.mean28[b]).clip(lower=0)

scores = []
for back in (3, 2, 1):                              # three exams of 28 days, all in the past
    b, p = forecast(last + 1 - 28 * back, seeds=1)
    scores.append(np.sqrt(np.mean((np.log1p(p) - d.log[b]) ** 2)))
print("three exams", np.round(scores, 4), "mean", np.mean(scores).round(4))

b, p = forecast(last + 1)
d.loc[b, ["id"]].assign(sales=p).to_csv("submission.csv", index=False)
