"""One experiment per lesson about learning without labels. Writes unsupervised.json. Usage: python unsupervised.py [name ...]"""
import json, os, sys, time, warnings
os.environ.setdefault("OMP_NUM_THREADS", "2"); warnings.filterwarnings("ignore")
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path
import numpy as np
from scipy import sparse
from sklearn import datasets
from sklearn.cluster import AgglomerativeClustering, DBSCAN, HDBSCAN, KMeans
from sklearn.decomposition import NMF, PCA, TruncatedSVD
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LogisticRegression
from sklearn.manifold import TSNE, trustworthiness
from sklearn.metrics import adjusted_rand_score as ari, roc_auc_score
from sklearn.mixture import GaussianMixture
from sklearn.model_selection import StratifiedKFold, StratifiedShuffleSplit
from sklearn.neighbors import KNeighborsClassifier, LocalOutlierFactor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import MinMaxScaler, StandardScaler
def lines(x, x_label, data, metric, series): return dict(type="lines", x=x, xLabel=x_label, data=data, metric=metric, series={k: [float(v) for v in s] for k, s in series.items()})
def dots(data, metric, rows): return dict(type="dots", data=data, metric=metric, rows={k: dict(mean=float(np.mean(v)), min=float(min(v)), max=float(max(v))) for k, v in rows.items()})
def few(make, X, y, n=200, reps=12):
    """Accuracy on unseen rows after training on n labelled ones."""
    s = StratifiedShuffleSplit(reps, train_size=n, random_state=0); return [float(make().fit(X[a], y[a]).score(X[b], y[b])) for a, b in s.split(X, y)]
digits = lambda: datasets.load_digits(return_X_y=True)
LR = lambda: LogisticRegression(C=1, max_iter=400)
def k_means():
    X, y = digits(); X = X / 16; x = [5, 10, 20, 50, 100, 200]; f = []
    for k in x: Z = np.exp(-KMeans(k, n_init=2, random_state=0).fit(X).transform(X) ** 2 / 3); f.append(np.mean(few(LR, np.hstack([X, StandardScaler().fit_transform(Z) * .3]), y)))
    return lines(x, "clusters", "digits", "Accuracy", {"with-clusters": f, "raw": [np.mean(few(LR, X, y))] * len(x)})
def hierarchical():
    X, y = datasets.load_wine(return_X_y=True); X = StandardScaler().fit_transform(X); r = {k: [] for k in ("ward-linkage", "average-linkage", "complete-linkage", "single-linkage", "k-means")}
    for s in range(20):
        i = np.random.default_rng(s).choice(len(y), 140, False)
        for k in list(r)[:4]: r[k].append(ari(y[i], AgglomerativeClustering(3, linkage=k.split("-")[0]).fit_predict(X[i])))
        r["k-means"].append(ari(y[i], KMeans(3, n_init=5, random_state=s).fit_predict(X[i])))
    return dots("wine", "ARI", r)
def dbscan():
    x = [.05, .08, .12, .16, .2, .25, .3, .4]; r = {"dbscan": np.zeros(len(x)), "k-means": np.zeros(len(x))}; R = 15
    for s in range(R):
        X, y = datasets.make_moons(400, noise=.07, random_state=s); N = np.random.default_rng(s).uniform([-1.5, -1], [2.5, 1.5], (30, 2)); X, y = np.vstack([X, N]), np.r_[y, np.full(30, -1)]
        for j, e in enumerate(x): r["dbscan"][j] += ari(y, DBSCAN(eps=e, min_samples=8).fit_predict(X)) / R
        r["k-means"] += ari(y, KMeans(2, n_init=5, random_state=0).fit_predict(X)) / R
    return lines(x, "eps", "moons", "ARI", r)
def hdbscan():
    r = {"hdbscan": [], "dbscan": [], "k-means": []}
    for s in range(15):
        X, y = datasets.make_blobs([250, 250, 250], centers=[[0, 0], [4, 0], [2, 7]], cluster_std=[.25, .7, 1.7], random_state=s)
        r["hdbscan"].append(ari(y, HDBSCAN(min_cluster_size=25).fit_predict(X))); r["dbscan"].append(max(ari(y, DBSCAN(eps=e, min_samples=8).fit_predict(X)) for e in np.linspace(.1, 1.5, 25))); r["k-means"].append(ari(y, KMeans(3, n_init=5, random_state=0).fit_predict(X)))
    return dots("densities", "ARI", r)
def gmm():
    r = {"gmm-full": [], "gmm-round": [], "k-means": []}
    for s in range(15):
        X, y = datasets.make_blobs(600, centers=3, random_state=s, cluster_std=1.); X = X @ np.array([[.6, -.63], [-.4, .85]])
        r["gmm-full"].append(ari(y, GaussianMixture(3, n_init=4, random_state=0).fit_predict(X))); r["gmm-round"].append(ari(y, GaussianMixture(3, covariance_type="spherical", n_init=4, random_state=0).fit_predict(X))); r["k-means"].append(ari(y, KMeans(3, n_init=5, random_state=0).fit_predict(X)))
    return dots("stretched", "ARI", r)
def pca():
    X, y = digits(); X = X / 16 + np.random.default_rng(0).normal(0, .35, X.shape); x = [2, 5, 10, 15, 20, 30, 40, 64]; P = PCA(64).fit_transform(X)
    k = lambda: KNeighborsClassifier(5); return lines(x, "components", "noisy-digits", "Accuracy", {"knn": [np.mean(few(k, P[:, :n], y, 600)) for n in x], "logistic": [np.mean(few(LR, P[:, :n], y, 600)) for n in x]})
def documents(n=3000, words=1500, topics=8, seed=0):
    """Made-up word counts: every topic has favourite words, every document mixes topics."""
    r = np.random.default_rng(seed); T = r.dirichlet(np.full(words, .05), topics); W = r.dirichlet(np.full(topics, .25), n); C = np.array([r.multinomial(r.integers(12, 40), p) for p in W @ T]); beta = np.array([2.5, -2, 1.5, -1.5, 0, 0, 1, -1])
    return sparse.csr_matrix(C), (r.random(n) < 1 / (1 + np.exp(-2 * (W @ beta)))).astype(int), W
def auc(Z, y, make): return [roc_auc_score(y[b], make().fit(Z[a], y[a]).predict_proba(Z[b])[:, 1]) for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(Z, y)]
def trees():
    import lightgbm as lgb; return lgb.LGBMClassifier(n_estimators=120, learning_rate=.05, num_leaves=8, verbose=-1, n_jobs=2, random_state=0)
def tfidf(C):
    from sklearn.feature_extraction.text import TfidfTransformer; return TfidfTransformer(sublinear_tf=True).fit_transform(C)
def svd():
    C, y, _ = documents(); X = tfidf(C); x = [2, 4, 8, 16, 32, 64]; Z = TruncatedSVD(64, random_state=0).fit_transform(X)
    return lines(x, "components", "documents", "AUC", {"svd-trees": [np.mean(auc(Z[:, :k], y, trees)) for k in x], "words-trees": [np.mean(auc(X.toarray().astype("float32"), y, trees))] * len(x), "words-linear": [np.mean(auc(X, y, LR))] * len(x)})
def nmf():
    C, y, W = documents(); X = tfidf(C); r = {}
    for n, Z in (("nmf", NMF(8, init="nndsvda", max_iter=300, random_state=0).fit_transform(X)), ("svd", TruncatedSVD(8, random_state=0).fit_transform(X))):
        c = np.abs(np.corrcoef(Z.T, W.T)[:8, 8:]); r[n] = c.max(0).tolist()
    return dots("documents", "Match", r)
def tsne():
    X, y = digits(); X = X[:900] / 16; x = [2, 5, 10, 20, 30, 50, 100]; P = PCA(2).fit_transform(X)
    return lines(x, "perplexity", "digits", "Trustworthiness", {"t-sne": [trustworthiness(X, TSNE(2, perplexity=p, init="pca", random_state=0, max_iter=600).fit_transform(X), n_neighbors=10) for p in x], "pca": [trustworthiness(X, P, n_neighbors=10)] * len(x)})
def normal_and_odd(seed, share):
    X, y = datasets.load_breast_cancer(return_X_y=True); r = np.random.default_rng(seed); g, b = np.flatnonzero(y == 1), np.flatnonzero(y == 0); k = int(round(share * len(g) / (1 - share))); i = np.r_[g, r.choice(b, k, False)]; return StandardScaler().fit_transform(X[i]), (y[i] == 0).astype(int)
def isolation_forest():
    x = [.01, .02, .05, .1, .2, .35]; r = {"isolation-forest": [], "lof": []}
    for q in x:
        a, b = [], []
        for s in range(15): X, y = normal_and_odd(s, q); a.append(roc_auc_score(y, -IsolationForest(n_estimators=150, random_state=s).fit(X).score_samples(X))); b.append(roc_auc_score(y, -LocalOutlierFactor(20).fit(X).negative_outlier_factor_))
        r["isolation-forest"].append(np.mean(a)); r["lof"].append(np.mean(b))
    return lines(x, "share of odd rows", "odd-cells", "AUC", r)
def lof():
    x = [3, 5, 10, 20, 40, 80]; r = {"lof": np.zeros(len(x)), "isolation-forest": np.zeros(len(x))}; R = 15
    for s in range(R):  # odd rows sit just outside a tight group, but well inside the range of the wide one
        g = np.random.default_rng(s); t = g.uniform(0, 2 * np.pi, 15); X = np.vstack([g.normal(0, .15, (300, 2)), g.normal([4, 0], 1.2, (300, 2)), np.c_[np.cos(t), np.sin(t)] * g.uniform(.8, 1.2, (15, 1))]); y = np.r_[np.zeros(600), np.ones(15)]
        for j, k in enumerate(x): r["lof"][j] += roc_auc_score(y, -LocalOutlierFactor(k).fit(X).negative_outlier_factor_) / R
        r["isolation-forest"] += roc_auc_score(y, -IsolationForest(n_estimators=150, random_state=s).fit(X).score_samples(X)) / R
    return lines(x, "n_neighbors", "densities", "AUC", r)
def autoencoder():
    import torch; from torch import nn; torch.set_num_threads(2); X, y = digits(); X = X / 16; T = torch.tensor(X, dtype=torch.float32); feats = []
    for s in range(3):
        torch.manual_seed(s); g = np.random.default_rng(s); body = nn.Sequential(nn.Linear(64, 256), nn.ReLU(), nn.Linear(256, 256), nn.ReLU()); out = nn.Linear(256, 64); o = torch.optim.Adam([*body.parameters(), *out.parameters()], 1e-3)
        for _ in range(60):
            for i in torch.randperm(len(T)).split(128):
                Z = T[i]; swap = torch.rand_like(Z) < .2; other = T[torch.randint(len(T), (len(i), 64)), torch.arange(64)]; loss = ((out(body(torch.where(swap, other, Z))) - Z) ** 2).mean(); o.zero_grad(); loss.backward(); o.step()
        with torch.no_grad(): feats.append(body(T).numpy())
    s = StandardScaler().fit_transform; L2 = lambda: LogisticRegression(C=.03, max_iter=400)
    return dots("digits", "Accuracy", {"raw": few(LR, X, y, 100), "pca": few(LR, PCA(30).fit_transform(X), y, 100), "dae": [v for F in feats for v in few(L2, s(F), y, 100, 6)]})
ALL = [k_means, hierarchical, dbscan, hdbscan, gmm, pca, svd, nmf, tsne, isolation_forest, lof, autoencoder]
def go(n): t = time.time(); return n, globals()[n](), round(time.time() - t)
def main(all_, file, go):
    f = Path(__file__).with_name(file); old = json.loads(f.read_text()) if f.exists() else {}; want = sys.argv[1:] or [g.__name__ for g in all_ if g.__name__ not in old]
    with ProcessPoolExecutor(int(os.environ.get("WORKERS", 3))) as ex:
        jobs = {ex.submit(go, n): n for n in want}
        for job in as_completed(jobs):
            if job.exception(): print("FAILED", jobs[job], repr(job.exception()), flush=True); continue
            n, r, s = job.result(); old[n] = r; f.write_text(json.dumps(old, indent=1)); print(f"[{s}s] {n} {r['metric']} x={r.get('x')}", *[f"\n   {k}: " + " ".join(f"{v:.3f}" for v in (vs if isinstance(vs, list) else vs.values())) for k, vs in (r.get("series") or r["rows"]).items()], flush=True)
if __name__ == "__main__": main(ALL, "unsupervised.json", go)
