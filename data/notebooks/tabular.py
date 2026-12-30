# %% [en]
# # Tables: from raw files to a blended submission
# Change the settings cell, run everything, then improve one part at a time. It works as it is on the customer churn practice case.
# %% [id]
# # Tabel: dari file mentah sampai submission blend
# Ubah sel setelan, jalankan semuanya, lalu perbaiki satu bagian per kali. Notebook ini langsung jalan di kasus latihan churn pelanggan.
# %%
# pip install lightgbm catboost
import numpy as np, pandas as pd
import lightgbm as lgb
from catboost import CatBoostClassifier, CatBoostRegressor
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import roc_auc_score, root_mean_squared_error
from sklearn.model_selection import GroupKFold, KFold, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ID, TARGET = "id", "churned"
TASK = "yesno"        # "yesno" or "number"
GROUP = None          # a column such as "patient" when the test set holds new ones
DROP = []             # columns that leak or that the test set does not have
FOLDS, SEEDS = 5, [0, 1]

def metric(y, p):     # higher must be better, so errors get a minus
    return roc_auc_score(y, p) if TASK == "yesno" else -root_mean_squared_error(y, p)
# %% [en]
# ## Load the files and fix the folds
# The folds are made once and used by every model. Without that, scores cannot be compared and predictions cannot be blended.
# %% [id]
# ## Buka file dan tetapkan fold
# Fold dibuat sekali dan dipakai semua model. Tanpa itu, skor tidak bisa dibandingkan dan prediksi tidak bisa di-blend.
# %%
train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train[TARGET].to_numpy()
hide = [c for c in [ID, TARGET, GROUP, *DROP] if c]
X, T = train.drop(columns=hide), test.drop(columns=[c for c in hide if c in test])
if GROUP:
    folds = list(GroupKFold(FOLDS).split(X, y, train[GROUP]))
elif TASK == "yesno":
    folds = list(StratifiedKFold(FOLDS, shuffle=True, random_state=0).split(X, y))
else:
    folds = list(KFold(FOLDS, shuffle=True, random_state=0).split(X))
print(X.shape, T.shape)
print(X.isna().mean().loc[lambda v: v > 0].sort_values(ascending=False).head(10))
# %% [en]
# ## Features
# Put every new column in this function, so train and test always get the same treatment. Statistics that use the target do not belong here: they must be computed inside each fold.
# %% [id]
# ## Fitur
# Taruh tiap kolom baru di fungsi ini, supaya train dan test selalu diperlakukan sama. Statistik yang memakai target tidak boleh di sini: harus dihitung di dalam tiap fold.
# %%
def features(d):
    d = d.copy()
    d["empty_cells"] = d.isna().sum(axis=1)
    # d["ratio"] = d["a"] / (d["b"] + 1)
    return d

X, T = features(X), features(T)
names = X.select_dtypes(exclude="number").columns.tolist()
numbers = [c for c in X if c not in names]
for c in names:
    kinds = pd.concat([X[c], T[c]]).fillna("empty").astype(str).astype("category").cat.categories
    X[c], T[c] = (pd.Categorical(d[c].fillna("empty").astype(str), kinds) for d in (X, T))
# %% [en]
# ## One loop for every model
# It returns predictions for each training row from a model that never saw that row, and the average prediction for the test rows. Every run goes into the log.
# %% [id]
# ## Satu loop untuk semua model
# Hasilnya prediksi untuk tiap baris latih dari model yang tidak pernah melihat baris itu, dan rata-rata prediksi untuk baris test. Tiap run masuk ke catatan.
# %%
log, saved = [], {}

def run(name, make, note=""):
    oof, out = np.zeros(len(y)), np.zeros(len(T))
    for seed in SEEDS:
        for a, b in folds:
            model = make(seed).fit(X.iloc[a], y[a])
            guess = (lambda d: model.predict_proba(d)[:, 1]) if TASK == "yesno" else model.predict
            oof[b] += guess(X.iloc[b]) / len(SEEDS)
            out += guess(T) / len(SEEDS) / FOLDS
    each = [metric(y[b], oof[b]) for _, b in folds]
    log.append(dict(name=name, score=metric(y, oof), worst_fold=min(each), best_fold=max(each), note=note))
    saved[name] = (oof, out)
    print(f"{name:10} {log[-1]['score']:.4f}   folds from {min(each):.4f} to {max(each):.4f}")

yes = TASK == "yesno"
run("linear", lambda s: make_pipeline(
    make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
        (OneHotEncoder(handle_unknown="ignore", min_frequency=5), names)),
    LogisticRegression(C=0.3, max_iter=2000) if yes else Ridge(5)))
run("lightgbm", lambda s: (lgb.LGBMClassifier if yes else lgb.LGBMRegressor)(
    n_estimators=250, learning_rate=0.03, num_leaves=8, min_child_samples=30,
    subsample=0.8, subsample_freq=1, colsample_bytree=0.7, random_state=s, verbose=-1))
run("catboost", lambda s: (CatBoostClassifier if yes else CatBoostRegressor)(
    iterations=350, learning_rate=0.04, depth=5, cat_features=names, random_seed=s, verbose=0, allow_writing_files=False))
# %% [en]
# ## Blend
# Start with nothing and keep adding the model that helps most, until nothing helps. The same model may be added again, which gives it more weight.
# %% [id]
# ## Blend
# Mulai dari kosong dan terus tambahkan model yang paling membantu, sampai tidak ada yang membantu. Model yang sama boleh ditambah lagi, artinya bobotnya naik.
# %%
def climb(pool, rounds=30):
    chosen, best = [], -np.inf
    for _ in range(rounds):
        tries = {k: metric(y, np.mean([pool[c][0] for c in chosen + [k]], axis=0)) for k in pool}
        top = max(tries, key=tries.get)
        if tries[top] <= best + 1e-6:
            break
        chosen, best = chosen + [top], tries[top]
    return chosen, best

chosen, best = climb(saved)
weights = pd.Series(chosen).value_counts(normalize=True)
print(weights.round(2).to_dict(), f"blend {best:.4f}")
gains = [metric(y[b], np.mean([saved[c][0][b] for c in chosen], axis=0)) - max(metric(y[b], saved[k][0][b]) for k in saved) for _, b in folds]
print("gain over the best single model in each fold:", np.round(gains, 4))
# %% [en]
# ## Save everything
# `oof_*.csv` files are what the ensembling notebook reads.
# %% [id]
# ## Simpan semuanya
# File `oof_*.csv` adalah yang dibaca notebook ensembling.
# %%
for name, (oof, out) in saved.items():
    pd.DataFrame({ID: train[ID], "fold": np.sum([np.isin(np.arange(len(y)), b) * i for i, (_, b) in enumerate(folds)], axis=0), "y": y, "p": oof}).to_csv(f"oof_{name}.csv", index=False)
    pd.DataFrame({ID: test[ID], "p": out}).to_csv(f"test_{name}.csv", index=False)
submission = pd.DataFrame({ID: test[ID], TARGET: np.mean([saved[c][1] for c in chosen], axis=0)})
assert len(submission) == len(test) and submission[TARGET].notna().all() and submission[ID].is_unique
submission.to_csv("submission.csv", index=False)
print(pd.DataFrame(log).round(4).to_string(index=False))
