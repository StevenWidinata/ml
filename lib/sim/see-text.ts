import guesses from "@/research/lab/guesses.json";
import { gaps, longRead, opinions, reader, recall, search, SHELF, slice } from "./text-nets";
import { sentences, wordMap, type Tongue } from "./word-map";
/* What the pictures of the networks for text show. All computed with the same code as their simulators. */
const each = <V,>(f: (lang: Tongue) => V) => ({ en: f("en"), id: f("id") });
export const fade = { plain: Array.from({ length: 9 }, (_, t) => recall(t, false, 1).left), gates: Array.from({ length: 9 }, (_, t) => recall(t, true, 1).left) };
export const FAR = [1, 2, 4, 8, 12, 20], memory = FAR.map((d) => ({ plain: recall(d, false, 1).score, gates: recall(d, true, 1).score }));
const letter = guesses.texts[0];
export const torn = { words: letter.words.slice(0, 5), sure: letter.guesses[3] as [string, number][], open: letter.guesses[1] as [string, number][], hits: guesses.hits };
export const READ = [10, 30, 100, 300, 1000], practice = each((lang) => READ.map((n) => ({ same: gaps(lang, n, false, 1).score, fresh: gaps(lang, n, true, 1).score })));
export const review = each((lang) => opinions(lang, 200, 71).find((s) => s.y === 1 && s.at > 3 && s.words.includes(lang === "en" ? "not" : "tidak"))!);
export const judged = { bag: reader("en", 320, false, 1).score, placed: reader("en", 320, true, 1).score };
export const long = { slot: longRead(2048, 512, false), all: longRead(2048, 8192, false), near: longRead(2048, 8192, true) };
export const found = each((lang) => ({ ask: SHELF[lang].ask[0], docs: SHELF[lang].docs, words: search(lang, 0, false), meaning: search(lang, 0, true) }));
/** The strongest counts of five words, so that likeness can be seen. */
export const codes = each((lang) => { const map = wordMap(sentences(lang, 320, 1), lang), t = map.targets, five = [t[2], t[3], t[6], t[11], t[10]], rows = five.map((w) => map.vector.get(w)!); const pick = rows[0].map((_, i) => i).sort((a, b) => Math.max(...rows.map((r) => r[b])) - Math.max(...rows.map((r) => r[a]))).slice(0, 10); return five.map((word, k) => ({ word, cells: pick.map((i) => rows[k][i] / Math.max(...pick.map((j) => rows[k][j]), 1e-9)) })); });
export const thin = { one: slice(1, 1), three: slice(3, 1), big: { side: 4096, rank: 16, all: 4096 * 4096, learn: 2 * 4096 * 16 } };
