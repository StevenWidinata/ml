import { dbscan, kMeans, lof, type P } from "./cluster";
import { random } from "./knn";
import { hangIn, layOut, makeRows, nearestTo, pieces, strings } from "./web";
/* Small, real calculations behind the pictures of the group, map and odd-one-out lessons. */
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length, gap = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cloud = (seed: number, list: [number, number, number, number][]) => { const { normal, uniform } = random(seed); for (let i = 0; i < 8; i++) uniform(); return list.flatMap(([x, y, n, spread]) => Array.from({ length: n }, (): P => [x + normal() * spread, y + normal() * spread])); };

/** Children in a park, in metres, and three ice cream carts. */
export const park = cloud(4, [[25, 25, 9, 5], [75, 30, 8, 5], [48, 75, 8, 5]]);
export const cartRounds = kMeans(park, [[40, 12], [60, 14], [52, 36]]), badRounds = kMeans(park, [[20, 20], [32, 30], [62, 56]]);
export const walk = (s: { centres: P[]; labels: number[] }) => mean(park.map((p, i) => gap(p, s.centres[s.labels[i]])));

/** Eight villages on a map, in km. The two nearest groups are joined again and again, by average distance. */
export const hamlets: P[] = [[16, 22], [24, 28], [20, 46], [58, 18], [68, 24], [82, 66], [74, 76], [90, 80]];
export const joins = (() => {
  let groups = hamlets.map((_, i) => ({ id: i, of: [i] })), next = hamlets.length;
  const out: { a: number; b: number; id: number; of: number[]; km: number }[] = [];
  while (groups.length > 1) {
    let best = { km: Infinity, i: 0, j: 0 };
    groups.forEach((g, i) => groups.slice(0, i).forEach((h, j) => { const km = mean(g.of.flatMap((a) => h.of.map((b) => gap(hamlets[a], hamlets[b])))); if (km < best.km) best = { km, i, j }; }));
    const a = groups[best.i], b = groups[best.j], id = next++;
    out.push({ a: a.id, b: b.id, id, of: [...a.of, ...b.of], km: best.km });
    groups = [...groups.filter((g) => g !== a && g !== b), { id, of: [...a.of, ...b.of] }];
  }
  return out;
})();
export function groupsAfter(count: number) { const at = hamlets.map((_, i) => i); joins.slice(0, count).forEach((j) => j.of.forEach((v) => (at[v] = j.id))); return at; }

/** Children in the yard: a bent line, a bunch, and three who stand alone. */
export const yard: P[] = [...Array.from({ length: 20 }, (_, i): P => { const a = Math.PI * (0.05 + (i / 19) * 0.9); return [36 - Math.cos(a) * 26 + (i % 3) - 1, 62 - Math.sin(a) * 40 + ((i * 7) % 4) - 2]; }), ...cloud(9, [[82, 72, 10, 4]]), [36, 58], [90, 20], [44, 92]];
export const REACH = 11, HANDS = 3, LONG = 34;
export const yardGroups = (reach: number) => dbscan(yard, reach, HANDS + 1);
export const inReach = (i: number, reach: number) => yard.flatMap((p, j) => (j !== i && gap(p, yard[i]) <= reach ? [j] : []));

/** Two tight groups close together, and a loose one. */
export const mixed: P[] = cloud(6, [[14, 22, 9, 2.4], [40, 22, 9, 2.4], [74, 72, 12, 8]]), mixedTruth = mixed.map((_, i) => (i < 9 ? 0 : i < 18 ? 1 : 2));
export const mixedGroups = (reach: number) => dbscan(mixed, reach, 4);
/** From which reach to which reach each group stands on its own, with at least two thirds of its members. */
export const lives = (() => {
  const reaches = Array.from({ length: 150 }, (_, i) => 1 + i * 0.4), sets = [[0], [1], [2], [0, 1]];
  return sets.map((set) => { const on = reaches.filter((r) => { const l = mixedGroups(r), own = mixed.flatMap((_, i) => (set.includes(mixedTruth[i]) ? [l[i]] : [])), other = mixed.flatMap((_, i) => (set.includes(mixedTruth[i]) ? [] : [l[i]])); return new Set(own.filter((v) => v >= 0)).size === 1 && own.filter((v) => v >= 0).length >= own.length * 0.66 && !other.includes(own.find((v) => v >= 0)!); }); return { from: Math.min(...on), to: Math.max(...on) }; });
})();

/** Mangoes on the ground in metres. A narrow tree and a wide one, and hills that learn where they stand. */
export const mangoes = [3.2, 3.7, 4, 4.3, 4.5, 4.9, 5.4, 6.8, 8.1, 9.2, 10.4, 11.1, 11.9, 12.6, 13.3, 14.2, 15.1, 16.6, 18];
export type Hill = { share: number; at: number; wide: number };
export const height = (h: Hill, x: number) => (h.share * Math.exp(-((x - h.at) ** 2) / (2 * h.wide ** 2))) / (h.wide * Math.sqrt(2 * Math.PI));
export const leftShare = (hills: Hill[], x: number) => height(hills[0], x) / (height(hills[0], x) + height(hills[1], x));
export function hillsAfter(rounds: number): Hill[] {
  let hills: Hill[] = [{ share: 0.5, at: 7, wide: 3 }, { share: 0.5, at: 14, wide: 3 }];
  for (let r = 0; r < rounds; r++) {
    const own = mangoes.map((x) => leftShare(hills, x));
    hills = [own, own.map((v) => 1 - v)].map((w) => { const all = sum(w), at = sum(w.map((v, i) => v * mangoes[i])) / all; return { share: all / mangoes.length, at, wide: Math.sqrt(sum(w.map((v, i) => v * (mangoes[i] - at) ** 2)) / all) }; });
  }
  return hills;
}

/** Twenty-one pupils who like different things. The third group is far more different than the first two are from each other. */
export const pupils = (() => { const { normal, uniform } = random(11); for (let i = 0; i < 8; i++) uniform(); return [[0, 0, 0, 0], [6, 0, 0, 0], [0, 30, 30, 0]].flatMap((m, group) => Array.from({ length: 7 }, () => ({ x: m.map((v) => v + normal()), group }))); })();
const middleOf = (list: number[][]) => list[0].map((_, d) => mean(list.map((r) => r[d]))), far = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
export const realGaps = (() => { const m = [0, 1, 2].map((g) => middleOf(pupils.filter((p) => p.group === g).map((p) => p.x))); return [far(m[0], m[1]), far(m[0], m[2])]; })();
/** t-SNE by the book, small: perplexity 5, gradient steps with momentum. */
export function seats(rounds: number): P[] {
  const n = pupils.length, D = pupils.map((a) => pupils.map((b) => far(a.x, b.x) ** 2));
  const near = D.map((row, i) => {
    let low = 0, high = Infinity, b = 1, p: number[] = [];
    for (let t = 0; t < 60; t++) {
      p = row.map((d, j) => (j === i ? 0 : Math.exp(-d * b))); const all = sum(p) || 1e-12; p = p.map((v) => v / all);
      const spread = 2 ** -sum(p.map((v) => (v > 1e-12 ? v * Math.log2(v) : 0)));
      if (Math.abs(spread - 5) < 1e-4) break;
      if (spread > 5) { low = b; b = high === Infinity ? b * 2 : (b + high) / 2; } else { high = b; b = (b + low) / 2; }
    }
    return p;
  });
  const Q = near.map((r, i) => r.map((v, j) => Math.max(1e-12, (v + near[j][i]) / (2 * n)))), { normal } = random(5), y = pupils.map(() => [normal() * 1.2, normal() * 1.2]), speed = y.map(() => [0, 0]);
  for (let r = 0; r < rounds; r++) {
    const w = y.map((a, i) => y.map((b, j) => (i === j ? 0 : 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)))), all = sum(w.flat()), early = r < 60 ? 4 : 1;
    y.forEach((a, i) => { for (const d of [0, 1]) { let g = 0; for (let j = 0; j < n; j++) g += 4 * (early * Q[i][j] - w[i][j] / all) * w[i][j] * (a[d] - y[j][d]); speed[i][d] = (r < 60 ? 0.5 : 0.8) * speed[i][d] - 6 * g; } });
    y.forEach((a, i) => { a[0] += speed[i][0]; a[1] += speed[i][1]; });
  }
  return y.map((p) => [p[0], p[1]]);
}
export const mapGaps = (map: P[]) => { const m = [0, 1, 2].map((g) => middleOf(map.filter((_, i) => pupils[i].group === g))); return [far(m[0], m[1]), far(m[0], m[2])]; };

/** Eighteen children tied to their most similar friends with strings. */
export const tied = makeRows(6, 3), STRINGS = 3;
export const net = (k: number) => { const links = strings(tied, k); return { links, map: layOut(tied.length, links), pieces: pieces(tied.length, links) }; };
export const loose = layOut(tied.length, [], 1);
export const newChild = makeRows(1, 3, true)[1], newFriends = nearestTo(newChild.x, tied, STRINGS), newPlace = (map: P[]) => hangIn(newChild.x, tied, map, STRINGS);

/** Sixteen sheep in a field, the last one far off. Fences at random places, until a sheep stands alone. */
export const sheep: P[] = [...cloud(3, [[36, 56, 15, 11]]), [86, 16]], STRAY = 15, MIDDLE = sheep.slice(0, 15).reduce((b, p, i) => (gap(p, [36, 56]) < gap(sheep[b], [36, 56]) ? i : b), 0);
export type Fence = { up: boolean; at: number; box: number[] };
export function fencesFor(who: number, seed: number): Fence[] {
  const { uniform } = random(seed), out: Fence[] = [];
  for (let i = 0; i < 8; i++) uniform();
  let left = sheep.map((_, i) => i), box = [0, 0, 100, 100];
  while (left.length > 1 && out.length < 40) {
    const axis = uniform() < 0.5 ? 0 : 1, v = left.map((i) => sheep[i][axis]), at = Math.min(...v) + uniform() * (Math.max(...v) - Math.min(...v)), below = sheep[who][axis] <= at;
    out.push({ up: axis === 0, at, box: [...box] });
    box = box.map((b, k) => (k === axis && !below ? at : k === axis + 2 && below ? at : b));
    left = left.filter((i) => sheep[i][axis] <= at === below);
  }
  return out;
}
export const usualFences = (who: number, games = 200) => mean(Array.from({ length: games }, (_, s) => fencesFor(who, s * 31 + 1).length));

/** Houses in metres: a crowded town, one house just outside it, and a wide village. */
export const homes: P[] = [[14, 20], [22, 18], [30, 21], [15, 28], [23, 27], [31, 29], [13, 36], [22, 36], [30, 37], [54, 44], [62, 78], [86, 60], [92, 90], [70, 104], [104, 74], [116, 100], [90, 116], [118, 56]], LONELY = 9, ASKED = 4;
export const homeGap = (i: number) => mean(homes.map((h, j) => (j === i ? Infinity : gap(h, homes[i]))).sort((a, b) => a - b).slice(0, ASKED));
export const oddness = lof(homes, ASKED), VILLAGER = 13;
export const neighboursOf = (i: number) => homes.map((h, j) => ({ j, d: gap(h, homes[i]) })).filter((h) => h.j !== i).sort((a, b) => a.d - b.d).slice(0, ASKED).map((h) => h.j);
