import { expect, it } from "vitest";
import { makeRows } from "../lib/sim/knn";
import { mlpScores, network } from "../lib/sim/mlp";
import { score } from "../lib/sim/models";

it("the gradient matches a finite difference", () => {
  const rows = makeRows("moons", 0.2, 3, 40), net = network(6, 2), g = structuredClone(net.gradient(rows).g);
  net.layers.forEach((layer, l) => {
    for (const [values, exact] of [[layer.w, g[l].w], [layer.b, g[l].b]] as const) for (let j = 0; j < values.length; j += 3) {
      const keep = values[j], h = 1e-6;
      values[j] = keep + h; const up = net.gradient(rows).loss;
      values[j] = keep - h; const down = net.gradient(rows).loss;
      values[j] = keep;
      expect((up - down) / (2 * h)).toBeCloseTo(exact[j], 5);
    }
  });
});
it("learns the rings, which no straight line can", () => {
  const rows = makeRows("rings", 0.1, 5);
  expect(score("mlp", rows, { epochs: 200, width: 16, rate: 0.01 }).cv).toBeGreaterThan(0.95);
});
it("overfits when it trains long on noise", () => {
  const rows = makeRows("moons", 0.36, 19), t0 = performance.now();
  const run = mlpScores(rows, { width: 16, rate: 0.01, decay: 0 });
  const s = [5, 10, 30, 100, 300, 600].map(run);
  expect(s[2]).toEqual(score("mlp", rows, { epochs: 30, width: 16, rate: 0.01 })); // continuing equals starting again
  console.log(s.map((x) => `${x.train.toFixed(3)}/${x.cv.toFixed(3)}`).join(" "), Math.round(performance.now() - t0), "ms");
  expect(s.at(-1)!.train).toBeGreaterThan(s[1].train);
});
