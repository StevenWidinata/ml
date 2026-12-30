import { factorise, forecast, makeSeries, qLearn, rankScores, rmse } from "./signals";
/* Small, real calculations behind the pictures of the time and table lessons. */
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** An ice cream stall: two weeks sold, Monday first. */
export const cones = [21, 19, 24, 28, 37, 52, 44, 23, 20, 26, 31, 39, 55, 47];
export const today = 11, yesterday = cones[today - 1], lastWeek = cones[today - 7], weekMean = mean(cones.slice(today - 7, today));

/** Umbrellas sold in twenty days. On day 8 a school class came by, from day 13 the rains began. */
export const umbrellas = [10, 11, 9, 10, 12, 10, 9, 24, 10, 11, 10, 9, 17, 18, 19, 18, 20, 19, 18, 19];
export const smooth = (alpha: number) => { let level = umbrellas[0]; return umbrellas.map((v) => (level = alpha * v + (1 - alpha) * level)); };
/** How much each earlier day still counts. */
export const memory = (alpha: number) => Array.from({ length: 10 }, (_, i) => alpha * (1 - alpha) ** i);

/** A swing: every push fades a little. The next height follows from the last two. */
export const swing = (() => { const v = [0, 60]; for (let i = 2; i < 26; i++) v.push(1.55 * v[i - 1] - 0.88 * v[i - 2]); return v; })();
/** Learns the rule from the first `n` heights with `p` steps of memory, then goes on by itself. */
export const goOn = (n: number, p: number) => forecast(swing.slice(0, n), swing.length - n, "arima", p);
export const swingMiss = (n: number, p: number) => rmse(goOn(n, p), swing.slice(n));

/** Shop sales that turn halfway, pulled apart into a line and a week. */
export const shop = makeSeries(2, 2, true), shopPast = shop.slice(0, 84);
export const bent = (bends: number) => forecast(shopPast, 28, "prophet", bends);
export const shopMiss = (bends: number) => rmse(bent(bends), shop.slice(84));
export const weekly = (() => { const s = shopPast.map((v, t) => v - mean(shopPast.slice(Math.max(0, Math.min(77, t - 3)), Math.max(7, Math.min(84, t + 4))))); return Array.from({ length: 7 }, (_, d) => mean(s.filter((_, t) => t % 7 === d))); })();
export const without = shopPast.map((v, t) => v - weekly[t % 7]);

/** The same three good books at different places of a list of six. */
export const lists = [[1, 0, 1, 0, 0, 1], [1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1]].map((l) => l.map(Boolean));
export const listScore = (i: number) => rankScores(lists[i], 3).ndcg;

/** Stars from five children for four films. `null` is a film nobody rated yet. */
export const stars: (number | null)[][] = [[5, 5, 1, null], [4, 5, 2, 1], [1, 1, 5, 5], [2, null, 4, 5], [5, 4, null, 1]];
export const filled = factorise(stars, 1, 400, 3);
/** One hidden number per child and per film, read back from the filled table. */
export const tastes = (() => { const all = stars.flat().filter((v): v is number => v !== null), m = mean(all), row = filled.map((r) => r[0] - m), base = filled[0].map((v) => v - m); const size = Math.sqrt(Math.abs(base[0])); return { mean: m, film: base.map((v) => (v / base[0]) * size * Math.sign(base[0])), child: row.map((v) => (v / base[0]) * size) }; })();

/** Who plays with whom. Two children wear a badge: football (0) or chess (1). */
export const pals: [number, number][] = [[0, 1], [0, 2], [1, 2], [2, 3], [1, 3], [3, 4], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7]];
export const badge = [0, null, null, null, null, null, null, 1] as (number | null)[];
/** Share of chess after each round, `null` when nothing has arrived. */
export const spread = (() => {
  let now = [...badge] as (number | null)[]; const out = [now];
  for (let r = 0; r < 4; r++) { const old = now; now = old.map((v, i) => { if (badge[i] !== null) return badge[i]; const near = pals.flatMap(([a, b]) => (a === i ? [old[b]] : b === i ? [old[a]] : [])).filter((x): x is number => x !== null); return near.length ? mean(near) : v; }); out.push(now); }
  return out;
})();
export const learned = (games: number) => qLearn(games, 0.2, 1);
