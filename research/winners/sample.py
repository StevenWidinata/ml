import random, sys
sys.stdout.reconfigure(encoding="utf8")
from tags import FAILED, RULES, load, sentences
random.seed(5)
rows = [r for r in load() if r["rank"] <= 20]
random.shuffle(rows)
for name in sys.argv[1:]:
    print("##", name)
    n = 0
    for r in rows:
        hit = next(((s, m) for s in sentences(r["text"]) if not FAILED.search(s) and (m := RULES[name].search(s))), None)
        if hit:
            s, m = hit
            print("-", s[max(0, m.start() - 60): m.end() + 60].replace("\n", " "))
            n += 1
            if n == 7: break
