"""Step 3. Do first-place write-ups mention a practice more often than 5th to 20th place in the SAME
competition? Winners write longer posts, so three views are compared:
  matched  full posts, only pairs whose lengths are within a factor of 1.5 (the main result)
  full     full posts, all pairs (favours the longer post)
  cut      both cut to the shorter length (favours the shorter post)
Only a gap with the same sign in all three, and q < 0.05 in the main one, counts as a finding."""
import collections, json, random, sys
from pathlib import Path
from tags import RULES, clean, load, tag

random.seed(7)
rows = load()
by = collections.defaultdict(lambda: ([], []))
for r in rows:
    if r["rank"] == 1: by[r["competition"]][0].append(r)
    elif 5 <= r["rank"] <= 20: by[r["competition"]][1].append(r)
pairs = {c: (a[0], b) for c, (a, b) in by.items() if a and b}
def view(name):
    shares = {}
    for c, (first, lower) in pairs.items():
        a, got = len(clean(first["text"])), []
        for r in lower:
            b = len(clean(r["text"]))
            if name == "matched" and max(a, b) > 1.5 * min(a, b): continue
            limit = min(a, b) if name == "cut" else None
            got.append((tag(first["text"], limit), tag(r["text"], limit)))
        if got:
            shares[c] = {k: (sum(k in x for x, _ in got) / len(got), sum(k in y for _, y in got) / len(got)) for k in RULES}
            used[name] += len(got)
    return shares


used = collections.Counter()
views = {name: view(name) for name in ("matched", "full", "cut")}
mean = lambda v, k, f: sum(f(*s[k]) for s in v.values()) / len(v)
main, out = views["matched"], []
comps = list(main)
draws = [random.choices(comps, k=len(comps)) for _ in range(2000)]
for k in RULES:
    d = {c: s[k][0] - s[k][1] for c, s in main.items()}
    boot = sorted(sum(d[c] for c in s) / len(s) for s in draws)
    vals = [v for v in d.values() if v]
    hits = sum(abs(sum(v if random.random() < .5 else -v for v in vals)) >= abs(sum(vals)) - 1e-9 for _ in range(4000))
    out.append({"tag": k, "first": mean(main, k, lambda a, b: a), "lower": mean(main, k, lambda a, b: b),
                "difference": sum(d.values()) / len(d), "low": boot[50], "high": boot[1949], "p": (hits + 1) / 4001,
                "full": mean(views["full"], k, lambda a, b: a - b), "cut": mean(views["cut"], k, lambda a, b: a - b)})
for i, o in enumerate(sorted(out, key=lambda o: o["p"]), 1): o["bh"] = i
m, best = len(out), 1
for o in sorted(out, key=lambda o: -o["p"]):
    best = min(best, o["p"] * m / o.pop("bh")); o["q"] = best
for o in out:
    o["finding"] = o["q"] < 0.05 and o["difference"] * o["full"] > 0 and o["difference"] * o["cut"] > 0
result = {"competitions": len(main), "pairs": used["matched"], "allCompetitions": len(views["full"]), "allPairs": used["full"],
          "tags": sorted(out, key=lambda o: -o["difference"])}
Path(__file__).with_name("comparison.json").write_text(json.dumps(result, indent=1), encoding="utf8")
print({k: v for k, v in result.items() if k != "tags"})
for o in result["tags"]: print(f"{o['tag']:25} {o['first']:.0%} {o['lower']:.0%} {o['difference']:+.1%} [{o['low']:+.1%},{o['high']:+.1%}] q={o['q']:.2f} full{o['full']:+.1%} cut{o['cut']:+.1%} {'FINDING' if o['finding'] else ''}")
