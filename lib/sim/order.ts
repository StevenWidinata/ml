import { random } from "./knn";

/** Shops that mean nothing, turned into the average answer of their rows. Returns the AUC of that column on the training rows and on new ones. */
export function shopCodes(size: number, how: "all" | "before") {
  const runs = 16, rows = 240, out = [0, 0];
  for (let run = 0; run < runs; run++) {
    const { uniform } = random(run * 7919 + 23), shops = Math.round(rows / size);
    for (let i = 0; i < 8; i++) uniform();
    const shop = Array.from({ length: rows }, () => Math.floor(uniform() * shops)), y = shop.map(() => +(uniform() < 0.5));
    const seen = Array.from({ length: shops }, () => [0, 0]), before = shop.map((s, i) => { const v = (seen[s][0] + 0.5) / (seen[s][1] + 1); seen[s][0] += y[i]; seen[s][1]++; return v; });
    const total = (s: number) => (seen[s][0] + 0.5) / (seen[s][1] + 1);
    const fresh = shop.map(() => ({ v: total(Math.floor(uniform() * shops)), y: +(uniform() < 0.5) }));
    out[0] += auc(shop.map((s, i) => ({ v: how === "all" ? total(s) : before[i], y: y[i] }))) / runs;
    out[1] += auc(fresh) / runs;
  }
  return out;
}
function auc(list: { v: number; y: number }[]) {
  const yes = list.filter((p) => p.y), no = list.filter((p) => !p.y);
  return yes.reduce((s, a) => s + no.reduce((t, b) => t + (a.v > b.v ? 1 : a.v === b.v ? 0.5 : 0), 0), 0) / (yes.length * no.length);
}
