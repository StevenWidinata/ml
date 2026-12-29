import numpy as np
import pandas as pd
import scipy.sparse as sp
import torch
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold
from torch import nn

train, test, links = (pd.read_csv(f"{f}.csv") for f in ("train", "test", "links"))
papers = pd.concat([train, test]).sort_values("paper")
n, known, ask = len(papers), train.paper.to_numpy(), test.paper.to_numpy()
X = papers.filter(like="word_").to_numpy()
names, codes = np.unique(train.field, return_inverse=True)
y = np.full(n, -1)
y[known] = codes

a, b = links.to_numpy().T
A = sp.csr_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (n, n))
count = np.asarray(A.sum(1)).ravel()
average = sp.diags(1 / np.maximum(1, count)) @ A        # row i averages the neighbours of paper i

def vote(rows, rounds=30):
    """Known labels flow along the links. Every round reaches one link further."""
    start = np.bincount(y[rows], minlength=4) / len(rows)
    fixed = np.eye(4)[y[rows]]
    p = np.tile(start, (n, 1))
    for _ in range(rounds):
        p[rows] = fixed
        p = 0.9 * (average @ p) + 0.1 * start
    return p

Z = np.c_[X, average @ X, average @ (average @ X)]      # own words, neighbours' words, their neighbours' words
def linear(rows):
    return LogisticRegression(C=0.3, max_iter=1000).fit(Z[rows], y[rows]).predict_proba(Z)

own = A + sp.eye(n)
scale = sp.diags(np.asarray(own.sum(1)).ravel() ** -0.5)
own = (scale @ own @ scale).tocoo()
own = torch.sparse_coo_tensor(np.stack([own.row, own.col]), own.data, (n, n)).float().coalesce()
F = torch.tensor((X - X.mean(0)) / X.std(0), dtype=torch.float32)

class GCN(nn.Module):
    def __init__(self):
        super().__init__()
        self.first, self.second, self.drop = nn.Linear(X.shape[1], 48), nn.Linear(48, 4), nn.Dropout(0.5)
    def forward(self, x):
        x = torch.relu(own @ self.first(self.drop(x)))
        return own @ self.second(self.drop(x))

def gcn(rows, seeds=3):
    p, r, t = 0, torch.tensor(rows), torch.tensor(y[rows])
    for seed in range(seeds):
        torch.manual_seed(seed)
        net = GCN()
        opt = torch.optim.Adam(net.parameters(), 0.01, weight_decay=5e-4)
        for _ in range(150):
            loss = nn.functional.cross_entropy(net(F)[r], t)
            opt.zero_grad(); loss.backward(); opt.step()
        p = p + net.eval()(F).softmax(1).detach().numpy() / seeds
    return p

models = {"vote": vote, "linear": linear, "gcn": gcn}
oof = {k: np.zeros((len(known), 4)) for k in models}
for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(known, y[known]):
    for k, f in models.items():
        oof[k][b] = f(known[a])[known[b]]
right = lambda p: round(float((p.argmax(1) == y[known]).mean()), 4)
print({k: right(p) for k, p in oof.items()}, "blend", right(sum(oof.values())))

final = sum(f(known) for f in models.values())[ask]
test[["paper"]].assign(field=names[final.argmax(1)]).to_csv("submission.csv", index=False)
