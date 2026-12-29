"""What the small transformer guesses for each hidden word. Writes guesses.json for the BERT lesson."""
import json, torch
from tiny_bert import *
torch.set_num_threads(2); *_, size, g, V = data(); back = {i: w for w, i in V.items()}; s = torch.load(HERE / "tiny_bert.pt"); net = Tiny(size); net.load_state_dict(s["state"]); net.eval(); out = []
for t in ["The strap is not comfortable. I would not buy it again.", "The packaging is horrible. Do not waste your money.", "Saya tidak bisa bilang warnanya bagus. Tidak akan beli lagi.", "Barangnya memuaskan. Puas sekali."]:
    w = clean(t); ids = pieces(w, V); assert len(ids) == len(w), [x for x in w if x not in V]; x = torch.tensor([[CLS] + [MASK if i == j else v for i, v in enumerate(ids)] for j in range(len(ids))])
    with torch.no_grad(): p = net.words(x)[range(len(ids)), range(1, len(ids) + 1)].softmax(1)
    top = p.topk(5); out.append(dict(words=w, guesses=[[[back.get(int(i), "?"), round(float(q), 3)] for i, q in zip(a, b)] for a, b in zip(top.indices, top.values)])); print(w, [[f"{a} {b}" for a, b in r[:3]] for r in out[-1]["guesses"]])
(HERE / "guesses.json").write_text(json.dumps(dict(hits=s["curve"][-1][1], pieces=size, texts=out)))
