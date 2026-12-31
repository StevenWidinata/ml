import { score } from "@/lib/score";
import { random } from "./knn";
import { newton } from "./models";
import { solve } from "./signals";

/** Small live experiments for the preprocessing and validation lessons. Everything is drawn from a seed, so a setting always gives the same picture. */
export const auc = (y: number[], p: number[]) => score("auc", y, p);
const sigmoid = (v: number) => 1 / (1 + Math.exp(-v)), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const average = (runs: number, f: (seed: number) => number[]) => { const all = Array.from({ length: runs }, (_, s) => f(s * 7919 + 11)); return all[0].map((_, i) => mean(all.map((r) => r[i]))); };
/** Seeds that lie close together start alike in this generator, so the first draws are thrown away. */
const draws = (seed: number) => { const g = random(seed); for (let i = 0; i < 8; i++) g.uniform(); return g; };
const shuffled = (n: number, uniform: () => number) => { const v = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(uniform() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
/** The middle value, as pandas counts it. */
export const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Average label of the nearest rows, closer ones counting more. An exact copy decides alone. */
export function nearest(X: number[][], y: number[], rows: number[], q: number[], k: number) {
  // The k best so far, nearest first. This runs hundreds of thousands of times per lab, so each row is slid into place instead of sorting.
  const far: number[] = [], label: number[] = [];
  let count = 0;
  for (const i of rows) {
    const x = X[i];
    let d = 0;
    for (let j = 0; j < q.length; j++) { const gap = x[j] - q[j]; d += gap * gap; }
    if (count === k && d >= far[k - 1]) continue;
    let at = count < k ? count++ : k - 1;
    for (; at > 0 && far[at - 1] > d; at--) { far[at] = far[at - 1]; label[at] = label[at - 1]; }
    far[at] = d; label[at] = y[i];
  }
  let w = 0, s = 0;
  for (let i = 0; i < count; i++) { const c = 1 / (Math.sqrt(far[i]) + 1e-6); w += c; s += c * label[i]; }
  return s / w;
}
/** Out-of-fold predictions of that model. fold[i] is the fold of row i. */
const outOfFold = (X: number[][], y: number[], fold: number[], k: number) => {
  const others = new Map([...new Set(fold)].map((f) => [f, everyone(fold.length).filter((j) => fold[j] !== f)]));
  return X.map((q, i) => nearest(X, y, others.get(fold[i])!, q, k));
};
const everyone = (n: number) => Array.from({ length: n }, (_, i) => i);

export type Fill = "drop" | "zero" | "median" | "mark";
/** Income is empty for some people, and `tells` sets how much more often for those who default. */
export function missing(share: number, tells: number, fill: Fill, seed = 5) {
  const g = draws(seed), make = (n: number) => Array.from({ length: n }, () => { const x = g.normal(), y = +(g.uniform() < sigmoid(-1.3 * x - 0.4)); return { x, y, empty: g.uniform() < Math.min(0.95, share * (y ? 1 + tells : 1 - tells)) }; });
  const train = make(500), test = make(2000), known = train.filter((r) => !r.empty), middle = median(known.map((r) => r.x));
  // Zero income on the scale of the drawing is far below everyone else.
  const at = fill === "zero" ? -3.2 : middle, row = (r: { x: number; empty: boolean }) => [1, r.empty ? at : r.x, ...(fill === "mark" ? [+r.empty] : [])];
  const fit = fill === "drop" ? known : train, w = newton(fit.map(row), fit.map((r) => r.y), 10);
  return { auc: auc(test.map((r) => r.y), test.map((r) => row(r).reduce((s, v, i) => s + v * w[i], 0))), kept: fit.length, rows: train.slice(0, 90).map((r) => ({ ...r, shown: r.empty ? at : r.x })), rate: [mean(train.filter((r) => r.empty).map((r) => r.y).concat(share ? [] : [0])), mean(known.map((r) => r.y))] };
}

export type Cure = "raw" | "capped" | "repaired" | "deleted";
/** Prices follow area. Some areas were typed with one zero too many. */
export function typedWrong(wrong: number, cure: Cure, seed = 3) {
  const g = draws(seed), rows = Array.from({ length: 60 }, (_, i) => { const area = 30 + 150 * g.uniform(); return { area, price: 900 * area + g.normal() * 14000, typed: i < wrong ? area * 10 : area, wrong: i < wrong }; });
  const s = rows.map((r) => r.typed).sort((a, b) => a - b), q = (p: number) => { const a = (s.length - 1) * p, i = Math.floor(a); return s[i] + (s[Math.min(s.length - 1, i + 1)] - s[i]) * (a - i); }, top = q(0.75) + 3 * (q(0.75) - q(0.25));
  const used = rows.map((r) => ({ ...r, x: r.typed > top ? (cure === "capped" ? top : cure === "repaired" ? r.typed / 10 : r.typed) : r.typed, flagged: r.typed > top })).filter((r) => cure !== "deleted" || !r.flagged);
  const mx = mean(used.map((r) => r.x)), my = mean(used.map((r) => r.price)), slope = used.reduce((a, r) => a + (r.x - mx) * (r.price - my), 0) / used.reduce((a, r) => a + (r.x - mx) ** 2, 0), at = (x: number) => my + slope * (x - mx);
  return { rows: used, at, top, flagged: rows.filter((r) => r.typed > top).length, miss: mean(Array.from({ length: 151 }, (_, i) => Math.abs(at(30 + i) - 900 * (30 + i)))) };
}

const cloud = (n: number, g: ReturnType<typeof random>) => { const X = Array.from({ length: n }, () => [g.normal(), g.normal(), g.normal()]); return { X, y: X.map((r) => +(g.uniform() < sigmoid(1.1 * r[0] + 0.7 * r[1]))) }; };
/** [folds that ignore copies, folds that keep copies together, new rows] as AUC. */
export const copies = (share: number) => average(14, (s) => {
  const g = draws(s + 1), { X, y } = cloud(140, g), extra = shuffled(140, g.uniform).slice(0, Math.round(140 * share)), A = [...X, ...extra.map((i) => X[i])], b = [...y, ...extra.map((i) => y[i])], from = [...everyone(140), ...extra];
  const order = shuffled(A.length, g.uniform), loose = everyone(A.length).map((i) => order[i] % 5), own = shuffled(140, g.uniform), T = cloud(260, g);
  return [auc(b, outOfFold(A, b, loose, 9)), auc(b, outOfFold(A, b, from.map((i) => own[i] % 5), 9)), auc(T.y, T.X.map((q) => nearest(A, b, everyone(A.length), q, 9)))];
});

export type Ruler = "raw" | "standard" | "minmax" | "rank";
/** Who are the five customers most like customer 0? Income and late payments, measured with different rulers. */
export function rulers(ruler: Ruler, rich: boolean, seed = 9) {
  const g = draws(seed), rows = Array.from({ length: 60 }, (_, i) => [i ? Math.round(5200 * Math.exp(0.45 * g.normal())) : 5400, i ? Math.min(6, Math.floor(-1.6 * Math.log(1 - g.uniform()))) : 4]);
  if (rich) rows[59] = [400000, 1];
  const scaled = [0, 1].map((c) => {
    const v = rows.map((r) => r[c]), m = mean(v), sd = Math.sqrt(mean(v.map((x) => (x - m) ** 2))), lo = Math.min(...v), hi = Math.max(...v);
    return v.map((x) => (ruler === "raw" ? x : ruler === "standard" ? (x - m) / sd : ruler === "minmax" ? (x - lo) / (hi - lo) : v.filter((o) => o < x).length / 59 + (v.filter((o) => o === x).length - 1) / 118));
  });
  const parts = rows.map((_, i) => [0, 1].map((c) => (scaled[c][i] - scaled[c][0]) ** 2)), order = everyone(60).slice(1).sort((a, b) => parts[a][0] + parts[a][1] - parts[b][0] - parts[b][1]).slice(0, 5);
  const total = parts.reduce((s, p) => s + p[0] + p[1], 0);
  return { rows, order, income: parts.reduce((s, p) => s + p[0], 0) / total };
}

/** Score of a target-encoded column on its own: [what the folds say, new rows]. */
export const encoded = (perValue: number, smooth: number, safe: boolean) => average(24, (s) => {
  const g = draws(s + 3), groups = Math.max(4, Math.round(500 / perValue)), level = Array.from({ length: groups }, () => g.normal() * 0.7), n = groups * perValue, who = everyone(n).map((i) => i % groups), y = who.map((k) => +(g.uniform() < sigmoid(level[k]))), all = mean(y), fold = shuffled(n, g.uniform).map((v) => v % 5);
  const sums = (skip: number) => { const a = new Array(groups).fill(0), c = new Array(groups).fill(0); who.forEach((k, i) => { if (fold[i] !== skip) { a[k] += y[i]; c[k]++; } }); return a.map((v, k) => (v + smooth * all) / (c[k] + smooth || 1)); };
  const whole = sums(-1), parts = everyone(5).map(sums), own = who.map((k, i) => (safe ? parts[fold[i]][k] : whole[k])), T = everyone(1500).map((i) => i % groups), t = T.map((k) => +(g.uniform() < sigmoid(level[k])));
  return [auc(y, own), auc(t, T.map((k) => whole[k]))];
});

/** Eight patients, twelve readings each. */
export function people(differ: number, own: boolean, seed = 21) {
  const g = draws(seed), usual = everyone(8).map(() => g.normal() * differ), rows = usual.flatMap((u, who) => everyone(12).map(() => { const event = +(g.uniform() < 0.33); return { who, event, value: 75 + u + 9 * event + g.normal() * 4 }; }));
  const middle = everyone(8).map((k) => median(rows.filter((r) => r.who === k).map((r) => r.value))), shown = rows.map((r) => ({ ...r, value: own ? r.value - middle[r.who] : r.value }));
  return { rows: shown, middle: own ? middle.map(() => 0) : middle, auc: auc(shown.map((r) => r.event), shown.map((r) => r.value)) };
}

export type Clock = "number" | "circle" | "waves" | "onehot";
/** Bike rides per hour with a morning and an evening peak, fitted by a linear model. */
export function clock(how: Clock, seed = 4) {
  const g = draws(seed), real = (h: number) => 40 + 90 * Math.exp(-((h - 8) ** 2) / 4) + 110 * Math.exp(-((h - 17.5) ** 2) / 7) - 25 * Math.exp(-((h - 3) ** 2) / 10), x = everyone(24 * 14).map((i) => i % 24), y = x.map((h) => real(h) + g.normal() * 12);
  const wave = (h: number, k: number) => [Math.sin((2 * Math.PI * k * h) / 24), Math.cos((2 * Math.PI * k * h) / 24)];
  const row = (h: number) => (how === "number" ? [1, h / 24] : how === "circle" ? [1, ...wave(h, 1)] : how === "waves" ? [1, ...wave(h, 1), ...wave(h, 2), ...wave(h, 3)] : everyone(24).map((k) => +(k === h)));
  const w = solve(x.map(row), y, 1e-6), fit = everyone(24).map((h) => row(h).reduce((s, v, i) => s + v * w[i], 0)), truth = everyone(24).map(real);
  return { fit, truth, columns: row(0).length - (how === "onehot" ? 0 : 1), miss: Math.sqrt(mean(fit.map((v, i) => (v - truth[i]) ** 2))) };
}

/** Pick the 5 columns that match a coin flip best, out of many random ones: [chosen on all rows, chosen in each fold]. */
export const luckyColumns = (columns: number) => average(16, (s) => {
  const g = draws(s + 5), n = 80, X = everyone(columns).map(() => everyone(n).map(() => g.normal())), y = everyone(n).map((i) => i % 2), fold = shuffled(n, g.uniform).map((v) => v % 5);
  const pull = (skip: number) => X.map((c) => { let a = 0, b = 0, p = 0, q = 0; for (let i = 0; i < n; i++) if (fold[i] !== skip) { if (y[i]) { a += c[i]; p++; } else { b += c[i]; q++; } } return a / p - b / q; });
  const top = (d: number[]) => everyone(columns).sort((a, b) => Math.abs(d[b]) - Math.abs(d[a])).slice(0, 5), all = top(pull(-1)), outside = new Array(n).fill(0), inside = new Array(n).fill(0);
  for (let f = 0; f < 5; f++) { const d = pull(f), mine = top(d); for (let i = 0; i < n; i++) if (fold[i] === f) { outside[i] = all.reduce((v, c) => v + d[c] * X[c][i], 0); inside[i] = mine.reduce((v, c) => v + d[c] * X[c][i], 0); } }
  // Scored inside each fold: pooling folds of pure noise lands below 0.5.
  const within = (p: number[]) => mean([0, 1, 2, 3, 4].map((f) => { const rows = y.flatMap((_, i) => (fold[i] === f ? [i] : [])); return auc(rows.map((i) => y[i]), rows.map((i) => p[i])); }));
  return [within(outside), within(inside)];
});

/** 1,000 payments, 20 of them fraud, with well-calibrated probabilities. A class weight multiplies the odds. */
const payments = (() => { const g = draws(31); return everyone(1000).map((i) => { const y = +(i < 20), x = g.normal() + 2.4 * y; return { y, p: sigmoid(2.4 * x - 2.88 + Math.log(20 / 980)) }; }); })();
export function alarm(threshold: number, weight: number) {
  const p = payments.map((r) => (weight * r.p) / (1 - r.p + weight * r.p)), hit = p.map((v) => v >= threshold), n = (y: number, h: boolean) => payments.filter((r, i) => r.y === y && hit[i] === h).length;
  const caught = n(1, true), missed = n(1, false), wrong = n(0, true), quiet = n(0, false), precision = caught / (caught + wrong || 1), recall = caught / 20;
  return { caught, missed, wrong, quiet, precision, recall, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0, ap: score("ap", payments.map((r) => r.y), p), mean: mean(p) };
}

/** 20 draws of a small training set. How far does the local score land from the real one? [draw][one split, five folds, real] */
export const spread = (rows: number, seed = 1) => everyone(24).map((s) => {
  const g = draws(seed * 97 + s * 13 + 2), { X, y } = cloud(rows, g), T = cloud(250, g), fold = shuffled(rows, g.uniform).map((v) => v % 5), hit = (t: number[], p: number[]) => mean(t.map((v, i) => +(v === +(p[i] >= 0.5))));
  const oof = outOfFold(X, y, fold, 15), one = everyone(rows).filter((i) => fold[i] === 0);
  return [hit(one.map((i) => y[i]), one.map((i) => oof[i])), hit(y, oof), hit(T.y, T.X.map((q) => nearest(X, y, everyone(rows), q, 15)))];
});

/** Rows of the same people. `differ` sets how recognisable a person is: [random folds, whole people, new people]. */
export const strangers = (differ: number) => average(14, (s) => {
  const g = draws(s + 7), make = (count: number) => { const X: number[][] = [], y: number[] = [], who: number[] = []; for (let k = 0; k < count; k++) { const body = [g.normal() * differ, g.normal() * differ], level = g.normal() * 1.6; for (let r = 0; r < 8; r++) { const x = g.normal(); X.push([body[0] + g.normal() * 0.25, body[1] + g.normal() * 0.25, x]); y.push(+(g.uniform() < sigmoid(1.2 * x + level))); who.push(k); } } return { X, y, who }; };
  const A = make(24), T = make(40), order = shuffled(A.y.length, g.uniform), own = shuffled(24, g.uniform);
  return [auc(A.y, outOfFold(A.X, A.y, order.map((v) => v % 5), 5)), auc(A.y, outOfFold(A.X, A.y, A.who.map((k) => own[k] % 5), 5)), auc(T.y, T.X.map((q) => nearest(A.X, A.y, everyone(A.y.length), q, 5)))];
});

export const wander = (step: number, seed: number) => { const g = draws(seed * 31 + 5); let level = 100; return everyone(140).map(() => (level += g.normal() * step) + g.normal() * 3); };
/** Predict a day by the average of the three nearest known days: typical error of [random folds, the last known month, the hidden month]. */
export const nearDays = (step: number) => average(60, (s) => {
  const v = wander(step, s), g = draws(s + 17), order = shuffled(112, g.uniform), guess = (known: number[], d: number) => mean([...known].sort((a, b) => Math.abs(a - d) - Math.abs(b - d)).slice(0, 3).map((i) => v[i])), miss = (known: number[], days: number[]) => mean(days.map((d) => Math.abs(guess(known, d) - v[d])));
  const days = everyone(112);
  return [mean(everyone(5).map((f) => miss(days.filter((d) => order[d] % 5 !== f), days.filter((d) => order[d] % 5 === f)))), miss(days.slice(0, 84), days.slice(84)), miss(days, everyone(28).map((i) => 112 + i))];
});

/** Random settings of a simple model, all judged on the same 100 rows: [best local score, the same model on new rows]. */
export const manyTries = (tries: number) => average(60, (s) => {
  const g = draws(s + 19), rows = (n: number) => everyone(n).map(() => { const x = everyone(6).map(() => g.normal()); return { x, y: +(g.uniform() < sigmoid(0.9 * x[0] + 0.5 * x[1])) }; }), A = rows(100), T = rows(600);
  const right = (R: typeof A, w: number[]) => mean(R.map((r) => +(r.y === +(r.x.reduce((a, v, i) => a + v * w[i], 0) > 0))));
  let best = -1, pick: number[] = [];
  for (let t = 0; t < tries; t++) { const w = [0.9, 0.5, 0, 0, 0, 0].map((v) => v + g.normal() * 0.45), a = right(A, w); if (a > best) { best = a; pick = w; } }
  return [best, right(T, pick)];
});

/** Train and test ages with the test file moved by `shift` spreads. */
export function twoFiles(shift: number) {
  const g = draws(41), a = everyone(1500).map(() => g.normal()), b = everyone(1500).map(() => g.normal() + shift), weight = a.map((x) => Math.min(10, Math.exp(shift * x - (shift * shift) / 2)));
  const bins = (v: number[], w?: number[]) => { const out = new Array(16).fill(0); let all = 0; v.forEach((x, i) => { const c = w ? w[i] : 1; out[Math.max(0, Math.min(15, Math.floor((x + 3) / 0.4375)))] += c; all += c; }); return out.map((c: number) => c / all); };
  return { train: bins(a), test: bins(b), weighted: bins(a, weight), auc: auc([...a.map(() => 0), ...b.map(() => 1)], [...a, ...b]) };
}

export type Leak = "scaler" | "choice" | "copies" | "future";
/** Four mistakes that can be switched on: [what the folds promise, what new rows give]. */
export const leaks = (on: Leak[]) => average(12, (s) => {
  const g = draws(s + 23), n = 100, m = 200, base = (k: number) => everyone(k).map(() => { const x = [g.normal(), g.normal()]; return { x, y: +(g.uniform() < sigmoid(1.1 * x[0] + 0.7 * x[1])) }; }), A = base(n), T = base(m), y = A.map((r) => r.y);
  const noise = everyone(200).map(() => everyone(n + m).map(() => g.normal())), pull = noise.map((c) => { let a = 0; for (let i = 0; i < n; i++) a += c[i] * (y[i] ? 1 : -1); return Math.abs(a); }), best = everyone(200).sort((a, b) => pull[b] - pull[a]).slice(0, 4);
  // The future column is filled in after the event. In the test file it is still empty, so it holds the ordinary value.
  const late = A.map((r) => r.y * 2 + g.normal() * 0.5), usual = mean(late), extra = shuffled(n, g.uniform).slice(0, 50);
  const own = A.map((r, i) => [...r.x, ...(on.includes("choice") ? best.map((c) => noise[c][i]) : []), ...(on.includes("future") ? [late[i]] : [])]), other = T.map((r, i) => [...r.x, ...(on.includes("choice") ? best.map((c) => noise[c][n + i]) : []), ...(on.includes("future") ? [usual] : [])]);
  const with2 = on.includes("copies"), X = with2 ? [...own, ...extra.map((i) => own[i])] : own, z = with2 ? [...y, ...extra.map((i) => y[i])] : y;
  const ruler = (rows: number[][]) => own[0].map((_, j) => { const v = rows.map((r) => r[j]), a = mean(v); return [a, Math.sqrt(mean(v.map((q) => (q - a) ** 2))) || 1]; }), put = (r: number[], k: number[][]) => r.map((v, j) => (v - k[j][0]) / k[j][1]), order = shuffled(X.length, g.uniform), all = ruler(X), p = new Array(X.length);
  for (let f = 0; f < 5; f++) { const rows = everyone(X.length).filter((i) => order[i] % 5 !== f), k = on.includes("scaler") ? all : ruler(rows.map((i) => X[i])), S = X.map((r) => put(r, k)); order.forEach((v, i) => { if (v % 5 === f) p[i] = nearest(S, z, rows, S[i], 9); }); }
  const S = X.map((r) => put(r, all));
  return [auc(z, p), auc(T.map((r) => r.y), other.map((r) => nearest(S, z, everyone(X.length), put(r, all), 9)))];
});

/** 60 teams of nearly equal skill. Places on a public part of `rows` rows and on a private part of 20,000. */
export function shakeUp(rows: number, seed: number) {
  const g = draws(seed * 53 + 3), skill = everyone(60).map(() => 0.8 + g.normal() * 0.006), exam = (n: number) => skill.map((q) => q + g.normal() * Math.sqrt((q * (1 - q)) / n)), place = (v: number[]) => { const o = everyone(60).sort((a, b) => v[b] - v[a]), out = new Array<number>(60); o.forEach((t, i) => (out[t] = i + 1)); return out; };
  const a = place(exam(rows)), b = place(exam(20000)), top = everyone(60).filter((t) => a[t] <= 10);
  return { public: a, private: b, leader: b[a.indexOf(1)], stay: top.filter((t) => b[t] <= 10).length, move: median(a.map((v, i) => Math.abs(v - b[i]))) };
}

export type Sound = "tones" | "clicks" | "call";
export const RATE = 2000;
export function wave(kind: Sound, noise: number) {
  const g = draws(61), n = 2048;
  return everyone(n).map((i) => { const t = i / RATE, tone = (hz: number) => Math.sin(2 * Math.PI * hz * t); return (kind === "tones" ? 0.6 * tone(400) + 0.6 * tone(440) : kind === "clicks" ? 5 * +(i === 960 || i === 1040) : tone(180 + 260 * t) * +(t > 0.2 && t < 0.8)) + g.normal() * noise; });
}
/** Loudness by time and pitch, with a Hann window. Uses a radix-2 FFT, so the window must be a power of two. */
export function spectrogram(signal: number[], window: number, hop: number) {
  const out: number[][] = [];
  for (let start = 0; start + window <= signal.length; start += hop) {
    const re = new Float64Array(window), im = new Float64Array(window), bits = Math.log2(window);
    for (let i = 0; i < window; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); re[r] = signal[start + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (window - 1))); }
    for (let size = 2; size <= window; size *= 2) for (let k = 0; k < window; k += size) for (let j = 0; j < size / 2; j++) {
      const a = (-2 * Math.PI * j) / size, c = Math.cos(a), s = Math.sin(a), p = k + j, q = p + size / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c;
      re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y;
    }
    out.push(everyone(window / 2 + 1).map((i) => Math.hypot(re[i], im[i])));
  }
  return out;
}

export type Change = { down: number; right: number; mirror: boolean; turn: boolean; noise: number };
/** An 8 by 8 digit, changed. Pixels run from 0 to 16. */
export function changed(pixels: number[], c: Change) {
  const g = draws(71);
  return pixels.map((_, i) => {
    let r = Math.floor(i / 8) - c.down, k = (i % 8) - c.right;
    if (c.turn) { r = 7 - r; k = 7 - k; }
    if (c.mirror) k = 7 - k;
    const v = r < 0 || r > 7 || k < 0 || k > 7 ? 0 : pixels[r * 8 + k];
    return Math.max(0, Math.min(16, v + g.normal() * c.noise));
  });
}
/** The digits that the five nearest known pictures show, most common first. */
export function lookalikes(picture: number[], known: { digit: number; pixels: number[] }[]) {
  const best = known.map((d) => ({ digit: d.digit, d: d.pixels.reduce((s, v, i) => s + (v - picture[i]) ** 2, 0) })).sort((a, b) => a.d - b.d).slice(0, 5), votes = new Map<number, number>();
  for (const b of best) votes.set(b.digit, (votes.get(b.digit) ?? 0) + 1);
  return [...votes].sort((a, b) => b[1] - a[1]);
}
