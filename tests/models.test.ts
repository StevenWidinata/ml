import { expect, it } from "vitest";
import reference from "../research/lessons/reference.json";
import { fitCurve, gaussianProcess, type CurveKind } from "../lib/sim/curves";
import { makeRows, type Row } from "../lib/sim/knn";
import { climb, fit, members, score, svm, type Kind, type Params } from "../lib/sim/models";

const rows = reference.X.map(([x, y], i) => ({ x, y, label: reference.y[i] }) as Row);
const points = reference.x.map((x, i) => ({ x, y: reference.t[i] }));

it.each(reference.two.map((c, i) => [`${c.kind} ${i}`, c] as const))("%s matches scikit-learn", (_, c) => {
  const f = fit(c.kind as Kind, rows, c.params as Params);
  reference.Q.forEach(([x, y], i) => expect(f(x, y)).toBeCloseTo(c.p[i], 5));
});
it.each(reference.svm.map((c) => [`C=${c.C} gamma=${c.gamma}`, c] as const))("svm %s matches scikit-learn", (_, c) => {
  const { decide } = svm(rows, c.C, c.gamma);
  reference.Q.forEach(([x, y], i) => expect(decide(x, y)).toBeCloseTo(c.d[i], 2));
});
it.each(reference.one.map((c) => [`${c.kind} ${c.value}`, c] as const))("curve %s matches scikit-learn", (_, c) => {
  const f = fitCurve(c.kind as CurveKind, points, c.value);
  reference.q.forEach((x, i) => expect(f.at(x)).toBeCloseTo(c.p[i], 4));
});
it("gaussian process matches scikit-learn, including its uncertainty", () => {
  const f = gaussianProcess(points, reference.gp.width, reference.gp.noise);
  reference.q.forEach((x, i) => {
    expect(f.at(x)).toBeCloseTo(reference.gp.p[i], 6);
    expect(f.spread!(x)).toBeCloseTo(reference.gp.s[i], 6);
  });
});
it("ensembles behave as the lessons say", () => {
  const data = makeRows("moons", 0.22, 19);
  for (const kind of ["bagging", "random-forest", "extra-trees"] as const) expect(score(kind, data, { trees: 40 }).cv).toBeGreaterThan(0.8);
  expect(climb(data, 6).reduce((a, b) => a + b)).toBe(6);
  expect(climb(data, 6).length).toBe(members.length);
  for (const [kind, p] of [["blend", { weight: 0.3 }], ["vote", { soft: 1 }], ["stack", { C: 0.1 }]] as const) expect(score(kind, data, p).cv).toBeGreaterThan(0.8);
});
