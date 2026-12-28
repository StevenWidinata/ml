import { random, type Row } from "./knn";

/** A small network, 2 inputs, two hidden ReLU layers, 1 output, trained with Adam on all rows at once. */
export function network(width: number, seed: number) {
  const { uniform } = random(seed), sizes = [2, width, width, 1];
  const layers = sizes.slice(1).map((o, l) => {
    const i = sizes[l], limit = Math.sqrt(6 / i);
    return { i, o, w: Float64Array.from({ length: i * o }, () => (uniform() * 2 - 1) * limit), b: Float64Array.from({ length: o }, () => (l < 2 ? (uniform() * 2 - 1) * 0.8 : 0)) };
  });
  // Buffers are reused, because this runs millions of times.
  const acts = sizes.map((n) => new Float64Array(n)), deltas = sizes.map((n) => new Float64Array(n));
  const g = layers.map((l) => ({ w: new Float64Array(l.w.length), b: new Float64Array(l.o) }));
  const forward = (x: number, y: number) => {
    acts[0][0] = x;
    acts[0][1] = y;
    for (let l = 0; l < 3; l++) {
      const { i, o, w, b } = layers[l], input = acts[l], out = acts[l + 1];
      for (let k = 0; k < o; k++) {
        let s = b[k];
        for (let j = 0; j < i; j++) s += w[k * i + j] * input[j];
        out[k] = l < 2 && s < 0 ? 0 : s;
      }
    }
    return 1 / (1 + Math.exp(-acts[3][0]));
  };
  /** Mean log loss and its gradient for every weight. */
  const gradient = (rows: Row[]) => {
    for (const x of g) { x.w.fill(0); x.b.fill(0); }
    let loss = 0;
    for (const r of rows) {
      const p = forward(r.x, r.y);
      loss -= Math.log(Math.max(1e-12, r.label ? p : 1 - p)) / rows.length;
      deltas[3][0] = (p - r.label) / rows.length;
      for (let l = 2; l >= 0; l--) {
        const { i, o, w } = layers[l], input = acts[l], back = deltas[l].fill(0), delta = deltas[l + 1], gw = g[l].w;
        for (let k = 0; k < o; k++) {
          if (!delta[k]) continue;
          g[l].b[k] += delta[k];
          for (let j = 0; j < i; j++) { gw[k * i + j] += delta[k] * input[j]; back[j] += delta[k] * w[k * i + j]; }
        }
        if (l) for (let j = 0; j < i; j++) if (input[j] <= 0) back[j] = 0;
      }
    }
    return { loss, g };
  };
  const cells = layers.flatMap((l, n) => [{ v: l.w, m: new Float64Array(l.w.length), s: new Float64Array(l.w.length), g: g[n].w, weight: 1 }, { v: l.b, m: new Float64Array(l.o), s: new Float64Array(l.o), g: g[n].b, weight: 0 }]);
  let done = 0;
  /** Trains until `epochs` in total, so a longer run continues a shorter one. */
  const train = (rows: Row[], epochs: number, rate: number, decay = 0) => {
    while (done < epochs) {
      done++;
      gradient(rows);
      const a = 1 - 0.9 ** done, b = 1 - 0.999 ** done;
      for (const c of cells) {
        for (let j = 0; j < c.v.length; j++) {
          const d = c.g[j];
          c.m[j] = 0.9 * c.m[j] + 0.1 * d;
          c.s[j] = 0.999 * c.s[j] + 0.001 * d * d;
          c.v[j] -= rate * (c.m[j] / a / (Math.sqrt(c.s[j] / b) + 1e-8) + c.weight * decay * c.v[j]);
        }
      }
    }
  };
  return { layers, gradient, train, predict: forward };
}

/** Accuracy after each number of epochs, training every network only once. */
export function mlpScores(rows: Row[], o: { width: number; rate: number; decay: number }) {
  const parts = Array.from({ length: 5 }, (_, f) => ({ train: rows.filter((_, i) => i % 5 !== f), test: rows.filter((_, i) => i % 5 === f) }));
  const right = (net: ReturnType<typeof network>, list: Row[]) => list.filter((r) => +(net.predict(r.x, r.y) > 0.5) === r.label).length;
  let nets: ReturnType<typeof network>[] = [], last = Infinity;
  return (epochs: number) => {
    if (epochs < last) nets = Array.from({ length: 6 }, () => network(o.width, 5));
    last = epochs;
    nets.forEach((net, f) => net.train(parts[f]?.train ?? rows, epochs, o.rate, o.decay));
    return { train: right(nets[5], rows) / rows.length, cv: parts.reduce((s, p, f) => s + right(nets[f], p.test), 0) / rows.length };
  };
}
