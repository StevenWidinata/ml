import { random, type Row } from "./knn";
import { fit } from "./models";
import { jars } from "./see";
/* Small, real calculations behind the pictures of the line, shape and part lessons. */
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;

/** Things for a trip, with how useful each one is. */
export const things = [["Water", "Air minum", 6], ["Map", "Peta", 4], ["Torch", "Senter", 1.5], ["Umbrella", "Payung", 0.8], ["Second hat", "Topi kedua", 0.5]].map(([en, id, use]) => ({ name: { en: String(en), id: String(id) }, use: +use }));
/** Lasso takes the same price off everything and stops at zero. Ridge makes everything smaller by the same share. */
export const afterPrice = (use: number, price: number) => Math.max(0, use - price), afterRidge = (use: number, penalty: number) => use / (1 + penalty);

/** The jars again, with a third friend who just says something. */
export const caca = [60, 38, 75, 52, 44, 66, 58, 49];
/** Eight other jars. This time Budi is a little closer to the truth. */
const later = [[52, 53, 55], [44, 43, 40], [67, 69, 73], [38, 37, 33], [80, 81, 84], [59, 58, 57], [73, 74, 78], [47, 46, 44]].map(([ana, budi, y]) => ({ ana, budi, y }));
/** Trust in the three friends. l1 is the price per friend, l2 punishes big trust. Everything is counted from the average. */
export function trustThree(l1: number, l2: number, next = false) {
  const rows = (next ? later : jars).map((j, i) => [j.ana, j.budi, caca[i], j.y]), mid = [0, 1, 2, 3].map((c) => mean(rows.map((r) => r[c]))), Z = rows.map((r) => r.map((v, c) => (v - mid[c]) / 16)), w = [0, 0, 0];
  for (let pass = 0; pass < 4000; pass++) for (let j = 0; j < 3; j++) {
    const pull = mean(Z.map((r) => r[j] * (r[3] - w.reduce((s, v, k) => s + (k === j ? 0 : v * r[k]), 0)))), own = mean(Z.map((r) => r[j] ** 2));
    w[j] = (Math.sign(pull) * Math.max(0, Math.abs(pull) - l1)) / (own + l2);
  }
  return w;
}

/** Two villages on a map. Which straight road between them is the widest? */
export const villages = [[14, 18, 1], [22, 40, 1], [30, 14, 1], [36, 30, 1], [12, 60, 1], [28, 56, 1], [46, 20, 1], [70, 82, 0], [84, 60, 0], [58, 76, 0], [88, 36, 0], [66, 58, 0], [80, 84, 0], [74, 44, 0]].map(([x, y, team]) => ({ x, y, team }));
export function road(turn: number) {
  const nx = Math.cos(turn), ny = Math.sin(turn), at = (v: { x: number; y: number }) => v.x * nx + v.y * ny;
  const low = Math.max(...villages.filter((v) => v.team).map(at)), high = Math.min(...villages.filter((v) => !v.team).map(at));
  return { nx, ny, low, high, wide: high - low, edge: villages.flatMap((v, i) => (Math.abs(at(v) - (v.team ? low : high)) < 0.35 ? [i] : [])) };
}
export const widest = Array.from({ length: 3600 }, (_, i) => road((i / 3600) * Math.PI)).reduce((a, b) => (b.wide > a.wide ? b : a));
/** A village with another one around it, and the bent border an SVM finds. */
export const around: Row[] = Array.from({ length: 24 }, (_, i) => { const inner = i < 9, turn = (i / (inner ? 9 : 15)) * 2 * Math.PI, r = inner ? 0.05 + (i % 3) * 0.05 : 0.36 + (i % 3) * 0.04; return { x: 0.5 + Math.cos(turn) * r, y: 0.5 + Math.sin(turn) * r, label: inner ? 1 : 0 } as Row; });
export const bent = () => fit("svm", around, { C: 10, gamma: 10 });

/** Eight cats and eight dogs in kg. */
export const pets = { cat: [3.2, 3.8, 4, 4.2, 4.4, 4.6, 5, 5.4], dog: [5, 8, 10, 13, 15, 18, 21, 26] }, STRAY = 7.5;
const variance = (v: number[]) => sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length - 1);
export const usual = { cat: mean(pets.cat), dog: mean(pets.dog) }, own = { cat: Math.sqrt(variance(pets.cat)), dog: Math.sqrt(variance(pets.dog)) }, shared = Math.sqrt((variance(pets.cat) + variance(pets.dog)) / 2);
export const hill = (x: number, middle: number, spread: number) => Math.exp(-((x - middle) ** 2) / (2 * spread ** 2)) / (spread * Math.sqrt(2 * Math.PI));
export const catness = (x: number, each: boolean) => { const c = hill(x, usual.cat, each ? own.cat : shared), d = hill(x, usual.dog, each ? own.dog : shared); return c / (c + d); };
export const petBorder = (each: boolean) => { let x = usual.cat; while (catness(x, each) > 0.5) x += 0.01; return x; };

/** Twenty-five plants: five amounts of water by five amounts of sun, and how many cm each one grew. */
export const plants = (() => { const { normal } = random(3), water = [-4, 1, 4, 2, -3], sun = [-3, -1, 0, 2, 2]; return water.map((w) => sun.map((s) => Math.round(9 + w + s + normal() * 0.7))); })();
export const plantMean = mean(plants.flat()), waterCurve = plants.map((r) => mean(r) - plantMean), sunCurve = plants[0].map((_, c) => mean(plants.map((r) => r[c])) - plantMean);
export const plantGuess = (w: number, s: number) => plantMean + waterCurve[w] + sunCurve[s];
export const plantMiss = mean(plants.flatMap((r, w) => r.map((v, s) => Math.abs(v - plantGuess(w, s)))));

/** Twelve children: height and arm span in cm, which say nearly the same thing. */
export const kids = [[118, 116], [122, 124], [125, 121], [128, 129], [131, 128], [133, 136], [136, 134], [139, 141], [142, 139], [146, 147], [149, 145], [153, 154]].map(([x, y]) => ({ x, y }));
export const kidMiddle = { x: mean(kids.map((k) => k.x)), y: mean(kids.map((k) => k.y)) };
/** Spread of the shadows on a line with this angle, as a share of all spread. */
export const shadow = (turn: number) => { const v = (f: (k: (typeof kids)[number]) => number) => mean(kids.map((k) => f(k) ** 2)), dx = (k: (typeof kids)[number]) => k.x - kidMiddle.x, dy = (k: (typeof kids)[number]) => k.y - kidMiddle.y; return v((k) => dx(k) * Math.cos(turn) + dy(k) * Math.sin(turn)) / (v(dx) + v(dy)); };
export const longest = Array.from({ length: 1800 }, (_, i) => (i / 1800) * Math.PI).reduce((a, b) => (shadow(b) > shadow(a) ? b : a));
export const onLine = (k: { x: number; y: number }, turn: number) => (k.x - kidMiddle.x) * Math.cos(turn) + (k.y - kidMiddle.y) * Math.sin(turn);

/** How much four friends like five snacks, from 0 to 10. */
export const friends = ["Ana", "Budi", "Caca", "Dodi"], snacks = [["Donut", "Donat"], ["Candy", "Permen"], ["Chips", "Keripik"], ["Nuts", "Kacang"], ["Popcorn", "Popcorn"]].map(([en, id]) => ({ en, id })), likes = [[9, 8, 1, 2, 5], [2, 1, 9, 8, 6], [7, 8, 2, 1, 4], [5, 5, 6, 5, 6]];
/** Singular value decomposition, one pair of lists at a time. */
export const pairs = (() => {
  let rest = likes.map((r) => [...r]);
  return [0, 1, 2].map((p) => {
    let v = snacks.map((_, j) => (p === 1 ? (j < 2 ? 1 : -1) : 1 + j * 0.1)), u: number[] = [];
    for (let i = 0; i < 300; i++) { u = rest.map((r) => sum(r.map((x, j) => x * v[j]))); const a = Math.hypot(...u); u = u.map((x) => x / a); v = v.map((_, j) => sum(rest.map((r, i) => r[j] * u[i]))); const b = Math.hypot(...v); v = v.map((x) => x / b); }
    const size = sum(rest.map((r, i) => sum(r.map((x, j) => x * u[i] * v[j])))), half = Math.sqrt(size);
    rest = rest.map((r, i) => r.map((x, j) => x - size * u[i] * v[j]));
    return { friend: u.map((x) => x * half), snack: v.map((x) => x * half) };
  });
})();
export const rebuilt = (count: number) => likes.map((r, i) => r.map((_, j) => sum(pairs.slice(0, count).map((p) => p.friend[i] * p.snack[j]))));
export const tableMiss = (count: number) => { const t = rebuilt(count); return mean(likes.flatMap((r, i) => r.map((v, j) => Math.abs(v - t[i][j])))); };

/** Five smoothies, in spoons of banana, mango, spinach and cucumber. */
export const fruit = [["banana", "pisang"], ["mango", "mangga"], ["spinach", "bayam"], ["cucumber", "timun"]].map(([en, id]) => ({ en, id })), glasses = [[6, 4, 0, 0], [5, 3, 1, 1], [3, 2, 3, 2], [1, 1, 5, 3], [0, 0, 6, 4]];
/** Two jugs that only ever get added, by the multiplicative rules of Lee and Seung. A full jug has 10 spoons. */
export const jugs = (() => {
  let W = [[1, 0.1], [0.9, 0.2], [0.5, 0.5], [0.2, 0.9], [0.1, 1]], H = [[4, 4, 1, 1], [1, 1, 4, 4]];
  const cross = (A: number[][], B: number[][]) => A.map((r) => B[0].map((_, j) => sum(r.map((v, k) => v * B[k][j])))), turn = (A: number[][]) => A[0].map((_, j) => A.map((r) => r[j]));
  for (let i = 0; i < 3000; i++) {
    let up = cross(turn(W), glasses), down = cross(cross(turn(W), W), H); H = H.map((r, a) => r.map((v, b) => (v * up[a][b]) / (down[a][b] + 1e-12)));
    up = cross(glasses, turn(H)); down = cross(W, cross(H, turn(H))); W = W.map((r, a) => r.map((v, b) => (v * up[a][b]) / (down[a][b] + 1e-12)));
  }
  const size = H.map((r) => sum(r) / 10);
  return { mix: H.map((r, k) => r.map((v) => v / size[k])), share: W.map((r) => r.map((v, k) => v * size[k])) };
})();
export const poured = jugs.share.map((s) => fruit.map((_, j) => s[0] * jugs.mix[0][j] + s[1] * jugs.mix[1][j]));
export const spoonMiss = mean(glasses.flatMap((g, i) => g.map((v, j) => Math.abs(v - poured[i][j]))));
