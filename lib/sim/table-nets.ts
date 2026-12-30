import { random } from "./knn";
import { solve } from "./signals";
/* Small, real versions of the ideas behind the networks for tables. */
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** Towns and what they buy. The network never sees the kind, only its own small list of numbers per town. */
export const TOWNS = [["Pantai", 0], ["Ombak", 0], ["Karang", 0], ["Gunung", 1], ["Kabut", 1], ["Lembah", 1], ["Pasar", 2], ["Stasiun", 2], ["Menara", 2]] as [string, number][];
const BUY = [[9, 1, 3, 8, 2], [1, 9, 7, 2, 3], [5, 4, 1, 1, 9]];
export function townMap(rounds: number, seed: number, rare = -1) {
  const { normal } = random(seed * 37 + 2), goods = BUY[0].length, E = TOWNS.map(() => [normal() * 0.5, normal() * 0.5]), W = Array.from({ length: goods }, () => [normal() * 0.3, normal() * 0.3]), sold = TOWNS.map(([, k]) => BUY[k].map((v) => v + normal() * 0.8 - 4.5));
  const first = E.map((e) => [...e]);
  for (let r = 0; r < rounds; r++) for (let t = 0; t < TOWNS.length; t++) for (let g = 0; g < goods; g++) { if (t === rare) continue; const miss = sold[t][g] - E[t][0] * W[g][0] - E[t][1] * W[g][1]; for (const d of [0, 1]) { const e = E[t][d]; E[t][d] += 0.006 * miss * W[g][d]; W[g][d] += 0.006 * miss * e; } }
  const near = E.map((a, i) => E.map((b, j) => ({ j, d: i === j ? Infinity : Math.hypot(a[0] - b[0], a[1] - b[1]) })).reduce((x, y) => (y.d < x.d ? y : x)).j);
  return { first, at: E, near, right: near.filter((j, i) => TOWNS[i][1] === TOWNS[j][1]).length, miss: Math.sqrt(mean(sold.flatMap((s, t) => s.map((v, g) => (v - E[t][0] * W[g][0] - E[t][1] * W[g][1]) ** 2)))) };
}

/** Several small networks at once: all big weights are shared, each member only owns a few multipliers. */
const WIDE = 12;
export const SHARED = WIDE * WIDE + 4 * WIDE + 1, OWN = 3 * WIDE;
export const hill = (x: number) => Math.sin(5.5 * x) * 0.8 + 0.5 * x;
export function crowd(members: number, seed: number, steps = 260) {
  const { normal, uniform } = random(seed * 53 + 11), n = 26, X = Array.from({ length: n }, () => uniform() * 2 - 1).sort((a, b) => a - b), Y = X.map((x) => hill(x) + normal() * 0.35), W = WIDE, K = members;
  const size = W + W + W * W + W + W + 1, P = new Float64Array(size + K * 3 * W), G = new Float64Array(P.length), M = new Float64Array(P.length), V = new Float64Array(P.length);
  const a = 0, b = W, c = 2 * W, d = c + W * W, e = d + W, z = e + W;
  for (let j = 0; j < W; j++) { P[a + j] = normal() * 2.2; P[b + j] = normal() * 1.2; P[e + j] = normal() * 0.3; }
  for (let j = 0; j < W * W; j++) P[c + j] = normal() * 0.5;
  for (let j = size; j < P.length; j++) P[j] = uniform() < 0.5 ? 1 : -1;
  const h = new Float64Array(W), g = new Float64Array(W), dh = new Float64Array(W);
  const run = (x: number, k: number, y?: number) => {
    const s = size + k * 3 * W;
    for (let j = 0; j < W; j++) h[j] = Math.tanh(P[a + j] * x * P[s + j] + P[b + j]);
    let out = P[z];
    for (let i = 0; i < W; i++) { let t = P[d + i]; for (let j = 0; j < W; j++) t += P[c + i * W + j] * h[j] * P[s + W + j]; g[i] = Math.tanh(t); out += P[e + i] * g[i] * P[s + 2 * W + i]; }
    if (y === undefined) return out;
    const r = (out - y) / (n * K); dh.fill(0); G[z] += r;
    for (let i = 0; i < W; i++) { const o = P[s + 2 * W + i]; G[e + i] += r * g[i] * o; G[s + 2 * W + i] += r * g[i] * P[e + i]; const q = r * P[e + i] * o * (1 - g[i] * g[i]); G[d + i] += q; for (let j = 0; j < W; j++) { const w = P[c + i * W + j], m = P[s + W + j]; G[c + i * W + j] += q * h[j] * m; G[s + W + j] += q * w * h[j]; dh[j] += q * w * m; } }
    for (let j = 0; j < W; j++) { const q = dh[j] * (1 - h[j] * h[j]); G[a + j] += q * x * P[s + j]; G[b + j] += q; G[s + j] += q * P[a + j] * x; }
    return out;
  };
  for (let t = 1; t <= steps; t++) { G.fill(0); for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) run(X[i], k, Y[i]); for (let j = 0; j < P.length; j++) { M[j] = 0.9 * M[j] + 0.1 * G[j]; V[j] = 0.99 * V[j] + 0.01 * G[j] * G[j]; P[j] -= (0.03 * M[j]) / (1 - 0.9 ** t) / (Math.sqrt(V[j] / (1 - 0.99 ** t)) + 1e-8); } }
  const grid = Array.from({ length: 61 }, (_, i) => -1 + i / 30), lines = Array.from({ length: K }, (_, k) => grid.map((x) => run(x, k))), together = grid.map((_, i) => mean(lines.map((l) => l[i]))), off = (l: number[]) => Math.sqrt(mean(l.map((v, i) => (v - hill(grid[i])) ** 2)));
  return { X, Y, grid, lines, together, each: mean(lines.map(off)), all: off(together), weights: SHARED + K * OWN };
}

/** Bath or fridge, and a temperature. Good only if the two fit. All other columns are chatter. */
export type Talk = { score: number; pairs: number; heard: number[] };
export function talk(columns: number, pairs: boolean, rows: number, seed: number): Talk {
  const { normal, uniform } = random(seed * 71 + 5), make = (n: number) => Array.from({ length: n }, () => { const thing = uniform() < 0.5 ? 1 : -1, warm = uniform() < 0.5 ? 1 : -1; return { x: [warm + normal() * 0.25, thing, ...Array.from({ length: columns - 2 }, () => (uniform() < 0.5 ? 1 : -1))], y: warm * thing }; });
  const row = (x: number[]) => [1, ...x, ...(pairs ? x.flatMap((a, i) => x.slice(i + 1).map((b) => a * b)) : [])], train = make(rows), test = make(600), w = solve(train.map((r) => row(r.x)), train.map((r) => r.y), 2);
  let k = columns + 1; const table = Array.from({ length: columns }, () => Array(columns).fill(0) as number[]);
  if (pairs) for (let i = 0; i < columns; i++) for (let j = i + 1; j < columns; j++) table[i][j] = table[j][i] = Math.abs(w[k++]);
  const all = table[0].reduce((a, b) => a + b, 0) || 1;
  return { score: mean(test.map((r) => +(Math.sign(row(r.x).reduce((s, v, i) => s + v * w[i], 0)) === r.y))), pairs: columns * columns, heard: table[0].map((v) => v / all) };
}

/** A model that has seen many made-up worlds. It keeps those that fit your rows and lets them vote. */
export type World = { turn: number; shift: number; bend: number };
export const inWorld = (w: World, x: number, y: number) => { const a = Math.cos(w.turn) * x + Math.sin(w.turn) * y, b = -Math.sin(w.turn) * x + Math.cos(w.turn) * y; return +(a - w.shift - w.bend * b * b > 0); };
const newWorld = (r: ReturnType<typeof random>): World => ({ turn: r.uniform() * 2 * Math.PI, shift: r.normal() * 0.35, bend: r.normal() * 0.6 });
export function worlds(count: number, seed = 1) { const r = random(seed * 91 + 7); return Array.from({ length: count }, () => newWorld(r)); }
export function riddle(rows: number, seed: number) { const r = random(seed * 113 + 17), truth = newWorld(r); truth.shift *= 0.4; return { truth, rows: Array.from({ length: rows }, () => { const x = r.uniform() * 2 - 1, y = r.uniform() * 2 - 1; return { x, y, label: inWorld(truth, x, y) }; }) }; }
/** Chance of purple at a place, from all worlds, each trusted by how many rows it gets right. */
export function remember(seen: World[], rows: { x: number; y: number; label: number }[]) {
  const trust = seen.map((w) => 0.05 ** rows.filter((r) => inWorld(w, r.x, r.y) !== r.label).length), all = trust.reduce((a, b) => a + b, 0), keep = seen.map((w, i) => [w, trust[i] / all] as const).filter(([, t]) => t > 1e-6);
  return { trust, chance: (x: number, y: number) => keep.reduce((s, [w, t]) => s + t * inWorld(w, x, y), 0) };
}
export function rightShare(chance: (x: number, y: number) => number, truth: World) { let ok = 0; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) { const x = -0.95 + i / 10, y = -0.95 + j / 10; ok += +(+(chance(x, y) > 0.5) === inWorld(truth, x, y)); } return ok / 400; }

/** Like softmax, but small values become exactly zero. */
export function sparsemax(v: number[]) { const s = [...v].sort((a, b) => b - a); let sum = 0, k = 0, cut = 0; s.forEach((x, i) => { sum += x; if (1 + (i + 1) * x > sum) { k = i + 1; cut = (sum - 1) / k; } }); return v.map((x) => Math.max(0, x - cut)); }
export const CLUES = 8;
/** At each step a mask opens a few columns, a small model uses them, and the next step works on what is left. */
export function peeks(steps: number, picky: number, seed: number) {
  const { normal } = random(seed * 41 + 9), use = [0, 0, 1.6, 0, 1.1, 0, 0, 0.7], make = (n: number) => Array.from({ length: n }, () => { const x = use.map(() => normal()); return { x, y: x.reduce((s, v, i) => s + v * use[i], 0) + normal() * 0.8 }; }), train = make(120), test = make(400);
  let left = train.map((r) => r.y), later = test.map((r) => r.y); const masks: number[][] = [], total = mean(later.map((v) => v * v));
  for (let s = 0; s < steps; s++) {
    const pull = use.map((_, c) => Math.abs(mean(train.map((r, i) => r.x[c] * left[i])))), top = Math.max(...pull), mask = sparsemax(pull.map((p) => (p / top) * picky)); masks.push(mask);
    const w = solve(train.map((r) => [1, ...r.x.map((v, c) => v * mask[c])]), left, 1), say = (x: number[]) => w[0] + x.reduce((t, v, c) => t + v * mask[c] * w[c + 1], 0);
    left = left.map((v, i) => v - say(train[i].x)); later = later.map((v, i) => v - say(test[i].x));
  }
  return { masks, open: use.filter((_, c) => masks.some((m) => m[c] > 0)).length, score: 1 - mean(later.map((v) => v * v)) / total };
}
