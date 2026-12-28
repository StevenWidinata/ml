import { random } from "@/lib/sim/knn";

export const STAGES = 6;

/** Six positions for every particle: raw, cleaned, folds, boundary, tree, leaderboard. */
export function buildShapes(count: number) {
  const { uniform, normal } = random(20261229);
  const positions = Array.from({ length: STAGES }, () => new Float32Array(count * 3));
  // x: class, y: broken row, z: order for staggering, w: fold or leaderboard row
  const traits = new Float32Array(count * 4);
  const surface = (x: number, z: number) => 0.45 * Math.sin(1.7 * x) + 0.3 * Math.cos(1.9 * z);

  const root = [0, -1.9];
  const node = (level: number, index: number): [number, number] => {
    if (level < 0) return root as [number, number];
    const width = 2 ** level;
    return [((index + 0.5) / width - 0.5) * 4.4, -1.15 + level * 0.82];
  };

  for (let i = 0; i < count; i++) {
    const put = (stage: number, x: number, y: number, z: number) => positions[stage].set([x, y, z], i * 3);
    const [x, y, z] = [normal(), normal(), normal()].map((v) => Math.max(-2.4, Math.min(2.4, v)) * 0.78);
    const one = y > surface(x, z) ? 1 : 0;
    const broken = uniform() < 0.09 ? 1 : 0;
    const fold = i % 5;

    if (broken) put(0, (uniform() - 0.42) * 4.9, uniform() < 0.6 ? -1.75 + normal() * 0.03 : 1.1 + uniform() * 1.1, (uniform() - 0.5) * 3);
    else put(0, 0.35 + x * 1.25 + y * 0.3, y * 0.36 + x * 0.16, z);
    put(1, x, y, z);
    const held = fold === 4;
    put(2, (fold - 2) * 0.98 + (uniform() - 0.5) * 0.36, Math.max(-1.2, Math.min(1.2, y * 0.8)) + (held ? 0.7 : -0.15), z * 0.32);
    put(3, x * 1.15, y + (one ? 0.36 : -0.36), z * 1.15);

    // Leaves alternate in pairs, so the trunk is mixed and every leaf is pure.
    let leaf = Math.floor(uniform() * 8) * 2 + one;
    if (Math.floor(leaf / 2) % 2) leaf ^= 1;
    if (uniform() < 0.5) {
      const [lx, ly] = node(3, leaf >> 1);
      const side = (leaf % 2 ? 1 : -1) * 0.14;
      put(4, lx + side + normal() * 0.05, ly + 0.12 + normal() * 0.08, normal() * 0.09);
    } else {
      const level = Math.floor(uniform() * 4);
      const from = node(level - 1, leaf >> (4 - level + 1 - 0));
      const to = node(level, leaf >> (4 - level));
      const p = uniform();
      put(4, from[0] + (to[0] - from[0]) * p + normal() * 0.018, from[1] + (to[1] - from[1]) * p, normal() * 0.03);
    }

    const place = Math.floor(uniform() ** 1.15 * 14);
    const length = 3.9 * Math.exp(-place * 0.085);
    put(5, -2 + uniform() * length, 1.75 - place * 0.27 + (uniform() - 0.5) * 0.13, (uniform() - 0.5) * 0.13);
    traits.set([one, broken, uniform(), held ? 1 : place === 0 ? 2 : 0], i * 4);
  }
  return { positions, traits };
}
