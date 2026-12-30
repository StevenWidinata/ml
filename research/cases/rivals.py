"""The other teams on a timed leaderboard. Every team is a real model trained on the case and scored on the hidden rows.
One process, one thread, and every case is saved when it is done. Usage: python rivals.py [case ...]"""
import os
for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ[k] = "1"
import gc, json, sys, time, warnings; warnings.filterwarnings("ignore")
sys.path.append(sys.path.pop(0))
from pathlib import Path
import numpy as np, pandas as pd, lightgbm as lgb, scipy.sparse as sp
from sklearn.cluster import DBSCAN, AgglomerativeClustering, KMeans
from sklearn.compose import make_column_transformer
from sklearn.decomposition import PCA, TruncatedSVD
from sklearn.ensemble import ExtraTreesClassifier, ExtraTreesRegressor, RandomForestClassifier, RandomForestRegressor
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import accuracy_score, adjusted_rand_score, average_precision_score, f1_score, log_loss, roc_auc_score
from sklearn.mixture import GaussianMixture
from sklearn.naive_bayes import BernoulliNB, ComplementNB, GaussianNB
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.neural_network import MLPClassifier, MLPRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder, StandardScaler
from sklearn.svm import SVC, LinearSVC
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
D = Path(__file__).parents[2] / "data" / "cases"; OUT = Path(__file__).with_name("rivals.json")
rmsle = lambda y, p: float(np.sqrt(np.mean((np.log1p(np.maximum(p, 0)) - np.log1p(y)) ** 2)))
csv = lambda s, f: pd.read_csv(D / s / f)
def table(X, T, y, reg=False, log=False, tag=("", "")):
    """The same ready-made models most beginners try first."""
    c = X.select_dtypes("object").columns.tolist(); n = [k for k in X if k not in c]; t = np.log1p(y) if log else y; R = dict(random_state=0)
    pre = lambda scaled: make_column_transformer((make_pipeline(SimpleImputer(strategy="median"), *([StandardScaler()] if scaled else [])), n), (OneHotEncoder(handle_unknown="ignore", min_frequency=5, sparse_output=False), c))
    pick = lambda a, b: b if reg else a; go = lambda m: (lambda p: np.expm1(p) if log else p)(m.fit(X, t).predict(T) if reg else m.fit(X, t).predict_proba(T)[:, 1]); out = {}
    def add(en, id, m): out[(en + tag[0], id + tag[1])] = go(m); gc.collect()
    add("K-nearest neighbours, 25 neighbours", "K-nearest neighbours, 25 tetangga", make_pipeline(pre(True), pick(KNeighborsClassifier(25), KNeighborsRegressor(25))))
    add("One decision tree, 6 levels", "Satu decision tree, 6 tingkat", make_pipeline(pre(False), pick(DecisionTreeClassifier, DecisionTreeRegressor)(max_depth=6, **R)))
    add("Random forest, 150 trees", "Random forest, 150 pohon", make_pipeline(pre(False), pick(RandomForestClassifier, RandomForestRegressor)(150, min_samples_leaf=5, max_features=.4, **R)))
    add("Extra trees, 150 trees", "Extra trees, 150 pohon", make_pipeline(pre(False), pick(ExtraTreesClassifier, ExtraTreesRegressor)(150, min_samples_leaf=5, max_features=.4, **R)))
    L = pick(lgb.LGBMClassifier, lgb.LGBMRegressor); B = dict(verbose=-1, n_jobs=1, **R)
    add("LightGBM with default settings", "LightGBM dengan setelan bawaan", make_pipeline(pre(False), L(**B)))
    add("LightGBM, 1,500 trees and no early stopping", "LightGBM, 1.500 pohon tanpa early stopping", make_pipeline(pre(False), L(n_estimators=1500, **B)))
    add("LightGBM, 200 small trees", "LightGBM, 200 pohon kecil", make_pipeline(pre(False), L(n_estimators=200, num_leaves=6, learning_rate=.05, **B)))
    add("Small neural network", "Jaringan saraf kecil", make_pipeline(pre(True), pick(MLPClassifier, MLPRegressor)((32,), alpha=1e-2, early_stopping=True, max_iter=60, **R)))
    if not reg: add("Naive Bayes", "Naive Bayes", make_pipeline(pre(True), GaussianNB()))
    k = list(out); a, b = out[k[2]], out[k[6]]; out[("Average of random forest and LightGBM" + tag[0], "Rata-rata random forest dan LightGBM" + tag[1])] = (a + b) / 2; return out


def churn(): a, b = csv("churn", "train.csv"), csv("churn", "test.csv"); y = a.pop("churned"); return roc_auc_score, table(a.drop(columns="id"), b.drop(columns="id"), y)
def loan():
    a, b = csv("loan", "train.csv"), csv("loan", "test.csv"); y = a.pop("defaulted"); X, T = a.drop(columns="id"), b.drop(columns="id"); leaky = table(X, T, y, tag=(", kept the leaking column", ", kolom bocor tetap dipakai")); k = list(leaky)
    return roc_auc_score, {q: leaky[q] for q in (k[2], k[4], k[6])} | table(X.drop(columns="collection_calls"), T.drop(columns="collection_calls"), y)
def prices():
    a, b = csv("prices", "train.csv"), csv("prices", "test.csv"); y = a.pop("price").to_numpy(); X, T = a.drop(columns="id"), b.drop(columns="id"); raw = table(X, T, y, True, tag=(", on raw prices", ", pada harga mentah")); k = list(raw)
    return rmsle, {q: raw[q] for q in (k[2], k[4])} | table(X, T, y, True, True, (", on log prices", ", pada log harga"))
def fraud():
    a, b = csv("fraud", "train.csv"), csv("fraud", "test.csv"); y = a.pop("is_fraud"); al = pd.concat([a, b]); g = al.groupby("card"); al["gap"] = g.minute.diff().fillna(1e5); al["hour"] = al.minute // 60 % 24; n = len(a); f = lambda z: z.drop(columns=["id", "card", "minute"])
    return average_precision_score, {k: v for k, v in table(f(al[:n]).drop(columns="gap"), f(al[n:]).drop(columns="gap"), y).items() if "150" in k[0] or "200" in k[0]} | {k: v for k, v in table(f(al[:n]), f(al[n:]), y, tag=(", with the time since the last payment", ", dengan jarak dari pembayaran terakhir")).items() if "Bayes" not in k[0] and "decision" not in k[0]}
def tremor():
    a, b = csv("tremor", "train.csv"), csv("tremor", "test.csv"); y = a.pop("tremor"); s = ["heart_rate", "skin_temp", "shake_power", "shake_hz", "wrist_turns"]; f = lambda d: d.drop(columns=["id", "patient"]); own = lambda d: f(d.assign(**{c: d[c] - d.groupby("patient")[c].transform("median") for c in s})).drop(columns=["age", "weight_kg"])
    raw = table(f(a), f(b), y); return log_loss, {k: v for k, v in raw.items() if "Bayes" not in k[0] and "1,500" not in k[0] and "Extra" not in k[0]} | {k: v for k, v in table(own(a), own(b), y, tag=(", readings minus the patient's median", ", nilai dikurangi median pasien")).items() if "Bayes" not in k[0] and "decision" not in k[0] and "1,500" not in k[0]}
def reviews():
    a, b = csv("reviews", "train.csv"), csv("reviews", "test.csv"); y = a.positive; A, B = a.text, b.text; o = {}; lr = lambda: LogisticRegression(C=3, max_iter=1000); first = lambda s: s.map(lambda t: " ".join(t.split()[:15])); last = lambda s: s.map(lambda t: " ".join(t.split()[-15:]))
    def go(en, id, m, P=A, Q=B): m.fit(P, y); o[(en, id)] = m.predict_proba(Q)[:, 1] if hasattr(m, "predict_proba") else m.decision_function(Q)
    go("Word counts and Naive Bayes", "Hitungan kata dan Naive Bayes", make_pipeline(CountVectorizer(min_df=2), ComplementNB())); go("Yes or no per word, Naive Bayes", "Ada atau tidaknya kata, Naive Bayes", make_pipeline(CountVectorizer(min_df=2, binary=True), BernoulliNB()))
    go("Single words, logistic regression", "Kata tunggal, regresi logistik", make_pipeline(TfidfVectorizer(min_df=2), lr())); go("Word pairs, linear SVM", "Pasangan kata, SVM linear", make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), LinearSVC(C=.3)))
    go("Read only the first 15 words", "Hanya membaca 15 kata pertama", make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), lr()), first(A), first(B)); go("Read only the last 15 words", "Hanya membaca 15 kata terakhir", make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), lr()), last(A), last(B))
    go("Letter triples, logistic regression", "Tiga huruf berurutan, regresi logistik", make_pipeline(TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 3), min_df=3), lr())); go("Removed English stop words", "Membuang stop word bahasa Inggris", make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2, stop_words="english"), lr()))
    go("60 topics and LightGBM", "60 topik dan LightGBM", make_pipeline(TfidfVectorizer(min_df=2, sublinear_tf=True), TruncatedSVD(60, random_state=0), lgb.LGBMClassifier(n_estimators=200, num_leaves=8, verbose=-1, n_jobs=1))); go("Word counts and a random forest", "Hitungan kata dan random forest", make_pipeline(CountVectorizer(min_df=5), RandomForestClassifier(150, min_samples_leaf=2, random_state=0)))
    r = lambda k: pd.Series(o[k]).rank(pct=True).to_numpy(); k = list(o); o[("Average of the word and letter models", "Rata-rata model kata dan model huruf")] = r(k[3]) + r(k[6]); return roc_auc_score, o
def sales():
    a, b = csv("sales", "train.csv"), csv("sales", "test.csv"); key = ["store", "item"]
    for d in (a, b): d["date"] = pd.to_datetime(d.date); d["dow"], d["month"], d["day"] = d.date.dt.dayofweek, d.date.dt.month, d.date.dt.day
    end = a.date.max(); recent = lambda n: a[a.date > end - pd.Timedelta(days=n)]; o = {}
    def avg(en, id, d, by, how="mean"): o[(en, id)] = b[by].merge(d.groupby(by).sales.agg(how).reset_index(), how="left").sales.fillna(a.sales.median()).to_numpy()
    avg("Average of all history", "Rata-rata seluruh riwayat", a, key); avg("Average of the last 28 days", "Rata-rata 28 hari terakhir", recent(28), key); avg("Same weekday, last four weeks", "Hari yang sama, empat minggu terakhir", recent(28), key + ["dow"]); avg("Same weekday and promotion, last 26 weeks", "Hari dan promo yang sama, 26 minggu terakhir", recent(182), key + ["dow", "promo"], "median")
    y = a.assign(date=a.date + pd.Timedelta(days=364))[key + ["date", "sales"]]; o[("Copied the same day last year", "Menyalin hari yang sama tahun lalu")] = b[key + ["date"]].merge(y, how="left").sales.fillna(a.sales.median()).to_numpy()
    c = key + ["dow", "month", "promo", "holiday"]; m = lambda k: make_pipeline(OneHotEncoder(handle_unknown="ignore"), k); q = a.assign(si=a.store + a["item"]); w = b.assign(si=b.store + b["item"])
    o[("Ridge on the calendar, raw sales", "Ridge pada kalender, penjualan mentah")] = m(Ridge(1)).fit(a[c], a.sales).predict(b[c]); o[("Ridge on the calendar, log sales", "Ridge pada kalender, log penjualan")] = np.expm1(m(Ridge(1)).fit(q[c + ["si"]], np.log1p(q.sales)).predict(w[c + ["si"]]))
    r = q.date > end - pd.Timedelta(days=120); o[("Ridge on the last 120 days only", "Ridge hanya pada 120 hari terakhir")] = np.expm1(m(Ridge(1)).fit(q[r][c + ["si"]], np.log1p(q[r].sales)).predict(w[c + ["si"]])); k = list(o)
    o[("Average of last weeks and ridge", "Rata-rata minggu-minggu terakhir dan ridge")] = np.expm1((np.log1p(np.maximum(o[k[3]], 0)) + np.log1p(np.maximum(o[k[7]], 0))) / 2); return rmsle, o
def classes(A, B, y, o, name=("", "")):
    C, z = np.unique(y, return_inverse=True)  # numbers, because early stopping in MLPClassifier fails on text labels
    def go(en, id, m): o[(en + name[0], id + name[1])] = C[m.fit(A, z).predict(B)]; gc.collect()
    go("Logistic regression", "Regresi logistik", make_pipeline(StandardScaler(), LogisticRegression(C=.02, max_iter=400))); go("K-nearest neighbours", "K-nearest neighbours", make_pipeline(StandardScaler(), KNeighborsClassifier(7))); go("Random forest", "Random forest", RandomForestClassifier(200, min_samples_leaf=2, random_state=0))
    go("Extra trees", "Extra trees", ExtraTreesClassifier(200, random_state=0)); go("SVM", "SVM", make_pipeline(StandardScaler(), SVC(C=4))); go("Small neural network", "Jaringan saraf kecil", make_pipeline(StandardScaler(), MLPClassifier((64,), alpha=.1, early_stopping=True, max_iter=60, random_state=0)))
def images():
    a, b = csv("images", "train.csv"), csv("images", "test.csv"); y = a["shape"].to_numpy(); A, B = (d.filter(regex=r"^p\d").to_numpy(np.float32) for d in (a, b)); o = {}; lev = lambda Z: (Z - Z.mean(1, keepdims=True)) / (Z.std(1, keepdims=True) + 1e-3); classes(A, B, y, o, (" on the raw pixels", " pada piksel mentah"))
    P, Q = lev(A), lev(B); s = P.reshape(-1, 16, 16); R = np.concatenate([np.rot90(s, k, (1, 2)).reshape(len(P), -1) for k in range(4)]); z = np.tile(y, 4); say = (", brightness evened out", ", kecerahan disamakan"); o[("SVM" + say[0], "SVM" + say[1])] = SVC(C=4).fit(P, y).predict(Q)
    o[("SVM trained on four rotations", "SVM dilatih pada empat putaran")] = SVC(C=4).fit(R, z).predict(Q); o[("Extra trees trained on four rotations", "Extra trees dilatih pada empat putaran")] = ExtraTreesClassifier(200, random_state=0).fit(R, z).predict(Q)
    mag = lambda Z: np.abs(np.fft.fft2(Z.reshape(-1, 16, 16)))[:, :9].reshape(len(Z), -1); o[("SVM on the frequencies of each picture", "SVM pada frekuensi tiap gambar")] = make_pipeline(StandardScaler(), SVC(C=4)).fit(mag(P), y).predict(mag(Q)); return accuracy_score, o
def sounds():
    y = csv("sounds", "train.csv").call.to_numpy(); W, V = (np.load(D / "sounds" / f)["waves"] for f in ("train.npz", "test.npz")); o = {}
    def spec(Z): w = np.lib.stride_tricks.sliding_window_view(Z.astype(np.float32) / 127, 128, 1)[:, ::64] * np.hanning(128).astype(np.float32); return np.log(np.abs(np.fft.rfft(w, axis=2)).transpose(0, 2, 1)[:, 6:54] + .05)
    P, Q = spec(W), spec(V); f = lambda S: np.concatenate([S.mean(2), S.std(2), S.max(2)], 1); classes(f(P), f(Q), y, o, (" on a summary of the pitches", " pada ringkasan nada")); n = lambda S: S - np.median(S, 2, keepdims=True); A, B = f(n(P)), f(n(Q)); say = (", hum removed", ", dengung dibuang")
    for en, m in (("SVM", make_pipeline(StandardScaler(), SVC(C=4))), ("Extra trees", ExtraTreesClassifier(200, random_state=0)), ("Logistic regression", make_pipeline(StandardScaler(), LogisticRegression(C=.02, max_iter=400)))): o[(en + say[0], en.replace("Logistic regression", "Regresi logistik") + say[1])] = m.fit(A, y).predict(B)
    o[("Guessed from loudness alone", "Menebak dari kerasnya suara saja")] = RandomForestClassifier(150, min_samples_leaf=5, random_state=0).fit(np.c_[W.std(1), np.abs(W).max(1)], y).predict(np.c_[V.std(1), np.abs(V).max(1)]); return (lambda a, b: f1_score(a, b, average="macro")), o
def map10(truth, guess):
    total = 0
    for t, g in zip(truth, guess):
        want, found = set(t.split()), 0
        for i, x in enumerate(g.split()[:10], 1):
            if x in want: found += 1; total += found / i / min(10, len(want))
    return total / len(truth)
def shop():
    d, it = csv("shop", "purchases.csv"), csv("shop", "items.csv"); who = csv("shop", "sample_submission.csv").iloc[:, 0]; ix = {k: i for i, k in enumerate(it["item"])}; d["i"] = d["item"].map(ix); cat = it.category.str[1:].astype(int).to_numpy(); names = it["item"].to_numpy(); n, m = int(max(d.customer.max(), who.max())) + 1, len(it); o = {}; now = d.day.max() + 1
    count = np.zeros((n, m)); np.add.at(count, (d.customer, d.i), 1); last = np.zeros((n, m)); np.maximum.at(last, (d.customer, d.i), d.day + 1); pop = lambda k: np.bincount(d.i[d.day >= now - k], minlength=m).astype(float); mine = np.zeros((n, 8)); np.add.at(mine, (d.customer, cat[d.i]), 1); fav = mine.argmax(1)[:, None] == cat[None]
    def add(en, id, s): o[(en, id)] = np.array([" ".join(names[r]) for r in np.argsort(-s, 1, kind="stable")[:, :10]])[who]
    P = np.tile(pop(999), (n, 1)) / 1e4; week = np.tile(pop(7), (n, 1)) / 1e4; add("Best sellers of the last week", "Terlaris minggu terakhir", week); add("What the customer bought most", "Yang paling sering dibeli pelanggan", count + P); add("What the customer bought last", "Yang terakhir dibeli pelanggan", last + P)
    add("Best sellers in the customer's favourite category", "Terlaris di kategori favorit pelanggan", fav * 1.0 + P); add("New items in the favourite category", "Barang baru di kategori favorit", fav * 1000 + np.tile(it.first_day.to_numpy(), (n, 1))); share = (mine + .5) / (mine + .5).sum(1, keepdims=True); add("Category shares times last month's sales", "Porsi kategori dikali penjualan sebulan terakhir", share[:, cat] * pop(30))
    M = sp.csr_matrix(count > 0, dtype=float); S = (M.T @ M).toarray(); np.fill_diagonal(S, 0); q = np.bincount(d.i, minlength=m) + 5; add("Items often bought by the same people", "Barang yang sering dibeli orang yang sama", count @ (S / np.sqrt(np.outer(q, q)))); u = TruncatedSVD(15, random_state=0).fit(M); add("Matrix factorisation, 15 factors", "Matrix factorisation, 15 faktor", u.inverse_transform(u.transform(M))); return map10, o
def network():
    a, b, e = csv("network", "train.csv"), csv("network", "test.csv"), csv("network", "links.csv").to_numpy(); al = pd.concat([a, b]).sort_values("paper"); n = len(al); X = al.filter(like="word_").to_numpy(float); t, q = a.paper.to_numpy(), b.paper.to_numpy(); y = a.field.to_numpy(); C = np.unique(y); o = {}
    A = sp.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)); N = sp.diags(1 / np.maximum(1, np.asarray(A.sum(1)).ravel())) @ A; Z = N @ X
    def go(en, id, m, F): o[(en, id)] = m.fit(F[t], y).predict(F[q])
    go("Naive Bayes on the words", "Naive Bayes pada kata", BernoulliNB(), X); go("K-nearest neighbours on the words", "K-nearest neighbours pada kata", KNeighborsClassifier(15), X); go("Random forest on the words", "Random forest pada kata", RandomForestClassifier(200, random_state=0), X); go("Logistic regression on the linked papers' words", "Regresi logistik pada kata makalah yang terhubung", LogisticRegression(max_iter=1000), Z)
    go("Random forest on own and linked words", "Random forest pada kata sendiri dan kata tautan", RandomForestClassifier(200, random_state=0), np.c_[X, Z]); go("SVM on own and linked words", "SVM pada kata sendiri dan kata tautan", make_pipeline(StandardScaler(), SVC()), np.c_[X, Z]); Y = np.zeros((n, len(C))); Y[t, np.searchsorted(C, y)] = 1
    for steps, en, id in ((1, "Majority of the direct neighbours", "Mayoritas tetangga langsung"), (3, "Labels spread three steps", "Label menyebar tiga langkah")):
        F = Y.copy()
        for _ in range(steps): F = N @ F; F[t] = Y[t]
        o[(en, id)] = C[(F[q] + Y[t].mean(0) * 1e-3).argmax(1)]
    return accuracy_score, o
def segments():
    d = csv("segments", "customers.csv").drop(columns="customer"); keep = ["visits_per_month", "average_basket", "promo_share", "night_share", "days_since_visit", "fresh_share"]; g = d[keep].assign(**{c: np.log1p(d[c]) for c in ("visits_per_month", "average_basket", "days_since_visit")}); z = lambda v: StandardScaler().fit_transform(v); K = lambda k, X: KMeans(k, n_init=10, random_state=0).fit_predict(X); o = {}
    for en, id, p in (("K-means with 3 groups", "K-means dengan 3 kelompok", K(3, z(d))), ("K-means with 4 groups", "K-means dengan 4 kelompok", K(4, z(d))), ("K-means with 7 groups", "K-means dengan 7 kelompok", K(7, z(d))), ("K-means on columns stretched to 0 and 1", "K-means pada kolom yang direntang ke 0 dan 1", K(5, MinMaxScaler().fit_transform(d))), ("K-means after PCA to two columns", "K-means setelah PCA ke dua kolom", K(5, PCA(2).fit_transform(z(d)))),
        ("Hierarchical clustering", "Hierarchical clustering", AgglomerativeClustering(5).fit_predict(z(g))), ("DBSCAN", "DBSCAN", DBSCAN(.9, min_samples=15).fit_predict(z(g))), ("Gaussian mixture with 4 groups", "Gaussian mixture dengan 4 kelompok", GaussianMixture(4, n_init=3, random_state=0).fit_predict(z(g))), ("Split customers by basket size", "Membagi pelanggan menurut besar belanja", pd.qcut(d.average_basket, 5, labels=False).to_numpy())): o[(en, id)] = p
    return adjusted_rand_score, o


if __name__ == "__main__":
    for s in sys.argv[1:] or ["churn", "prices", "loan", "fraud", "segments", "tremor", "reviews", "sales", "images", "sounds", "shop", "network"]:
        t = time.time(); f, runs = globals()[s](); a = json.loads((D / s / "answers.json").read_text()); y, pub = np.array(a["y"]), np.array(a["p"]) == 1
        rows = [dict(did=dict(en=k[0], id=k[1]), public=round(float(f(y[pub], p[pub])), 4), private=round(float(f(y[~pub], p[~pub])), 4)) for k, p in ((k, np.asarray(p)) for k, p in runs.items())]
        old = json.loads(OUT.read_text(encoding="utf8")) if OUT.exists() else {}; old[s] = rows; OUT.write_text(json.dumps(old, indent=1, ensure_ascii=False), encoding="utf8"); print(f"{s} {time.time() - t:.0f}s"); [print("  ", r["public"], r["private"], r["did"]["en"]) for r in rows]; del runs; gc.collect()
