"""scikit-learn answers for tests/cluster.test.ts."""
import json, numpy as np; from pathlib import Path
from sklearn.cluster import *; from sklearn.mixture import GaussianMixture; from sklearn.neighbors import LocalOutlierFactor; from sklearn.ensemble import IsolationForest; from sklearn.datasets import make_blobs, make_moons
A, _ = make_blobs([60, 60, 60], centers=[[0, 0], [3, 0], [1, 5]], cluster_std=[.3, .5, 1.2], random_state=0); B, _ = make_moons(160, noise=.1, random_state=0); start = A[[0, 1, 2]]
km = KMeans(3, init=start, n_init=1, algorithm="lloyd", tol=0).fit(A); f = lambda v: np.round(v, 10).tolist()
out = dict(A=f(A), B=f(B), start=f(start), kmeans=dict(labels=km.labels_.tolist(), inertia=km.inertia_), hierarchical={l: AgglomerativeClustering(3, linkage=l).fit_predict(A).tolist() for l in ("ward", "average", "complete", "single")}, dbscan=DBSCAN(eps=.22, min_samples=6).fit_predict(B).tolist(),
  hdbscan={str(m): [HDBSCAN(min_cluster_size=m).fit_predict(Z).tolist() for Z in (A, B)] for m in (8, 15, 25)}, gmm={c: float(GaussianMixture(3, covariance_type=c, n_init=10, tol=1e-8, max_iter=1000, random_state=0).fit(A).score(A)) for c in ("full", "spherical")}, lof=f(-LocalOutlierFactor(12).fit(A).negative_outlier_factor_), iforest=f(-IsolationForest(n_estimators=1000, random_state=0).fit(A).score_samples(A)))
Path(__file__).with_name("cluster_reference.json").write_text(json.dumps(out))
