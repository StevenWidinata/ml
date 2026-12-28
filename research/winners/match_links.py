"""Step 1. Match ranked solution links from the MIT-licensed kaggle-solutions index
to forum posts in Kaggle's Meta Kaggle dataset (Apache 2.0). Writes cache/wanted.json."""
import collections, csv, json, re
from pathlib import Path
import yaml

CACHE = Path(__file__).with_name("cache")
index = yaml.safe_load((CACHE / "index.yml").read_text(encoding="utf8"))
index = index if isinstance(index, list) else index.get("competitions", list(index.values())[0])
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

topics, topics_forum, by_slug = {}, {}, collections.defaultdict(list)
with open(CACHE / "ForumTopics.csv", encoding="utf8", newline="") as f:
    for t in csv.DictReader(f):
        topics[t["Id"]] = t
        topics_forum[t["FirstForumMessageId"]] = t["ForumId"]
        by_slug[slug(t["Title"])[:45]].append(t)

wanted, forum_of, missed = [], collections.defaultdict(collections.Counter), collections.Counter()
later = []
for c in index:
    for s in c.get("solutions") or []:
        rank = str(s.get("rank"))
        if not rank.isdigit() or int(rank) > 20 or s.get("kind") != "description":
            continue
        row = {"competition": c["number"], "title": c["title"], "year": int(c["year"]), "metric": c.get("metric"),
               "kind": c.get("kind"), "rank": int(rank), "url": s["link"]}
        found = re.search(r"/(?:discussion|t|topics)/(\d+)", s["link"])
        if found and (t := topics.get(found[1])):
            forum_of[c["number"]][t["ForumId"]] += 1
            wanted.append(row | {"message": t["FirstForumMessageId"], "post": t["Title"]})
        elif w := re.search(r"/writeups/([^/?#]+)", s["link"]):
            later.append((row, w[1]))
        else:
            missed["no forum id" if not found else "topic not in dataset"] += 1
# Generic titles such as "1st place solution" exist in many forums, so a title alone proves nothing.
# A forum belongs to one competition. Links with a topic id settle most of them. The rest need at
# least two different titles that point to the same unclaimed forum, and the right year.
owner = {}
for c, forums in forum_of.items():
    for forum, n in forums.items():
        if n > owner.get(forum, (None, 0))[1]:
            owner[forum] = (c, n)
main_forum = {c: f.most_common(1)[0][0] for c, f in forum_of.items() if owner[f.most_common(1)[0][0]][0] == c}
year = lambda t: int(t["CreationDate"][6:10])
votes = collections.defaultdict(lambda: collections.defaultdict(set))
for row, name in later:
    for t in by_slug.get(name[:45], []):
        if t["ForumId"] not in owner and abs(year(t) - row["year"]) <= 1:
            votes[row["competition"]][t["ForumId"]].add(name)
claims = collections.defaultdict(list)
for c, forums in votes.items():
    if c not in main_forum:
        ranked = sorted(forums.items(), key=lambda x: -len(x[1]))
        if len(ranked[0][1]) >= 2 and (len(ranked) == 1 or len(ranked[0][1]) > len(ranked[1][1])):
            claims[ranked[0][0]].append((len(ranked[0][1]), c))
for forum, who in claims.items():
    who.sort(reverse=True)
    if len(who) == 1 or who[0][0] > who[1][0]:
        main_forum[who[0][1]] = forum
# Checked by hand with --check: the forum voted for 686 (ECG images) belongs to a motion-sensor competition.
main_forum.pop("686", None)
wanted = [w for w in wanted if owner[topics_forum[w["message"]]][0] == w["competition"]]
for row, name in later:
    same = [t for t in by_slug.get(name[:45], []) if t["ForumId"] == main_forum.get(row["competition"]) and abs(year(t) - row["year"]) <= 1]
    if len(same) == 1:
        wanted.append(row | {"message": same[0]["FirstForumMessageId"], "post": same[0]["Title"]})
    else:
        missed["write-up could not be matched safely"] += 1
uses = collections.defaultdict(set)
for w in wanted:
    uses[w["message"]].add(w["competition"])
wanted = [w for w in wanted if len(uses[w["message"]]) == 1]
(CACHE / "wanted.json").write_text(json.dumps(wanted), encoding="utf8")
first = [w for w in wanted if w["rank"] == 1]
print("matched", len(wanted), "first place", len(first), "competitions", len({w["competition"] for w in first}), "missed", dict(missed))
print("first place by year", sorted(collections.Counter(w["year"] for w in first).items()))
voted = {c: f for c, f in main_forum.items() if c not in forum_of}
if __name__ == "__main__" and "--check" in __import__("sys").argv:
    names = {c["number"]: f"{c['title']} {c.get('desc') or ''}" for c in index}
    words = collections.defaultdict(collections.Counter)
    stop = set("the a to of in for and with is on my how solution place what data your from this not public private lb score notebook model any you i we using kaggle about can are it do best code submission 1st 2nd 3rd top team cv error help question test train competition 4th 5th 6th 7th 8th 9th thank thanks training results baseline looking will be when no after all does have that was at by or an as if new more".split())
    for t in topics.values():
        if t["ForumId"] in voted.values():
            words[t["ForumId"]].update({w for w in re.findall(r"[a-z][a-z0-9-]+", t["Title"].lower())} - stop)
    for c, f in voted.items():
        print(c, names[c][:62], "||", " ".join(w for w, _ in words[f].most_common(9)), "||", len(votes[c][f]), "titles")
