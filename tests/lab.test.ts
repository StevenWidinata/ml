import { expect, it } from "vitest";
import { code, recipes } from "../content/lab/text";
import { bestStep, compare, grids, isSetup, luck, mean, type Kind } from "../lib/lab";

it.each(Object.keys(grids) as Kind[])("%s has every combination, with full results", (kind) => {
  const { grid, runs, steps } = grids[kind];
  expect(Object.keys(runs)).toHaveLength(Object.values(grid).reduce((n, v) => n * v.length, 1));
  for (const r of Object.values(runs)) for (const part of [r.cv, r.new, r.full, r.cvAvg, r.newAvg]) {
    expect(part).toHaveLength(5);
    for (const row of part) { expect(row).toHaveLength(steps.length); for (const v of row) expect(v > 0.35 && v < 1).toBe(true); }
  }
});
it.each(Object.keys(grids) as Kind[])("%s: the exact luck curve matches random draws", (kind) => {
  const { tries, local } = luck(kind), keys = Object.keys(grids[kind].runs);
  let state = 7;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  const draw = (n: number) => mean(Array.from({ length: 6000 }, (_, i) => {
    const pool = [...keys];
    for (let j = 0; j < n; j++) { const k = j + Math.floor(next() * (pool.length - j)); [pool[j], pool[k]] = [pool[k], pool[j]]; }
    return Math.max(...pool.slice(0, n).map((k) => Math.max(...grids[kind].runs[k].cv[i % 5])));
  }));
  expect(draw(4) - draw(1)).toBeCloseTo(local[tries.indexOf(4)], 3);
});
it("compares by seed and guards stored data", () => {
  const a = { kind: "boosting", key: "0.02|4|0.6", at: bestStep("boosting", "0.02|4|0.6") } as const, b = { kind: "boosting", key: "0.05|31|1", at: 8 } as const;
  expect(compare(a, b)).toMatchObject({ wins: 5, real: true });
  expect(compare(b, a).gap).toBeCloseTo(-compare(a, b).gap, 12);
  expect(isSetup(b)).toBe(true);
  for (const bad of [null, {}, { ...b, at: 99 }, { ...b, key: "x" }, { ...b, kind: "toString" }]) expect(isSetup(bad)).toBe(false);
  expect(recipes.length).toBeGreaterThan(2);
  expect(code("network", { rate: 0.001, batch: 64, dropout: 0, width: 32 }, 5, 2)).not.toContain("undefined");
});
