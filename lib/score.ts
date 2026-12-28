/** Competition metrics. Checked against scikit-learn in tests/score.test.ts. */
export type MetricName = "auc" | "ap" | "rmsle" | "rmse" | "mae" | "logloss" | "accuracy" | "macro-f1" | "map10" | "ari";
export const metrics: Record<MetricName, { label: string; higher: boolean; text?: boolean }> = {
  auc: { label: "ROC AUC", higher: true }, ap: { label: "Average precision", higher: true }, rmsle: { label: "RMSLE", higher: false }, rmse: { label: "RMSE", higher: false }, mae: { label: "MAE", higher: false },
  logloss: { label: "Log loss", higher: false }, accuracy: { label: "Accuracy", higher: true, text: true }, "macro-f1": { label: "Macro F1", higher: true, text: true }, map10: { label: "MAP@10", higher: true, text: true }, ari: { label: "Adjusted Rand index", higher: true, text: true },
};
type Value = string | number;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const counts = (v: Value[]) => v.reduce((m, k) => m.set(String(k), (m.get(String(k)) ?? 0) + 1), new Map<string, number>());

export function score(metric: MetricName, truth: Value[], guess: Value[]): number {
  const y = truth.map(Number), p = guess.map(Number), n = truth.length;
  switch (metric) {
    case "auc": {
      const order = p.map((_, i) => i).sort((a, b) => p[a] - p[b]);
      const positives = y.reduce((a, b) => a + b, 0);
      let ranks = 0;
      for (let i = 0; i < n; ) {
        let j = i;
        while (j < n && p[order[j]] === p[order[i]]) j++;
        for (let k = i; k < j; k++) ranks += y[order[k]] * ((i + j + 1) / 2); // tied rows share their average rank
        i = j;
      }
      return (ranks - (positives * (positives + 1)) / 2) / (positives * (n - positives));
    }
    case "ap": {
      const order = p.map((_, i) => i).sort((a, b) => p[b] - p[a]);
      const positives = y.reduce((a, b) => a + b, 0);
      let hits = 0, total = 0;
      for (let i = 0; i < n; ) {
        let j = i, found = 0;
        while (j < n && p[order[j]] === p[order[i]]) found += y[order[j++]];
        hits += found;
        total += (found / positives) * (hits / j);
        i = j;
      }
      return total;
    }
    case "rmse": return Math.sqrt(mean(y.map((v, i) => (v - p[i]) ** 2)));
    case "mae": return mean(y.map((v, i) => Math.abs(v - p[i])));
    case "rmsle": return Math.sqrt(mean(y.map((v, i) => (Math.log1p(v) - Math.log1p(Math.max(0, p[i]))) ** 2)));
    case "logloss": return -mean(y.map((v, i) => Math.log(Math.min(1 - 1e-15, Math.max(1e-15, v ? p[i] : 1 - p[i])))));
    case "accuracy": return mean(truth.map((v, i) => +(String(v) === String(guess[i]))));
    case "macro-f1": {
      const t = counts(truth), g = counts(guess), both = counts(truth.filter((v, i) => String(v) === String(guess[i])));
      return mean([...new Set([...t.keys(), ...g.keys()])].map((k) => (2 * (both.get(k) ?? 0)) / ((t.get(k) ?? 0) + (g.get(k) ?? 0))));
    }
    case "map10": return mean(truth.map((v, i) => {
      const wanted = new Set(String(v).split(" ")), seen = new Set<string>();
      let hits = 0, total = 0;
      String(guess[i]).split(" ").slice(0, 10).forEach((item, rank) => { if (wanted.has(item) && !seen.has(item)) total += ++hits / (rank + 1); seen.add(item); });
      return total / Math.min(10, wanted.size);
    }));
    case "ari": {
      const pairs = (v: Iterable<number>) => [...v].reduce((s, c) => s + (c * (c - 1)) / 2, 0);
      const same = pairs(counts(truth.map((v, i) => `${v}\u0000${guess[i]}`)).values()), a = pairs(counts(truth).values()), b = pairs(counts(guess).values());
      const chance = (a * b) / ((n * (n - 1)) / 2);
      return (a + b) / 2 === chance ? 1 : (same - chance) / ((a + b) / 2 - chance);
    }
  }
}

export type Problem = { code: "empty" | "header" | "rows" | "unknown" | "twice" | "value"; detail?: string };
/** Reads a submission and lines it up with the answers. Quoted cells may hold spaces but not line breaks. */
export function readSubmission(csv: string, id: string, target: string, ids: Value[], text: boolean): { guess: Value[] } | Problem {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return { code: "empty" };
  const cells = (line: string) => line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
  const head = cells(lines[0]), at = head.indexOf(id), to = head.indexOf(target);
  if (at < 0 || to < 0) return { code: "header", detail: `${id},${target}` };
  if (lines.length - 1 !== ids.length) return { code: "rows", detail: `${lines.length - 1} / ${ids.length}` };
  const known = new Set(ids.map(String)), given = new Map<string, Value>();
  for (const line of lines.slice(1)) {
    const row = cells(line), key = row[at] ?? "", value = row[to] ?? "";
    if (!known.has(key)) return { code: "unknown", detail: key.slice(0, 40) };
    if (given.has(key)) return { code: "twice", detail: key.slice(0, 40) };
    if (value === "" || (!text && !Number.isFinite(Number(value)))) return { code: "value", detail: `${id} ${key}` };
    given.set(key, text ? value : Number(value));
  }
  return { guess: ids.map((k) => given.get(String(k))!) };
}
