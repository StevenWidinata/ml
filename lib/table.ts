import type { Column } from "./advice";
import { score } from "./score";

export type Table = { header: string[]; rows: string[][]; separator: string; /** Rows with too many or too few cells. */ odd: number };
const EMPTY = new Set(["", "na", "n/a", "nan", "null", "none", "-", "--", "?", "#n/a", "missing", "unknown"]);
export const isEmpty = (v: string) => EMPTY.has(v.trim().toLowerCase());
/** The empty cells pandas knows on its own. The others, such as "-" or "?", have to be named in read_csv. */
const PANDAS = new Set(["", "NA", "N/A", "n/a", "nan", "NaN", "null", "NULL", "None", "#N/A", "<NA>"]);

/** Reads CSV text as in RFC 4180: quoted cells may hold separators, line breaks and doubled quotes. */
export function parse(text: string, limit = Infinity): Table {
  const t = text.replace(/^\uFEFF/, "");
  const firstLine = t.slice(0, 20_000).replace(/"(?:[^"]|"")*"/g, "").split(/\r?\n/, 1)[0];
  const separator = [",", ";", "\t", "|"].map((s) => [s, firstLine.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const out: string[][] = [];
  let row: string[] = [], at = 0;
  const end = () => { if (row.length > 1 || row[0] !== "") out.push(row); row = []; };
  while (at < t.length && out.length <= limit) {
    let cell: string;
    if (t[at] === '"') {
      let close = at + 1;
      cell = "";
      for (;;) {
        const q = t.indexOf('"', close);
        if (q < 0) { cell += t.slice(close); at = t.length; break; }
        cell += t.slice(close, q);
        if (t[q + 1] === '"') { cell += '"'; close = q + 2; continue; }
        at = q + 1;
        break;
      }
      while (at < t.length && t[at] !== separator && t[at] !== "\n" && t[at] !== "\r") cell += t[at++];
    } else {
      const from = at;
      while (at < t.length && t[at] !== separator && t[at] !== "\n" && t[at] !== "\r") at++;
      cell = t.slice(from, at);
    }
    row.push(cell);
    if (t[at] === separator) { at++; if (at === t.length) row.push(""); continue; }
    if (t[at] === "\r") at++;
    if (t[at] === "\n") at++;
    end();
  }
  if (row.length) end();
  const names = new Map<string, number>();
  const header = (out.shift() ?? []).map((h, i) => { const name = h.trim() || `column_${i + 1}`, n = names.get(name) ?? 0; names.set(name, n + 1); return n ? `${name}.${n}` : name; });
  let odd = 0;
  const rows = out.slice(0, limit).map((r) => { if (r.length === header.length) return r; odd++; return header.map((_, i) => r[i] ?? ""); });
  return { header, rows, separator, odd };
}

export type Kind = "number" | "category" | "text" | "date";
export type Info = { name: string; kind: Kind; values: (number | string | null)[]; unique: number; empty: number; /** Rows per value among filled cells. */ repeat: number; words: number; oddEmpty: string[] };
const NUMBER = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i;
const DATE = /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}(?:[T ]\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$|^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}(?: \d{1,2}:\d{2}(?::\d{2})?)?$/;

/** Day-first dates are read as day, month, year unless the second part is above 12. */
export function readDate(v: string): number | null {
  const m = v.trim().match(/^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  const [a, b, c] = [+m[1], +m[2], +m[3]], [y, mo, d] = m[1].length === 4 ? [a, b, c] : b > 12 ? [c, a, b] : [c, b, a];
  return mo > 12 || d > 31 ? null : Date.UTC(y, mo - 1, d, +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
}

export function describe(name: string, cells: string[]): Info {
  const filled = cells.filter((v) => !isEmpty(v)).map((v) => v.trim());
  const share = (rule: RegExp) => filled.reduce((n, v) => n + +rule.test(v), 0) / (filled.length || 1);
  const words = filled.slice(0, 2000).reduce((n, v) => n + v.split(/\s+/).length, 0) / (Math.min(2000, filled.length) || 1);
  const unique = new Set(filled).size;
  // Placeholders such as 99/99/9999 look like dates but are not days, so they do not count.
  const dates = filled.reduce((n, v) => n + +(DATE.test(v) && readDate(v) !== null), 0);
  const kind: Kind = filled.length && share(NUMBER) > 0.98 ? "number" : filled.length && dates / filled.length > 0.95 ? "date" : words > 5 && unique > filled.length / 2 ? "text" : "category";
  const values = cells.map((v) => { if (isEmpty(v)) return null; const s = v.trim(); return kind === "number" ? (NUMBER.test(s) && Number.isFinite(Number(s)) ? Number(s) : null) : kind === "date" ? readDate(s) : s; });
  return { name, kind, values, unique, empty: values.reduce<number>((n, v) => n + +(v === null), 0) / (cells.length || 1), repeat: filled.length / (unique || 1), words, oddEmpty: [...new Set(cells.filter((v) => isEmpty(v) && !PANDAS.has(v)).map((v) => v))].slice(0, 6) };
}
export const describeAll = (t: Table) => t.header.map((name, i) => describe(name, t.rows.map((r) => r[i])));

const quantile = (sorted: number[], q: number) => { const at = (sorted.length - 1) * q, lo = Math.floor(at); return sorted[lo] + (sorted[Math.min(sorted.length - 1, lo + 1)] - sorted[lo]) * (at - lo); };
const label = (v: number) => (Math.abs(v) >= 1000 ? v.toFixed(0) : String(+v.toPrecision(3)));
const share = (n: number, all: number) => +(n / (all || 1)).toFixed(4);

/** Average rank per value, with ties sharing their rank. */
export function ranks(v: number[]) {
  const order = v.map((_, i) => i).sort((a, b) => v[a] - v[b]), out = new Array<number>(v.length);
  for (let i = 0; i < order.length; ) { let j = i; while (j < order.length && v[order[j]] === v[order[i]]) j++; for (let k = i; k < j; k++) out[order[k]] = (i + j - 1) / 2; i = j; }
  return out;
}
export function spearman(a: (number | null)[], b: (number | null)[]) {
  const keep = a.flatMap((v, i) => (v === null || b[i] === null ? [] : [i]));
  if (keep.length < 3) return 0;
  const x = ranks(keep.map((i) => a[i]!)), y = ranks(keep.map((i) => b[i]!)), m = (keep.length - 1) / 2;
  let xy = 0, xx = 0, yy = 0;
  for (let i = 0; i < x.length; i++) { xy += (x[i] - m) * (y[i] - m); xx += (x[i] - m) ** 2; yy += (y[i] - m) ** 2; }
  return xx && yy ? xy / Math.sqrt(xx * yy) : 0;
}

export type Goal = { name: string; type: "none" | "two" | "classes" | "number"; /** 0/1 for two classes, the number itself, or null. */ y: (number | null)[]; classes: [string, number][]; positive?: string };
export function readGoal(info: Info | undefined): Goal {
  if (!info) return { name: "", type: "none", y: [], classes: [] };
  const counts = new Map<string, number>();
  for (const v of info.values) if (v !== null) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
  const whole = info.kind === "number" && info.values.every((v) => v === null || Number.isInteger(v));
  const few = counts.size <= 20 && (info.kind !== "number" || whole);
  if (info.kind === "number" && !few) return { name: info.name, type: "number", y: info.values as (number | null)[], classes: [] };
  const names = [...counts.keys()].sort(info.kind === "number" ? (a, b) => +a - +b : undefined), classes = names.map((n) => [n, counts.get(n)!] as [string, number]);
  if (names.length !== 2) return { name: info.name, type: "classes", y: info.kind === "number" ? (info.values as (number | null)[]) : info.values.map(() => null), classes };
  // The second name counts as positive, as in scikit-learn.
  return { name: info.name, type: "two", y: info.values.map((v) => (v === null ? null : +(String(v) === names[1]))), classes, positive: names[1] };
}

/** One column in the shape the chart explorer reads. Quantiles cut off the outer 0.5% so that one wild value cannot flatten the chart. */
export function toColumn(a: Info, goal: Goal, b?: Info): Column {
  const other = b?.values ?? [], n = a.values.length, total = other.length;
  let bins: string[], place: (v: number | string) => number, range: number[] | undefined;
  if (a.kind === "number" || a.kind === "date") {
    const sorted = (a.values.filter((v) => v !== null) as number[]).sort((p, q) => p - q);
    range = sorted.length ? [sorted[0], quantile(sorted, 0.5), sorted.at(-1)!].map((v) => +v.toFixed(2)) : [0, 0, 0];
    const few = [...new Set(sorted)];
    if (few.length <= 12 && a.kind === "number") { bins = few.map(label); const at = new Map(few.map((v, i) => [v, i])); place = (v) => at.get(v as number) ?? -1; }
    else {
      const lo = quantile(sorted, 0.005), hi = quantile(sorted, 0.995), step = (hi - lo) / 16 || 1;
      bins = Array.from({ length: 16 }, (_, i) => (a.kind === "date" ? new Date(lo + step * (i + 0.5)).toISOString().slice(0, 10) : label(lo + step * (i + 0.5))));
      place = (v) => Math.max(0, Math.min(15, Math.ceil(((v as number) - lo) / step) - 1));
    }
  } else {
    const counts = new Map<string, number>();
    for (const v of a.values) if (v !== null) counts.set(v as string, (counts.get(v as string) ?? 0) + 1);
    bins = [...counts].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, 12).map(([k]) => k);
    const at = new Map(bins.map((k, i) => [k, i]));
    place = (v) => at.get(String(v)) ?? -1;
  }
  const train = bins.map(() => 0), test = bins.map(() => 0), sum = bins.map(() => 0), known = bins.map(() => 0);
  let blank = 0, blankSum = 0;
  a.values.forEach((v, i) => {
    const y = goal.y[i] ?? null;
    if (v === null) { if (y !== null) { blank++; blankSum += y; } return; }
    const k = place(v);
    if (k < 0) return;
    train[k]++;
    if (y !== null) { sum[k] += y; known[k]++; }
  });
  for (const v of other) if (v !== null) { const k = place(v); if (k >= 0) test[k]++; }
  const seen = b && a.kind === "category" ? new Set(a.values) : null, filled = other.filter((v) => v !== null);
  return {
    name: a.name, type: a.kind === "number" || a.kind === "date" ? "number" : "category", missing: [share(a.empty * n, n), b ? share(b.empty * total, total) : 0], unique: a.unique, empty: blank ? blankSum / blank : null,
    bins: unlike(bins.map((v) => (v.length > 28 ? `${v.slice(0, 27)}…` : v))), train: train.map((v) => share(v, n)), test: b ? test.map((v) => share(v, total)) : train.map((v) => share(v, n)), target: sum.map((s, k) => (known[k] >= Math.min(10, n / 40) && known[k] ? s / known[k] : null)), range: a.kind === "date" ? undefined : range,
    new: seen ? share(filled.filter((v) => !seen.has(v)).length, filled.length) : undefined,
  };
}
/** Keeps bin names apart, because charts use them as keys. */
function unlike(names: string[]) { const seen = new Map<string, number>(); return names.map((n) => { const k = seen.get(n) ?? 0; seen.set(n, k + 1); return k ? `${n} (${k + 1})` : n; }); }

export type Advice =
  | { code: "time"; column: string; sure: boolean } | { code: "group"; column: string; sure: boolean; size: number } | { code: "stratified" } | { code: "plain" } | { code: "few-rows"; rows: number } | { code: "none" };
export type Warning =
  | { code: "leak"; column: string; strength: number } | { code: "only-train"; columns: string[] } | { code: "constant"; columns: string[] } | { code: "copies"; count: number } | { code: "rare"; share: number } | { code: "odd-rows"; count: number }
  | { code: "id"; columns: string[] } | { code: "odd-empty"; tokens: string[] } | { code: "spelling"; column: string; values: string[] } | { code: "no-label"; count: number } | { code: "shared-rows"; count: number };
export type Starter = "linear" | "boosting" | "catboost" | "tfidf" | "small" | "clusters";
export type Report = { split: Advice; warnings: Warning[]; models: Starter[]; ids: string[] };

const NAMED = /(^|_|\b)(id|uid|patient|user|customer|client|subject|person|group|session|card|account|store|shop|player|team|device|author|household)(_|\b|$)/i;
const isId = (c: Info) => c.kind !== "date" && c.kind !== "text" && c.unique > 20 && c.repeat < 1.02 && (c.kind === "category" || /(^|_|\b)(id|index|key|row|no|nr)(_|\b|$)/i.test(c.name) || c.name.startsWith("column_1"));

/** Reads the table and proposes a split, first models and things to check. A proposal is only `sure` when a test file proves it. */
export function review(cols: Info[], goal: Goal, table: Table, test?: { cols: Info[]; table: Table }): Report {
  const n = table.rows.length, inputs = cols.filter((c) => c.name !== goal.name), other = new Map(test?.cols.map((c) => [c.name, c]));
  const warnings: Warning[] = [], ids = inputs.filter(isId).map((c) => c.name), usable = inputs.filter((c) => !ids.includes(c.name) && c.unique > 1);
  const key = (r: string[], header: string[], skip: Set<string>) => header.flatMap((h, i) => (skip.has(h) ? [] : [r[i].trim()])).join("\u0001"), skip = new Set(ids);
  const seen = new Set<string>(); let copies = 0;
  for (const r of table.rows) { const k = key(r, table.header, skip); if (seen.has(k)) copies++; else seen.add(k); }
  if (goal.type !== "none") { const blank = goal.type === "classes" ? n - goal.classes.reduce((s, c) => s + c[1], 0) : goal.y.filter((v) => v === null).length; if (blank) warnings.push({ code: "no-label", count: blank }); }
  if (goal.type === "two" || goal.type === "number") for (const c of usable) {
    if (c.kind !== "number" || c.unique < 3 && goal.type === "number") continue;
    const r = Math.abs(spearman(c.values as (number | null)[], goal.y)), keep = goal.type === "two" ? c.values.flatMap((v, i) => (v === null || goal.y[i] === null ? [] : [i])) : [];
    const power = goal.type === "two" && keep.length > 20 && new Set(keep.map((i) => goal.y[i])).size === 2 ? score("auc", keep.map((i) => goal.y[i]!), keep.map((i) => c.values[i] as number)) : 0.5, auc = Math.max(power, 1 - power);
    if (goal.type === "two" ? auc > 0.95 : r > 0.98) warnings.push({ code: "leak", column: c.name, strength: goal.type === "two" ? auc : r });
  }
  if (test) { const gone = inputs.filter((c) => !other.has(c.name)).map((c) => c.name); if (gone.length) warnings.push({ code: "only-train", columns: gone }); }
  if (test) {
    const drop = new Set([...ids, goal.name]), shared = table.header.filter((h) => !drop.has(h) && other.has(h)), pick = (t: Table) => { const at = shared.map((h) => t.header.indexOf(h)); return (r: string[]) => at.map((i) => r[i].trim()).join("\u0001"); };
    if (shared.length > 1) { const mine = pick(table), known = new Set(table.rows.map(mine)), theirs = pick(test.table), count = test.table.rows.filter((r) => known.has(theirs(r))).length; if (count) warnings.push({ code: "shared-rows", count }); }
  }
  if (copies) warnings.push({ code: "copies", count: copies });
  if (table.odd) warnings.push({ code: "odd-rows", count: table.odd });
  if (ids.length) warnings.push({ code: "id", columns: ids });
  const flat = inputs.filter((c) => c.unique <= 1).map((c) => c.name);
  if (flat.length) warnings.push({ code: "constant", columns: flat });
  const tokens = [...new Set(cols.flatMap((c) => c.oddEmpty))];
  if (tokens.length) warnings.push({ code: "odd-empty", tokens });
  for (const c of usable) if (c.kind === "category" && c.unique < 500) {
    const by = new Map<string, Set<string>>();
    for (const v of c.values) if (v !== null) { const k = (v as string).toLowerCase().replace(/[\s_-]+/g, " "); (by.get(k) ?? by.set(k, new Set()).get(k)!).add(v as string); }
    const twice = [...by.values()].find((s) => s.size > 1);
    if (twice) warnings.push({ code: "spelling", column: c.name, values: [...twice].slice(0, 3) });
  }
  if (goal.type === "two") { const rare = Math.min(...goal.classes.map((c) => c[1])) / goal.classes.reduce((s, c) => s + c[1], 0); if (rare < 0.1) warnings.push({ code: "rare", share: rare }); }

  const bounds = (c: Info) => { let lo = Infinity, hi = -Infinity; for (const v of c.values) if (v !== null) { lo = Math.min(lo, v as number); hi = Math.max(hi, v as number); } return [lo, hi]; };
  const later = test && inputs.find((c) => (c.kind === "date" || (c.kind === "number" && c.unique > 20)) && other.has(c.name) && !ids.includes(c.name) && bounds(other.get(c.name)!)[0] >= bounds(c)[1]);
  const date = inputs.find((c) => c.kind === "date" && c.unique > 5);
  const strangers = (c: Info) => { const o = other.get(c.name); if (!o) return 0; const known = new Set(c.values.map(String)), v = o.values.filter((x) => x !== null); return v.filter((x) => !known.has(String(x))).length / (v.length || 1); };
  const repeated = usable.filter((c) => c.kind !== "date" && c.kind !== "text" && c.unique >= 5 && c.repeat >= 2 && (c.kind === "category" || NAMED.test(c.name)));
  const proven = test && repeated.find((c) => strangers(c) > 0.9), named = repeated.filter((c) => NAMED.test(c.name) && c.unique > 20).sort((a, b) => b.unique - a.unique)[0];
  const split: Advice = goal.type === "none" ? { code: "none" } : later ? { code: "time", column: later.name, sure: true } : proven ? { code: "group", column: proven.name, sure: true, size: proven.repeat }
    : !test && date ? { code: "time", column: date.name, sure: false } : !test && named ? { code: "group", column: named.name, sure: false, size: named.repeat } : n < 1000 ? { code: "few-rows", rows: n } : goal.type === "number" ? { code: "plain" } : { code: "stratified" };
  const text = usable.some((c) => c.kind === "text"), wide = usable.some((c) => c.kind === "category" && c.unique > 20 && !(split.code === "group" && split.column === c.name));
  const models: Starter[] = goal.type === "none" ? ["clusters"] : [...(text ? ["tfidf" as const] : []), "linear", ...(n < 1000 ? ["small" as const] : []), ...(wide ? ["catboost" as const] : []), "boosting"];
  return { split, warnings, models, ids };
}
/** The likely target: a column that the test file does not have, or a telling name, or the last column. */
export function guessTarget(cols: Info[], test?: Info[]) {
  const have = new Set(test?.map((c) => c.name)), missing = test ? cols.filter((c) => !have.has(c.name)) : [];
  return (missing.length === 1 ? missing[0] : (cols.find((c) => /^(target|label|class|y|outcome|result)$/i.test(c.name)) ?? missing.at(-1) ?? cols.at(-1)))?.name ?? "";
}

const py = (v: string) => JSON.stringify(v).replace(/\u2028|\u2029/g, " ");
/** A first script for this file. tests/table.test.ts writes it out for the practice files, and tests/snippets.py runs it. */
export function script(file: string, table: Table, cols: Info[], goal: Goal, report: Report) {
  if (goal.type === "none") return "";
  const leaks = new Set(report.warnings.flatMap((w) => (w.code === "leak" ? [w.column] : w.code === "only-train" || w.code === "constant" ? w.columns : [])));
  const { split } = report, dates = cols.filter((c) => c.kind === "date" && c.name !== goal.name).map((c) => c.name), group = split.code === "group" ? split.column : null, time = split.code === "time" ? split.column : null;
  const drop = [...new Set([goal.name, ...report.ids, ...leaks, ...(group ? [group] : [])])], text = cols.filter((c) => c.kind === "text" && !drop.includes(c.name)).map((c) => c.name);
  const tokens = report.warnings.flatMap((w) => (w.code === "odd-empty" ? w.tokens : [])), number = goal.type === "number", two = goal.type === "two";
  const read = [`pd.read_csv(${py(file)}`, table.separator !== "," && `sep=${py(table.separator)}`, tokens.length && `na_values=[${tokens.map(py).join(", ")}]`].filter(Boolean).join(", ") + ")";
  const folds = time ? "TimeSeriesSplit" : group ? (number ? "GroupKFold" : "StratifiedGroupKFold") : split.code === "few-rows" ? (number ? "RepeatedKFold" : "RepeatedStratifiedKFold") : number ? "KFold" : "StratifiedKFold";
  const make = time ? "TimeSeriesSplit(5)" : group ? (number ? "GroupKFold(5)" : "StratifiedGroupKFold(5, shuffle=True, random_state=0)") : split.code === "few-rows" ? `${folds}(n_splits=5, n_repeats=5, random_state=0)` : `${folds}(5, shuffle=True, random_state=0)`;
  return `import pandas as pd
from lightgbm import LGBM${number ? "Regressor" : "Classifier"}
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import ${number ? "Ridge" : "LogisticRegression"}
from sklearn.model_selection import ${folds}, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler${text.length ? "\nfrom sklearn.feature_extraction.text import TfidfVectorizer" : ""}

data = ${read}
data = data[data[${py(goal.name)}].notna()].reset_index(drop=True)
${time ? `${dates.includes(time) ? `data[${py(time)}] = pd.to_datetime(data[${py(time)}]${/^\d{1,2}\D/.test(table.rows.find((r) => !isEmpty(r[table.header.indexOf(time)]))?.[table.header.indexOf(time)] ?? "") ? ", dayfirst=True" : ""})\n` : ""}data = data.sort_values(${py(time)}, kind="stable").reset_index(drop=True)   # the past trains, the future tests\n` : ""}y = data[${py(goal.name)}]${two && cols.find((c) => c.name === goal.name)!.kind !== "number" ? `.eq(${py(goal.positive!)}).astype(int)   # 1 means ${goal.positive!.replace(/[\r\n]+/g, " ")}` : ""}
X = data.drop(columns=[${drop.map(py).join(", ")}])
${dates.filter((d) => !drop.includes(d)).map((d) => `when = pd.to_datetime(X.pop(${py(d)}))\nX[${py(`${d}_month`)}], X[${py(`${d}_weekday`)}] = when.dt.month, when.dt.dayofweek\n`).join("")}${text.length ? `texts = [${text.map(py).join(", ")}]\nX[texts] = X[texts].fillna("")\n` : ""}numbers = X.select_dtypes("number").columns.tolist()
names = [c for c in X if c not in numbers${text.length ? " + texts" : ""}]

def model(last):
    return make_pipeline(
        make_column_transformer(
            (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
            (OneHotEncoder(handle_unknown="ignore", min_frequency=5), names)${text.length ? `,\n            *[(TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), t) for t in texts]` : ""}), last)

folds = ${make}
for name, last in {"linear": ${number ? "Ridge(1.0)" : "LogisticRegression(C=0.3, max_iter=3000)"}, "LightGBM": LGBM${number ? "Regressor" : "Classifier"}(n_estimators=200, learning_rate=0.05, num_leaves=15, verbose=-1)}.items():
    scores = cross_val_score(model(last), X, y, cv=folds${group ? `, groups=data[${py(group)}]` : ""}, scoring="${number ? "neg_root_mean_squared_error" : two ? "roc_auc" : "neg_log_loss"}")
    print(f"{name:9} {${number || !two ? "-" : ""}scores.mean():.4f}  folds from {${number || !two ? "-scores.max()" : "scores.min()"}:.4f} to {${number || !two ? "-scores.min()" : "scores.max()"}:.4f}")
`;
}

export type TableStep = "spaces" | "empties" | "numbers" | "spelling" | "copies" | "flat" | "outliers" | "fill";
export const TABLE_ORDER: TableStep[] = ["spaces", "empties", "numbers", "spelling", "copies", "flat", "outliers", "fill"];
export type Grid = { header: string[]; rows: { id: number; cells: string[] }[] };
const asNumber = (v: string) => { const s = v.replace(/^(?:rp|usd|idr|[$€£])\.?\s*|\s*(?:%|kg|m2|cm|km|usd|idr)$/gi, "").trim(); if (NUMBER.test(s)) return s; if (/^[-+]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(s)) return s.replaceAll(",", ""); if (/^[-+]?\d{1,3}(?:\.\d{3})+,\d+$/.test(s) || /^[-+]?\d{1,3}(?:\.\d{3}){2,}$/.test(s)) return s.replaceAll(".", "").replace(",", "."); return /^[-+]?\d+,\d+$/.test(s) ? s.replace(",", ".") : null; };
const column = (g: Grid, i: number) => g.rows.map((r) => r.cells[i]), change = (g: Grid, i: number, f: (v: string) => string): Grid => ({ ...g, rows: g.rows.map((r) => ({ ...r, cells: r.cells.map((v, j) => (j === i ? f(v) : v)) })) });
const isNumeric = (cells: string[]) => { const f = cells.filter((v) => !isEmpty(v)); return f.length > 0 && f.filter((v) => NUMBER.test(v.trim())).length / f.length >= 0.7; };
/** Quartiles as in pandas, and Tukey's fences at three times the box. */
export function fences(cells: string[]) { const v = cells.filter((c) => NUMBER.test(c.trim())).map(Number).sort((a, b) => a - b); if (v.length < 4) return null; const a = quantile(v, 0.25), b = quantile(v, 0.75); return b > a ? [a - 3 * (b - a), b + 3 * (b - a)] as const : null; }

export const tableStep: Record<TableStep, (g: Grid) => Grid> = {
  spaces: (g) => ({ header: g.header.map((h) => h.trim()), rows: g.rows.map((r) => ({ ...r, cells: r.cells.map((v) => v.replace(/\s+/g, " ").trim()) })) }),
  empties: (g) => ({ ...g, rows: g.rows.map((r) => ({ ...r, cells: r.cells.map((v) => (isEmpty(v) ? "" : v)) })) }),
  numbers: (g) => g.header.reduce((now, _, i) => { const f = column(now, i).filter((v) => !isEmpty(v)); return f.length && f.filter((v) => asNumber(v.trim()) !== null).length / f.length >= 0.7 ? change(now, i, (v) => asNumber(v.trim()) ?? v) : now; }, g),
  spelling: (g) => g.header.reduce((now, _, i) => {
    const cells = column(now, i); if (isNumeric(cells)) return now;
    const by = new Map<string, Map<string, number>>(), key = (v: string) => v.toLowerCase().replace(/[\s_-]+/g, " ").trim();
    for (const v of cells) if (!isEmpty(v)) { const m = by.get(key(v)) ?? by.set(key(v), new Map()).get(key(v))!; m.set(v, (m.get(v) ?? 0) + 1); }
    return change(now, i, (v) => (isEmpty(v) ? v : [...by.get(key(v))!].sort((a, b) => b[1] - a[1])[0][0]));
  }, g),
  copies: (g) => { const seen = new Set<string>(); return { ...g, rows: g.rows.filter((r) => { const k = r.cells.join("\u0001"); return seen.has(k) ? false : (seen.add(k), true); }) }; },
  flat: (g) => { const keep = g.header.map((_, i) => new Set(column(g, i).filter((v) => !isEmpty(v))).size > 1); if (!keep.includes(true)) return g; return { header: g.header.filter((_, i) => keep[i]), rows: g.rows.map((r) => ({ ...r, cells: r.cells.filter((_, i) => keep[i]) })) }; },
  outliers: (g) => g.header.reduce((now, _, i) => { const cells = column(now, i), f = isNumeric(cells) ? fences(cells) : null; return f ? change(now, i, (v) => (NUMBER.test(v.trim()) && (+v < f[0] || +v > f[1]) ? "" : v)) : now; }, g),
  fill: (g) => g.header.reduce((now, name, i) => {
    const cells = column(now, i), blank = cells.map((v) => v === ""); if (!blank.includes(true) || !isNumeric(cells)) return now;
    const v = cells.filter((c) => NUMBER.test(c.trim())).map(Number).sort((a, b) => a - b), mid = String(+quantile(v, 0.5).toFixed(4));
    return { header: [...now.header, `${name}_was_empty`], rows: now.rows.map((r, k) => ({ ...r, cells: [...r.cells.map((c, j) => (j === i && c === "" ? mid : c)), String(+blank[k])] })) };
  }, g),
};
export function cleanTable(g: Grid, on: TableStep[]) {
  let now = g;
  const log = TABLE_ORDER.filter((k) => on.includes(k)).map((key) => {
    const before = now; now = tableStep[key](before);
    const old = new Map(before.rows.map((r) => [r.id, r.cells]));
    const cells = before.header.length === now.header.length ? now.rows.reduce((n, r) => n + r.cells.filter((v, i) => v !== old.get(r.id)![i]).length, 0) : key === "fill" ? now.rows.reduce((n, r) => n + r.cells.slice(0, before.header.length).filter((v, i) => v !== old.get(r.id)![i]).length, 0) : 0;
    return { key, cells, rows: before.rows.length - now.rows.length, columns: now.header.length - before.header.length };
  });
  return { grid: now, log };
}
/** A cell that starts with =, +, - or @ would run as a formula in a spreadsheet, unless it is a plain number. */
export const toCsv = (g: Grid) => [g.header, ...g.rows.map((r) => r.cells)].map((r) => r.map((v) => { const s = /^[=+\-@\t\r]./.test(v) && !NUMBER.test(v) ? `'${v}` : v; return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; }).join(",")).join("\n") + "\n";
