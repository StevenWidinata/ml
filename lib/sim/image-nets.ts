import { hill } from "./table-nets";
import { random } from "./knn";
import { sentences, type Tongue } from "./word-map";
/* Small, real versions of the ideas behind the networks for pictures and speech. */
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** The same small network, deeper and deeper, with or without the short cuts around its layers. Error on its own points. */
export function deep(layers: number, skips: boolean, seed: number, rounds = 200) {
  const { normal } = random(seed * 23 + 1), W = 8, n = 24, L = layers, X = Array.from({ length: n }, (_, i) => -1 + (2 * i) / (n - 1)), Y = X.map(hill), grid = Array.from({ length: 81 }, (_, i) => -1 + i / 40), g = skips ? 0.35 : 1;
  const p: number[] = []; for (let i = 0; i < 2 * W; i++) p.push(normal() * 1.5); for (let k = 0; k < L; k++) { for (let i = 0; i < W * W; i++) p.push((normal() * g) / Math.sqrt(W)); for (let i = 0; i < W; i++) p.push(0); } for (let i = 0; i <= W; i++) p.push(normal() * 0.2);
  const at = (k: number) => 2 * W + k * (W * W + W), end = at(L), h = Array.from({ length: L + 1 }, () => new Float64Array(W)), t = Array.from({ length: L }, () => new Float64Array(W)), G = new Float64Array(p.length), m = new Float64Array(p.length), v = new Float64Array(p.length);
  const go = (x: number) => { for (let i = 0; i < W; i++) h[0][i] = Math.tanh(p[i] * x + p[W + i]); for (let k = 0; k < L; k++) for (let i = 0; i < W; i++) { let s = p[at(k) + W * W + i]; for (let j = 0; j < W; j++) s += p[at(k) + i * W + j] * h[k][j]; t[k][i] = Math.tanh(s); h[k + 1][i] = t[k][i] + (skips ? h[k][i] : 0); } let o = p[end + W]; for (let i = 0; i < W; i++) o += p[end + i] * h[L][i]; return o; };
  for (let r = 1; r <= rounds; r++) {
    G.fill(0);
    for (let q = 0; q < n; q++) { const miss = (go(X[q]) - Y[q]) / n; let d = new Float64Array(W); for (let i = 0; i < W; i++) { G[end + i] += miss * h[L][i]; d[i] = miss * p[end + i]; } G[end + W] += miss; for (let k = L - 1; k >= 0; k--) { const b = new Float64Array(W); for (let i = 0; i < W; i++) { const u = d[i] * (1 - t[k][i] ** 2); G[at(k) + W * W + i] += u; for (let j = 0; j < W; j++) { G[at(k) + i * W + j] += u * h[k][j]; b[j] += u * p[at(k) + i * W + j]; } if (skips) b[i] += d[i]; } d = b; } for (let i = 0; i < W; i++) { const u = d[i] * (1 - h[0][i] ** 2); G[i] += u * X[q]; G[W + i] += u; } }
    let size = 0; for (const x of G) size += x * x; const cut = Math.min(1, 1 / Math.sqrt(size || 1));
    for (let i = 0; i < p.length; i++) { const x = G[i] * cut; m[i] = 0.9 * m[i] + 0.1 * x; v[i] = 0.99 * v[i] + 0.01 * x * x; p[i] -= (0.01 * (m[i] / (1 - 0.9 ** r))) / (Math.sqrt(v[i] / (1 - 0.99 ** r)) + 1e-8); }
  }
  return { off: Math.sqrt(mean(X.map((x, i) => (go(x) - Y[i]) ** 2))), grid, line: grid.map(go), X, Y };
}

/** Weights of layers of 3 by 3 filters: every filter reads all channels, or the work is split in two. */
export const filterWeights = (channels: number, layers: number, split: boolean) => layers * (split ? 9 * channels + channels * channels : 9 * channels * channels);

/** A cross or a ring somewhere on a small picture. One reader compares the shape wherever it is, the other must have seen it in that place. */
const SIDE = 8, SHAPES = [[1, 0, 1, 0, 1, 0, 1, 0, 1], [0, 1, 0, 1, 0, 1, 0, 1, 0]];
export type Shot = { px: number[]; kind: number; at: [number, number] };
export function shots(count: number, seed: number): Shot[] {
  const { normal, uniform } = random(seed * 47 + 9);
  return Array.from({ length: count }, () => { const kind = +(uniform() < 0.5), ax = Math.floor(uniform() * 6), ay = Math.floor(uniform() * 6), px = Array.from({ length: SIDE * SIDE }, (_, i) => { const x = (i % SIDE) - ax, y = Math.floor(i / SIDE) - ay; return (x >= 0 && y >= 0 && x < 3 && y < 3 ? SHAPES[kind][y * 3 + x] : 0) + normal() * 0.25; }); return { px, kind, at: [ax, ay] }; });
}
const cut = (s: Shot) => { let best = -Infinity, out: number[] = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const part = Array.from({ length: 9 }, (_, i) => s.px[(y + Math.floor(i / 3)) * SIDE + x + (i % 3)]), sum = part.reduce((a, b) => a + b, 0) - 0.02 * Math.abs(part[4]); if (sum > best) { best = sum; out = part; } } return out; };
export function seenShapes(count: number, everywhere: boolean, seed: number) {
  const look = everywhere ? cut : (s: Shot) => s.px, train = shots(count, seed).map((s) => ({ v: look(s), k: s.kind })), test = shots(200, seed + 500);
  const guess = (s: Shot) => { const v = look(s); let best = Infinity, k = 0; for (const t of train) { let d = 0; for (let i = 0; i < v.length; i++) d += (v[i] - t.v[i]) ** 2; if (d < best) { best = d; k = t.k; } } return k; };
  return { score: mean(test.map((s) => +(guess(s) === s.kind))), shown: test.slice(0, 6).map((s) => ({ ...s, guess: guess(s) })) };
}

/** News that starts in one corner tile and passes on only inside windows. */
export function spread(layers: number, size: number, shift: boolean, side = 8) {
  let has = Array.from({ length: side * side }, (_, i) => +(i === 0)); const steps = [has], home = (i: number, l: number) => { const o = shift && l % 2 ? size / 2 : 0; return `${Math.floor(((i % side) + o) / size)}_${Math.floor((Math.floor(i / side) + o) / size)}`; };
  for (let l = 0; l < layers; l++) { const know = new Set(has.map((v, i) => (v ? home(i, l) : ""))); has = has.map((v, i) => (v || know.has(home(i, l)) ? 1 : 0)); steps.push(has); }
  return { steps, reached: has.filter(Boolean).length, looks: layers * side * side * Math.min(size * size, side * side), home };
}

/** Marking every pixel of one leaf: from a shrunken picture, with or without the fine one beside it. */
const FIELD = 32;
export const leaf = Array.from({ length: FIELD * FIELD }, (_, i) => { const x = (i % FIELD) - 17, y = Math.floor(i / FIELD) - 13, a = (x + y) / 1.42, b = (x - y) / 1.42; return +((a / 7) ** 2 + (b / 11.5) ** 2 < 1 || (Math.abs(a) < 1 && b < 0 && b > -19)); });
export function outline(shrink: number, skips: boolean, seed: number) {
  const { normal, uniform } = random(seed * 53 + 21), specks = new Set(Array.from({ length: 46 }, () => Math.floor(uniform() * FIELD * FIELD))), photo = leaf.map((v, i) => (specks.has(i) ? 1 - v : v) + normal() * 0.16), n = FIELD / shrink;
  const small = Array.from({ length: n * n }, (_, k) => mean(Array.from({ length: shrink * shrink }, (_, j) => photo[(Math.floor(k / n) * shrink + Math.floor(j / shrink)) * FIELD + (k % n) * shrink + (j % shrink)])));
  const up = photo.map((_, i) => small[Math.floor(Math.floor(i / FIELD) / shrink) * n + Math.floor((i % FIELD) / shrink)]), near = photo.map((v, i) => { const x = i % FIELD, y = Math.floor(i / FIELD), s = [v]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && x + a < FIELD && y + b >= 0 && y + b < FIELD) s.push(photo[(y + b) * FIELD + x + a]); return mean(s) * 0.5 + v * 0.5; });
  const mark = photo.map((_, i) => +(skips ? near[i] * 0.72 + up[i] * 0.28 > 0.5 : up[i] > 0.5)), both = mark.filter((v, i) => v && leaf[i]).length, any = mark.filter((v, i) => v || leaf[i]).length;
  return { photo, small, side: n, mark, overlap: both / any };
}

/** Speech in small: every word has a sound, noise is added, and the listener picks the likeliest word, with or without knowing which words follow each other. */
export function listen(lang: Tongue, noise: number, language: boolean, seed: number, silent = false) {
  const learned = sentences(lang, 1500, 3).map((s) => s.split(" ")), vocab = [...new Set(learned.flat())], letters = new Map<string, number[]>(), { normal: tune } = random(77), { normal } = random(seed * 71 + 5);
  const tone = (c: string) => { if (!letters.has(c)) letters.set(c, [tune(), tune()]); return letters.get(c)!; }, sound = new Map(vocab.map((w) => [w, Array.from({ length: 4 }, (_, k) => tone(w[Math.floor((k * w.length) / 4)])).flat()]));
  const after = new Map<string, number>(), from = new Map<string, number>(); for (const s of learned) ["^", ...s].forEach((w, i, a) => { if (i) { after.set(`${a[i - 1]} ${w}`, (after.get(`${a[i - 1]} ${w}`) ?? 0) + 1); from.set(a[i - 1], (from.get(a[i - 1]) ?? 0) + 1); } });
  const said = sentences(lang, 60, seed + 40).map((s) => s.split(" ")), sharp = Math.max(noise, 0.15);
  const heard = said.map((s) => {
    let ways = new Map<string, { p: number; words: string[] }>([["^", { p: 0, words: [] }]]);
    for (const w of s) { const got = sound.get(w)!.map((v) => (silent ? 0 : v) + normal() * noise), next = new Map<string, { p: number; words: string[] }>(); for (const c of vocab) { const fit = -sound.get(c)!.reduce((t, v, i) => t + (v - got[i]) ** 2, 0) / (2 * sharp * sharp); let best: { p: number; words: string[] } | undefined; for (const [last, way] of ways) { const p = way.p + fit + (language ? Math.log(((after.get(`${last} ${c}`) ?? 0) + 0.01) / ((from.get(last) ?? 0) + 0.01 * vocab.length)) : 0); if (!best || p > best.p) best = { p, words: [...way.words, c] }; } next.set(c, best!); } ways = new Map([...next].sort((a, b) => b[1].p - a[1].p).slice(0, 8)); }
    return [...ways.values()][0].words;
  });
  return { said, heard, score: mean(said.flatMap((s, i) => s.map((w, j) => +(w === heard[i][j])))) };
}
