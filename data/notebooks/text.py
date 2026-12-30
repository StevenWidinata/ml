# %% [en]
# # Text on a normal computer: word and letter counts
# No GPU needed. On short texts this is a strong baseline, and it is worth keeping in the blend later. It works as it is on the reviews practice case.
# %% [id]
# # Teks di komputer biasa: hitungan kata dan huruf
# Tidak butuh GPU. Di teks pendek ini baseline yang kuat, dan layak disimpan untuk blend nanti. Notebook ini langsung jalan di kasus latihan ulasan.
# %%
import html, re
import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline, make_union

ID, TEXT, TARGET = "id", "text", "positive"
train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train[TARGET].to_numpy()
print(train[TEXT].str.split().str.len().describe(percentiles=[.5, .9, .99]).round(0).to_dict())
print("copies of the same text:", train[TEXT].duplicated().sum(), "| test texts also in train:", test[TEXT].isin(train[TEXT]).sum())
# %% [en]
# ## Clean lightly, and keep copies together
# If the same text sits in two folds, the model is graded on something it has read. Grouping by text prevents that.
# %% [id]
# ## Bersihkan secukupnya, dan simpan salinan bersama
# Kalau teks yang sama ada di dua fold, model dinilai pada sesuatu yang sudah dibacanya. Mengelompokkan menurut teks mencegahnya.
# %%
def clean(t):
    t = html.unescape(re.sub(r"<[^>]+>", " ", t))
    t = re.sub(r"https?://\S+", " ", t).lower()
    return re.sub(r"\s+", " ", re.sub(r"(.)\1{2,}", r"\1\1", t)).strip()

A, B = train[TEXT].fillna("").map(clean), test[TEXT].fillna("").map(clean)
folds = list(GroupKFold(5).split(A, y, A.factorize()[0]))
# %% [en]
# ## Compare a few ways to count
# %% [id]
# ## Bandingkan beberapa cara menghitung
# %%
words = lambda: TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)
letters = lambda: TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=3, sublinear_tf=True)
saved = {}

def run(name, counts, C=3):
    oof, out = np.zeros(len(y)), np.zeros(len(B))
    for a, b in folds:
        model = make_pipeline(counts(), LogisticRegression(C=C, max_iter=2000)).fit(A.iloc[a], y[a])
        oof[b] = model.predict_proba(A.iloc[b])[:, 1]
        out += model.predict_proba(B)[:, 1] / len(folds)
    each = [roc_auc_score(y[b], oof[b]) for _, b in folds]
    saved[name] = (oof, out)
    print(f"{name:14} {roc_auc_score(y, oof):.4f}   folds from {min(each):.4f} to {max(each):.4f}")

run("words", words)
run("letters", letters)
run("words+letters", lambda: make_union(words(), letters()))
# %% [en]
# ## Read the worst mistakes
# This is the most useful cell. Look for wrong labels, sarcasm, two opinions in one text, or a language you did not expect.
# %% [id]
# ## Baca kesalahan terburuk
# Ini sel yang paling berguna. Cari label yang salah, sindiran, dua pendapat dalam satu teks, atau bahasa yang tidak kamu duga.
# %%
best = max(saved, key=lambda k: roc_auc_score(y, saved[k][0]))
oof, out = saved[best]
for i in np.argsort(-np.abs(y - oof))[:8]:
    print(f"truth {y[i]}  guess {oof[i]:.2f}  {train[TEXT].iloc[i][:160]}")
# %%
fold = np.sum([np.isin(np.arange(len(y)), b) * i for i, (_, b) in enumerate(folds)], axis=0)
for name, (o, t) in saved.items():
    pd.DataFrame({ID: train[ID], "fold": fold, "y": y, "p": o}).to_csv(f"oof_{name}.csv", index=False)
    pd.DataFrame({ID: test[ID], "p": t}).to_csv(f"test_{name}.csv", index=False)
pd.DataFrame({ID: test[ID], TARGET: out}).to_csv("submission.csv", index=False)
print("saved the submission of", best)
