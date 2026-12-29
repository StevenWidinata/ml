"""Chart data for the cases in more.py. Writes content/cases/<slug>.json. Usage: python charts.py [case ...]"""
import json, re, sys
sys.path.append(sys.path.pop(0))
from pathlib import Path
import numpy as np, pandas as pd
ROOT = Path(__file__).parents[2]; D = ROOT / "data/cases"
R = lambda v, d=4: [None if not np.isfinite(x) else round(float(x), d) for x in v]
def put(slug, rows, table, charts, **media):
    table = table.head(5); out = dict(rows=rows, header=table.columns.tolist(), sample=table.astype(object).where(table.notna(), None).values.tolist(), charts=charts, **media); f = ROOT / f"content/cases/{slug}.json"; f.write_text(json.dumps(out, separators=(",", ":"), default=lambda v: v.item()), encoding="utf8"); print(slug, f.stat().st_size // 1000, "KB")
    for k, c in charts.items(): print("  ", k, c["x"][:12], {n: v[:12] for n, v in c["series"].items()})
def line(x, **series): return dict(x=[v if isinstance(v, str) else float(v) if v % 1 else int(v) for v in x], series={k: R(v) for k, v in series.items()})


def reviews():
    from more import WORDS
    d = pd.read_csv(D / "reviews/train.csv"); n = d.text.str.split().str.len(); edges = [0, 15, 25, 40, 60, 100, 150, 250, 400]; names = ["1 to 15", "16 to 25", "26 to 40", "41 to 60", "61 to 100", "101 to 150", "151 to 250", "over 250"]; share = lambda m: np.histogram(n[m], edges)[0] / m.sum()
    good, bad = [{a for g in WORDS.values() for a in g[k] if " " not in a} for k in ("good", "bad")]; agree, seen = np.zeros(10), np.zeros(10)
    for t, y, k in zip(d.text, d.positive, n):
        if k < 100: continue
        w = re.findall(r"[a-z]+", t.lower())
        for i, v in enumerate(w):
            if v in good or v in bad: j = i * 10 // len(w); seen[j] += 1; agree[j] += (v in good) == (y == 1)
    show = d.assign(text=d.text.str.slice(0, 90) + np.where(d.text.str.len() > 90, "...", "")).iloc[[0, 1, 2, 4, 5]]
    print("dup", int(d.text.duplicated().sum()), "html", d.text.str.contains("<br").mean().round(3), "caps", d.text.str.isupper().mean().round(3), "long", (n > 100).mean().round(3), "seen", seen)
    put("reviews", [len(d), 2500], show, dict(length=line(names, Positive=share(d.positive == 1), Negative=share(d.positive == 0)), place=line([f"{i * 10 + 10}%" for i in range(10)], Agree=agree / seen)))


def sales():
    d = pd.read_csv(D / "sales/train.csv", parse_dates=["date"]); day = d.groupby("date").sales.sum(); wk = day.rolling(7).mean()[6::14]; ly = np.log1p(d.pivot_table(index="date", columns=["store", "item"], values="sales")); lags = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 28, 35, 42]
    dow = d.assign(rel=d.sales / d.groupby(["store", "item"]).sales.transform("mean")).groupby([d.date.dt.dayofweek, "promo"]).rel.mean().unstack(); rel = (ly - ly.mean()); ac = [np.corrcoef(rel.iloc[k:].to_numpy().ravel(), rel.iloc[:-k].to_numpy().ravel())[0, 1] for k in lags]
    print("holiday", (d[d.holiday == 1].sales.mean() / d[d.holiday == 0].sales.mean()).round(3))
    put("sales", [len(d), 1344], d.assign(date=d.date.dt.strftime("%Y-%m-%d")).iloc[[0, 1, 2, 48, 49]], dict(total=line([x.strftime("%b %y") for x in wk.index], Sales=wk), weekday=line(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], Normal=dow[0], Promotion=dow[1]), lags=line([str(k) for k in lags], Similarity=ac)))


def images():
    d = pd.read_csv(D / "images/train.csv"); X = d.filter(regex=r"^p\d").to_numpy(); kinds = sorted(d["shape"].unique()); tiles = [dict(label=k, pixels="".join(map(str, X[i]))) for k in kinds for i in np.flatnonzero(d["shape"] == k)[:4]]
    mean = [dict(label=k, pixels="".join(map(str, np.clip(np.round(X[d["shape"] == k].mean(0)), 0, 9).astype(int)))) for k in kinds]
    put("images", [len(d), 1500], d[["id", "shape", "p0", "p1", "p2", "p3", "p4", "p5"]], dict(share=line(kinds, Share=d["shape"].value_counts(normalize=True)[kinds]), brightness=line([str(i) for i in range(10)], **{k: np.bincount(X[d["shape"] == k].ravel(), minlength=10) / X[d["shape"] == k].size for k in ("disc", "ring")})), tiles=tiles, mean=mean)


def sounds():
    from solve_more import spectrogram
    d = pd.read_csv(D / "sounds/train.csv"); W = np.load(D / "sounds/train.npz")["waves"]; kinds = sorted(d.call.unique()); S = spectrogram(W); hz = np.arange(6, 54) * 2000 / 128; raw = np.abs(np.fft.rfft(W / 127., axis=1)); f = np.fft.rfftfreq(2000, 1 / 2000); bands = [20, 40, 60, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000]; import base64; clips = []
    for k in kinds:
        for i in np.flatnonzero(d.call == k)[1:3]: s = S[i, 0][::-1]; q = np.clip((s - np.quantile(s, .05)) / (s.max() - np.quantile(s, .05)), 0, 1); clips.append(dict(label=k, wave=base64.b64encode((W[i].astype(int) + 128).astype(np.uint8).tobytes()).decode(), picture="".join("0123456789"[int(v * 9.99)] for v in q.ravel()), size=[int(s.shape[1]), int(s.shape[0])]))
    loud = [np.median(raw[:, (f >= a) & (f < b)].max(1)) for a, b in zip(bands, bands[1:])]
    put("sounds", [len(d), 800], d, dict(share=line(kinds, Share=d.call.value_counts(normalize=True)[kinds]), pitch=line([str(b) for b in bands[:-1]], Loudness=np.array(loud) / max(loud))), clips=clips)


def shop():
    d = pd.read_csv(D / "shop/purchases.csv"); it = pd.read_csv(D / "shop/items.csv").set_index("item"); p = d["item"].value_counts(normalize=True).cumsum(); d["category"] = d["item"].map(it.category); c = d.groupby(["customer", "category"]).size().unstack(fill_value=0); top = np.sort(c.to_numpy(), 1)[:, ::-1]; big = c.sum(1) >= 15; n = d.groupby("customer").size(); d["order"] = d.groupby("customer").cumcount(); seen = d.duplicated(["customer", "item"])
    new = it[(it.first_day > 10) & (it.first_day < 80)]; j = d[d["item"].isin(new.index)]; age = j.day - j["item"].map(it.first_day); w = np.array([((age >= a) & (age < a + 5)).sum() for a in range(0, 40, 5)]) / len(new) / 5; print("again", seen.mean().round(3))
    put("shop", [len(d), 3000], d[["customer", "item", "day"]], dict(popular=line([str(k) for k in (1, 5, 10, 20, 50, 100, 200, 400)], Share=[p.iloc[k - 1] for k in (1, 5, 10, 20, 50, 100, 200, 400)]), taste=line([str(i + 1) for i in range(8)], Share=(top[big] / top[big].sum(1, keepdims=True)).mean(0)), fresh=line([f"{a} to {a + 4}" for a in range(0, 40, 5)], Sales=w), activity=line(["6 to 10", "11 to 15", "16 to 25", "26 to 40", "41 to 80"], Share=np.histogram(n, [6, 11, 16, 26, 41, 81])[0] / len(n))))


def network():
    import networkx as nx; al = pd.concat([pd.read_csv(D / "network/train.csv"), pd.read_csv(D / "network/test.csv")]).set_index("paper").sort_index(); tr = al[al.field.notna()]; e = pd.read_csv(D / "network/links.csv").to_numpy(); names = sorted(tr.field.unique()); F = tr.field.to_dict(); deg = np.bincount(e.ravel(), minlength=len(al))
    pairs = [(F[a], F[b]) for a, b in e if a in F and b in F]; M = np.zeros((4, 4))
    for a, b in pairs: M[names.index(a), names.index(b)] += 1; M[names.index(b), names.index(a)] += 1
    M /= M.sum(1, keepdims=True); known = np.array([sum(x in F for x in nb) for nb in (lambda g: [g[i] if i in g else [] for i in range(len(al))])(nx.Graph(e.tolist()))]); G = nx.Graph([(a, b) for a, b in e if a in F and b in F]); G = G.subgraph(max(nx.connected_components(G), key=len)); G = nx.Graph(G); start = max(G, key=G.degree); keep = list(nx.bfs_tree(G, start))[:140]; H = G.subgraph(keep); pos = nx.spring_layout(H, seed=3, iterations=300, k=.16); order = list(H); P = np.array([pos[k] for k in order]); P = (P - P.min(0)) / (P.max(0) - P.min(0))
    print("labelled pairs", len(pairs), "no labelled neighbour", (known[tr.index] == 0).mean().round(3), "no labelled neighbour, test", (known[al.index[al.field.isna()]] == 0).mean().round(3), "no link", (deg == 0).mean().round(3))
    put("network", [len(tr), len(al) - len(tr)], tr.reset_index()[["paper", "field", "word_1", "word_2", "word_3", "word_4"]], dict(links=line(["0", "1", "2", "3 to 5", "6 to 10", "over 10"], Share=[(deg == 0).mean(), (deg == 1).mean(), (deg == 2).mean(), ((deg > 2) & (deg < 6)).mean(), ((deg > 5) & (deg < 11)).mean(), (deg > 10).mean()]), same=line(names, Same=np.diag(M), Chance=tr.field.value_counts(normalize=True)[names])), graph=dict(nodes=[[*R(p, 3), names.index(F[k])] for k, p in zip(order, P)], links=[[order.index(a), order.index(b)] for a, b in H.edges], names=names))
if __name__ == "__main__":
    for n in sys.argv[1:] or ["reviews", "sales", "images", "sounds", "shop", "network"]: globals()[n]()
