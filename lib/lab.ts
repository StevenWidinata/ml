import boosting from "@/content/lab/boosting.json";
import network from "@/content/lab/network.json";
import transformer from "@/content/lab/transformer.json";

export type Kind = "boosting" | "network" | "transformer";
/** Scores are only comparable inside one data set, because each has its own rows, folds and difficulty. */
export const about: Record<Kind, { data: "loans" | "reviews"; folds: number }> = { boosting: { data: "loans", folds: 5 }, network: { data: "loans", folds: 5 }, transformer: { data: "reviews", folds: 3 } };
/** cv, new and full: one row per seed, one value per checkpoint. cvAvg and newAvg: predictions averaged over the first 1 to 5 seeds. */
export type Run = { cv: number[][]; train: number[]; new: number[][]; full: number[][]; cvAvg: number[][]; newAvg: number[][]; seconds: number };
type Grid = { steps: number[]; grid: Record<string, number[]>; runs: Record<string, Run> };
export const grids: Record<Kind, Grid> = { boosting, network, transformer };
export type Setup = { kind: Kind; key: string; at: number };

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export const find = (s: Setup) => grids[s.kind].runs[s.key];
export const isSetup = (v: unknown): v is Setup => {
  const s = v as Setup, g = s && Object.hasOwn(grids, s.kind) ? grids[s.kind] : null;
  return !!g && Object.hasOwn(g.runs, s.key) && Number.isInteger(s.at) && s.at >= 0 && s.at < g.steps.length;
};
export const seedScores = (s: Setup, part: "cv" | "new" | "full" = "cv") => find(s)[part].map((row) => row[s.at]);
/** The checkpoint with the best average local score. */
export const bestStep = (kind: Kind, key: string) => {
  const { cv } = grids[kind].runs[key], all = grids[kind].steps.map((_, i) => mean(cv.map((row) => row[i])));
  return all.indexOf(Math.max(...all));
};

/** Paired by seed, because both setups used the same folds for the same seed. */
export function compare(a: Setup, b: Setup, part: "cv" | "new" = "cv") {
  const x = seedScores(a, part), y = seedScores(b, part), gap = x.map((v, i) => v - y[i]), m = mean(gap), n = gap.length;
  const error = Math.sqrt(gap.reduce((s, g) => s + (g - m) ** 2, 0) / (n - 1) / n);
  return { gap: m, wins: gap.filter((g) => g > 0).length, real: Math.abs(m) > 2.776 * error }; // 95% point of Student's t with 4 degrees of freedom
}

/** Expected result of trying n random settings and keeping the best local score, with one seed each. Exact, not simulated. */
export function luck(kind: Kind) {
  const { runs } = grids[kind], keys = Object.keys(runs), M = keys.length;
  const tries = [1, 2, 4, 8, 16, M].filter((n, i, all) => n <= M && all.indexOf(n) === i);
  const sums = tries.map(() => ({ local: 0, real: 0 }));
  for (let seed = 0; seed < 5; seed++) {
    const picks = keys.map((k) => {
      const cv = runs[k].cv[seed], at = cv.indexOf(Math.max(...cv));
      return { local: cv[at], real: mean(runs[k].new.map((row) => row[at])) };
    }).sort((a, b) => b.local - a.local);
    tries.forEach((n, t) => {
      // Chance that the i-th best setting is the best among n drawn without replacement.
      let left = n / M;
      picks.forEach((p, i) => {
        sums[t].local += (left * p.local) / 5;
        sums[t].real += (left * p.real) / 5;
        left *= Math.max(0, M - i - n) / (M - i - 1 || 1);
      });
    });
  }
  return { tries, local: sums.map((s) => s.local - sums[0].local), real: sums.map((s) => s.real - sums[0].real) };
}
