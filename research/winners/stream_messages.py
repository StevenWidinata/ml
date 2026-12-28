"""Step 2. Reads ForumMessages.csv from standard input and keeps only the wanted posts."""
import csv, io, json, sys
from pathlib import Path

CACHE = Path(__file__).with_name("cache")
csv.field_size_limit(2**31 - 1)
ids = {w["message"] for w in json.loads((CACHE / "wanted.json").read_text(encoding="utf8"))}
rows = csv.DictReader(io.TextIOWrapper(sys.stdin.buffer, encoding="utf8", newline=""))
seen, kept = 0, {}
for row in rows:
    seen += 1
    if row["Id"] in ids:
        kept[row["Id"]] = row.get("RawMarkdown") or row.get("Message") or ""
(CACHE / "posts.json").write_text(json.dumps(kept), encoding="utf8")
print("rows read", seen, "wanted", len(ids), "kept", len(kept), "empty", sum(not v.strip() for v in kept.values()))
