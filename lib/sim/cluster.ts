import { random } from "./knn";

/** Clustering and outlier methods for the simulators. Checked against scikit-learn in tests/cluster.test.ts. */
export type P = [number, number];
export type ClusterKind = "k-means" | "hierarchical" | "dbscan" | "hdbscan" | "gmm" | "isolation-forest" | "lof";
const d2 = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const dist = (a: P, b: P) => Math.sqrt(d2(a, b));

export type KStep = { centres: P[]; labels: number[] };
/** Every round of k-means, so the page can replay it. */
export function kMeans(points: P[], start: P[], rounds = 100): KStep[] {
  const assign = (centres: P[]) => points.map((p) => centres.reduce((best, c, i) => (d2(p, c) < d2(p, centres[best]) ? i : best), 0));
  const steps = [{ centres: start, labels: assign(start) }];
  for (let r = 0; r < rounds; r++) {
    const { centres, labels } = steps[steps.length - 1];
    const moved = centres.map((c, k): P => {
      const own = points.filter((_, i) => labels[i] === k);
      return own.length ? [own.reduce((s, p) => s + p[0], 0) / own.length, own.reduce((s, p) => s + p[1], 0) / own.length] : c;
    });
    const next = { centres: moved, labels: assign(moved) };
    steps.push(next);
    if (next.labels.every((l, i) => l === labels[i])) break;
  }
  return steps;
}
export const inertia = (points: P[], s: KStep) => points.reduce((sum, p, i) => sum + d2(p, s.centres[s.labels[i]]), 0);
export function randomStart(points: P[], k: number, seed: number): P[] {
  const next = random(seed).uniform, picked = new Set<number>();
  while (picked.size < k) picked.add(Math.floor(next() * points.length));
  return [...picked].map((i) => points[i]);
}
/** Spreads the first centres out, then keeps the best of ten runs. */
export function bestKMeans(points: P[], k: number, seed: number) {
  const next = random(seed).uniform;
  let best: KStep | null = null;
  for (let run = 0; run < 10; run++) {
    const centres = [points[Math.floor(next() * points.length)]];
    while (centres.length < k) {
      const w = points.map((p) => Math.min(...centres.map((c) => d2(p, c))));
      let at = next() * w.reduce((a, b) => a + b, 0), i = 0;
      while (i < w.length - 1 && (at -= w[i]) > 0) i++;
      centres.push(points[i]);
    }
    const end = kMeans(points, centres).at(-1)!;
    if (!best || inertia(points, end) < inertia(points, best)) best = end;
  }
  return best!;
}

export type Linkage = "ward" | "average" | "complete" | "single";
/** Joins the two closest groups until k are left (Lance-Williams update). */
export function hierarchical(points: P[], k: number, linkage: Linkage) {
  const n = points.length, size = new Array(n).fill(1), alive = new Set(points.map((_, i) => i)), labels = points.map((_, i) => i);
  const D = points.map((a) => points.map((b) => (linkage === "ward" ? d2(a, b) : dist(a, b))));
  while (alive.size > k) {
    let a = -1, b = -1, low = Infinity;
    for (const i of alive) for (const j of alive) if (i < j && D[i][j] < low) [low, a, b] = [D[i][j], i, j];
    for (const j of alive) {
      if (j === a || j === b) continue;
      const x = D[a][j], y = D[b][j], sa = size[a], sb = size[b], sj = size[j];
      D[a][j] = D[j][a] = linkage === "single" ? Math.min(x, y) : linkage === "complete" ? Math.max(x, y) : linkage === "average" ? (sa * x + sb * y) / (sa + sb) : ((sa + sj) * x + (sb + sj) * y - sj * low) / (sa + sb + sj);
    }
    size[a] += size[b];
    alive.delete(b);
    labels.forEach((l, i) => { if (l === b) labels[i] = a; });
  }
  const names = [...alive];
  return labels.map((l) => names.indexOf(l));
}

export function dbscan(points: P[], eps: number, min: number) {
  const near = points.map((a) => points.flatMap((b, j) => (dist(a, b) <= eps ? [j] : [])));
  const labels = new Array<number>(points.length).fill(-1);
  let group = 0;
  points.forEach((_, i) => {
    if (labels[i] !== -1 || near[i].length < min) return;
    const queue = [i];
    labels[i] = group;
    while (queue.length) for (const j of near[queue.pop()!]) if (labels[j] === -1) { labels[j] = group; if (near[j].length >= min) queue.push(j); }
    group++;
  });
  return labels;
}

/** DBSCAN at every distance at once: keeps the groups that survive longest. */
export function hdbscan(points: P[], minSize: number) {
  const n = points.length, core = points.map((a) => points.map((b) => dist(a, b)).sort((x, y) => x - y)[Math.min(minSize, n) - 1]);
  const reach = (i: number, j: number) => Math.max(core[i], core[j], dist(points[i], points[j]));
  const inTree = new Array(n).fill(false), low = new Array(n).fill(Infinity), from = new Array(n).fill(0), edges: [number, number, number][] = [];
  let at = 0;
  inTree[0] = true;
  for (let e = 1; e < n; e++) {
    let next = -1;
    for (let j = 0; j < n; j++) {
      if (inTree[j]) continue;
      const r = reach(at, j);
      if (r < low[j]) { low[j] = r; from[j] = at; }
      if (next < 0 || low[j] < low[next]) next = j;
    }
    edges.push([from[next], next, low[next]]);
    inTree[next] = true;
    at = next;
  }
  edges.sort((a, b) => a[2] - b[2]);
  type Node = { left?: Node; right?: Node; height: number; rows: number[] };
  const root = points.map((_, i) => i), node: Node[] = points.map((_, i) => ({ height: 0, rows: [i] }));
  const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i])));
  let top = node[0];
  for (const [a, b, height] of edges) {
    const x = find(a), y = find(b);
    top = node[x] = { left: node[x], right: node[y], height, rows: [...node[x].rows, ...node[y].rows] };
    root[y] = x;
  }
  type Group = { rows: number[]; stability: number; children: Group[] };
  const grow = (start: Node, birth: number): Group => {
    let stability = 0, here: Node = start;
    for (;;) {
      if (!here.left || !here.right) return { rows: start.rows, stability, children: [] };
      const lambda = 1 / here.height, big = [here.left, here.right].filter((c) => c.rows.length >= minSize);
      if (big.length === 2) {
        stability += here.rows.length * (lambda - birth);
        return { rows: start.rows, stability, children: big.map((c) => grow(c, lambda)) };
      }
      if (!big.length) return { rows: start.rows, stability: stability + here.rows.length * (lambda - birth), children: [] };
      stability += (here.rows.length - big[0].rows.length) * (lambda - birth);
      here = big[0];
    }
  };
  const pick = (g: Group): { value: number; groups: Group[] } => {
    const below = g.children.map(pick), value = below.reduce((s, b) => s + b.value, 0);
    return g.children.length && value > g.stability ? { value, groups: below.flatMap((b) => b.groups) } : { value: g.stability, groups: [g] };
  };
  // Like scikit-learn, the whole data set is never one group by itself.
  const chosen = grow(top, 0).children.map(pick).flatMap((b) => b.groups);
  const labels = new Array<number>(n).fill(-1);
  chosen.forEach((g, k) => g.rows.forEach((i) => (labels[i] = k)));
  return labels;
}

export type Gauss = { weight: number; mean: P; cov: [number, number, number] };
/** Expectation-maximisation, starting from k-means groups. */
export function mixture(points: P[], k: number, round: boolean, seed: number) {
  const first = bestKMeans(points, k, seed).labels;
  let R = points.map((_, i) => Array.from({ length: k }, (_, j) => +(first[i] === j))), parts: Gauss[] = [], likelihood = -Infinity;
  for (let step = 0; step < 200; step++) {
    parts = Array.from({ length: k }, (_, j) => {
      const n = R.reduce((s, r) => s + r[j], 0) + 1e-12;
      const mean = [0, 1].map((a) => points.reduce((s, p, i) => s + R[i][j] * p[a], 0) / n) as P;
      const c = (a: 0 | 1, b: 0 | 1) => points.reduce((s, p, i) => s + R[i][j] * (p[a] - mean[a]) * (p[b] - mean[b]), 0) / n;
      const xx = c(0, 0) + 1e-6, yy = c(1, 1) + 1e-6, v = (xx + yy) / 2;
      return { weight: n / points.length, mean, cov: round ? [v, 0, v] : [xx, c(0, 1), yy] };
    });
    let total = 0;
    R = points.map((p) => {
      const l = parts.map((g) => {
        const [a, b, c] = g.cov, det = a * c - b * b, x = p[0] - g.mean[0], y = p[1] - g.mean[1];
        return Math.log(g.weight) - Math.log(2 * Math.PI) - Math.log(det) / 2 - (c * x * x - 2 * b * x * y + a * y * y) / (2 * det);
      });
      const m = Math.max(...l), s = m + Math.log(l.reduce((q, v) => q + Math.exp(v - m), 0));
      total += s;
      return l.map((v) => Math.exp(v - s));
    });
    total /= points.length;
    if (Math.abs(total - likelihood) < 1e-7) break;
    likelihood = total;
  }
  return { labels: R.map((r) => r.indexOf(Math.max(...r))), sure: R.map((r) => Math.max(...r)), parts, likelihood };
}

/** Local outlier factor: 1 is ordinary, larger is lonelier than its neighbours. */
export function lof(points: P[], k: number) {
  const near = points.map((a, i) => points.map((b, j) => ({ j, d: dist(a, b) })).filter((x) => x.j !== i).sort((x, y) => x.d - y.d).slice(0, k));
  const density = near.map((list) => 1 / (list.reduce((s, x) => s + Math.max(near[x.j][k - 1].d, x.d), 0) / k + 1e-10));
  return near.map((list, i) => list.reduce((s, x) => s + density[x.j], 0) / k / density[i]);
}

const usual = (n: number) => (n <= 1 ? 0 : n === 2 ? 1 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n);
/** Cuts at random. Rows that end up alone after few cuts are odd. Scores near 1 are odd, below 0.5 ordinary. */
export function isolationForest(points: P[], trees: number, seed: number) {
  const next = random(seed).uniform, sample = Math.min(256, points.length), limit = Math.ceil(Math.log2(sample)), depth = new Float64Array(points.length);
  for (let t = 0; t < trees; t++) {
    const pool = points.map((_, i) => i);
    for (let i = 0; i < sample; i++) { const j = i + Math.floor(next() * (pool.length - i)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const drop = (train: number[], all: number[], level: number) => {
      const axis = next() < 0.5 ? 0 : 1, v = train.map((i) => points[i][axis]), lo = Math.min(...v), hi = Math.max(...v);
      if (train.length <= 1 || level >= limit || lo === hi) return all.forEach((i) => (depth[i] += level + usual(train.length)));
      const cut = lo + next() * (hi - lo), left = (i: number) => points[i][axis] <= cut, right = (i: number) => !left(i);
      drop(train.filter(left), all.filter(left), level + 1);
      drop(train.filter(right), all.filter(right), level + 1);
    };
    drop(pool.slice(0, sample), points.map((_, i) => i), 0);
  }
  return Array.from(depth, (v) => 2 ** (-v / trees / usual(sample)));
}

export type Scene = "blobs" | "moons" | "stretched" | "densities" | "odd";
/** Points between -1 and 1 with their true group. Group -1 is a stray point. */
export function makeScene(scene: Scene, seed: number): { points: P[]; truth: number[] } {
  const next = random(seed).uniform, points: P[] = [], truth: number[] = [];
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  const cloud = (group: number, n: number, x: number, y: number, sx: number, sy = sx, turn = 0) => {
    for (let i = 0; i < n; i++) { const a = normal() * sx, b = normal() * sy; points.push([x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn)]); truth.push(group); }
  };
  const stray = (n: number) => { for (let i = 0; i < n; i++) { points.push([next() * 1.9 - 0.95, next() * 1.9 - 0.95]); truth.push(-1); } };
  if (scene === "blobs") { cloud(0, 60, -0.5, 0.45, 0.13); cloud(1, 60, 0.5, 0.4, 0.13); cloud(2, 60, 0, -0.5, 0.13); }
  if (scene === "stretched") for (const [g, y] of [0.42, 0, -0.42].entries()) cloud(g, 60, 0, y, 0.34, 0.06, 0.5);
  if (scene === "densities") { cloud(0, 70, -0.6, 0.45, 0.05); cloud(1, 60, -0.15, 0.5, 0.05); cloud(2, 60, 0.3, -0.35, 0.24); }
  if (scene === "odd") { cloud(0, 90, -0.5, 0.3, 0.06); cloud(0, 80, 0.4, -0.2, 0.2); for (let i = 0; i < 8; i++) { const a = next() * 2 * Math.PI, r = 0.27 + next() * 0.1; points.push([-0.5 + Math.cos(a) * r, 0.3 + Math.sin(a) * r]); truth.push(-1); } }
  if (scene === "moons") {
    for (let i = 0; i < 170; i++) { const g = i % 2, a = next() * Math.PI; points.push([(g ? 1 - Math.cos(a) : Math.cos(a)) * 0.55 - 0.27 + normal() * 0.04, (g ? 0.45 - Math.sin(a) : Math.sin(a)) * 0.6 - 0.13 + normal() * 0.04]); truth.push(g); }
    stray(10);
  }
  return { points, truth };
}
