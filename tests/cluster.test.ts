import { expect, it } from "vitest";
import ref from "../research/lessons/cluster_reference.json";
import { score } from "../lib/score";
import { dbscan, hdbscan, hierarchical, inertia, isolationForest, kMeans, lof, mixture, bestKMeans, type Linkage, type P } from "../lib/sim/cluster";

const A = ref.A as P[], B = ref.B as P[];
const same = (a: number[], b: number[]) => score("ari", a, b);

it("k-means follows scikit-learn from the same start", () => {
  const end = kMeans(A, ref.start as P[]).at(-1)!;
  expect(end.labels).toEqual(ref.kmeans.labels);
  expect(inertia(A, end)).toBeCloseTo(ref.kmeans.inertia, 6);
  expect(inertia(A, bestKMeans(A, 3, 1))).toBeLessThanOrEqual(ref.kmeans.inertia + 1e-9);
});
it.each(Object.entries(ref.hierarchical))("%s linkage makes the same groups", (name, labels) => {
  expect(same(labels, hierarchical(A, 3, name as Linkage))).toBeCloseTo(1, 9);
});
it("DBSCAN makes the same groups and strays", () => expect(dbscan(B, 0.22, 6)).toEqual(ref.dbscan));
it.each(Object.entries(ref.hdbscan))("HDBSCAN with groups of at least %s matches", (size, [a, b]) => {
  expect(same(a, hdbscan(A, +size))).toBeGreaterThan(0.97);
  expect(same(b, hdbscan(B, +size))).toBeGreaterThan(0.97);
});
it("the mixture reaches the same likelihood", () => {
  expect(mixture(A, 3, false, 1).likelihood).toBeCloseTo(ref.gmm.full, 3);
  expect(mixture(A, 3, true, 1).likelihood).toBeCloseTo(ref.gmm.spherical, 3);
});
it("LOF matches, and the isolation forest agrees closely", () => {
  lof(A, 12).forEach((v, i) => expect(v).toBeCloseTo(ref.lof[i], 6));
  const mine = isolationForest(A, 1000, 3);
  expect(Math.max(...mine.map((v, i) => Math.abs(v - ref.iforest[i])))).toBeLessThan(0.03);
});
