import type { ReactNode } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { RangeDots } from "@/components/charts/range-dots";
import type { Lesson } from "@/content/lessons/types";
import { text, type Lang, type Localized } from "@/lib/i18n";
import bench from "@/research/lessons/bench.json";
import sweeps from "@/research/lessons/sweeps.json";

type Range = { mean: number; min: number; max: number };
type Sweep = { data: string; metric: string } & ({ type: "lines"; x: number[]; xLabel: string; series: Record<string, number[]> } | { type: "dots"; rows: Record<string, Range> });
const all = sweeps as unknown as Record<string, Sweep>;
const COLORS = ["#c98a2b", "#4f93d8", "#cdbfa9"];

const names: Record<string, Localized> = {
  cv: { en: "Cross-validation", id: "Cross-validation" }, train: { en: "Its own training rows", id: "Baris latihnya sendiri" },
  raw: { en: "Raw columns", id: "Kolom mentah" }, fixed: { en: "Typing mistakes fixed", id: "Salah ketik diperbaiki" }, log: { en: "Fixed, log of area", id: "Diperbaiki, log luas" },
  linear: { en: "Linear regression", id: "Regresi linear" }, ridge: { en: "Ridge", id: "Ridge" }, lasso: { en: "Lasso", id: "Lasso" }, elastic: { en: "Elastic net", id: "Elastic net" }, "elastic-net": { en: "Elastic net", id: "Elastic net" },
  logistic: { en: "Logistic regression", id: "Regresi logistik" }, "naive-bayes": { en: "Naive Bayes", id: "Naive Bayes" }, svm: { en: "SVM", id: "SVM" }, lda: { en: "LDA", id: "LDA" }, qda: { en: "QDA", id: "QDA" }, "qda-shrunk": { en: "QDA, reg_param 0.2", id: "QDA, reg_param 0,2" },
  gp: { en: "Gaussian process", id: "Gaussian process" }, gam: { en: "GAM", id: "GAM" }, knn: { en: "KNN", id: "KNN" }, mlp: { en: "MLP", id: "MLP" }, tree: { en: "Decision tree", id: "Decision tree" }, bagging: { en: "Bagging", id: "Bagging" }, "random-forest": { en: "Random forest", id: "Random forest" }, "extra-trees": { en: "Extra trees", id: "Extra trees" }, adaboost: { en: "AdaBoost", id: "AdaBoost" },
  "gradient-boosting": { en: "Gradient boosting", id: "Gradient boosting" }, xgboost: { en: "XGBoost", id: "XGBoost" }, lightgbm: { en: "LightGBM", id: "LightGBM" }, catboost: { en: "CatBoost", id: "CatBoost" },
  hard: { en: "Counting votes", id: "Menghitung suara" }, soft: { en: "Average probability", id: "Rata-rata peluang" }, seen: { en: "Rows it climbed on", id: "Baris pendakian" }, new: { en: "New rows", id: "Baris baru" },
  best: { en: "Best single model", id: "Model tunggal terbaik" }, average: { en: "Plain average", id: "Rata-rata biasa" }, stack: { en: "Stack, out-of-fold", id: "Stack, out-of-fold" }, leaky: { en: "Stack, leaked", id: "Stack, bocor" },
  native: { en: "CatBoost's own encoding", id: "Encoding CatBoost sendiri" }, numbers: { en: "Codes as numbers", id: "Kode sebagai angka" }, onehot: { en: "One-hot", id: "One-hot" }, dropped: { en: "City removed", id: "Kota dibuang" },
  curves: { en: "Separate curves", id: "Kurva terpisah" }, interaction: { en: "Two columns act together", id: "Dua kolom bekerja bersama" },
};
const axes: Record<string, Localized> = {
  "training rows": { en: "Training rows", id: "Baris latih" }, "noise columns": { en: "Noise columns added", id: "Kolom noise yang ditambahkan" }, "wrong labels": { en: "Share of wrong labels", id: "Porsi label salah" }, trees: { en: "Trees", id: "Pohon" },
  weight: { en: "Weight of the partner (the rest is CatBoost)", id: "Bobot pasangan (sisanya CatBoost)" }, "models added": { en: "Models added", id: "Model yang ditambahkan" },
};
const datasets: Record<string, Localized> = {
  cancer: { en: "Breast cancer (real, 569 rows)", id: "Kanker payudara (nyata, 569 baris)" }, churn: { en: "Churn (made up, 3,000 rows)", id: "Churn (buatan, 3.000 baris)" }, loan: { en: "Loan default (made up, 3,000 rows)", id: "Gagal bayar (buatan, 3.000 baris)" },
  diabetes: { en: "Diabetes (real, 442 rows)", id: "Diabetes (nyata, 442 baris)" }, prices: { en: "House prices (made up, 3,000 rows)", id: "Harga rumah (buatan, 3.000 baris)" }, friedman: { en: "Friedman test function (made up)", id: "Fungsi uji Friedman (buatan)" },
};
const copy = {
  en: { title: "Measured, not claimed", intro: "Recorded results from 5-fold cross-validation or random splits, repeated with different seeds. They are not live.", do: "What to do:", benchTitle: (n: string) => `${n} against the others`, bench: "Every model on the same folds with one fixed setting each, not tuned. The order would change with tuning and with other data.", higher: "AUC, higher is better", lower: "Error (RMSE), lower is better", lowerLog: "RMSE of the log, lower is better", place: (p: number, n: number) => `Place ${p} of ${n}`, code: "Rerun with research/lessons/sweeps.py and bench.py in the repo.", all: "All models" },
  id: { title: "Diukur, bukan diklaim", intro: "Hasil rekaman dari cross-validation 5 fold atau pembagian acak, diulang dengan seed berbeda. Ini bukan hasil langsung.", do: "Yang harus dilakukan:", benchTitle: (n: string) => `${n} dibanding yang lain`, bench: "Semua model di fold yang sama dengan satu setelan tetap, tanpa tuning. Urutannya akan berubah dengan tuning dan data lain.", higher: "AUC, makin tinggi makin baik", lower: "Kesalahan (RMSE), makin rendah makin baik", lowerLog: "RMSE dari log, makin rendah makin baik", place: (p: number, n: number) => `Peringkat ${p} dari ${n}`, code: "Jalankan ulang dengan research/lessons/sweeps.py dan bench.py di repo.", all: "Semua model" },
};

/** Round axis marks that cover the values. */
export function scale(values: number[], count = 5) {
  const lo = Math.min(...values), hi = Math.max(...values), rough = (hi - lo || 0.01) / (count - 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough)!;
  const digits = Math.max(0, Math.ceil(-Math.log10(step)) + 1);
  const ticks: number[] = [];
  for (let v = Math.floor(lo / step + 1e-9) * step; ; v += step) {
    ticks.push(+v.toFixed(digits));
    if (v >= hi - step * 1e-6) break;
  }
  return { ticks, range: [ticks[0], ticks[ticks.length - 1]] as [number, number] };
}
export function Numbers({ lang, head, rows }: { lang: Lang; head: string[]; rows: string[][] }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer py-2 text-muted hover:text-paper">{text[lang].showTable}</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left tabular-nums text-soft">
          <thead className="text-muted"><tr>{head.map((h, i) => <th key={i} className="py-1 pr-4 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.join()} className="border-t border-hair">{r.map((c, i) => <td key={i} className="py-1 pr-4">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
const label = (key: string, lang: Lang) => names[key]?.[lang] ?? key.replace("=", " ");
const better = (metric: string, lang: Lang) => (metric === "AUC" ? copy[lang].higher : metric.includes("log") ? copy[lang].lowerLog : copy[lang].lower);

function Chart({ sweep, lang }: { sweep: Sweep; lang: Lang }) {
  const show = (v: number) => (v >= 10 ? v.toFixed(1) : v.toFixed(3));
  const foot = <p className="mt-3 text-sm text-muted">{datasets[sweep.data]?.[lang] ?? names[sweep.data]?.[lang]}. {better(sweep.metric, lang)}</p>;
  if (sweep.type === "lines") {
    // The honest score comes first, so it has the same colour as in the simulators.
    const series = Object.entries(sweep.series).sort(([a], [b]) => +(a === "train") - +(b === "train"));
    // One exploding model should not hide the others, so very bad errors are cut off at the top of the chart.
    const values = series.flatMap(([, v]) => v), low = Math.min(...values);
    const cap = sweep.metric === "AUC" ? Infinity : low * 3.2;
    const { range, ticks } = scale(values.map((v) => Math.min(v, cap)));
    const axis = axes[sweep.xLabel]?.[lang] ?? sweep.xLabel;
    return (
      <>
        <LineChart x={sweep.x} even percent={false} range={range} ticks={ticks} xLabel={axis} yLabel={better(sweep.metric, lang)} series={series.map(([key, v], i) => ({ name: label(key, lang), color: COLORS[i], values: v.map((n) => Math.min(n, range[1])), dashed: i > 0 }))} />
        {foot}
        <Numbers lang={lang} head={[axis, ...series.map(([k]) => label(k, lang))]} rows={sweep.x.map((x, i) => [String(x), ...series.map(([, v]) => show(v[i]))])} />
      </>
    );
  }
  const groups = new Map<string, { label: string; mean: number; min: number; max: number }[]>();
  for (const [key, r] of Object.entries(sweep.rows)) {
    const [group, name] = key.includes("|") ? key.split("|") : ["", key];
    groups.set(group, [...(groups.get(group) ?? []), { label: label(name, lang), ...r }]);
  }
  const rows = [...groups.values()].flat(), { range, ticks } = scale(rows.flatMap((r) => [r.min, r.max]));
  return (
    <>
      <RangeDots groups={[...groups].map(([g, list]) => ({ title: g && label(g, lang), rows: list }))} range={range} ticks={ticks} format="decimal" axis="" />
      {foot}
      <Numbers lang={lang} head={["", "min", "mean", "max"]} rows={rows.map((r) => [r.label, show(r.min), show(r.mean), show(r.max)])} />
    </>
  );
}

type Scores = Record<string, Record<string, Range>>;
const scores = bench as Scores;
const keyOf: Record<string, string> = { "linear-regression": "linear", "logistic-regression": "logistic", "decision-tree": "tree", "lda-qda": "lda" };

function Block({ title, body, action, label: tag, children }: { title: string; body: string; action?: string; label?: string; children: ReactNode }) {
  return (
    <div className="grid gap-6 border-t border-hair py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
      <div>
        <h3 className="text-xl font-medium leading-7">{title}</h3>
        <p className="mt-3 max-w-[58ch] leading-7 text-soft">{body}</p>
        {action && <p className="mt-4 max-w-[58ch] leading-7"><span className="text-muted">{tag}</span> {action}</p>}
      </div>
      <div className="min-w-0 rounded-2xl bg-panel p-5 md:p-6">{children}</div>
    </div>
  );
}

export function Results({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const t = copy[lang];
  const mine = keyOf[lesson.slug] ?? lesson.slug;
  const sets = Object.entries(scores).filter(([, models]) => models[mine]);
  if (!lesson.result) return null;
  return (
    <section aria-labelledby="experiments">
      <h2 id="experiments" className="text-3xl font-medium">{t.title}</h2>
      <p className="mb-8 mt-3 max-w-[70ch] leading-7 text-soft">{t.intro}</p>
      <Block title={lesson.result.title[lang]} body={lesson.result.text[lang]} action={lesson.result.action[lang]} label={t.do}>
        <Chart sweep={all[lesson.result.key]} lang={lang} />
      </Block>
      {sets.length > 0 && (
        <Block title={t.benchTitle(lesson.name)} body={t.bench}>
          <div className="space-y-6">
            {sets.map(([set, models]) => {
              const auc = set in { cancer: 1, churn: 1, loan: 1 };
              const order = Object.entries(models).sort(([, a], [, b]) => (auc ? b.mean - a.mean : a.mean - b.mean));
              const values = order.map(([, r]) => r.mean), lo = Math.min(...values), hi = Math.max(...values);
              const place = order.findIndex(([k]) => k === mine) + 1;
              const digits = set === "diabetes" ? 1 : 3;
              return (
                <div key={set}>
                  <p className="flex flex-wrap justify-between gap-x-4 text-sm"><span className="text-soft">{datasets[set][lang]}</span><span className="tabular-nums text-paper">{t.place(place, order.length)}</span></p>
                  <div className="relative mt-3 h-4" aria-hidden="true">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-hair" />
                    {[...order].sort(([a], [b]) => +(a === mine) - +(b === mine)).map(([k, r]) => {
                      const at = (r.mean - lo) / (hi - lo);
                      return <span key={k} title={`${label(k, lang)} ${r.mean.toFixed(digits)}`} className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-panel ${k === mine ? "size-4 bg-lamp" : "size-2.5 bg-[#6f6656]"}`} style={{ left: `${(auc ? at : 1 - at) * 100}%` }} />;
                    })}
                  </div>
                  <p className="mt-1 flex justify-between text-sm tabular-nums text-muted"><span>{(auc ? lo : hi).toFixed(digits)}</span><span className="text-lamp">{models[mine].mean.toFixed(digits)}</span><span>{(auc ? hi : lo).toFixed(digits)} {label(order[0][0], lang)}</span></p>
                  <p className="sr-only">{better(auc ? "AUC" : set === "prices" ? "log" : "", lang)}</p>
                </div>
              );
            })}
          </div>
          <Numbers lang={lang} head={[t.all, ...sets.map(([s]) => datasets[s][lang].split(" (")[0])]} rows={[...new Set(sets.flatMap(([, m]) => Object.keys(m)))].map((k) => [label(k, lang), ...sets.map(([s, m]) => (m[k] ? m[k].mean.toFixed(s === "diabetes" ? 1 : 3) : "–"))])} />
        </Block>
      )}
      <p className="text-sm text-muted">{t.code}</p>
    </section>
  );
}
