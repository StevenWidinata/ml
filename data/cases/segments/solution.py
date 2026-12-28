import numpy as np
import pandas as pd
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.mixture import GaussianMixture
from sklearn.preprocessing import StandardScaler

d = pd.read_csv("customers.csv")
# A postcode and a version number are codes. Their distances mean nothing, so they stay out.
F = d.drop(columns=["customer", "postcode", "app_version"])
for c in ("visits_per_month", "average_basket", "days_since_visit"):
    F[c] = np.log1p(F[c])
X = StandardScaler().fit_transform(F)

def fit(rows, k):
    return GaussianMixture(k, n_init=5, random_state=0).fit(rows)

# Stability: split the customers in half, fit on each half, and see if both agree on everyone.
def stability(k, repeats=4):
    scores = []
    for seed in range(repeats):
        i = np.random.default_rng(seed).permutation(len(X))
        a, b = fit(X[i[:len(X) // 2]], k), fit(X[i[len(X) // 2:]], k)
        scores.append(adjusted_rand_score(a.predict(X), b.predict(X)))
    return np.mean(scores)

for k in range(2, 8):
    m = fit(X, k)
    print(k, "groups, BIC", round(m.bic(X)), "silhouette", round(silhouette_score(X, m.predict(X)), 3), "stability", round(stability(k), 3))

model = fit(X, 5)
d["segment"] = model.predict(X)
# Describe each group in plain numbers. A segment you cannot name is a segment nobody can use.
print(d.drop(columns=["customer", "postcode", "app_version"]).groupby("segment").median().round(2))
print("sure of", round(float((model.predict_proba(X).max(1) > 0.9).mean()) * 100), "% of customers")
d[["customer", "segment"]].to_csv("submission.csv", index=False)
