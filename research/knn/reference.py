"""Answers from scikit-learn that tests/knn.test.ts must reproduce."""
import json
from pathlib import Path
import numpy as np
from sklearn.neighbors import KNeighborsClassifier

rng = np.random.default_rng(3)
X, y, Q = rng.uniform(-1, 1, (80, 2)), rng.integers(0, 2, 80), rng.uniform(-1, 1, (25, 2))
Q = np.vstack([Q, X[:3]])  # three queries sit exactly on a training row
cases = []
for k in (1, 4, 7, 25):
    for weights in ("uniform", "distance"):
        for metric in ("euclidean", "manhattan"):
            for scale in (1, 0.05):
                s = np.array([scale, 1])
                m = KNeighborsClassifier(k, weights=weights, metric=metric, algorithm="brute").fit(X * s, y)
                cases.append({"k": k, "weights": weights, "metric": metric, "xScale": scale, "p": m.predict_proba(Q * s)[:, 1].tolist()})
Path(__file__).with_name("reference.json").write_text(json.dumps({"X": X.tolist(), "y": y.tolist(), "Q": Q.tolist(), "cases": cases}) + "\n")
