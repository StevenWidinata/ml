import { expect, it } from "vitest";
import reference from "../research/cases/score_reference.json";
import { readSubmission, score, type MetricName } from "../lib/score";

it.each(reference.map((r) => [r.metric, r] as const))("%s matches scikit-learn", (metric, r) => {
  expect(score(metric as MetricName, r.y, r.p)).toBeCloseTo(r.score, 9);
});
it("scores ranked lists", () => {
  expect(score("map10", ["a b", "c"], ["a x b", "x c"])).toBeCloseTo((((1 + 2 / 3) / 2) + 0.5) / 2, 9);
  expect(score("map10", ["a"], ["a a a"])).toBe(1);
});
it("explains what is wrong with a file", () => {
  const read = (csv: string) => readSubmission(csv, "id", "y", [1, 2], false);
  expect(read("id,y\n2,0.5\n1,0.1\n")).toEqual({ guess: [0.1, 0.5] });
  expect(read('\uFEFF"y","id"\r\n0.5,2\r\n0.1,1\r\n')).toEqual({ guess: [0.1, 0.5] });
  expect(read("")).toMatchObject({ code: "empty" });
  expect(read("id,target\n1,0\n2,0")).toMatchObject({ code: "header" });
  expect(read("id,y\n1,0")).toMatchObject({ code: "rows" });
  expect(read("id,y\n1,0\n3,0")).toMatchObject({ code: "unknown", detail: "3" });
  expect(read("id,y\n1,0\n1,0")).toMatchObject({ code: "twice" });
  for (const bad of ["", "nan", "Infinity", "x"]) expect(read(`id,y\n1,0\n2,${bad}`)).toMatchObject({ code: "value" });
});
