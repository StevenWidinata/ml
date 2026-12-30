import { random } from "./knn";
/* Small, real calculations behind the pictures of the ensembling lessons and of the gaussian process. */
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;
const rmse = (a: number[], b: number[]) => Math.sqrt(mean(a.map((v, i) => (v - b[i]) ** 2)));
/** Least squares with a little ridge. */
export function solve(X: number[][], y: number[], ridge = 0) {
  const n = X[0].length, A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => sum(X.map((r) => r[i] * r[j])) + (i === j ? ridge : 0)), sum(X.map((r, k) => r[i] * y[k]))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}

/** How sure three friends are that it will rain. */
export const rain = [{ name: "Ana", p: 0.55 }, { name: "Budi", p: 0.6 }, { name: "Caca", p: 0.05 }];
export const votes = rain.filter((r) => r.p > 0.5).length, average = mean(rain.map((r) => r.p));

/** Temperatures through a day, read from a shaky thermometer at 15 times. */
export const warmth = (h: number) => 27 + 5 * Math.sin(((h - 9) / 12) * Math.PI);
export const readings = (() => { const { normal, uniform } = random(5); for (let i = 0; i < 8; i++) uniform(); return Array.from({ length: 15 }, (_, i) => ({ h: 6 + i, t: warmth(6 + i) + normal() * 1.7 })); })();
/** What one very deep tree says: the reading nearest to that time, among the readings it was given. */
const deep = (list: { h: number; t: number }[], h: number) => list.reduce((a, b) => (Math.abs(b.h - h) < Math.abs(a.h - h) ? b : a)).t;
export const hours = Array.from({ length: 141 }, (_, i) => 6 + i * 0.1);
export const draws = (() => { const { uniform } = random(21); return Array.from({ length: 50 }, () => readings.map(() => readings[Math.floor(uniform() * readings.length)])); })();
export const oneLine = (k: number) => hours.map((h) => deep(k < 0 ? readings : draws[k], h));
export const bagLine = (n: number) => hours.map((h) => mean(draws.slice(0, n).map((d) => deep(d, h))));
export const lineMiss = (line: number[]) => rmse(line, hours.map(warmth));

/** Real minutes until the bus comes, and what three friends guessed. */
export const bus = [12, 7, 15, 9, 20, 5, 14, 10], early = [8, 6, 10, 8, 15, 1, 11, 5], copycat = [7, 6, 9, 7, 14, 1, 10, 5], late = [18, 10, 22, 16, 25, 14, 18, 19];
export const mixMiss = (a: number[], b: number[], weight: number) => rmse(a.map((v, i) => v * (1 - weight) + b[i] * weight), bus);
export const shares = Array.from({ length: 21 }, (_, i) => i / 20);
export const bestMix = (a: number[], b: number[]) => shares.reduce((x, w) => (mixMiss(a, b, w) < mixMiss(a, b, x) ? w : x));

/** A quiz team: pick whoever helps the team's average guess the most. */
export const quizzers = [{ name: "Ana", by: early }, { name: "Budi", by: [9, 5, 11, 7, 15, 2, 10, 6] }, { name: "Caca", by: late }, { name: "Dodi", by: [11, 12, 12, 4, 25, 9, 9, 13] }, { name: "Eka", by: [16, 3, 16, 14, 14, 6, 19, 12] }];
export const teamMiss = (picks: number[]) => rmse(bus.map((_, i) => mean(picks.map((p) => quizzers[p].by[i]))), bus);
export const climbed = (() => { const picks: number[] = [], path: number[] = []; for (let k = 0; k < 6; k++) { const best = quizzers.map((_, i) => i).reduce((a, b) => (teamMiss([...picks, b]) < teamMiss([...picks, a]) ? b : a)); picks.push(best); path.push(teamMiss(picks)); } return { picks, path }; })();

/** Sweets in jars. Caca has peeked at the practice jars, but not at the new ones. */
export const practice = [42, 55, 38, 61, 47, 70, 52, 34], fresh = [45, 66, 36, 58, 50, 40];
const guess = (truth: number[], off: number[]) => truth.map((v, i) => v + off[i]);
export const captain = {
  ana: guess(practice, [5, -4, 3, 6, -5, -3, 4, -6]), budi: guess(practice, [-4, 6, -5, 2, 7, -4, -6, 4]), peek: guess(practice, [0, 0, 1, 0, 0, -1, 0, 0]), honest: guess(practice, [-14, 11, 16, -12, 9, -15, 13, -8]),
  anaNew: guess(fresh, [-5, 4, 6, -3, 4, -5]), budiNew: guess(fresh, [6, -4, -5, 4, -6, 3]), cacaNew: guess(fresh, [13, -15, 10, -12, 14, -9]),
};
/** How far the captain trusts each friend, learned on the practice jars. */
export const trusted = (caca: number[]) => solve(practice.map((_, i) => [captain.ana[i], captain.budi[i], caca[i]]), practice, 1);
const say = (w: number[], a: number[], b: number[], c: number[]) => a.map((v, i) => v * w[0] + b[i] * w[1] + c[i] * w[2]);
export const captainMiss = (caca: number[]) => { const w = trusted(caca); return { seen: rmse(say(w, captain.ana, captain.budi, caca), practice), later: rmse(say(w, captain.anaNew, captain.budiNew, captain.cacaNew), fresh) }; };

/** The depth of a lake in metres, measured with a rope at a few places. */
export const bed = (x: number) => 4.5 + 2.4 * Math.sin(x / 13) + 1.1 * Math.sin(x / 6 + 1);
const near = (a: number, b: number) => 5 * Math.exp(-((a - b) ** 2) / (2 * 12 ** 2));
export const across = Array.from({ length: 101 }, (_, i) => i);
export function lake(at: number[]) {
  const K = at.map((a, i) => at.map((b, j) => near(a, b) + (i === j ? 0.01 : 0))), part = solve2(K, at.map((x) => bed(x) - 4.5));
  return across.map((x) => { const k = at.map((a) => near(x, a)), w = solve2(K, k); return { mid: 4.5 + sum(k.map((v, i) => v * part[i])), wide: 1.645 * Math.sqrt(Math.max(0, 5 - sum(k.map((v, i) => v * w[i])))) }; });
}
function solve2(K: number[][], y: number[]) { const A = K.map((r, i) => [...r, y[i]]), n = y.length; for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } return A.map((r, i) => r[n] / r[i]); }
export const ropes = [8, 20, 34, 84], unsure = (at: number[]) => { const l = lake(at); return across.reduce((a, b) => (l[b].wide > l[a].wide ? b : a)); };
export const nextRope = unsure(ropes), moreRopes = [...ropes, nextRope];
