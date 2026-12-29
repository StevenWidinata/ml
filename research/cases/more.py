"""The practice competitions that are not plain tables. All data is made up. Usage: python more.py [case ...]"""
import json, re, sys
sys.path.append(sys.path.pop(0))  # see solve_more.py
import numpy as np, pandas as pd
from make import OUT, save


# Reviews -------------------------------------------------------------------
WORDS = {
    "en": dict(
        good=["great", "excellent", "lovely", "solid", "brilliant", "comfortable", "reliable", "fantastic", "perfect", "impressive"],
        bad=["terrible", "awful", "useless", "flimsy", "horrible", "disappointing", "broken", "cheap looking", "poor", "annoying"],
        thing=["headphones", "blender", "backpack", "phone case", "desk lamp", "kettle", "keyboard", "running shoes"],
        part=["sound", "battery", "strap", "finish", "packaging", "button", "size", "colour", "cable", "handle"],
        opening=["The {thing} are {adj}.", "Honestly {adj}.", "{adj} {thing}, simple as that.", "I found the {thing} {adj}."],
        aspect=["The {part} is {adj}.", "I think the {part} feels {adj}.", "My sister also said the {part} is {adj}."],
        negated=["The {part} is not {adj}.", "I would not call the {part} {adj}."],
        close={1: ["I would buy it again.", "Worth the money.", "Recommended to everyone.", "Very happy with it."], 0: ["I want my money back.", "Do not waste your money.", "I sent it back.", "Never again."]},
        story=["I ordered it on a Monday and it came on Thursday.", "My old one was {adj}, which is another story.", "The shop next door sells a {adj} one too.", "We used it on a trip to the coast.", "My cousin has a {adj} one from another brand.", "The box had two manuals in it.", "I waited for the weekend to try it.", "It sits on the shelf in the kitchen.", "The other brand I tried last year was {adj}.", "The courier called me twice.", "There are three colours to choose from.", "I read many reviews first, most of them {adj}."],
        slang={"you": "u", "are": "r", "great": "gr8", "very": "v", "really": "rly", "because": "cuz", "money": "$$", "want": "wanna"}),
    "id": dict(
        good=["bagus", "mantap", "nyaman", "awet", "keren", "memuaskan", "rapi", "sempurna", "kokoh", "enak"],
        bad=["jelek", "rusak", "mengecewakan", "parah", "murahan", "ringkih", "buruk", "berisik", "kasar", "payah"],
        thing=["headphone", "blender", "tas ransel", "casing hp", "lampu meja", "teko listrik", "keyboard", "sepatu lari"],
        part=["suaranya", "baterainya", "talinya", "jahitannya", "kemasannya", "tombolnya", "ukurannya", "warnanya", "kabelnya", "gagangnya"],
        opening=["{thing} ini {adj}.", "Jujur {adj}.", "{adj} banget {thing} ini.", "Menurut saya {thing} ini {adj}."],
        aspect=["{part} {adj}.", "Saya rasa {part} {adj}.", "Kakak saya juga bilang {part} {adj}."],
        negated=["{part} tidak {adj}.", "Saya tidak bisa bilang {part} {adj}."],
        close={1: ["Saya mau beli lagi.", "Sesuai harganya.", "Saya sarankan ke semua orang.", "Puas sekali."], 0: ["Saya minta uang kembali.", "Jangan buang uang.", "Barangnya saya kembalikan.", "Tidak akan beli lagi."]},
        story=["Saya pesan hari Senin dan sampai hari Kamis.", "Yang lama {adj}, tapi itu cerita lain.", "Toko sebelah juga jual yang {adj}.", "Kami pakai waktu liburan ke pantai.", "Sepupu saya punya yang {adj} dari merek lain.", "Di dalam kotak ada dua buku petunjuk.", "Saya tunggu akhir pekan untuk mencobanya.", "Sekarang ada di rak dapur.", "Merek lain yang saya coba tahun lalu {adj}.", "Kurirnya menelepon dua kali.", "Ada tiga pilihan warna.", "Saya baca banyak ulasan dulu, kebanyakan {adj}."],
        slang={"tidak": "gk", "saya": "gw", "banget": "bgt", "sudah": "udh", "yang": "yg", "beli": "beliii", "bagus": "bgs", "juga": "jg", "dengan": "dgn"}),
}


def misspell(word, r):
    if len(word) < 4: return word
    i = r.integers(1, len(word) - 1)
    return [word[:i] + word[i + 1:], word[:i] + word[i] + word[i:], word[:i] + word[i + 1] + word[i] + word[i + 2:]][r.integers(3)]


def review(r, label, lang):
    w = WORDS[lang]; pick = lambda k: str(r.choice(w[k])); right, wrong = ("good", "bad") if label else ("bad", "good")
    def tone(mood):
        if r.random() < .3: return pick("negated").format(part=pick("part"), adj=pick("bad" if mood == "good" else "good"))
        return pick("aspect").format(part=pick("part"), adj=pick(mood))
    thing = pick("thing"); text = [pick("opening").format(thing=thing, adj=pick(right))] if r.random() < .75 else []
    text += [tone(right if r.random() < .72 else wrong) for _ in range(r.integers(1, 4))]
    # Stories in the middle use strong words about other things. That is what makes long reviews hard.
    for _ in range(int(min(40, r.pareto(1.1) * 3))): text.append(pick("story").format(adj=pick("good" if r.random() < .5 else "bad")))
    if r.random() < .6: text.append(tone(right if r.random() < .8 else wrong))
    if r.random() < .7: text.append(str(r.choice(w["close"][label])))
    if not text: text = [tone(right)]
    sloppy = r.choice([0, .04, .18], p=[.45, .35, .2]); slangy = r.random() < .3; out = []
    for token in " ".join(text).split():
        core = token.strip(".,").lower()
        if slangy and core in w["slang"]: token = token.lower().replace(core, w["slang"][core])
        elif r.random() < sloppy: token = misspell(token, r)
        out.append(token)
    s = " ".join(out); s = s[0].upper() + s[1:]
    if r.random() < .18: s = s.replace(". ", ".<br /><br />", 2)
    if r.random() < .06: s += f" https://shop.example/item/{r.integers(100, 999)}"
    if r.random() < .1: s = s.upper()
    if r.random() < .12: s += str(r.choice(["!!!", "...", " :)", " :("], p=[.3, .3, .2, .2] if label else [.3, .3, .1, .3]))
    return s


def reviews():
    r = np.random.default_rng(21); n = 7000; label = (r.random(n) < .58).astype(int); lang = np.where(r.random(n) < .6, "en", "id")
    d = pd.DataFrame({"id": np.arange(n), "language": lang, "text": [review(r, y, g) for y, g in zip(label, lang)], "positive": label})
    flip = r.random(n) < .03; d.loc[flip, "positive"] = 1 - d.loc[flip, "positive"]  # some people click the wrong star
    copies = r.choice(4500, 90, replace=False); d.loc[np.arange(4500 - 90, 4500), ["language", "text", "positive"]] = d.loc[copies, ["language", "text", "positive"]].to_numpy()
    d["positive"] = d.positive.astype(int); save("reviews", d[:4500], d[4500:], "positive", seed=21); words = d.text.str.split().str.len(); print("words", words.describe(percentiles=[.5, .9, .99]).round().to_dict())


# Store sales ---------------------------------------------------------------
def sales():
    r = np.random.default_rng(22); days = 760; stores, items = 8, 6; date = pd.date_range("2023-12-01", periods=days); t = np.arange(days); dow, doy = date.dayofweek.to_numpy(), date.dayofyear.to_numpy(); rows = []
    holiday = np.isin(date.strftime("%m-%d"), ["01-01", "05-01", "08-17", "12-25"]) .astype(int); week = np.array([-.12, -.15, -.1, 0, .15, .35, .25])
    for s in range(stores):
        size, growth = r.normal(0, .5), r.normal(.0004, .0003)
        for i in range(items):
            peak, amp = r.uniform(0, 365), r.uniform(.05, .45); promo = (r.random(days // 7 + 2) < .16).repeat(7)[:days].astype(int); drift = np.cumsum(r.normal(0, .012, days)); drift -= np.linspace(0, drift[-1], days) * .5
            mu = 3.1 + size + [-.4, 0, .5, .9, -.1, .3][i] + growth * t + week[dow] * [1, .5, 1.3, 1, .7, 1][i] + amp * np.cos(2 * np.pi * (doy - peak) / 365.25) + promo * [.5, .3, .6, .25, .45, .35][i] - 1.4 * holiday + drift + r.normal(0, .12, days)
            rows.append(pd.DataFrame({"date": date, "store": f"S{s + 1}", "item": f"I{i + 1}", "promo": promo, "holiday": holiday, "sales": r.poisson(np.exp(mu))}))
    d = pd.concat(rows).sort_values(["date", "store", "item"], kind="stable").reset_index(drop=True); d.insert(0, "id", np.arange(len(d))); d["date"] = d.date.dt.strftime("%Y-%m-%d"); cut = (days - 28) * stores * items
    save("sales", d[:cut], d[cut:], "sales", seed=22)


# Small pictures ------------------------------------------------------------
SHAPES = ["cross", "disc", "ring", "square", "triangle"]
def picture(r, kind, size=16):
    y, x = np.mgrid[:size, :size] + .5; cx, cy = r.uniform(5, 11, 2); q = r.uniform(3, 4.8); a = r.uniform(0, 2 * np.pi); dx, dy = x - cx, y - cy; u, v = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a); rad = np.hypot(u, v)
    inside = dict(cross=lambda: (np.minimum(abs(u), abs(v)) < q * .3) & (np.maximum(abs(u), abs(v)) < q), disc=lambda: rad < q * .85, ring=lambda: (rad < q) & (rad > q * .55), square=lambda: np.maximum(abs(u), abs(v)) < q * .75, triangle=lambda: (v > -q * .55) & (v < q) & (abs(u) < (q - v) * .58))[kind]()
    back, front = r.uniform(.1, .45), r.uniform(.55, .95)
    if r.random() < .5: back, front = front, back  # dark on light as often as light on dark
    slope = r.uniform(-.015, .015, 2); image = np.where(inside, front, back) + slope[0] * dx + slope[1] * dy + r.normal(0, .11, (size, size))
    return np.clip(np.round(image * 9), 0, 9).astype(int)
def images():
    r = np.random.default_rng(23); n = 4500; k = r.choice(5, n); X = np.stack([picture(r, SHAPES[j]).ravel() for j in k]); d = pd.DataFrame(X, columns=[f"p{i}" for i in range(256)]); d.insert(0, "id", np.arange(n)); d["shape"] = np.array(SHAPES, dtype=object)[k]
    save("images", d[:3000], d[3000:], "shape", seed=23, sample="disc")


# Short sounds --------------------------------------------------------------
CALLS = ["click", "falling", "rising", "steady", "warble"]; RATE = 2000
def sound(r, kind):
    t = np.arange(RATE) / RATE; start, long = r.uniform(.05, .45), r.uniform(.25, .5); u = (t - start) / long; on = ((u > 0) & (u < 1)) * np.sin(np.pi * np.clip(u, 0, 1)) ** .5; f0 = r.uniform(180, 420); up = r.uniform(120, 320)
    f = dict(rising=f0 + up * u, falling=f0 + up * (1 - u), steady=np.full(RATE, f0 + up / 2), warble=f0 + up / 2 + .35 * up * np.sin(2 * np.pi * r.uniform(7, 14) * t), click=np.full(RATE, f0))[kind]
    wave = np.sin(2 * np.pi * np.cumsum(f) / RATE + r.uniform(0, 6)) * on
    if kind == "click": wave = sum(np.exp(-np.clip(t - s, 0, None) * 90) * (t >= s) * np.sin(2 * np.pi * r.uniform(200, 700) * (t - s)) for s in start + np.arange(r.integers(3, 7)) * r.uniform(.05, .09))
    hum = np.sin(2 * np.pi * 50 * t + r.uniform(0, 6)) * r.uniform(0, .6); wave = wave * r.uniform(.25, .8) + hum + r.normal(0, r.uniform(.08, .5), RATE); return np.clip(wave / 3 * 127, -127, 127).astype(np.int8)
def sounds():
    r = np.random.default_rng(24); n = 2000; k = r.choice(5, n, p=[.12, .24, .24, .3, .1]); X = np.stack([sound(r, CALLS[j]) for j in k]); d = pd.DataFrame({"id": np.arange(n), "call": np.array(CALLS, dtype=object)[k]}); save("sounds", d[:1200], d[1200:], "call", seed=24, sample="steady")
    for name, part in (("train", X[:1200]), ("test", X[1200:])): np.savez_compressed(OUT / "sounds" / f"{name}.npz", waves=part)
    (OUT / "sounds/test.csv").unlink(); print({f.name: f.stat().st_size // 1000 for f in (OUT / "sounds").glob("*")})


# What to buy next ----------------------------------------------------------
def shop():
    r = np.random.default_rng(25); users, items, k = 3000, 400, 8; days = 120; U = r.gamma(.35, 1, (users, k)); U /= U.sum(1, keepdims=True); kind = r.choice(k, items); pop = r.lognormal(0, .9, items); born = np.where(r.random(items) < .25, r.uniform(20, 115, items), -r.uniform(0, 300, items)); rows, truth = [], []
    for u in range(users):
        taste = U[u] @ (np.eye(k)[:, kind] * .92 + .08 / k); times = np.sort(r.uniform(0, days, min(80, 6 + r.poisson(r.gamma(1.3, 11))))); mine = []
        def draw(day, m):
            alive = born < day; fresh = 1 + 2.5 * np.exp(-np.clip(day - born, 0, None) / 12); p = taste * pop * alive * fresh
            if mine: p[mine[-3:]] *= 3; p = p + (kind == kind[mine[-1]]) * p * 1.5
            return r.choice(items, m, replace=False, p=p / p.sum())
        for day in times: i = int(draw(day, 1)[0]); mine.append(i); rows.append((u, i, int(day)))
        truth.append(" ".join(f"I{i:03d}" for i in draw(days, r.integers(2, 7))))
    d = pd.DataFrame(rows, columns=["customer", "item", "day"]).sort_values("day", kind="stable"); d["item"] = [f"I{i:03d}" for i in d["item"]]; p = OUT / "shop"; p.mkdir(exist_ok=True); d.to_csv(p / "purchases.csv", index=False, lineterminator="\n"); pd.DataFrame({"item": [f"I{i:03d}" for i in range(items)], "category": [f"C{c}" for c in kind], "first_day": np.maximum(0, np.ceil(born)).astype(int)}).to_csv(p / "items.csv", index=False, lineterminator="\n")
    top = " ".join(d["item"].value_counts().index[:10]); pd.DataFrame({"customer": np.arange(users), "items": top}).to_csv(p / "sample_submission.csv", index=False, lineterminator="\n"); board = np.random.default_rng(124).random(users) < .3
    (p / "answers.json").write_text(json.dumps({"id": list(range(users)), "y": truth, "p": board.astype(int).tolist()}, separators=(",", ":"))); print("shop", d.shape, "per customer", d.groupby("customer").size().describe().round(1).to_dict())


# A network -----------------------------------------------------------------
FIELDS = ["biology", "economics", "history", "physics"]
def network():
    r = np.random.default_rng(26); n = 2400; k = r.choice(4, n, p=[.32, .28, .18, .22]); act = r.pareto(2.5, n) + .4; m = 6200; edges = set(); p = act / act.sum(); by = [np.flatnonzero(k == j) for j in range(4)]
    while len(edges) < m:
        a = int(r.choice(n, p=p)); pool = by[k[a]] if r.random() < .78 else np.arange(n); w = act[pool]; b = int(r.choice(pool, p=w / w.sum()))
        if a != b: edges.add((min(a, b), max(a, b)))
    centre = r.normal(0, .34, (4, 12)); X = centre[k] + r.normal(0, 1, (n, 12)); d = pd.DataFrame(X.round(3), columns=[f"word_{i + 1}" for i in range(12)]); d.insert(0, "paper", np.arange(n)); d["field"] = np.array(FIELDS, dtype=object)[k]; e = r.permutation(np.array(sorted(edges))); keep = r.random(n) < .25
    save("network", d[keep], d[~keep], "field", idc="paper", seed=26, sample="biology"); pd.DataFrame(e, columns=["paper", "cites"]).to_csv(OUT / "network/links.csv", index=False, lineterminator="\n"); print("same field on both ends", round(float((k[e[:, 0]] == k[e[:, 1]]).mean()), 3), "no links", int(n - len(np.unique(e))))


CASES = {f.__name__: f for f in (reviews, sales, images, sounds, shop, network)}
if __name__ == "__main__":
    for name in sys.argv[1:] or CASES: CASES[name]()
