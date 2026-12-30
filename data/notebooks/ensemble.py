# %% [en]
# # Ensembling: turn saved predictions into two final submissions
# Put this next to the `oof_*.csv` and `test_*.csv` files that the other notebooks save. Every model must have used the same folds.
# %% [id]
# # Ensembling: ubah prediksi tersimpan menjadi dua submission akhir
# Taruh di samping file `oof_*.csv` dan `test_*.csv` yang disimpan notebook lain. Semua model harus memakai fold yang sama.
# %%
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import roc_auc_score, root_mean_squared_error

TASK, TARGET = "yesno", "churned"  # "yesno" or "number", and the column name in the submission
def metric(y, p):                  # higher must be better
    return roc_auc_score(y, p) if TASK == "yesno" else -root_mean_squared_error(y, p)

names = sorted(f.stem.removeprefix("oof_") for f in Path(".").glob("oof_*.csv"))
oofs, tests = ({n: pd.read_csv(f"{kind}_{n}.csv") for n in names} for kind in ("oof", "test"))
first = oofs[names[0]]
for n in names:
    assert (oofs[n].iloc[:, :3] == first.iloc[:, :3]).all().all(), f"{n} used other rows or folds"
y, fold = first["y"].to_numpy(), first["fold"].to_numpy()
P = np.column_stack([oofs[n]["p"] for n in names])
Q = np.column_stack([tests[n]["p"] for n in names])
print(pd.DataFrame({"model": names, "score": [metric(y, p) for p in P.T]}).round(4).to_string(index=False))
# %% [en]
# ## How different are they?
# Look at the correlation between the errors, not between the predictions. The lower, the more a blend can gain.
# %% [id]
# ## Seberapa berbeda mereka?
# Lihat korelasi antar kesalahannya, bukan antar prediksinya. Makin rendah, makin banyak yang bisa didapat dari blend.
# %%
print(pd.DataFrame(np.corrcoef((P - y[:, None]).T), names, names).round(3))
# %% [en]
# ## Three ways to combine, each graded fairly
# The weights for a fold are chosen on the other folds. Choosing and grading on the same rows would flatter the blend.
# %% [id]
# ## Tiga cara menggabungkan, masing-masing dinilai dengan adil
# Bobot untuk satu fold dipilih di fold lain. Memilih dan menilai di baris yang sama akan membuat blend terlihat terlalu bagus.
# %%
def climb(P, y, rounds=40):
    chosen, best = [], -np.inf
    for _ in range(rounds):
        tries = [metric(y, P[:, chosen + [k]].mean(1)) for k in range(P.shape[1])]
        if max(tries) <= best + 1e-6:
            break
        chosen, best = chosen + [int(np.argmax(tries))], max(tries)
    return lambda Z: Z[:, chosen].mean(1)

def average(P, y):
    return lambda Z: Z.mean(1)

def stack(P, y):
    if TASK == "yesno":
        odds = lambda Z: np.log(np.clip(Z, 1e-6, 1 - 1e-6) / (1 - np.clip(Z, 1e-6, 1 - 1e-6)))
        m = LogisticRegression(C=0.1, max_iter=2000).fit(odds(P), y)
        return lambda Z: m.predict_proba(odds(Z))[:, 1]
    m = Ridge(1.0).fit(P, y)
    return m.predict

ways, graded = {"average": average, "climb": climb, "stack": stack}, {}
for name, make in ways.items():
    p = np.zeros(len(y))
    for k in np.unique(fold):
        p[fold == k] = make(P[fold != k], y[fold != k])(P[fold == k])
    graded[name] = p
single = P[:, int(np.argmax([metric(y, p) for p in P.T]))]
for name, p in graded.items():
    won = sum(metric(y[fold == k], p[fold == k]) > metric(y[fold == k], single[fold == k]) for k in np.unique(fold))
    print(f"{name:8} {metric(y, p):.4f}   better than the best single model on {won} of {len(np.unique(fold))} folds")
# %% [en]
# ## Two files for the end
# One is the way with the best fair score. The other is the plain average, which cannot overfit. If both are the same, the second becomes the next best way.
# %% [id]
# ## Dua file untuk akhir
# Yang satu adalah cara dengan skor adil terbaik. Yang lain rata-rata biasa, yang tidak bisa overfit. Kalau keduanya sama, yang kedua menjadi cara terbaik berikutnya.
# %%
order = sorted(graded, key=lambda n: -metric(y, graded[n]))
picks = [order[0], "average" if order[0] != "average" else order[1]]
key = tests[names[0]].columns[0]
for i, name in enumerate(picks, 1):
    out = pd.DataFrame({key: tests[names[0]][key], TARGET: ways[name](P, y)(Q)})
    assert out[TARGET].notna().all()
    out.to_csv(f"final_{i}_{name}.csv", index=False)
    print("saved", f"final_{i}_{name}.csv")
