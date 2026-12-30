import type { ReactNode } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { RangeDots } from "@/components/charts/range-dots";
import type { Lesson } from "@/content/lessons/types";
import { axes, better, datasets, label, names, sweeps, upward, type Range, type Sweep } from "@/content/lessons/measured";
import { decimal, fixed, text, type Lang } from "@/lib/i18n";
import { scale } from "@/lib/scale";
import bench from "@/research/lessons/bench.json";

const COLORS = ["#5b1f57", "#0f9488", "#6e7b91", "#a87b00"];

const copy = {
  en: { title: "Measured, not claimed", intro: "Recorded results from cross-validation or from rows the model never saw, repeated with different seeds where luck matters. They are not live.", do: "What to do:", benchTitle: (n: string) => `${n} against the others`, bench: "Every model on the same folds with one fixed setting each, not tuned. The order would change with tuning and with other data.", place: (p: number, n: number) => `Place ${p} of ${n}`, code: "Rerun with the scripts in research/lessons in the repo.", all: "All models" },
  id: { title: "Diukur, bukan diklaim", intro: "Hasil rekaman dari cross-validation atau dari baris yang tidak pernah dilihat model, diulang dengan seed berbeda kalau keberuntungan berpengaruh. Ini bukan hasil langsung.", do: "Yang harus dilakukan:", benchTitle: (n: string) => `${n} dibanding yang lain`, bench: "Semua model di fold yang sama dengan satu setelan tetap, tanpa tuning. Urutannya akan berubah dengan tuning dan data lain.", place: (p: number, n: number) => `Peringkat ${p} dari ${n}`, code: "Jalankan ulang dengan skrip di research/lessons di repo.", all: "Semua model" },
};

export function Numbers({ lang, head, rows }: { lang: Lang; head: string[]; rows: string[][] }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="min-h-12 cursor-pointer py-3 font-medium text-press underline-offset-4 hover:underline">{text[lang].showTable}</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left tabular-nums text-soft">
          <thead className="text-muted"><tr>{head.map((h, i) => (h ? <th key={i} className="py-1 pr-4 font-normal">{h}</th> : <td key={i} />))}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.join()} className="border-t border-hair">{r.map((c, i) => <td key={i} className="py-1 pr-4">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}

function Chart({ sweep, only, lang }: { sweep: Sweep; only?: string[]; lang: Lang }) {
  const show = (v: number) => (v >= 10 ? fixed(v, 1, lang) : fixed(v, 3, lang));
  const foot = <p className="mt-3 text-sm text-muted">{datasets[sweep.data]?.[lang] ?? names[sweep.data]?.[lang]}. {better(sweep.metric, lang)}</p>;
  if (sweep.type === "lines") {
    // The honest score comes first, so it has the same colour as in the simulators.
    const series = Object.entries(sweep.series).filter(([k]) => !only || only.includes(k)).sort(([a], [b]) => +(a === "train") - +(b === "train"));
    // One exploding model should not hide the others, so very bad errors are cut off at the top of the chart.
    const values = series.flatMap(([, v]) => v), low = Math.min(...values);
    const cap = sweep.metric === "AUC" || upward[sweep.metric] ? Infinity : low * 3.2;
    const { range, ticks } = scale(values.map((v) => Math.min(v, cap)));
    const axis = axes[sweep.xLabel]?.[lang] ?? sweep.xLabel;
    return (
      <>
        <LineChart lang={lang} x={sweep.x} even percent={false} range={range} ticks={ticks} xLabel={axis} yLabel={better(sweep.metric, lang)} series={series.map(([key, v], i) => ({ name: label(key, lang), color: COLORS[i], values: v.map((n) => Math.min(n, range[1])), dashed: i > 0 }))} />
        {foot}
        <Numbers lang={lang} head={[axis, ...series.map(([k]) => label(k, lang))]} rows={sweep.x.map((x, i) => [decimal(x, lang), ...series.map(([, v]) => show(v[i]))])} />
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
      <RangeDots lang={lang} groups={[...groups].map(([g, list]) => ({ title: g && label(g, lang), rows: list }))} range={range} ticks={ticks} format="decimal" axis="" />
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
      <div className="min-w-0 rounded-2xl bg-card p-5 md:p-6">{children}</div>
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
        <Chart sweep={sweeps[lesson.result.key]} only={lesson.result.only} lang={lang} />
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
                  <p className="flex flex-wrap justify-between gap-x-4 text-sm"><span className="text-soft">{datasets[set][lang]}</span><span className="tabular-nums text-ink">{t.place(place, order.length)}</span></p>
                  <div className="relative mt-3 h-4" aria-hidden="true">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-hair" />
                    {[...order].sort(([a], [b]) => +(a === mine) - +(b === mine)).map(([k, r]) => {
                      const at = (r.mean - lo) / (hi - lo);
                      return <span key={k} title={`${label(k, lang)} ${fixed(r.mean, digits, lang)}`} className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${k === mine ? "size-4 bg-group-a" : "size-2.5 bg-[#8a8595]"}`} style={{ left: `${(auc ? at : 1 - at) * 100}%` }} />;
                    })}
                  </div>
                  <p className="mt-1 flex justify-between text-sm tabular-nums text-muted"><span>{fixed(auc ? lo : hi, digits, lang)}</span><span className="font-semibold text-ink">{fixed(models[mine].mean, digits, lang)}</span><span>{fixed(auc ? hi : lo, digits, lang)} {label(order[0][0], lang)}</span></p>
                  <p className="sr-only">{better(auc ? "AUC" : set === "prices" ? "log" : "", lang)}</p>
                </div>
              );
            })}
          </div>
          <Numbers lang={lang} head={[t.all, ...sets.map(([s]) => datasets[s][lang].split(" (")[0])]} rows={[...new Set(sets.flatMap(([, m]) => Object.keys(m)))].map((k) => [label(k, lang), ...sets.map(([s, m]) => (m[k] ? fixed(m[k].mean, s === "diabetes" ? 1 : 3, lang) : "–"))])} />
        </Block>
      )}
      <p className="text-sm text-muted">{t.code}</p>
    </section>
  );
}
