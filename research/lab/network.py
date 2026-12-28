"""Every combination of four settings of a two-layer network. The 25 fold models and 5 full-data models of one setting train side by side as one batched network. Writes content/lab/network.json"""
from common import *
import itertools, math, time, torch
from concurrent.futures import ProcessPoolExecutor
from sklearn.preprocessing import QuantileTransformer
torch.set_num_threads(2); CHECK = [1, 2, 3, 5, 8, 12, 16, 20, 25, 30, 40]; GRID = dict(rate=[.0003, .001, .003, .01], batch=[64, 256], dropout=[0, .3], width=[32, 128])
X, y = rows(); Q = X.fillna(X[:3000].median()); num = [c for c in Q if Q[c].nunique() > 2]; Q[num] = QuantileTransformer(output_distribution="normal", n_quantiles=200, random_state=0).fit(Q[:3000][num]).transform(Q[num]); Z = torch.tensor(Q.to_numpy(), dtype=torch.float32); Y = torch.tensor(y, dtype=torch.float32); M = SEEDS * FOLDS + SEEDS
def train(rowsets, batch, drop, width, rate, seed):
    """Trains one network per row set, all at the same time. Returns predictions as checkpoints x networks x rows."""
    torch.manual_seed(seed); M, n, d = len(rowsets), min(map(len, rowsets)), Z.shape[1]; R = torch.stack([r[:n] for r in rowsets]); sizes = ((d, width), (width, width), (width, 1))
    W = [((torch.rand(M, i, o) * 2 - 1) / math.sqrt(i)).requires_grad_() for i, o in sizes]; B = [((torch.rand(M, 1, o) * 2 - 1) / math.sqrt(i)).requires_grad_() for i, o in sizes]; opt = torch.optim.AdamW(W + B, rate, weight_decay=.01, fused=True)
    def f(x, train=False):
        for j in range(3):
            x = torch.baddbmm(B[j], x, W[j])
            if j < 2: x = torch.nn.functional.dropout(torch.relu(x), drop, train)
        return x[..., 0]
    out = []
    for e in range(1, CHECK[-1] + 1):
        order = R.gather(1, torch.rand(M, n).argsort(1))
        for I in order.split(batch, 1):
            # Summed over networks, averaged over rows: each network gets exactly its own gradient.
            loss = torch.nn.functional.binary_cross_entropy_with_logits(f(Z[I], True), Y[I], reduction="none").mean(1).sum(); opt.zero_grad(); loss.backward(); opt.step()
        if e in CHECK:
            with torch.no_grad(): out.append(torch.sigmoid(f(Z.expand(M, -1, -1))).numpy())
    return np.array(out)
def one(c):
    rate, batch, drop, width = c; batch = int(batch); width = int(width); t0 = time.time(); folds = split(y); a = (batch, drop, width, rate)
    out = np.concatenate([train([torch.tensor(a_) for f in folds for a_, _ in f], *a, 1), train([torch.arange(3000)] * SEEDS, *a, 2)], 1)
    C = len(CHECK); oof, new, full, tr = np.zeros((SEEDS, C, 3000)), np.zeros((SEEDS, C, len(y) - 3000)), np.zeros((SEEDS, C, len(y) - 3000)), np.zeros(C)
    for s in range(SEEDS):
        full[s] = out[:, SEEDS * FOLDS + s, 3000:]
        for j, (a, b) in enumerate(folds[s]): p = out[:, s * FOLDS + j]; oof[s][:, b] = p[:, b]; new[s] += p[:, 3000:] / FOLDS; tr += np.array([roc_auc_score(y[a], q[a]) for q in p]) / (SEEDS * FOLDS)
    return "|".join(f"{v:g}" for v in c), summarise(y, oof, tr, new, full) | {"seconds": round((time.time() - t0) / M, 2)}
if __name__ == "__main__":
    combos = sorted(itertools.product(*GRID.values()), key=lambda c: (c[1], -c[3])); combos = combos[:int(sys.argv[1])] if sys.argv[1:] else combos
    with ProcessPoolExecutor(3) as ex: 
        runs = {}
        for k, r in ex.map(one, combos): runs[k] = r; print("done", k, r["seconds"], flush=True)
    if not sys.argv[1:]: (ROOT / "content/lab/network.json").write_text(json.dumps(dict(steps=CHECK, grid=GRID, runs=runs), separators=(",", ":")))
    for k, r in runs.items(): m = np.mean(r["cv"], 0); i = int(m.argmax()); print(k, "best at", CHECK[i], m[i].round(4), "new", np.mean(r["new"], 0)[i].round(4), "last", m[-1].round(4), "spread", np.ptp([v[i] for v in r["cv"]]).round(4), r["seconds"])
