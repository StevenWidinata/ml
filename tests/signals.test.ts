import { expect, it } from "vitest";
import ref from "../research/lessons/signals_reference.json";
import { factorise, filter, flow, forecast, makeSeries, overlap, qLearn, rankScores, rmse, suppress, tfidf } from "../lib/sim/signals";

it("weighs words and characters like scikit-learn", () => {
  for (const by of ["words", "characters"] as const)
    tfidf(ref.texts, by).forEach((row, i) => {
      const want = ref[by][i] as unknown as Record<string, number>;
      expect(row.map((p) => p.piece).sort()).toEqual(Object.keys(want).sort());
      for (const p of row) expect(p.weight).toBeCloseTo(want[p.piece], 5);
    });
});
it("filters a picture like SciPy", () => expect(filter(ref.filter.picture, 6, ref.filter.kernel)).toEqual(ref.filter.result));
it("scores a ranking like scikit-learn", () => {
  const s = rankScores([false, true, true, false, false, true, false, false, false, false], 3);
  expect(s.ndcg).toBeCloseTo(ref.ndcg, 6);
  expect(s.ap).toBeCloseTo((1 / 2 + 2 / 3 + 3 / 6) / 3, 9);
  expect(s.first).toBe(0.5);
});
it("measures overlap and removes duplicate boxes", () => {
  const a = { x: 0, y: 0, w: 10, h: 10, score: 0.9 }, b = { x: 5, y: 0, w: 10, h: 10, score: 0.8 }, c = { x: 40, y: 40, w: 5, h: 5, score: 0.3 };
  expect(overlap(a, b)).toBeCloseTo(1 / 3, 9);
  expect(suppress([b, a, c], 0.2, 0.3)).toEqual([1, 2]);
  expect(suppress([b, a, c], 0.5, 0.5)).toEqual([1, 0]);
});
it("forecasts a clean weekly series almost exactly", () => {
  const all = makeSeries(1, 0, false), past = all.slice(0, 84), future = all.slice(84);
  expect(rmse(forecast(past, 28, "arima", 14), future)).toBeLessThan(0.5);
  expect(rmse(forecast(past, 28, "prophet", 3), future)).toBeLessThan(1);
  expect(rmse(forecast(past, 28, "lags", 28), future)).toBeLessThan(3);
  expect(rmse(forecast(past, 28, "smoothing", 0.3), future)).toBeLessThan(8); // no trend in this one, so it lags behind
});
it("fills gaps in a table made from two tastes", () => {
  const full = Array.from({ length: 8 }, (_, u) => Array.from({ length: 6 }, (_, i) => ((u < 4) === (i < 3) ? 5 : 1)));
  const holes = full.map((r, u) => r.map((v, i) => ((u * 6 + i) % 5 === 2 ? null : v))), guess = factorise(holes, 2, 200, 1);
  full.forEach((r, u) => r.forEach((v, i) => expect(Math.abs(guess[u][i] - v)).toBeLessThan(0.6)));
});
it("spreads labels one link per round", () => {
  const rounds = flow(4, [[0, 1], [1, 2]], [0, null, null, null], 2, 2);
  expect(rounds[1]).toEqual([[1, 0], [1, 0], [0, 0], [0, 0]]);
  expect(rounds[2][2]).toEqual([1, 0]);
});
it("learns a way through the maze", () => {
  expect(qLearn(400, 0.2, 1).reached).toBe(true);
  expect(qLearn(1, 0.2, 1).reached).toBe(false);
});
