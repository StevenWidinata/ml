import { random } from "./knn";
import { solve } from "./signals";
import { sentences, wordMap, type Tongue } from "./word-map";
/* Small, real versions of the ideas behind the networks for text. */
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** A clue comes first, then chatter. At the end the memory must still know the clue. */
export function recall(distance: number, gates: boolean, seed: number) {
  const { normal, uniform } = random(seed * 61 + 3), keep = 0.8;
  const one = () => { const clue = uniform() < 0.5 ? 1 : -1; let h = 0; const path: number[] = []; for (let t = 0; t <= distance; t++) { const word = t === 0 ? clue : normal() * 0.6, open = gates ? (t === 0 ? 0.95 : 0.03) : 1 - keep; h = (1 - open) * h + open * word; path.push(h); } return { clue, path }; };
  const runs = Array.from({ length: 600 }, one);
  return { score: mean(runs.map((r) => +(Math.sign(r.path.at(-1)!) === r.clue))), path: runs.find((r) => r.clue === 1)!.path, left: gates ? 0.95 * 0.97 ** distance : 0.2 * keep ** distance };
}

/** Filling gaps after reading some sentences: the word seen most between the same two neighbours. */
export function gaps(lang: Tongue, read: number, fresh: boolean, seed: number) {
  const list = sentences(lang, read, seed).map((s) => ["", ...s.split(" "), ""]), { uniform } = random(seed * 19 + 1), seen = new Map<string, Map<string, number>>();
  const put = (k: string, w: string) => { const m = seen.get(k) ?? new Map<string, number>(); m.set(w, (m.get(w) ?? 0) + 1); seen.set(k, m); };
  for (const s of list) { const only = 1 + Math.floor(uniform() * (s.length - 2)); for (let i = 1; i < s.length - 1; i++) if (fresh || i === only) { put(`${s[i - 1]}_${s[i + 1]}`, s[i]); put(`${s[i - 1]}_`, s[i]); put(`_${s[i + 1]}`, s[i]); put("", s[i]); } }
  const best = (k: string) => { const m = seen.get(k); return m && [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]; };
  const guess = (a: string, b: string) => best(`${a}_${b}`) ?? best(`${a}_`) ?? best(`_${b}`) ?? best("") ?? "";
  const test = sentences(lang, 300, seed + 900).map((s) => ["", ...s.split(" "), ""]), tries = test.flatMap((s) => s.slice(1, -1).map((w, i) => ({ s, i: i + 1, w, g: guess(s[i], s[i + 2]) })));
  return { score: mean(tries.map((t) => +(t.w === t.g))), shown: tries.filter((_, i) => i % 97 === 5).slice(0, 5), lessons: list.reduce((n, s) => n + (fresh ? s.length - 2 : 1), 0) };
}

/** Two opinions in one sentence. The question is only about the food. */
const PARTS = { en: { food: ["the", "food", "is"], staff: ["the", "staff", "is"], good: ["good", "great"], bad: ["bad", "awful"], not: "not", and: "and" }, id: { food: ["makanannya"], staff: ["pelayannya"], good: ["bagus", "hebat"], bad: ["buruk", "payah"], not: "tidak", and: "dan" } };
export type Said = { words: string[]; at: number; y: number };
export function opinions(lang: Tongue, count: number, seed: number): Said[] {
  const p = PARTS[lang], { uniform } = random(seed * 83 + 29), coin = () => uniform() < 0.5;
  const half = (who: string[]) => { const good = coin(), no = coin(); return { words: [...who, ...(no ? [p.not] : []), (good ? p.good : p.bad)[+coin()]], like: good !== no ? 1 : -1 }; };
  return Array.from({ length: count }, () => { const f = half(p.food), s = half(p.staff), first = coin(), words = first ? [...f.words, p.and, ...s.words] : [...s.words, p.and, ...f.words]; return { words, at: words.indexOf(p.food.find((w) => w !== "the")!), y: f.like }; });
}
const REACH = 7, tone = (lang: Tongue, w: string) => (PARTS[lang].good.includes(w) ? 1 : PARTS[lang].bad.includes(w) ? -1 : 0);
const sees = (lang: Tongue, s: Said, where: boolean) => {
  const feel = s.words.map((w) => tone(lang, w)), no = s.words.map((w) => +(w === PARTS[lang].not)), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
  if (!where) return [1, sum(feel), sum(no), sum(feel) * sum(no)];
  const at = (v: number[], d: number) => v[s.at + d] ?? 0, span = Array.from({ length: 2 * REACH + 1 }, (_, i) => i - REACH);
  return [1, ...span.map((d) => at(feel, d)), ...span.map((d) => at(feel, d) * at(no, d - 1))];
};
export function reader(lang: Tongue, count: number, where: boolean, seed: number) {
  const w = solve(opinions(lang, count, seed).map((s) => sees(lang, s, where)), opinions(lang, count, seed).map((s) => s.y), 0.5), test = opinions(lang, 500, seed + 70), say = (s: Said) => sees(lang, s, where).reduce((t, v, i) => t + v * w[i], 0);
  return { score: mean(test.map((s) => +(Math.sign(say(s) || 1) === s.y))), say, shown: test.slice(0, 5) };
}

/** Where a clue lies in a long text, and how often one word looks at another. */
export function longRead(words: number, room: number, near: boolean) {
  const { uniform } = random(5), n = Math.min(words, room), found = mean(Array.from({ length: 2000 }, () => +(uniform() * words < n))), layers = 12;
  const all = n * n, local = n * Math.min(n, 128);
  return { read: n, found, looks: near ? all * 4 + local * 8 : all * layers };
}

/** Searching by shared words, or by the places of the words on a map learned from other sentences. */
export const SHELF = {
  en: { docs: ["the goat is hungry", "a ticket for the tram", "soup is ready", "the taxi is late"], ask: ["hay for the rabbit", "lunch: noodles for the class", "when does the train leave"], right: [0, 2, 3] },
  id: { docs: ["kambing itu lapar", "tiket untuk trem", "sup sudah siap", "taksi datang terlambat"], ask: ["rumput untuk kelinci", "makan siang: mi untuk kelas", "kapan kereta berangkat"], right: [0, 2, 3] },
};
export function search(lang: Tongue, ask: number, meaning: boolean, read = 320) {
  const map = wordMap(sentences(lang, read, 1), lang), cut = (s: string) => s.replace(":", "").split(" "), q = cut(SHELF[lang].ask[ask]), known = q.find((w) => map.targets.includes(w))!;
  return SHELF[lang].docs.map((d, i) => { const w = cut(d), t = w.find((x) => map.targets.includes(x))!, both = w.filter((x) => q.includes(x)).length; return { i, text: d, score: meaning ? map.alike(known, t) : both / Math.sqrt(w.length * q.length) }; }).sort((a, b) => b.score - a.score || a.i - b.i);
}

/** A big table of weights that must change a little. A thin slice, two narrow tables, learns only the change. */
const SIDE = 24;
export function slice(rank: number, seed: number) {
  const { normal } = random(seed * 29 + 13), make = (r: number, size: number) => { const a = Array.from({ length: SIDE }, () => Array.from({ length: r }, () => normal())), b = Array.from({ length: SIDE }, () => Array.from({ length: r }, () => normal())); return a.map((x) => b.map((y) => (x.reduce((s, v, k) => s + v * y[k] * (k ? 0.6 : 1), 0) * size))); };
  const need = make(3, 0.5), fuzz = Array.from({ length: SIDE }, () => Array.from({ length: SIDE }, () => normal() * 0.05)), change = need.map((r, i) => r.map((v, j) => v + fuzz[i][j])), left = change.map((r) => [...r]), size = (m: number[][]) => Math.sqrt(m.flat().reduce((s, v) => s + v * v, 0));
  for (let k = 0; k < rank; k++) { let v = Array.from({ length: SIDE }, (_, i) => 1 + ((i * 7) % 5)), u: number[] = []; for (let t = 0; t < 40; t++) { u = left.map((r) => r.reduce((s, x, j) => s + x * v[j], 0)); const n = Math.hypot(...u) || 1; u = u.map((x) => x / n); v = v.map((_, j) => left.reduce((s, r, i) => s + r[j] * u[i], 0)); } left.forEach((r, i) => r.forEach((_, j) => { r[j] -= u[i] * v[j]; })); }
  return { change, made: change.map((r, i) => r.map((v, j) => v - left[i][j])), learned: 1 - size(left) / size(change), weights: 2 * SIDE * rank, all: SIDE * SIDE };
}
