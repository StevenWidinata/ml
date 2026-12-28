import type { Localized } from "@/lib/i18n";

const l = (en: string, id: string): Localized => ({ en, id });
export const axisNames: Record<string, Localized> = {
  rate: l("Learning rate", "Learning rate"), leaves: l("Leaves per tree", "Daun per pohon"), sample: l("Rows and columns per tree", "Baris dan kolom per pohon"),
  batch: l("Batch size", "Ukuran batch"), dropout: l("Dropout", "Dropout"), width: l("Units per layer", "Unit per lapisan"),
};

/** The same loop as research/lab, short enough to paste into a notebook. Run by tests/snippets.py. */
export function code(kind: "boosting" | "network", s: Record<string, number>, steps: number, seeds: number) {
  const top = `import numpy as np
import pandas as pd
${kind === "boosting" ? "from lightgbm import LGBMClassifier\n" : "import torch\n"}from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold
${kind === "boosting" ? "" : "from sklearn.preprocessing import QuantileTransformer\nfrom torch import nn\n"}
train = pd.read_csv("train.csv").drop(columns=["id", "collection_calls"])   # the loan case, without its leak
train = train.sample(frac=1, random_state=7).reset_index(drop=True)[:3000]   # remove [:3000] to use every row
y = train.pop("defaulted").to_numpy()
for c in train.columns[train.isna().any()]:
    train[c + "_missing"] = train[c].isna().astype(int)
X = pd.get_dummies(train, columns=["job_type"], dtype=float)
${kind === "boosting" ? "" : "wide = (X.nunique() > 2).to_numpy()                # 0/1 columns stay as they are: a bell shape would throw them far out\nX = X.fillna(X.median()).to_numpy(float)\n"}
SEEDS, FOLDS = ${seeds}, 5
`;
  const fit = kind === "boosting" ? `
def fit_predict(A, a, B, seed):
    model = LGBMClassifier(n_estimators=${steps}, learning_rate=${s.rate}, num_leaves=${s.leaves}, subsample=${s.sample}, subsample_freq=1,
                           colsample_bytree=${s.sample}, min_child_samples=20, random_state=seed, verbose=-1, n_jobs=4)
    return model.fit(A, a).predict_proba(B)[:, 1]
` : `
def fit_predict(A, a, B, seed, epochs=${steps}, batch=${s.batch}):
    torch.manual_seed(seed)
    scaler = QuantileTransformer(n_quantiles=200, output_distribution="normal", random_state=0).fit(A[:, wide])   # training rows only
    A, B = (torch.tensor(np.hstack([scaler.transform(v[:, wide]), v[:, ~wide]]), dtype=torch.float32) for v in (A, B))
    a = torch.tensor(a, dtype=torch.float32)
    net = nn.Sequential(nn.Linear(A.shape[1], ${s.width}), nn.ReLU(), nn.Dropout(${s.dropout}), nn.Linear(${s.width}, ${s.width}), nn.ReLU(), nn.Dropout(${s.dropout}), nn.Linear(${s.width}, 1))
    opt = torch.optim.AdamW(net.parameters(), lr=${s.rate}, weight_decay=0.01)
    for epoch in range(epochs):
        for i in torch.randperm(len(A)).split(batch):
            loss = nn.functional.binary_cross_entropy_with_logits(net(A[i])[:, 0], a[i])
            opt.zero_grad(); loss.backward(); opt.step()
    net.eval()
    with torch.no_grad():
        return torch.sigmoid(net(B)[:, 0]).numpy()
`;
  const rows = kind === "boosting" ? ["X.iloc[a]", "X.iloc[b]"] : ["X[a]", "X[b]"];
  return `${top}${fit}
oof = np.zeros((SEEDS, len(X)))                    # out-of-fold predictions, one row per seed
for seed in range(SEEDS):
    folds = StratifiedKFold(FOLDS, shuffle=True, random_state=100 + seed)
    for a, b in folds.split(X, y):
        oof[seed, b] = fit_predict(${rows[0]}, y[a], ${rows[1]}, seed)
    print(f"seed {seed}: AUC {roc_auc_score(y, oof[seed]):.4f}")

scores = [roc_auc_score(y, p) for p in oof]
print(f"mean {np.mean(scores):.4f}, from {min(scores):.4f} to {max(scores):.4f}, averaged predictions {roc_auc_score(y, oof.mean(0)):.4f}")
np.save("oof_${kind}.npy", oof)                    # keep it: you need it to compare and to blend
`;
}

export const recipes: { name: Localized; start: Localized; repeat: Localized; source: string; url: string }[] = [
  { name: l("LightGBM on a table", "LightGBM di tabel"), start: l("Learning rate 0.05, 31 leaves, early stopping. With a few thousand rows go down to 4 to 8 leaves. At the end lower the rate and raise the trees.", "Learning rate 0,05, 31 daun, early stopping. Kalau barisnya hanya beberapa ribu, turunkan ke 4 sampai 8 daun. Di akhir, turunkan rate dan tambah pohon."), repeat: l("3 seeds, 5 folds", "3 seed, 5 fold"), source: "LightGBM: parameters tuning", url: "https://lightgbm.readthedocs.io/en/stable/Parameters-Tuning.html" },
  { name: l("Small network on a table", "Jaringan kecil di tabel"), start: l("AdamW at 0.001, two or three layers of 256, dropout 0.1 to 0.3. Find the rate first, then the epochs.", "AdamW di 0,001, dua atau tiga lapisan 256, dropout 0,1 sampai 0,3. Cari rate dulu, lalu epoch."), repeat: l("5 seeds, because networks vary more", "5 seed, karena jaringan lebih bervariasi"), source: "Gorishniy et al. 2021", url: "https://arxiv.org/abs/2106.11959" },
  { name: l("Fine-tuning a BERT-type model", "Fine-tuning model jenis BERT"), start: l("Batch 16 or 32, learning rate 0.00002 to 0.00005, 2 to 4 epochs. These are the values from the BERT paper.", "Batch 16 atau 32, learning rate 0,00002 sampai 0,00005, 2 sampai 4 epoch. Ini nilai dari paper BERT."), repeat: l("1 seed while exploring, 3 for the final", "1 seed saat mencoba, 3 untuk versi akhir"), source: "Devlin et al. 2018: BERT", url: "https://arxiv.org/abs/1810.04805" },
];
