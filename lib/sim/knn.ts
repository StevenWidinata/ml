export type Metric = "euclidean" | "manhattan";
export type Weights = "uniform" | "distance";
export type Row = { x: number; y: number; label: 0 | 1 };
export type Options = { k: number; weights: Weights; metric: Metric; xScale?: number };

export function random(seed: number) {
  let state = seed;
  const uniform = () => (state = (state * 48271) % 2147483647) / 2147483647;
  const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
  return { uniform, normal };
}

/** Rows sorted by distance to (x, y). xScale multiplies the first column before measuring. */
export function neighbours(rows: Row[], x: number, y: number, { metric, xScale = 1 }: Pick<Options, "metric" | "xScale">) {
  return rows
    .map((row, index) => {
      const dx = Math.abs(row.x - x) * xScale;
      const dy = Math.abs(row.y - y);
      return { row, index, distance: metric === "manhattan" ? dx + dy : Math.sqrt(dx * dx + dy * dy) };
    })
    .sort((a, b) => a.distance - b.distance || a.index - b.index);
}

/** Share of the vote for class 1, matching scikit-learn's predict_proba. */
export function vote(sorted: { row: Row; distance: number }[], k: number, weights: Weights) {
  const chosen = sorted.slice(0, k);
  const exact = weights === "distance" && chosen.some((n) => n.distance === 0);
  let total = 0;
  let ones = 0;
  for (const { row, distance } of chosen) {
    const w = weights === "uniform" ? 1 : exact ? +(distance === 0) : 1 / distance;
    total += w;
    ones += w * row.label;
  }
  return ones / total;
}

export const predict = (rows: Row[], x: number, y: number, options: Options) =>
  vote(neighbours(rows, x, y, options), options.k, options.weights);

/** Accuracy for every k: on the training rows themselves, and with 5-fold cross-validation. */
export function curve(rows: Row[], options: Omit<Options, "k">, maxK: number) {
  const train = new Array(maxK).fill(0);
  const cv = new Array(maxK).fill(0);
  rows.forEach((row, i) => {
    const all = neighbours(rows, row.x, row.y, options);
    const others = all.filter((n) => n.index % 5 !== i % 5);
    for (let k = 1; k <= maxK; k++) {
      train[k - 1] += +(vote(all, k, options.weights) > 0.5) === row.label ? 1 : 0;
      cv[k - 1] += +(vote(others, k, options.weights) > 0.5) === row.label ? 1 : 0;
    }
  });
  return { train: train.map((n) => n / rows.length), cv: cv.map((n) => n / rows.length) };
}

export type Shape = "moons" | "rings" | "blobs";

/** Example data in [-1, 1], in random order so that row number can decide the fold. */
export function makeRows(shape: Shape, noise: number, seed: number, count = 160): Row[] {
  const { uniform, normal } = random(seed);
  return Array.from({ length: count }, () => {
    const label = uniform() < 0.5 ? 0 : 1;
    const angle = uniform() * Math.PI * 2;
    let x: number;
    let y: number;
    if (shape === "moons") {
      const a = angle / 2;
      x = label ? 0.27 + 0.55 * Math.cos(a) : -0.27 - 0.55 * Math.cos(a);
      y = label ? -0.12 + 0.62 * Math.sin(a) : 0.12 - 0.62 * Math.sin(a);
    } else if (shape === "rings") {
      const r = label ? 0.3 : 0.74;
      x = r * Math.cos(angle);
      y = r * Math.sin(angle);
    } else {
      x = label ? 0.32 : -0.32;
      y = label ? 0.26 : -0.26;
      x += normal() * 0.12;
      y += normal() * 0.12;
    }
    const clamp = (v: number) => Math.max(-0.98, Math.min(0.98, v));
    return { x: clamp(x + normal() * noise), y: clamp(y + normal() * noise), label } as Row;
  });
}
