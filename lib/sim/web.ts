import { random } from "./knn";

/* A simplified UMAP: tie every row to its nearest rows, then let the strings pull and everything else push. */
type Row = { x: number[]; group: number };
const dist = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
export function makeRows(perGroup: number, seed: number, news = false): Row[] {
  const { normal, uniform } = random(seed + (news ? 101 : 0));
  for (let i = 0; i < 8; i++) uniform();
  const middle = [[0, 0, 0, 0, 0], [6, 2, 0, 3, 0], [0, 5, 6, 0, 3]];
  return middle.flatMap((m, group) => Array.from({ length: perGroup }, () => ({ x: m.map((v) => v + normal() * 0.9), group })));
}
export const nearestTo = (x: number[], rows: Row[], k: number, skip = -1) => rows.map((r, j) => ({ j, d: dist(x, r.x) })).filter((r) => r.j !== skip).sort((a, b) => a.d - b.d).slice(0, k).map((r) => r.j);
export function strings(rows: Row[], k: number) {
  const seen = new Set<number>(), out: [number, number][] = [];
  rows.forEach((r, i) => nearestTo(r.x, rows, k, i).forEach((j) => { const key = Math.min(i, j) * rows.length + Math.max(i, j); if (!seen.has(key)) { seen.add(key); out.push([Math.min(i, j), Math.max(i, j)]); } }));
  return out;
}
/** How many separate nets the strings make. */
export function pieces(count: number, links: [number, number][]) {
  const top = Array.from({ length: count }, (_, i) => i), find = (i: number): number => (top[i] === i ? i : (top[i] = find(top[i])));
  links.forEach(([a, b]) => { top[find(a)] = find(b); });
  return new Set(top.map((_, i) => find(i))).size;
}
/** Places between -1 and 1. Every round the strings pull a bit, and all pairs push a bit. */
export function layOut(count: number, links: [number, number][], rounds = 260, seed = 7): [number, number][] {
  const { uniform } = random(seed), at = Array.from({ length: count }, () => [uniform() * 2 - 1, uniform() * 2 - 1]), ties = links.length / count;
  for (let r = 0; r < rounds; r++) {
    const move = at.map(() => [0, 0]), heat = 1 - r / rounds;
    for (let i = 0; i < count; i++) for (let j = 0; j < i; j++) {
      const dx = at[i][0] - at[j][0], dy = at[i][1] - at[j][1], push = 0.0045 / (dx * dx + dy * dy + 0.004);
      move[i][0] += dx * push; move[i][1] += dy * push; move[j][0] -= dx * push; move[j][1] -= dy * push;
    }
    for (const [a, b] of links) for (const d of [0, 1]) { const pull = ((at[a][d] - at[b][d]) * 0.3) / Math.max(1, ties); move[a][d] -= pull; move[b][d] += pull; }
    at.forEach((p, i) => { for (const d of [0, 1]) p[d] += Math.max(-0.12, Math.min(0.12, move[i][d] - p[d] * 0.03)) * (0.25 + 0.75 * heat); });
  }
  const side = [0, 1].map((d) => at.map((p) => p[d])), low = side.map((v) => Math.min(...v)), high = side.map((v) => Math.max(...v)), reach = Math.max(high[0] - low[0], high[1] - low[1]) / 2 / 0.92;
  return at.map((p) => [0, 1].map((d) => (p[d] - (low[d] + high[d]) / 2) / reach) as [number, number]);
}
/** A new row hangs in the middle of the rows it is tied to. The map itself does not move. */
export const hangIn = (x: number[], rows: Row[], map: [number, number][], k: number) => { const near = nearestTo(x, rows, k); return [0, 1].map((d) => near.reduce((s, j) => s + map[j][d], 0) / near.length) as [number, number]; };
