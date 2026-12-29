import numpy as np
import pandas as pd
from lightgbm import LGBMRanker
from sklearn.decomposition import NMF

d, items = pd.read_csv("purchases.csv"), pd.read_csv("items.csv")
names = items["item"].to_numpy()
d["i"] = d["item"].map({k: i for i, k in enumerate(names)})
category, born = items.category.str[1:].astype(int).to_numpy(), items.first_day.to_numpy()
n, m = d.customer.max() + 1, len(names)

def table(rows, value=1.0):
    out = np.zeros((n, m))
    np.add.at(out, (rows.customer, rows["i"]), value)
    return out

def signals(past, now):
    """One number per customer and item for every idea about why they might buy it."""
    count = table(past)
    hot = np.bincount(past["i"], np.exp(-(now - past.day) / 14), minlength=m)
    liked = np.zeros((n, 8))
    np.add.at(liked, (past.customer, category[past["i"]]), 1)
    taste = ((liked + 0.3) / (liked + 0.3).sum(1, keepdims=True))[:, category]
    bought = (count > 0).astype(float)
    together = bought.T @ bought
    np.fill_diagonal(together, 0)
    size = count.sum(0) + 5
    together /= np.sqrt(np.outer(size, size))       # popular items meet everyone, so correct for that
    last3 = table(past.groupby("customer").tail(3))
    factors = NMF(12, init="nndsvda", max_iter=150, random_state=0)
    left = factors.fit_transform(np.log1p(count))
    return {"hot": np.tile(hot, (n, 1)), "taste": taste, "both": taste * hot, "again": table(past, np.exp(-(now - past.day) / 20)), "count": count,
            "similar": count @ together, "near": last3 @ together, "last3": last3, "factors": left @ factors.components_,
            "age": np.tile(np.clip(now - born, 0, 200), (n, 1)), "activity": np.tile(np.log1p(count.sum(1))[:, None], (1, m))}

def candidates(s, customers, k=60):
    """A quick score picks 60 of the 400 items. The ranker only sorts those."""
    quick = s["both"] / s["both"].max() + s["last3"] + s["near"] / s["near"].max()
    i = np.argsort(-quick, axis=1)[customers, :k].ravel()
    u = np.repeat(customers, k)
    return u, i, np.stack([v[u, i] for v in s.values()], 1)

def train(start):
    """Signals from before `start`, answers from the 14 days after it."""
    after = d[(d.day >= start) & (d.day < start + 14)]
    truth = table(after) > 0
    customers = np.unique(after.customer)
    u, i, X = candidates(signals(d[d.day < start], start), customers)
    return [LGBMRanker(n_estimators=200, learning_rate=0.05, num_leaves=15, min_child_samples=50, colsample_bytree=0.8, random_state=s, verbose=-1, n_jobs=3)
            .fit(X, truth[u, i].astype(int), group=np.full(len(customers), 60)) for s in range(3)]

def suggest(models, past, now):
    u, i, X = candidates(signals(past, now), np.arange(n))
    score = np.full((n, m), -np.inf)
    score[u, i] = sum(model.predict(X) for model in models)
    return np.argsort(-score, axis=1)[:, :10]

def map10(best, after):
    truth = table(after) > 0
    who = np.unique(after.customer)
    hit = np.take_along_axis(truth, best, 1)[who]
    return float(np.mean((hit * hit.cumsum(1) / np.arange(1, 11)).sum(1) / np.minimum(10, truth[who].sum(1))))

# Train on days 92 to 105, check on days 106 to 119. Then move everything two weeks forward.
print("local MAP@10", round(map10(suggest(train(92), d[d.day < 106], 106), d[d.day >= 106]), 4))
best = suggest(train(106), d, 120)
pd.DataFrame({"customer": np.arange(n), "items": [" ".join(names[row]) for row in best]}).to_csv("submission.csv", index=False)
