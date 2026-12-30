"""Generates the practice competitions. All data is made up. Usage: python make.py [case ...]"""
import json, sys
from pathlib import Path
import numpy as np, pandas as pd

OUT = Path(__file__).parents[2] / "data" / "cases"
sig = lambda x: 1 / (1 + np.exp(-x))


def save(slug, train, test, target, idc="id", public=0.3, seed=0, sample=None, board=None):
    d = OUT / slug; d.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed + 99)
    train.to_csv(d / "train.csv", index=False, lineterminator="\n")
    test.drop(columns=[target]).to_csv(d / "test.csv", index=False, lineterminator="\n")
    fill = sample if sample is not None else round(float(train[target].mean()), 4)
    pd.DataFrame({idc: test[idc], target: fill}).to_csv(d / "sample_submission.csv", index=False, lineterminator="\n")
    # The answers stay on the server. "p" marks the rows behind the public leaderboard.
    board = board(test, rng) if board else rng.random(len(test)) < public
    (d / "answers.json").write_text(json.dumps({"id": test[idc].tolist(), "y": test[target].tolist(), "p": board.astype(int).tolist()}, separators=(",", ":")), encoding="utf8")
    print(slug, "train", train.shape, "test", test.shape, "target mean", round(float(train[target].mean()), 4) if train[target].dtype != object else "")


def churn():
    r = np.random.default_rng(1); n = 9000
    city_effect = r.normal(0, 0.7, 45)
    city = r.choice(45, n, p=(w := 1 / np.arange(1, 46)) / w.sum())
    plan = r.choice(["basic", "standard", "premium", "family"], n, p=[.42, .3, .13, .15])
    pay = r.choice(["card", "transfer", "wallet", "cash"], n, p=[.4, .25, .25, .1])
    tenure = np.round(r.gamma(1.6, 14, n)).clip(1, 96)
    fee = pd.Series(plan).map({"basic": 9, "standard": 15, "premium": 28, "family": 24}).to_numpy() * r.normal(1, .08, n)
    calls = r.poisson(1.1 + 1.2 * (pay == "cash"), n)
    login = np.round(r.exponential(9, n)).clip(0, 90)
    disc = r.choice([0, 10, 25, 50], n, p=[.55, .25, .13, .07])
    usage = r.gamma(3, 11, n) * np.where(login > 25, .45, 1)
    age = np.round(r.normal(37, 12, n)).clip(17, 80)
    z = -2.5 - .028 * tenure + .55 * calls * (tenure < 18) + .045 * login + city_effect[city] + .9 * ((disc >= 25) & (tenure > 10)) - .022 * usage + .05 * (fee - 15) * (usage < 22) + .5 * (pay == "cash")
    y = (r.random(n) < sig(z)).astype(int)
    d = pd.DataFrame({"id": np.arange(n), "tenure_months": tenure.astype(int), "plan": plan, "payment": pay, "city": [f"C{c:02d}" for c in city], "monthly_fee": fee.round(2), "support_calls": calls, "days_since_login": login.astype(int), "discount_pct": disc, "hours_watched": usage.round(1), "age": np.where(r.random(n) < .14, np.nan, age), "churned": y})
    save("churn", d[:6000], d[6000:], "churned", seed=1)


def prices():
    r = np.random.default_rng(2); n = 6500
    de = r.normal(0, .28, 32); dist = r.choice(32, n)
    area = r.lognormal(4.45, .38, n); rooms = np.clip(np.round(area / 27 + r.normal(0, .8, n)), 1, 9)
    age = r.gamma(2, 11, n).round(); cond = r.choice(["poor", "fair", "good", "excellent"], n, p=[.1, .35, .4, .15])
    km = r.gamma(2.2, 4, n); garage = (r.random(n) < .4).astype(int); floor = r.integers(0, 18, n); year = r.choice([2022, 2023, 2024, 2025], n)
    logp = 7.1 + .92 * np.log(area) + de[dist] - .028 * km - .006 * np.minimum(age, 45) + .12 * (age > 70) + pd.Series(cond).map({"poor": -.22, "fair": -.05, "good": .05, "excellent": .2}).to_numpy() + .07 * garage + .045 * (year - 2022) + .012 * floor * (km < 6) + r.normal(0, .13, n)
    listed = area.copy(); bad = r.random(n) < .012; listed[bad] *= 10  # typing mistakes: one zero too many
    d = pd.DataFrame({"id": np.arange(n), "area_m2": listed.round(1), "rooms": rooms.astype(int), "building_age": age.astype(int), "condition": cond, "district": [f"D{x:02d}" for x in dist], "km_to_centre": km.round(2), "garage": garage, "floor": floor, "year_sold": year, "energy_score": np.where(r.random(n) < .25, np.nan, r.normal(60, 15, n).round()), "price": (np.exp(logp)).round(-1)})
    save("prices", d[:4000], d[4000:], "price", seed=2)


def loan():
    r = np.random.default_rng(3); n = 10000
    income = r.lognormal(8.1, .5, n); amount = r.lognormal(9.1, .7, n); term = r.choice([12, 24, 36, 60], n)
    score = r.normal(640, 70, n).clip(350, 850); util = r.beta(2, 3, n); late = r.poisson(.5 + 1.2 * (score < 580), n); emp = r.gamma(2, 3, n)
    job = r.choice(["salaried", "self-employed", "contract", "retired"], n, p=[.6, .2, .14, .06])
    ratio = amount / term / income
    z = -2.75 + 2.6 * np.log1p(ratio * 3) - .0085 * (score - 640) + 1.5 * util * (score < 640) + .28 * late - .06 * np.minimum(emp, 10) + .35 * (job == "contract") + .55 * (job == "self-employed") * (r.random(n) < .5)
    y = (r.random(n) < sig(z)).astype(int)
    hide_inc = r.random(n) < np.where(job == "self-employed", .42, .08) + .18 * y  # missing income is itself a signal
    calls = np.where(y == 1, r.poisson(3.2, n), r.poisson(.12, n))
    calls[7000:] = r.poisson(.12, 3000)  # in the test period nobody has defaulted yet, so nobody was called
    d = pd.DataFrame({"id": np.arange(n), "income": np.where(hide_inc, np.nan, income.round(0)), "loan_amount": amount.round(0), "term_months": term, "credit_score": np.where(r.random(n) < .12, np.nan, score.round()), "card_utilisation": np.where(r.random(n) < .2, np.nan, util.round(3)), "late_payments_2y": late, "years_employed": np.where(r.random(n) < .1, np.nan, emp.round(1)), "job_type": job, "collection_calls": calls, "defaulted": y})
    save("loan", d[:7000], d[7000:], "defaulted", seed=3)


def fraud():
    r = np.random.default_rng(4); n, cards = 42000, 2600
    t = np.sort(r.uniform(0, 60 * 24 * 60, n)); card = r.choice(cards, n, p=(w := r.gamma(1.2, 1, cards)) / w.sum())
    home = r.choice(12, cards, p=(w := 1 / np.arange(1, 13)) / w.sum()); level = r.lognormal(3.2, .5, cards)
    cat = r.choice(["grocery", "fuel", "travel", "electronics", "online", "food"], n, p=[.28, .15, .07, .1, .2, .2])
    amount = level[card] * r.lognormal(0, .7, n) * pd.Series(cat).map({"grocery": 1, "fuel": 1.1, "travel": 4, "electronics": 3, "online": 1.2, "food": .6}).to_numpy()
    country = np.where(r.random(n) < .93, home[card], r.choice(12, n)); y = np.zeros(n, int)
    base = pd.DataFrame({"minute": t, "card": card, "category": cat, "amount": amount, "country": country, "is_fraud": y})
    rows = []
    for _ in range(95):  # stolen cards are used in short bursts
        c = r.integers(cards); s = r.uniform(0, 60 * 24 * 60 - 200); k = r.integers(2, 7); away = r.choice(12)
        for j in range(k): rows.append([s + j * r.uniform(2, 25), c, r.choice(["electronics", "online", "travel"]), level[c] * r.lognormal(.75, .7), away if r.random() < .7 else home[c], 1])
    d = pd.concat([base, pd.DataFrame(rows, columns=base.columns)]).sort_values("minute").reset_index(drop=True)
    d.insert(0, "id", np.arange(len(d))); d["minute"] = d["minute"].round().astype(int); d["amount"] = d["amount"].round(2); d["card"] = [f"K{c:04d}" for c in d["card"]]; d["country"] = [f"N{c:02d}" for c in d["country"]]
    cut = d["minute"] < 42 * 24 * 60
    save("fraud", d[cut], d[~cut], "is_fraud", seed=4)


def segments():
    r = np.random.default_rng(12); n = 3000; k = r.choice(5, n, p=[.34, .26, .18, .14, .08])
    #            weekly shoppers, bargain hunters, big baskets, night owls, about to leave
    visits = r.lognormal(np.array([2.3, 1.7, .9, 1.6, .3])[k], .3); basket = r.lognormal(np.array([3.1, 2.6, 4.7, 3.2, 3.4])[k], .3)
    promo = r.beta(np.array([2, 9, 2, 3, 3])[k], np.array([9, 3, 12, 9, 8])[k]); night = r.beta(np.array([2, 2, 2, 9, 2])[k], np.array([14, 14, 14, 5, 12])[k]); recency = r.gamma(2, np.array([2.5, 5, 9, 5, 34])[k])
    fresh = np.clip(r.normal(np.array([.45, .3, .25, .15, .3])[k], .1), 0, 1)
    d = pd.DataFrame({"customer": np.arange(n), "visits_per_month": visits.round(1), "average_basket": basket.round(2), "promo_share": promo.round(3), "night_share": night.round(3), "days_since_visit": recency.round().astype(int), "fresh_share": fresh.round(3), "postcode": r.integers(1000, 9999, n), "app_version": r.choice([71, 72, 73, 80], n), "segment": k})
    p = OUT / "segments"; p.mkdir(parents=True, exist_ok=True); rng = np.random.default_rng(111); board = rng.random(n) < .3
    d.drop(columns="segment").to_csv(p / "customers.csv", index=False, lineterminator="\n"); d[["customer"]].assign(segment=0).to_csv(p / "sample_submission.csv", index=False, lineterminator="\n")
    (p / "answers.json").write_text(json.dumps({"id": d.customer.tolist(), "y": k.tolist(), "p": board.astype(int).tolist()}, separators=(",", ":")), encoding="utf8"); print("segments", d.shape, np.bincount(k))


def tremor():
    """150 patients to learn from, 75 other patients in the test. Every body has its own normal level, which a model can memorise."""
    r = np.random.default_rng(12); people, each = 225, 40; rows = []
    for p in range(people):
        age, weight, device = r.normal(66, 9), r.normal(73, 13), r.choice(["A", "B", "C"], p=[.5, .3, .2])
        often = -1.0 + 1.2 * r.normal() + .03 * (age - 66); level, pulse, warm, speed, turn = r.normal(0, .75) + .35 * (device == "B"), r.normal(72, 9), r.normal(33.2, .7), r.normal(5.1, .5), r.normal(0, .5)
        hour = 7 + np.arange(each) * .4 + r.uniform(-.1, .1, each); first = r.uniform(6, 7.5); dose = (hour - first) % r.choice([4, 5, 6]); z = np.zeros(each); z[0] = r.normal()
        for t in range(1, each): z[t] = .85 * z[t - 1] + np.sqrt(1 - .85 ** 2) * r.normal()
        y = (r.random(each) < sig(often + 1.5 * z + .45 * (dose - 2.3))).astype(int); e = lambda s: r.normal(0, s, each)
        rows.append(pd.DataFrame(dict(patient=f"P{p:03d}", age=round(age), weight_kg=round(weight, 1), device=device, hour=hour.round(2), hours_since_dose=dose.round(2), heart_rate=(pulse + 3.5 * y + 2 * z + e(3)).round(), skin_temp=(warm - .12 * y + e(.15)).round(2), shake_power=np.exp(level + .75 * y + .25 * z + e(.45)).round(3), shake_hz=(speed - .25 * y + e(.3)).round(2), wrist_turns=np.exp(3 + turn - .3 * y + e(.4)).round(), tremor=y)))
    d = pd.concat(rows, ignore_index=True); d["shake_hz"] = d.shake_hz.mask(r.random(len(d)) < .06); d.insert(0, "id", np.arange(len(d))); cut = 150 * each
    save("tremor", d[:cut], d[cut:], "tremor", seed=7, board=lambda t, g: t.patient.isin(g.choice(t.patient.unique(), 22, replace=False)).to_numpy())


CASES = {f.__name__: f for f in (churn, prices, loan, fraud, segments, tremor)}
if __name__ == "__main__":
    for name in sys.argv[1:] or CASES: CASES[name]()
