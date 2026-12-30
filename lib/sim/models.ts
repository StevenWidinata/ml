import { network } from "./mlp";
import { random, type Row } from "./knn";

/** Small versions of the classic models, written for the simulators and checked against scikit-learn in tests/models.test.ts. */
export type Kind = "logistic" | "naive-bayes" | "lda" | "qda" | "svm" | "tree" | "bagging" | "random-forest" | "extra-trees" | "adaboost" | "boosting" | "blend" | "stack" | "climb" | "vote" | "mlp";
export type Params = { [name: string]: number };
/** Probability of class 1, or for the SVM a squashed distance from the border. */
export type Fitted = (x: number, y: number) => number;

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const clip = (p: number) => Math.min(1 - 1e-6, Math.max(1e-6, p));

/** Solves A w = b with partial pivoting. */
export function solve(A: number[][], b: number[]) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const pivot = M[c][c] || 1e-12;
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / pivot;
      if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const w = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * w[k];
    w[r] = s / (M[r][r] || 1e-12);
  }
  return w as number[];
}

/** Logistic regression with an L2 penalty, solved by Newton steps. The first column is the unpenalised intercept. */
export function newton(X: number[][], y: number[], C: number) {
  const d = X[0].length;
  let w = new Array(d).fill(0);
  for (let step = 0; step < 60; step++) {
    const g = w.map((v, j) => (j ? v / C : 0));
    const H = Array.from({ length: d }, (_, j) => Array.from({ length: d }, (_, k) => (j === k ? (j ? 1 / C : 1e-9) : 0)));
    X.forEach((row, i) => {
      const p = sigmoid(row.reduce((s, v, j) => s + v * w[j], 0));
      const h = p * (1 - p);
      for (let j = 0; j < d; j++) {
        g[j] += (p - y[i]) * row[j];
        for (let k = 0; k < d; k++) H[j][k] += h * row[j] * row[k];
      }
    });
    const move = solve(H, g);
    const size = Math.max(...move.map(Math.abs));
    const scale = size > 5 ? 5 / size : 1;
    w = w.map((v, j) => v - move[j] * scale);
    if (size < 1e-10) break;
  }
  return w as number[];
}
const terms = (x: number, y: number, degree: number) => {
  const out = [1];
  for (let d = 1; d <= degree; d++) for (let k = 0; k <= d; k++) out.push(x ** (d - k) * y ** k);
  return out;
};

type Node = { value: number; feature?: "x" | "y"; at?: number; left?: Node; right?: Node };
type TreeOptions = { depth: number; minLeaf: number; leaves?: number; pick?: "all" | "one"; randomCut?: boolean; draw?: () => number };
type Split = { gain: number; feature: "x" | "y"; at: number };

/** Grows a tree on numbers t with weights w. For 0/1 targets the variance split is the same as the gini split. */
function grow(rows: Row[], t: number[], w: number[], o: TreeOptions, leaf: (ids: number[]) => number): Node {
  const find = (ids: number[], depth: number): Split | null => {
    if (depth >= o.depth || ids.length < 2 * o.minLeaf || ids.length < 2) return null;
    let W = 0, S = 0;
    for (const i of ids) { W += w[i]; S += w[i] * t[i]; }
    let best: Split | null = null;
    const features: ("x" | "y")[] = o.pick === "one" ? [o.draw!() < 0.5 ? "x" : "y"] : ["x", "y"];
    for (const feature of features) {
      const sorted = [...ids].sort((a, b) => rows[a][feature] - rows[b][feature]);
      const lo = rows[sorted[0]][feature], hi = rows[sorted[sorted.length - 1]][feature];
      const cut = o.randomCut ? lo + o.draw!() * (hi - lo) : null;
      let wl = 0, sl = 0;
      for (let k = 0; k < sorted.length - 1; k++) {
        const i = sorted[k];
        wl += w[i]; sl += w[i] * t[i];
        const a = rows[i][feature], b = rows[sorted[k + 1]][feature];
        if (a === b || k + 1 < o.minLeaf || sorted.length - k - 1 < o.minLeaf) continue;
        if (cut !== null && !(a <= cut && cut < b)) continue;
        const gain = (sl * sl) / wl + (S - sl) ** 2 / (W - wl) - (S * S) / W;
        if (gain > 1e-10 && (!best || gain > best.gain + 1e-12)) best = { gain, feature, at: cut ?? (a + b) / 2 };
      }
    }
    return best;
  };
  const root: Node = { value: 0 };
  const open = [{ node: root, ids: rows.map((_, i) => i).filter((i) => w[i] > 0), depth: 0, split: null as Split | null }];
  open[0].split = find(open[0].ids, 0);
  let count = 1;
  const done: typeof open = [];
  while (open.length) {
    // Leaf-wise growth takes the best split anywhere; otherwise order does not matter.
    let at = 0;
    if (o.leaves) open.forEach((n, i) => { if ((n.split?.gain ?? -1) > (open[at].split?.gain ?? -1)) at = i; });
    const [item] = open.splice(at, 1);
    if (!item.split || (o.leaves && count >= o.leaves)) { done.push(item); continue; }
    const { feature, at: cut } = item.split;
    const sides = [item.ids.filter((i) => rows[i][feature] <= cut), item.ids.filter((i) => rows[i][feature] > cut)];
    const [left, right] = sides.map((ids) => {
      const node: Node = { value: 0 };
      open.push({ node, ids, depth: item.depth + 1, split: find(ids, item.depth + 1) });
      return node;
    });
    Object.assign(item.node, { feature, at: cut, left, right });
    count++;
  }
  for (const item of done) item.node.value = leaf(item.ids);
  return root;
}
function drop(node: Node, x: number, y: number): number {
  while (node.left) node = (node.feature === "x" ? x : y) <= node.at! ? node.left : node.right!;
  return node.value;
}
const share = (rows: Row[], w: number[]) => (ids: number[]) => {
  let W = 0, S = 0;
  for (const i of ids) { W += w[i]; S += w[i] * rows[i].label; }
  return W ? S / W : 0.5;
};

function gaussian(rows: Row[], shape: "naive" | "shared" | "own"): Fitted {
  const groups = [0, 1].map((c) => rows.filter((r) => r.label === c));
  if (groups.some((g) => g.length < 3)) { const p = groups[1].length / rows.length; return () => p; }
  const stats = groups.map((g) => {
    const mx = g.reduce((s, r) => s + r.x, 0) / g.length, my = g.reduce((s, r) => s + r.y, 0) / g.length;
    const sum = (f: (r: Row) => number) => g.reduce((s, r) => s + f(r), 0);
    return { n: g.length, mx, my, xx: sum((r) => (r.x - mx) ** 2), yy: sum((r) => (r.y - my) ** 2), xy: sum((r) => (r.x - mx) * (r.y - my)) };
  });
  const pooled = (key: "xx" | "yy" | "xy") => (stats[0][key] + stats[1][key]) / (rows.length - 2);
  const log = stats.map((s) => {
    const own = shape === "naive" ? s.n : s.n - 1;
    const [a, b, c] = shape === "shared" ? [pooled("xx"), pooled("yy"), pooled("xy")] : [s.xx / own, s.yy / own, shape === "naive" ? 0 : s.xy / own];
    const det = a * b - c * c;
    return (x: number, y: number) => {
      const dx = x - s.mx, dy = y - s.my;
      return Math.log(s.n / rows.length) - 0.5 * Math.log(det) - (b * dx * dx - 2 * c * dx * dy + a * dy * dy) / (2 * det);
    };
  });
  return (x, y) => sigmoid(log[1](x, y) - log[0](x, y));
}

/** Kernel SVM, trained with the pairwise updates libsvm uses. Returns the raw decision value. */
export function svm(rows: Row[], C: number, gamma: number) {
  const n = rows.length;
  const y = rows.map((r) => (r.label ? 1 : -1));
  const k = (ax: number, ay: number, b: Row) => Math.exp(-gamma * ((ax - b.x) ** 2 + (ay - b.y) ** 2));
  const K = rows.map((a) => rows.map((b) => k(a.x, a.y, b)));
  const alpha = new Array(n).fill(0);
  const G = new Array(n).fill(-1);
  let rho = 0;
  for (let step = 0; step < 20000; step++) {
    let i = -1, j = -1, up = -Infinity, low = Infinity;
    for (let t = 0; t < n; t++) {
      const v = -y[t] * G[t];
      if ((y[t] > 0 ? alpha[t] < C : alpha[t] > 0) && v > up) { up = v; i = t; }
      if ((y[t] > 0 ? alpha[t] > 0 : alpha[t] < C) && v < low) { low = v; j = t; }
    }
    rho = -(up + low) / 2;
    if (i < 0 || j < 0 || up - low < 1e-4) break;
    const room = Math.min(y[i] > 0 ? C - alpha[i] : alpha[i], y[j] > 0 ? alpha[j] : C - alpha[j]);
    const d = Math.min(room, (up - low) / Math.max(1e-12, 2 - 2 * K[i][j]));
    alpha[i] += y[i] * d;
    alpha[j] -= y[j] * d;
    for (let t = 0; t < n; t++) G[t] += y[t] * d * (K[t][i] - K[t][j]);
  }
  const support = rows.map((_, i) => i).filter((i) => alpha[i] > 1e-9);
  return { support, decide: (px: number, py: number) => support.reduce((s, i) => s + alpha[i] * y[i] * k(px, py, rows[i]), -rho) };
}

export function boost(rows: Row[], o: { trees: number; rate: number; depth: number; leaves?: number; minLeaf?: number }): Fitted {
  const ones = rows.reduce((s, r) => s + r.label, 0) / rows.length;
  const start = Math.log(clip(ones) / (1 - clip(ones)));
  const F = rows.map(() => start);
  const w = rows.map(() => 1);
  const trees: Node[] = [];
  for (let m = 0; m < o.trees; m++) {
    const p = F.map(sigmoid);
    const residual = rows.map((r, i) => r.label - p[i]);
    const tree = grow(rows, residual, w, { depth: o.depth, minLeaf: o.minLeaf ?? 1, leaves: o.leaves }, (ids) => {
      let top = 0, bottom = 0;
      for (const i of ids) { top += residual[i]; bottom += p[i] * (1 - p[i]); }
      return Math.abs(bottom) < 1e-150 ? 0 : top / bottom;
    });
    trees.push(tree);
    rows.forEach((r, i) => (F[i] += o.rate * drop(tree, r.x, r.y)));
  }
  return (x, y) => sigmoid(trees.reduce((s, t) => s + o.rate * drop(t, x, y), start));
}

/** The four different models that the ensemble simulators combine. */
export const members = ["logistic", "naive-bayes", "tree", "svm"] as const;
const memberParams: Record<(typeof members)[number], Params> = { logistic: { C: 1, degree: 1 }, "naive-bayes": {}, tree: { depth: 4 }, svm: { C: 1, gamma: 6 } };
const memberFit = (rows: Row[]) => members.map((m) => fit(m, rows, memberParams[m]));
const fold = (rows: Row[], f: number, n = 5) => [rows.filter((_, i) => i % n !== f), rows.map((_, i) => i).filter((i) => i % n === f)] as const;
/** Each row predicted by models that never saw it. */
function outOfFold(rows: Row[]) {
  const P = rows.map(() => [] as number[]);
  for (let f = 0; f < 5; f++) {
    const [train, test] = fold(rows, f);
    const fitted = memberFit(train);
    for (const i of test) P[i] = fitted.map((m) => m(rows[i].x, rows[i].y));
  }
  return P;
}
const loss = (rows: Row[], p: number[]) => -rows.reduce((s, r, i) => s + Math.log(r.label ? clip(p[i]) : 1 - clip(p[i])), 0) / rows.length;
/** Adds one model at a time, always the one that lowers the out-of-fold loss most. */
export function climb(rows: Row[], steps: number) {
  const P = outOfFold(rows);
  const counts = members.map(() => 0);
  let sum = rows.map(() => 0);
  for (let k = 1; k <= steps; k++) {
    let best = 0, low = Infinity;
    members.forEach((_, m) => { const l = loss(rows, sum.map((s, i) => (s + P[i][m]) / k)); if (l < low) { low = l; best = m; } });
    counts[best]++;
    sum = sum.map((s, i) => s + P[i][best]);
  }
  return counts;
}

export function fit(kind: Kind, rows: Row[], params: Params): Fitted {
  const labels = rows.map((r) => r.label as number);
  if (kind === "logistic") {
    const degree = params.degree ?? 1;
    const w = newton(rows.map((r) => terms(r.x, r.y, degree)), labels, params.C ?? 1);
    return (x, y) => sigmoid(terms(x, y, degree).reduce((s, v, j) => s + v * w[j], 0));
  }
  if (kind === "naive-bayes") return gaussian(rows, "naive");
  if (kind === "lda") return gaussian(rows, "shared");
  if (kind === "qda") return gaussian(rows, "own");
  if (kind === "svm") {
    const { decide } = svm(rows, params.C ?? 1, params.gamma ?? 1);
    return (x, y) => sigmoid(2 * decide(x, y));
  }
  if (kind === "mlp") {
    const net = network(params.width ?? 16, 5);
    net.train(rows, params.epochs ?? 100, params.rate ?? 0.01, params.decay ?? 0);
    return net.predict;
  }
  if (kind === "boosting") return boost(rows, { trees: params.trees ?? 50, rate: params.rate ?? 0.1, depth: params.leaves ? 30 : (params.depth ?? 2), leaves: params.leaves, minLeaf: params.minLeaf ?? 1 });
  if (kind === "adaboost") {
    let w = rows.map(() => 1 / rows.length);
    const stumps: { node: Node; say: number }[] = [];
    for (let m = 0; m < (params.trees ?? 50); m++) {
      const node = grow(rows, labels, w, { depth: params.depth ?? 1, minLeaf: 1 }, share(rows, w));
      const wrong = rows.map((r) => (+(drop(node, r.x, r.y) > 0.5) !== r.label ? 1 : 0));
      const error = wrong.reduce((s: number, v, i) => s + v * w[i], 0);
      if (error <= 0) { stumps.push({ node, say: 1 }); break; }
      if (error >= 0.5) break;
      const say = Math.log((1 - error) / error);
      stumps.push({ node, say });
      w = w.map((v, i) => v * Math.exp(say * wrong[i]));
      const total = w.reduce((a, b) => a + b, 0);
      w = w.map((v) => v / total);
    }
    const all = stumps.reduce((s, t) => s + t.say, 0) || 1;
    return (x, y) => (stumps.reduce((s, t) => s + (drop(t.node, x, y) > 0.5 ? t.say : -t.say), 0) / all + 1) / 2;
  }
  if (kind === "blend" || kind === "vote" || kind === "stack" || kind === "climb") {
    const fitted = memberFit(rows);
    const all = (x: number, y: number) => fitted.map((m) => m(x, y));
    if (kind === "vote") return (x, y) => { const p = all(x, y); return (params.soft ? p : p.map((v) => +(v > 0.5))).reduce((a, b) => a + b, 0) / p.length; };
    if (kind === "blend") return (x, y) => (1 - params.weight) * fitted[3](x, y) + params.weight * fitted[0](x, y);
    if (kind === "climb") { const counts = climb(rows, params.steps); return (x, y) => all(x, y).reduce((s, p, i) => s + p * counts[i], 0) / params.steps; }
    const logit = (p: number) => Math.log(clip(p) / (1 - clip(p)));
    const w = newton(outOfFold(rows).map((p) => [1, ...p.map(logit)]), labels, params.C ?? 0.1);
    return (x, y) => sigmoid([1, ...all(x, y).map(logit)].reduce((s, v, j) => s + v * w[j], 0));
  }
  // Trees that vote. Each gets its own random draws, so a forest with more trees starts with the same ones.
  const trees = kind === "tree" ? 1 : (params.trees ?? 50);
  const { uniform } = random(4711);
  const forest = Array.from({ length: trees }, () => {
    const w = rows.map(() => (kind === "bagging" || kind === "random-forest" ? 0 : 1));
    if (kind === "bagging" || kind === "random-forest") rows.forEach(() => w[Math.floor(uniform() * rows.length)]++);
    return grow(rows, labels, w, { depth: params.depth ?? 30, minLeaf: params.minLeaf ?? 1, pick: kind === "random-forest" ? "one" : "all", randomCut: kind === "extra-trees", draw: uniform }, share(rows, w));
  });
  return (x, y) => forest.reduce((s, t) => s + drop(t, x, y), 0) / trees;
}

/** Accuracy on the rows it learned from, and with 5-fold cross-validation. */
export function score(kind: Kind, rows: Row[], params: Params) {
  const right = (f: Fitted, list: Row[]) => list.reduce((s, r) => s + (+(f(r.x, r.y) > 0.5) === r.label ? 1 : 0), 0);
  let cv = 0;
  for (let f = 0; f < 5; f++) {
    const [train, test] = fold(rows, f);
    cv += right(fit(kind, train, params), test.map((i) => rows[i]));
  }
  return { train: right(fit(kind, rows, params), rows) / rows.length, cv: cv / rows.length };
}
