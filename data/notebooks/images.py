# %% [en]
# # Pictures: a small network, augmentation and test-time turns
# Works as it is on the small images practice case, on a normal processor. The last note says what to change for large photos.
# %% [id]
# # Gambar: jaringan kecil, augmentasi, dan putaran saat uji
# Langsung jalan di kasus latihan gambar kecil, di prosesor biasa. Catatan terakhir menjelaskan apa yang diubah untuk foto besar.
# %%
# pip install torch
import os
import numpy as np, pandas as pd, torch
from sklearn.model_selection import StratifiedKFold
from torch import nn

ID, TARGET, SIDE = "id", "shape", 16
EPOCHS, BATCH, RATE = int(os.environ.get("EPOCHS", 24)), 64, 3e-3
device = "cuda" if torch.cuda.is_available() else "cpu"
train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
classes = np.array(sorted(train[TARGET].unique()))
y = np.searchsorted(classes, train[TARGET])
pixels = [c for c in test.columns if c != ID]

def load(d):
    x = torch.tensor(d[pixels].to_numpy(np.float32)).view(-1, 1, SIDE, SIDE)
    mean, spread = x.mean((1, 2, 3), keepdim=True), x.std((1, 2, 3), keepdim=True)
    return (x - mean) / (spread + 1e-3)     # every picture gets the same brightness and contrast

X, T = load(train), load(test)
print(X.shape, dict(zip(*np.unique(train[TARGET], return_counts=True))))
# %% [en]
# ## The network and the changes it should ignore
# Only use changes that keep the label true. A turned triangle is still a triangle. A turned 6 is a 9.
# %% [id]
# ## Jaringan dan perubahan yang harus diabaikannya
# Pakai hanya perubahan yang membuat label tetap benar. Segitiga yang diputar tetap segitiga. Angka 6 yang diputar jadi 9.
# %%
def block(a, b):
    return nn.Sequential(nn.Conv2d(a, b, 3, padding=1, bias=False), nn.BatchNorm2d(b), nn.ReLU())

def network():
    return nn.Sequential(
        block(1, 16), block(16, 16), nn.MaxPool2d(2), block(16, 32), block(32, 32), nn.MaxPool2d(2), block(32, 64), block(64, 64),
        nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.2), nn.Linear(64, len(classes)))

def change(x):
    x = torch.rot90(x, int(torch.randint(4, (1,))), (2, 3))
    return x.flip(3) if torch.rand(1) < 0.5 else x

def fit(a, seed):
    torch.manual_seed(seed)
    model = network().to(device)
    optimiser = torch.optim.AdamW(model.parameters(), RATE, weight_decay=0.02)
    plan = torch.optim.lr_scheduler.OneCycleLR(optimiser, RATE, total_steps=EPOCHS * (len(a) // BATCH + 1))
    target = torch.tensor(y)
    for _ in range(EPOCHS):
        model.train()
        for i in torch.tensor(a)[torch.randperm(len(a))].split(BATCH):
            loss = nn.functional.cross_entropy(model(change(X[i]).to(device)), target[i].to(device), label_smoothing=0.05)
            optimiser.zero_grad()
            loss.backward()
            optimiser.step()
            plan.step()
    return model.eval()

@torch.no_grad()
def predict(model, x, turns=4):             # the average over four turns of the same picture
    return sum(torch.cat([model(torch.rot90(p, k, (2, 3)).to(device)).softmax(1).cpu() for p in x.split(500)]) for k in range(turns)).numpy() / turns
# %%
folds = list(StratifiedKFold(3, shuffle=True, random_state=0).split(X, y))
oof, out = np.zeros((len(y), len(classes))), np.zeros((len(T), len(classes)))
for k, (a, b) in enumerate(folds):
    model = fit(a, seed=k)
    plain = predict(model, X[b], turns=1)
    oof[b] = predict(model, X[b])
    out += predict(model, T) / len(folds)
    print(f"fold {k + 1}  accuracy {(plain.argmax(1) == y[b]).mean():.4f}  with four turns {(oof[b].argmax(1) == y[b]).mean():.4f}")
print(f"all folds {(oof.argmax(1) == y).mean():.4f}")
# %% [en]
# ## Which classes get mixed up
# Rows are the truth, columns the guess. One large number off the diagonal tells you what to look at next.
# %% [id]
# ## Kelas mana yang tertukar
# Baris adalah kenyataan, kolom adalah tebakan. Satu angka besar di luar diagonal memberi tahu apa yang perlu dilihat berikutnya.
# %%
print(pd.crosstab(classes[y], classes[oof.argmax(1)], rownames=["truth"], colnames=["guess"]))
pd.DataFrame({ID: test[ID], TARGET: classes[out.argmax(1)]}).to_csv("submission.csv", index=False)
# %% [en]
# ## For real photos
# Replace `network()` with a pretrained model, for example `timm.create_model("tf_efficientnetv2_s.in21k_ft_in1k", pretrained=True, num_classes=len(classes))`. Load the files in a `Dataset`, lower the learning rate to about 0.0003, and keep the rest: folds, changes, four turns, table of mistakes.
# %% [id]
# ## Untuk foto sungguhan
# Ganti `network()` dengan model pretrained, misalnya `timm.create_model("tf_efficientnetv2_s.in21k_ft_in1k", pretrained=True, num_classes=len(classes))`. Buka file lewat `Dataset`, turunkan learning rate ke sekitar 0,0003, dan pertahankan sisanya: fold, perubahan, empat putaran, tabel kesalahan.
