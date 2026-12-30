/* The small, real calculations behind the "See it" pictures. The texts take their numbers from here, so they cannot drift apart. */
export type Pt = { x: number; y: number };

/** Iced tea: temperature at noon, and cups sold that day. */
export const tea: Pt[] = [[22, 17], [23, 26], [24, 21], [26, 33], [27, 27], [28, 38], [30, 37], [31, 48], [32, 42], [34, 52]].map(([x, y]) => ({ x, y }));
export function bestLine(points: Pt[]) {
  const mx = points.reduce((s, p) => s + p.x, 0) / points.length, my = points.reduce((s, p) => s + p.y, 0) / points.length;
  const slope = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  return { slope, at: (x: number) => my + slope * (x - mx) };
}
export const meanMiss = (points: Pt[], at: (x: number) => number) => points.reduce((s, p) => s + Math.abs(p.y - at(p.x)), 0) / points.length;

/** Penalty kicks: metres from the goal, and whether the ball went in. */
export const kicks: Pt[] = [[3, 1], [4, 1], [5, 1], [6, 1], [7, 0], [8, 1], [9, 1], [10, 0], [11, 1], [12, 0], [13, 1], [14, 0], [15, 0], [16, 0], [18, 0], [20, 0]].map(([x, y]) => ({ x, y }));
/** Logistic regression without a penalty, by Newton's method. */
export function bestS(points: Pt[]) {
  let a = 0, b = 0;
  const mx = points.reduce((s, p) => s + p.x, 0) / points.length;
  for (let step = 0; step < 30; step++) {
    let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0;
    for (const { x, y } of points) {
      const u = x - mx, p = 1 / (1 + Math.exp(-(a + b * u))), w = p * (1 - p);
      ga += y - p; gb += (y - p) * u; haa += w; hab += w * u; hbb += w * u * u;
    }
    const det = haa * hbb - hab * hab;
    a += (hbb * ga - hab * gb) / det;
    b += (haa * gb - hab * ga) / det;
  }
  return { at: (x: number) => 1 / (1 + Math.exp(-(a + b * (x - mx)))), even: mx - a / b };
}

/** Sweets in a jar: what Ana said, what Budi said, and the true count. They sit together, so they say nearly the same. */
export const jars = [[41, 40, 44], [55, 56, 51], [62, 61, 66], [70, 71, 67], [48, 48, 49], [83, 82, 86], [35, 36, 32], [76, 76, 75]].map(([ana, budi, y]) => ({ ana, budi, y }));
/** Weights for the two guesses. Both have the same scale, so no intercept is needed for the picture. */
export function trust(penalty: number) {
  let aa = penalty, bb = penalty, ab = 0, ay = 0, by = 0;
  for (const { ana, budi, y } of jars) { aa += ana * ana; bb += budi * budi; ab += ana * budi; ay += ana * y; by += budi * y; }
  const det = aa * bb - ab * ab;
  return { ana: (bb * ay - ab * by) / det, budi: (aa * by - ab * ay) / det };
}

/** Houses on a map, 0 to 100 both ways. Team 1 is purple, team 0 is teal. */
export const houses = [[12, 20, 1], [22, 10, 1], [18, 38, 1], [30, 20, 1], [42, 12, 1], [46, 28, 1], [30, 52, 1], [44, 56, 1], [14, 62, 1], [32, 36, 0], [58, 62, 0], [70, 50, 0], [66, 74, 0], [82, 64, 0], [54, 84, 0], [78, 86, 0], [90, 46, 0], [72, 30, 0], [40, 76, 0], [88, 22, 0], [62, 14, 0]].map(([x, y, team]) => ({ x, y, team }));
export const newHouse = { x: 42, y: 42 };
export function nearest(k: number) {
  return houses.map((h, i) => ({ ...h, i, d: Math.hypot(h.x - newHouse.x, h.y - newHouse.y) })).sort((a, b) => a.d - b.d).slice(0, k);
}
export const purple = (k: number) => nearest(k).filter((h) => h.team).length;

/** Ten old notes from each writer: in how many a word appears. */
export const words = { haha: { dina: 8, raka: 2 }, ok: { dina: 3, raka: 6 } };
/** How sure we are that Dina wrote a note with these words. */
export function sureDina(clues: (keyof typeof words)[]) {
  const score = (who: "dina" | "raka") => clues.reduce((p, w) => p * (words[w][who] / 10), 1);
  return { dina: score("dina"), raka: score("raka"), share: score("dina") / (score("dina") + score("raka")) };
}
