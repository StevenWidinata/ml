"use client";

import { LineChart } from "@/components/charts/line-chart";
import type { Case } from "@/content/practice/cases";
import { fixed, type Lang } from "@/lib/i18n";
import { scale } from "@/lib/scale";

export type ChartData = Record<string, { x: (string | number)[]; series: Record<string, (number | null)[]> }>;
const COLORS = ["#c98a2b", "#4f93d8"];

/** One chart per row with what it shows and what to do about it. */
export function ChartNotes({ charts, data, lang }: { charts: NonNullable<Case["charts"]>; data: ChartData; lang: Lang }) {
  return (
    <div className="space-y-14 md:space-y-20">
      {charts.map((c) => {
        const { x, series } = data[c.key], names = Object.keys(c.names), values = names.flatMap((n) => series[n].map((v) => v ?? 0));
        const { range, ticks } = scale([0, ...values]);
        const bars = x.length <= 8 && typeof x[0] === "string";
        const show = (v: number) => (c.percent ? `${Math.round(v * 100)}%` : v >= 100 ? fixed(v, 0, lang) : fixed(v, 2, lang));
        return (
          <div key={c.key} className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
            <div className="leading-7">
              <h3 className="text-xl font-medium">{c.title[lang]}</h3>
              <p className="mt-2 max-w-[56ch] text-soft">{c.text[lang]}</p>
              <p className="mt-3 max-w-[56ch]">{c.action[lang]}</p>
            </div>
            <div className="min-w-0 rounded-2xl bg-panel p-5 md:p-6">
              {bars ? (
                <figure>
                  {names.length > 1 && <figcaption className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">{names.map((n, i) => <span key={n} className="flex items-center gap-2"><span className="size-3 rounded-[3px]" style={{ background: COLORS[i] }} />{c.names[n][lang]}</span>)}</figcaption>}
                  <dl className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 text-sm">
                    {x.map((label, i) => (
                      <div key={label} className="contents">
                        <dt className="text-soft">{label}</dt>
                        <dd className="grid gap-0.5" aria-hidden="true">{names.map((n, j) => <span key={n} className="h-4 rounded-r-[4px]" style={{ width: `${((series[n][i] ?? 0) / Math.max(...values)) * 100}%`, background: COLORS[j] }} />)}</dd>
                        <dd className="grid gap-0.5 text-right text-xs leading-4 tabular-nums">{names.map((n) => <span key={n}><span className="sr-only">{c.names[n][lang]} </span>{show(series[n][i] ?? 0)}</span>)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 text-sm text-muted">{names.length > 1 ? c.x[lang] : `${c.x[lang]}: ${c.names[names[0]][lang].toLowerCase()}`}</p>
                </figure>
              ) : (
                <LineChart lang={lang} x={x} even percent={!!c.percent} range={range} ticks={ticks} xLabel={c.x[lang]} yLabel={c.title[lang]} series={names.map((n, i) => ({ name: c.names[n][lang], color: COLORS[i], values: series[n].map((v) => v ?? 0), dashed: i > 0 }))} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
