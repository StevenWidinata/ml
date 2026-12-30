import { crowd, OWN, peeks, remember, riddle, SHARED, talk, townMap, worlds } from "./table-nets";
/* What the pictures of the networks for tables show. All computed with the same code as their simulators. */
export const STAIRS = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => ({ a, b, light: a ^ b, sum: a + b, both: Math.max(0, a + b - 1), out: a + b - 2 * Math.max(0, a + b - 1) }));
/** The same small network, learning its two last weights by nudges from a bad start. */
export const nudges = (() => { let u = 0.1, v = 0.4; const out = [{ u, v, off: 0 }]; for (let i = 0; i < 40; i++) { let gu = 0, gv = 0, off = 0; for (const s of STAIRS) { const miss = u * s.sum + v * s.both - s.light; gu += miss * s.sum; gv += miss * s.both; off += miss * miss; } out[i].off = Math.sqrt(off / 4); u -= 0.2 * gu; v -= 0.2 * gv; out.push({ u, v, off: 0 }); } return out.slice(0, 40); })();
export const townSteps = [townMap(0, 2), townMap(20, 2), townMap(160, 2)], rareTown = townMap(160, 2, 7);
export const choir = crowd(8, 5), solo = crowd(1, 5), books = { apart: 8 * SHARED, shared: SHARED + 8 * OWN };
export const bath = talk(4, true, 160, 1), deaf = talk(4, false, 160, 1);
export const WORLDS = worlds(12, 4), few = riddle(3, 2), more = riddle(16, 2), tried = remember(WORLDS, few.rows).trust;
const seen = worlds(3000);
const map = (rows: typeof few.rows) => { const { chance } = remember(seen, rows); return Array.from({ length: 400 }, (_, i) => chance(-1 + ((i % 20) + 0.5) / 10, 1 - (Math.floor(i / 20) + 0.5) / 10) - 0.5); };
export const mapFew = map(few.rows), mapMore = map(more.rows);
export const quiz = peeks(3, 4, 1), quizScores = [1, 2, 3].map((n) => peeks(n, 4, 1).score);
