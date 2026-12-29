"""Adds the graph run and the small transformer's runs to signals.json."""
import json
from pathlib import Path
H = Path(__file__).parent; f = H / "signals.json"; d = json.loads(f.read_text()); LAB = H.parent / "lab"
if (g := H / "graph_tmp.json").exists(): d["graph"] = json.loads(g.read_text())
for key, name, label in (("bert", "text-labels", "labels"), ("cut", "text-cut", "pieces")):
    if (g := LAB / f"{name}.json").exists(): r = json.loads(g.read_text()); d[key] = dict(type="lines", x=r["x"], xLabel=label, data="reviews" if key == "bert" else "long-reviews", metric="AUC", series=r["series"])
f.write_text(json.dumps(d, indent=1)); print(sorted(d))
