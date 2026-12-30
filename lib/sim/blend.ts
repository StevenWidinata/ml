/** Exact scores of a weighted blend, from the table of how the models' errors move together (research/lab/ensemble.py). */
export type Matrix = number[][];
export type Pool = { rows: number[]; models: string[]; folds: Matrix[]; sizes: number[]; test: Matrix };

/** The typical error (RMSE) of the blend. Weights are scaled to add up to 1. */
export function error(g: Matrix, w: number[]) {
  const all = w.reduce((a, b) => a + b, 0);
  if (!all) return NaN;
  let s = 0;
  for (let i = 0; i < w.length; i++) if (w[i]) for (let j = 0; j < w.length; j++) s += w[i] * w[j] * g[i][j];
  return Math.sqrt(Math.max(0, s)) / all;
}
/** One table for several folds together, weighted by their number of rows. */
export function pool(p: Pool, skip = -1): Matrix {
  const use = p.folds.map((_, f) => f).filter((f) => f !== skip), n = use.reduce((s, f) => s + p.sizes[f], 0);
  return p.models.map((_, i) => p.models.map((_, j) => use.reduce((s, f) => s + p.folds[f][i][j] * p.sizes[f], 0) / n));
}
/** Hill climbing: the model whose extra copy lowers the error most, or -1 when none does. */
export function nextStep(g: Matrix, w: number[]) {
  let best = -1, low = w.some(Boolean) ? error(g, w) - 1e-9 : Infinity;
  for (let i = 0; i < w.length; i++) {
    const e = error(g, w.map((v, j) => v + +(i === j)));
    if (e < low) { low = e; best = i; }
  }
  return best;
}
export function climb(g: Matrix, most = 30) {
  let w = g.map(() => 0);
  const path = [w];
  for (let k = 0; k < most; k++) {
    const i = nextStep(g, w);
    if (i < 0) break;
    w = w.map((v, j) => v + +(i === j));
    path.push(w);
  }
  return path;
}
/** The score of hill climbing when each fold is graded with weights chosen on the other folds. */
export function honest(p: Pool) {
  const n = p.sizes.reduce((a, b) => a + b, 0);
  return Math.sqrt(p.folds.reduce((s, g, f) => s + (error(g, climb(pool(p, f)).at(-1)!) ** 2 * p.sizes[f]) / n, 0));
}
/** Correlation between the errors of two models. */
export const together = (g: Matrix, i: number, j: number) => g[i][j] / Math.sqrt(g[i][i] * g[j][j]);
