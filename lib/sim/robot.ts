import { makeRows, type Row } from "./knn";
import { fit, type Kind, type Params } from "./models";

/* A small stand-in for an automatic helper: it trains what fits in the time, mixes the best, and reports a score. */
export const recipes: { name: string; kind: Kind; params: Params; seconds: number }[] = [
  { name: "Logistic", kind: "logistic", params: { C: 1 }, seconds: 2 }, { name: "Naive Bayes", kind: "naive-bayes", params: {}, seconds: 2 }, { name: "Tree", kind: "tree", params: { depth: 4 }, seconds: 4 },
  { name: "SVM", kind: "svm", params: { C: 1, gamma: 3 }, seconds: 12 }, { name: "Random forest", kind: "random-forest", params: { trees: 40 }, seconds: 20 }, { name: "Boosting", kind: "boosting", params: { trees: 60, rate: 0.1, depth: 2 }, seconds: 20 },
];
export const fits = (seconds: number) => { let left = seconds; return recipes.filter((r) => (r.seconds <= left ? ((left -= r.seconds), true) : false)); };
/** With a leak, the second column gives away the answer in the rows it was given, and is random later. */
const spoil = (rows: Row[], real: boolean) => rows.map((r, i) => ({ ...r, y: real ? (r.label ? 0.6 : -0.6) + r.y * 0.1 : (((i * 7919) % 100) / 100 - 0.5) * 1.6 }));
export function helper(seconds: number, leak: boolean, seed: number) {
  const base = makeRows("moons", 0.3, seed), other = makeRows("moons", 0.3, seed + 500), rows = leak ? spoil(base, true) : base, news = leak ? spoil(other, false) : other, team = fits(seconds);
  const oof = rows.map(() => [] as number[]);
  for (let f = 0; f < 5; f++) { const train = rows.filter((_, i) => i % 5 !== f), done = team.map((m) => fit(m.kind, train, m.params)); rows.forEach((r, i) => { if (i % 5 === f) oof[i] = done.map((d) => d(r.x, r.y)); }); }
  const loss = (p: number[]) => -rows.reduce((s, r, i) => s + Math.log(Math.min(0.999, Math.max(0.001, r.label ? p[i] : 1 - p[i]))), 0);
  const count = team.map(() => 0); let all = rows.map(() => 0);
  for (let k = 1; k <= 8; k++) { let best = 0, low = Infinity; team.forEach((_, m) => { const l = loss(all.map((v, i) => (v + oof[i][m]) / k)); if (l < low) { low = l; best = m; } }); count[best]++; all = all.map((v, i) => v + oof[i][best]); }
  const full = team.map((m) => fit(m.kind, rows, m.params)), right = (p: number[], list: Row[]) => list.filter((r, i) => +(p[i] > 0.5) === r.label).length / list.length;
  return { team: team.map((m, i) => ({ name: m.name, weight: count[i] / 8, score: right(oof.map((o) => o[i]), rows) })), says: right(all.map((v) => v / 8), rows), later: right(news.map((r) => full.reduce((s, f, i) => s + (f(r.x, r.y) * count[i]) / 8, 0)), news) };
}
