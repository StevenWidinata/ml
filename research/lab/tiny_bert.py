"""A small transformer trained from scratch on this computer, because no pretrained weights are in the repo.
It first learns to fill in hidden words from all review texts (no labels), then learns the sentiment task."""
import os; os.environ.setdefault("OMP_NUM_THREADS", "3")
import copy, re, sys, time
from collections import Counter
from pathlib import Path
import numpy as np, pandas as pd, torch
from sklearn.metrics import roc_auc_score
from torch import nn
D = Path(__file__).parents[2] / "data/cases/reviews"; HERE = Path(__file__).parent
PAD, UNK, MASK, CLS, CUT = range(5)


def clean(t): t = re.sub(r"<[^>]+>|https?://\S+", " ", t).lower(); return re.findall(r"[a-z0-9$]+|[.!?:)(]", t)
def pieces(words, vocab, n=4):
    """Known words stay whole. Unknown ones, such as typos, are cut into short pieces."""
    out = []
    for w in words: out += [vocab[w]] if w in vocab else [vocab.get("#" + w[i:i + n], UNK) for i in range(0, len(w), n)]
    return out
def build(texts, size=1200):
    c = Counter(w for t in texts for w in clean(t)); words = [w for w, k in c.most_common(size) if k >= 8]; p = Counter("#" + w[i:i + 4] for w in c if w not in set(words) for i in range(0, len(w), 4)); return {w: i + 5 for i, w in enumerate(words + [w for w, _ in p.most_common(1500)])}
def cut(ids, length, keep="head"):
    """Keeps the start, the end, both ends or the middle of a text that is too long."""
    room = length - 1
    if len(ids) <= room: return [CLS] + ids + [PAD] * (room - len(ids))
    if keep == "head": ids = ids[:room]
    elif keep == "tail": ids = ids[-room:]
    elif keep == "middle": s = (len(ids) - room) // 2; ids = ids[s:s + room]
    else: h = (room - 1) // 2; ids = ids[:h] + [CUT] + ids[-(room - 1 - h):]
    return [CLS] + ids
class Tiny(nn.Module):
    def __init__(s, vocab, d=96, layers=3, longest=400):
        super().__init__(); s.e, s.p = nn.Embedding(vocab, d, padding_idx=PAD), nn.Embedding(longest, d); s.body = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 3 * d, .1, "gelu", batch_first=True, norm_first=True), layers, enable_nested_tensor=False); s.n = nn.LayerNorm(d); s.out = nn.Linear(d, 1); nn.init.normal_(s.e.weight, 0, .05); nn.init.normal_(s.p.weight, 0, .02)
    def states(s, x): return s.n(s.body(s.e(x) + s.p(torch.arange(x.shape[1])), src_key_padding_mask=x == PAD))
    def words(s, x): return s.states(x) @ s.e.weight.T
    def forward(s, x): h = s.states(x); m = (x != PAD)[..., None]; return s.out((h * m).sum(1) / m.sum(1))[:, 0]
def groups(ids, batch, r):
    """Texts of similar length together, so little time goes into padding."""
    n = np.array([len(i) for i in ids]); order = np.argsort(n + r.random(len(n)) * 12); b = [order[i:i + batch] for i in range(0, len(order), batch)]; r.shuffle(b); return b
def pad(rows): m = max(map(len, rows)); return torch.tensor([list(r) + [PAD] * (m - len(r)) for r in rows])
def pretrain(ids, vocab, epochs=30, seed=0, window=64, log=print):
    """Hide 15% of the pieces and learn to guess them."""
    torch.manual_seed(seed); r = np.random.default_rng(seed); net = Tiny(vocab); steps = epochs * (len(ids) // 64 + 1); o = torch.optim.AdamW(net.parameters(), 2e-3, weight_decay=.01); sch = torch.optim.lr_scheduler.OneCycleLR(o, 2e-3, total_steps=steps, pct_start=.1); curve = []
    for e in range(epochs):
        net.train(); tot = hit = seen = 0
        parts = [i if len(i) <= window else i[(s := r.integers(0, len(i) - window)):s + window] for i in ids]
        for b in groups(parts, 64, r):
            x = pad([[CLS] + parts[i] for i in b]); hide = (torch.rand(x.shape) < .15) & (x > CUT); y = x[hide]; z = x.masked_fill(hide & (torch.rand(x.shape) < .9), MASK); h = net.states(z)[hide] @ net.e.weight.T; loss = nn.functional.cross_entropy(h, y); o.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); o.step(); sch.step(); tot += loss.item() * len(y); hit += (h.argmax(1) == y).sum().item(); seen += len(y)
        curve.append((round(tot / seen, 3), round(hit / seen, 3))); log(e + 1, curve[-1], flush=True)
    return net, curve
def finetune(net, X, y, tests, checkpoints, lr=5e-4, batch=32, seed=0, decay=.01):
    """Returns predictions for every test block after each epoch in `checkpoints`."""
    torch.manual_seed(seed); r = np.random.default_rng(seed); net = copy.deepcopy(net); E = max(checkpoints); steps = E * -(-len(X) // batch); o = torch.optim.AdamW(net.parameters(), lr, weight_decay=decay); warm = max(1, steps // E // 2)
    # The rate stays constant after a short warm-up, so stopping after epoch 3 is the same as having asked for 3 epochs.
    sch = torch.optim.lr_scheduler.LambdaLR(o, lambda i: min(1., (i + 1) / warm)); Y = torch.tensor(y, dtype=torch.float32); out = []
    X = torch.tensor(X); n = (X != PAD).sum(1).numpy()
    def predict(T):
        T = torch.tensor(T); k = (T != PAD).sum(1); p = np.zeros(len(T)); order = np.argsort(k.numpy())
        with torch.no_grad():
            for b in np.array_split(order, max(1, len(T) // 256)): p[b] = net(T[b][:, :k[b].max()]).numpy()
        return p
    for e in range(1, E + 1):
        net.train(); order = np.argsort(n + r.random(len(n)) * 12); bs = [order[i:i + batch] for i in range(0, len(order), batch)]; r.shuffle(bs)
        for b in bs: loss = nn.functional.binary_cross_entropy_with_logits(net(X[b][:, :n[b].max()]), Y[b]); o.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); o.step(); sch.step()
        if e in checkpoints: net.eval(); out.append([predict(T) for T in tests])
    return out
def data():
    tr, te = pd.read_csv(D / "train.csv"), pd.read_csv(D / "test.csv"); import json; a = json.loads((D / "answers.json").read_text()); V = build(list(tr.text) + list(te.text)); return [pieces(clean(t), V) for t in tr.text], [pieces(clean(t), V) for t in te.text], tr.positive.to_numpy(), np.array(a["y"]), len(V) + 5, tr.text.factorize()[0], V
if __name__ == "__main__":
    torch.set_num_threads(3); A, B, y, yt, size, g, V = data(); L = np.array([len(i) for i in A]); print("vocabulary", size, "pieces", np.percentile(L, [50, 90, 99]).round()); t = time.time()
    net, curve = pretrain(A + B, size, epochs=int(sys.argv[1]) if len(sys.argv) > 1 else 30); torch.save(dict(state=net.state_dict(), curve=curve, size=size), HERE / "tiny_bert.pt"); print("seconds", round(time.time() - t))
