import { random } from "./knn";
import { solve } from "./models";

/** One-column regression for the curve simulators. Checked against scikit-learn in tests/models.test.ts. */
export type Point = { x: number; y: number };
export type CurveKind = "linear" | "ridge" | "lasso" | "elastic-net" | "gam" | "gaussian-process";
export type Curve = { at: (x: number) => number; spread?: (x: number) => number; weights?: number[] };
export type Truth = "wave" | "line" | "bend";

const truths: Record<Truth, (x: number) => number> = {
  wave: (x) => 0.55 * Math.sin(4.2 * x),
  line: (x) => 0.6 * x,
  bend: (x) => (x < 0.1 ? -0.35 + 0.1 * x : -0.35 + 1.1 * (x - 0.1)),
};
export function makePoints(truth: Truth, noise: number, seed: number, count = 40): Point[] {
  const { uniform, normal } = random(seed);
  return Array.from({ length: count }, () => {
    const x = uniform() * 1.9 - 0.95;
    return { x, y: truths[truth](x) + normal() * noise };
  });
}

/** Powers of x, each scaled to mean 0 and spread 1, as you should do before a penalty. */
function powers(points: Point[], degree: number) {
  const raw = (x: number) => Array.from({ length: degree }, (_, k) => x ** (k + 1));
  const rows = points.map((p) => raw(p.x));
  const mean = rows[0].map((_, j) => rows.reduce((s, r) => s + r[j], 0) / rows.length);
  const spread = mean.map((m, j) => Math.sqrt(rows.reduce((s, r) => s + (r[j] - m) ** 2, 0) / rows.length) || 1);
  const scale = (x: number) => raw(x).map((v, j) => (v - mean[j]) / spread[j]);
  return { X: points.map((p) => scale(p.x)), scale };
}

function penalised(points: Point[], degree: number, l2: number, l1 = 0): Curve {
  const n = points.length;
  const { X, scale } = powers(points, degree);
  const middle = points.reduce((s, p) => s + p.y, 0) / n;
  const y = points.map((p) => p.y - middle);
  const gram = X[0].map((_, j) => X[0].map((_, k) => X.reduce((s, r) => s + r[j] * r[k], 0)));
  const xy = X[0].map((_, j) => X.reduce((s, r, i) => s + r[j] * y[i], 0));
  let w: number[];
  if (!l1) w = solve(gram.map((row, j) => row.map((v, k) => v + (j === k ? l2 : 0))), xy);
  else {
    // Coordinate descent: each weight is pulled towards zero and stops there when it is not worth keeping.
    w = xy.map(() => 0);
    for (let pass = 0; pass < 20000; pass++) {
      let moved = 0;
      for (let j = 0; j < w.length; j++) {
        let r = xy[j];
        for (let k = 0; k < w.length; k++) if (k !== j) r -= gram[j][k] * w[k];
        const next = (Math.sign(r) * Math.max(0, Math.abs(r) - l1)) / (gram[j][j] + l2);
        moved = Math.max(moved, Math.abs(next - w[j]));
        w[j] = next;
      }
      if (moved < 1e-9) break;
    }
  }
  return { at: (x) => scale(x).reduce((s, v, j) => s + v * w[j], middle), weights: w };
}

/** A smooth curve built from many small bumps, with a penalty on neighbouring bumps that differ. */
function smooth(points: Point[], strength: number): Curve {
  const count = 16, step = 2 / (count - 3);
  const bump = (d: number) => { const a = Math.abs(d); return a < 1 ? 2 / 3 - a * a + (a * a * a) / 2 : a < 2 ? (2 - a) ** 3 / 6 : 0; };
  const basis = (x: number) => Array.from({ length: count }, (_, k) => bump((x + 1) / step - (k - 1)));
  const B = points.map((p) => basis(p.x));
  const A = B[0].map((_, j) => B[0].map((_, k) => B.reduce((s, r) => s + r[j] * r[k], 0) + (j === k ? 1e-8 : 0)));
  for (let i = 0; i < count - 2; i++) {
    const d = [1, -2, 1];
    d.forEach((a, p) => d.forEach((b, q) => (A[i + p][i + q] += strength * a * b)));
  }
  const w = solve(A, B[0].map((_, j) => B.reduce((s, r, i) => s + r[j] * points[i].y, 0)));
  return { at: (x) => basis(x).reduce((s, v, j) => s + v * w[j], 0) };
}

/** Gaussian process with a fixed bump width and noise level. `spread` is one standard deviation of a new reading. */
export function gaussianProcess(points: Point[], width: number, noise: number): Curve {
  const k = (a: number, b: number) => 0.25 * Math.exp(-((a - b) ** 2) / (2 * width * width));
  const K = points.map((a, i) => points.map((b, j) => k(a.x, b.x) + (i === j ? noise * noise : 0)));
  const w = solve(K, points.map((p) => p.y));
  return {
    at: (x) => points.reduce((s, p, i) => s + k(x, p.x) * w[i], 0),
    spread: (x) => {
      const row = points.map((p) => k(x, p.x));
      const v = solve(K, row);
      return Math.sqrt(Math.max(0, 0.25 + noise * noise - row.reduce((s, r, i) => s + r * v[i], 0)));
    },
  };
}

export function fitCurve(kind: CurveKind, points: Point[], value: number, mix = 0.5): Curve {
  const n = points.length;
  if (kind === "linear") return penalised(points, value, 1e-9);
  if (kind === "ridge") return penalised(points, 10, value);
  if (kind === "lasso") return penalised(points, 10, 0, value * n);
  if (kind === "elastic-net") return penalised(points, 10, value * (1 - mix) * n, value * mix * n);
  if (kind === "gam") return smooth(points, value);
  return gaussianProcess(points, value, 0.15);
}

/** Typical error (RMSE) on its own points and with 5-fold cross-validation. */
export function curveError(kind: CurveKind, points: Point[], value: number, mix?: number) {
  const total = (c: Curve, list: Point[]) => list.reduce((s, p) => s + (c.at(p.x) - p.y) ** 2, 0);
  let cv = 0;
  for (let f = 0; f < 5; f++) cv += total(fitCurve(kind, points.filter((_, i) => i % 5 !== f), value, mix), points.filter((_, i) => i % 5 === f));
  return { train: Math.sqrt(total(fitCurve(kind, points, value, mix), points) / points.length), cv: Math.sqrt(cv / points.length) };
}
