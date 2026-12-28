import { expect, it } from "vitest";
import reference from "../research/knn/reference.json";
import { curve, makeRows, predict, type Metric, type Row, type Weights } from "../lib/sim/knn";

const rows = reference.X.map(([x, y], i) => ({ x, y, label: reference.y[i] }) as Row);

it("gives the same probabilities as scikit-learn", () => {
  expect(reference.cases.length).toBe(32);
  for (const c of reference.cases) {
    const options = { k: c.k, xScale: c.xScale, weights: c.weights as Weights, metric: c.metric as Metric };
    reference.Q.forEach(([x, y], i) => expect(predict(rows, x, y, options)).toBeCloseTo(c.p[i], 9));
  }
});

it("scores k=1 perfectly on its own training rows but not in cross-validation", () => {
  const { train, cv } = curve(makeRows("moons", 0.22, 11), { weights: "uniform", metric: "euclidean" }, 20);
  expect(train[0]).toBe(1);
  expect(cv[0]).toBeLessThan(0.97);
});
