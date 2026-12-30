/** Small live models for the text, picture, time, shop and network lessons. All written to match the usual libraries; see tests/signals.test.ts. */
import { random } from "./knn";

const words = (t: string) => t.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) ?? [];
/** The same pieces scikit-learn makes with char_wb and three characters. */
const chars = (t: string) => (t.toLowerCase().match(/\S+/g) ?? []).flatMap((w) => { const p = ` ${w} `; return p.length <= 3 ? [p] : Array.from({ length: p.length - 2 }, (_, i) => p.slice(i, i + 3)); });
export type Piece = { piece: string; count: number; docs: number; weight: number };
/** TF-IDF as in scikit-learn's defaults: smoothed idf and rows of length 1. */
export function tfidf(texts: string[], by: "words" | "characters"): Piece[][] {
  const lists = texts.map(by === "words" ? words : chars), docs = new Map<string, number>();
  for (const list of lists) for (const p of new Set(list)) docs.set(p, (docs.get(p) ?? 0) + 1);
  return lists.map((list) => {
    const counts = new Map<string, number>();
    for (const p of list) counts.set(p, (counts.get(p) ?? 0) + 1);
    const row = [...counts].map(([piece, count]) => ({ piece, count, docs: docs.get(piece)!, weight: count * (Math.log((1 + texts.length) / (1 + docs.get(piece)!)) + 1) }));
    const size = Math.hypot(...row.map((r) => r.weight)) || 1;
    return row.map((r) => ({ ...r, weight: r.weight / size })).sort((a, b) => b.weight - a.weight || (a.piece < b.piece ? -1 : 1));
  });
}
export const cosine = (a: Piece[], b: Piece[]) => { const m = new Map(b.map((p) => [p.piece, p.weight])); return a.reduce((s, p) => s + p.weight * (m.get(p.piece) ?? 0), 0); };

/** What a CNN layer computes: the filter slides over the picture. The border counts as the nearest pixel. */
export function filter(picture: number[], side: number, kernel: number[]) {
  const at = (r: number, c: number) => picture[Math.min(side - 1, Math.max(0, r)) * side + Math.min(side - 1, Math.max(0, c))];
  return picture.map((_, i) => kernel.reduce((s, k, j) => s + k * at(Math.floor(i / side) + Math.floor(j / 3) - 1, (i % side) + (j % 3) - 1), 0));
}

export type Box = { x: number; y: number; w: number; h: number; score: number };
/** Three objects, and the boxes a detector proposes for them. */
export const OBJECTS: Box[] = [{ x: 6, y: 14, w: 26, h: 34, score: 1 }, { x: 44, y: 22, w: 22, h: 30, score: 1 }, { x: 57, y: 27, w: 24, h: 30, score: 1 }];
export const PROPOSED: Box[] = [{ x: 7, y: 13, w: 26, h: 35, score: 0.94 }, { x: 10, y: 17, w: 25, h: 33, score: 0.81 }, { x: 3, y: 11, w: 27, h: 32, score: 0.66 }, { x: 44, y: 21, w: 22, h: 31, score: 0.9 }, { x: 47, y: 24, w: 21, h: 30, score: 0.72 }, { x: 58, y: 27, w: 23, h: 31, score: 0.78 }, { x: 60, y: 30, w: 24, h: 28, score: 0.55 }, { x: 80, y: 5, w: 13, h: 14, score: 0.41 }, { x: 30, y: 48, w: 15, h: 9, score: 0.28 }];
export function overlap(a: Box, b: Box) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  const both = Math.max(0, w) * Math.max(0, h);
  return both / (a.w * a.h + b.w * b.h - both);
}
/** Non-maximum suppression. Returns the index of every box that stays, best first. */
export function suppress(boxes: Box[], sure: number, same: number) {
  const kept: number[] = [];
  for (const i of boxes.map((_, i) => i).filter((i) => boxes[i].score >= sure).sort((a, b) => boxes[b].score - boxes[a].score)) if (kept.every((k) => overlap(boxes[k], boxes[i]) <= same)) kept.push(i);
  return kept;
}

/** Solves a small least squares problem with a ridge penalty on every weight except the first. */
export function solve(X: number[][], y: number[], penalty: number) {
  const n = X[0].length, A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i > 0 ? penalty : 0)), X.reduce((s, r, k) => s + r[i] * y[k], 0)]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < n; r++) if (r !== i && A[i][i]) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; }
  }
  return A.map((r, i) => (r[i] ? r[n] / r[i] : 0));
}
export type Method = "smoothing" | "arima" | "prophet" | "lags";
/** 16 weeks of daily sales, with a weekly rhythm and a trend that may turn. */
export function makeSeries(seed: number, noise: number, turn: boolean) {
  const { normal } = random(seed * 7919 + 11), week = [-9, -11, -7, -2, 6, 17, 6];
  let drift = 0;
  return Array.from({ length: 112 }, (_, t) => { drift = 0.85 * drift + normal() * noise * 0.4; return 60 + 0.32 * Math.min(t, turn ? 70 : 112) - (turn ? 0.5 * Math.max(0, t - 70) : 0) + week[t % 7] + drift + normal() * noise; });
}
/** Forecasts `ahead` days from the rows in `past` only. */
export function forecast(past: number[], ahead: number, method: Method, value: number): number[] {
  const n = past.length;
  if (method === "smoothing") {
    let level = past.slice(0, 14).reduce((a, b) => a + b, 0) / 14;
    const season = Array.from({ length: 7 }, (_, d) => (past[d] + past[d + 7]) / 2 - level);
    past.forEach((v, t) => { const d = t % 7; level = value * (v - season[d]) + (1 - value) * level; season[d] = 0.15 * (v - level) + 0.85 * season[d]; });
    return Array.from({ length: ahead }, (_, k) => level + season[(n + k) % 7]);
  }
  if (method === "arima") {
    const list = [...past], row = (k: number) => [1, ...Array.from({ length: value }, (_, i) => list[k - 1 - i])];
    const at = Array.from({ length: n - value }, (_, i) => i + value), w = solve(at.map(row), at.map((k) => past[k]), 1e-6);
    for (let k = n; k < n + ahead; k++) list.push(row(k).reduce((s, v, i) => s + v * w[i], 0));
    return list.slice(n);
  }
  if (method === "prophet") {
    // Straight pieces that may bend at evenly spaced days, plus a weekly pattern.
    const bends = Array.from({ length: value }, (_, i) => ((i + 1) * n * 0.8) / (value + 1));
    const row = (t: number) => [1, ...Array.from({ length: 7 }, (_, d) => +(t % 7 === d) * 10), t / 10, ...bends.map((b) => Math.max(0, t - b) / 10)];
    const w = solve(past.map((_, t) => row(t)), past, 1);
    return Array.from({ length: ahead }, (_, k) => row(n + k).reduce((s, v, i) => s + v * w[i], 0));
  }
  // One model for all days ahead, built only from sales at least `value` days old. A shorter lag has to reuse its own forecasts.
  const list = [...past], row = (t: number) => [1, list[t - value], list[t - 7 * Math.ceil(value / 7)], list.slice(t - value - 6, t - value + 1).reduce((a, b) => a + b, 0) / 7];
  const at = Array.from({ length: n - value - 7 }, (_, i) => i + value + 7), w = solve(at.map(row), at.map((t) => past[t]), 1);
  for (let t = n; t < n + ahead; t++) list.push(row(t).reduce((s, v, i) => s + v * w[i], 0));
  return list.slice(n);
}
export const rmse = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);

/** Matrix factorisation by gradient descent. `null` marks a rating nobody gave. */
export function factorise(table: (number | null)[][], size: number, epochs: number, seed: number) {
  const { normal } = random(seed * 31 + 7), seen = table.flatMap((r, u) => r.flatMap((v, i) => (v === null ? [] : [[u, i, v] as const])));
  const mean = seen.reduce((s, c) => s + c[2], 0) / seen.length, make = (n: number) => Array.from({ length: n }, () => Array.from({ length: size }, () => normal() * 0.3));
  const P = make(table.length), Q = make(table[0].length);
  for (let e = 0; e < epochs; e++)
    for (const [u, i, v] of seen) {
      const miss = v - mean - P[u].reduce((s, p, k) => s + p * Q[i][k], 0);
      for (let k = 0; k < size; k++) { const p = P[u][k], q = Q[i][k]; P[u][k] += 0.05 * (miss * q - 0.03 * p); Q[i][k] += 0.05 * (miss * p - 0.03 * q); }
    }
  return P.map((p) => Q.map((q) => mean + p.reduce((s, v, k) => s + v * q[k], 0)));
}

/** Scores of one ranked list. `hits` says which places hold something the person wanted. */
export function rankScores(hits: boolean[], wanted: number) {
  let found = 0, ap = 0, gain = 0, best = 0;
  hits.forEach((h, i) => { if (h) { found++; ap += found / (i + 1); gain += 1 / Math.log2(i + 2); } });
  for (let i = 0; i < Math.min(wanted, hits.length); i++) best += 1 / Math.log2(i + 2);
  const cut = Math.min(wanted, hits.length);
  return { ap: ap / cut, ndcg: gain / best, recall: found / wanted, first: hits.includes(true) ? 1 / (hits.indexOf(true) + 1) : 0 };
}

/** Lets known labels flow along the links. Returns the share of each class per node after every round. */
export function flow(nodes: number, links: [number, number][], known: (number | null)[], classes: number, rounds: number) {
  const near: number[][] = Array.from({ length: nodes }, () => []);
  for (const [a, b] of links) { near[a].push(b); near[b].push(a); }
  const fixed = known.map((k) => (k === null ? null : Array.from({ length: classes }, (_, c) => +(c === k))));
  let now = fixed.map((f) => f ?? Array<number>(classes).fill(0));
  const out = [now];
  for (let r = 0; r < rounds; r++) {
    now = now.map((_, i) => { if (fixed[i]) return fixed[i]!; const s = Array.from({ length: classes }, (_, c) => near[i].reduce((t, j) => t + now[j][c], 0)), all = s.reduce((a, b) => a + b, 0); return all ? s.map((v) => v / all) : s; });
    out.push(now);
  }
  return out;
}

export const MAZE = ["S..#....", ".#.#.##.", ".#...#..", ".####.#.", "......#.", ".##.#...", "..#.##.#", "#...x..G"];
const MOVES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
/** Q-learning on the maze. Every step costs 1, the pit 50, the goal pays 50. */
export function qLearn(episodes: number, explore: number, seed: number) {
  const { uniform } = random(seed * 131 + 5), n = MAZE.length, cell = (r: number, c: number) => MAZE[r]?.[c] ?? "#";
  const Q = Array.from({ length: n * n }, () => [0, 0, 0, 0]), totals: number[] = [];
  const step = (s: number, a: number) => {
    const r = Math.floor(s / n) + MOVES[a][0], c = (s % n) + MOVES[a][1], kind = cell(r, c), next = kind === "#" ? s : r * n + c;
    return { next, reward: kind === "G" ? 50 : kind === "x" ? -50 : -1, done: kind === "G" || kind === "x" };
  };
  const best = (s: number) => Q[s].indexOf(Math.max(...Q[s]));
  for (let e = 0; e < episodes; e++) {
    let s = 0, total = 0;
    for (let t = 0; t < 120; t++) {
      const a = uniform() < explore ? Math.floor(uniform() * 4) : best(s), { next, reward, done } = step(s, a);
      Q[s][a] += 0.3 * (reward + (done ? 0 : 0.95 * Math.max(...Q[next])) - Q[s][a]);
      total += reward; s = next;
      if (done) break;
    }
    totals.push(total);
  }
  const path = [0];
  let s = 0, reached = false;
  for (let t = 0; t < 40; t++) { const { next, done, reward } = step(s, best(s)); if (next === s) break; s = next; path.push(s); if (done) { reached = reward > 0; break; } if (path.indexOf(s) < path.length - 1) break; }
  return { Q, totals, path, reached };
}
