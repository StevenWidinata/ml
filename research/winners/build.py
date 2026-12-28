"""Step 4. Joins the matched first-place posts, tags and reading notes into content/winners/data.json.
Only links, our own notes and tag names are published, never the text of a post."""
import collections, json
from pathlib import Path
import yaml
from reading import DOMAIN
from tags import CACHE, RULES, load, tag

here = Path(__file__).parent
index = yaml.safe_load((CACHE / "index.yml").read_text(encoding="utf8"))
index = index if isinstance(index, list) else index.get("competitions", list(index.values())[0])
info = {c["number"]: c for c in index}
kind = {n: d for d, ns in DOMAIN.items() for n in ns.split()}
notes = {}
for line in (here / "notes.tsv").read_text(encoding="utf8").splitlines():
    n, codes, en, id_ = line.split("|")
    notes[n] = {"why": codes.split(), "note": {"en": en, "id": id_}}
rows = load()
tagged = [(r, tag(r["text"])) for r in rows]
winners, seen = [], set()
for r, tags in sorted(tagged, key=lambda x: (-x[0]["year"], -int(x[0]["competition"]))):
    n = r["competition"]
    if r["rank"] != 1 or n in seen: continue
    seen.add(n)
    c = info[n]
    title = c["title"].encode("latin-1", "ignore").decode("utf8", "ignore") if "â" in c["title"] else c["title"]
    winners.append({"id": n, "title": " ".join(title.split()), "about": " ".join((c.get("desc") or "").split()), "year": r["year"], "kind": kind.get(n, "other"),
                    "url": r["url"], "tags": sorted(tags), **notes.get(n, {})})
missing = set(notes) - seen
assert not missing, missing
years = [(0, 2019), (2020, 2021), (2022, 2023), (2024, 2024), (2025, 2026)]
trends = {}
for k in ("tabular", "text"):
    part = [(r["year"], t) for r, t in tagged if kind.get(r["competition"]) == k]
    groups = [[t for y, t in part if a <= y <= b] for a, b in years]
    trends[k] = {"posts": [len(g) for g in groups], "share": {name: [sum(name in t for t in g) / max(1, len(g)) for g in groups] for name in RULES}}
result = json.loads((here / "comparison.json").read_text(encoding="utf8"))
counts = collections.Counter(w for n in notes.values() for w in n["why"])
data = {"winners": winners, "read": len(notes), "practices": counts, "comparison": result, "periods": ["-2019", "2020-21", "2022-23", "2024", "2025-26"],
        "trends": trends, "posts": len({r["message"] for r in rows}), "competitions": len({r["competition"] for r in rows})}
out = here.parents[1] / "content" / "winners"; out.mkdir(exist_ok=True)
(out / "data.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(len(winners), "winners", counts, "posts", data["posts"], "competitions", data["competitions"], collections.Counter(w["kind"] for w in winners))
print([w["title"] for w in winners if w["kind"] == "other"])
for k, v in trends.items():
    print(k, v["posts"]); [print("  ", n, [f"{x:.0%}" for x in s]) for n, s in v["share"].items() if max(s) > .2]
