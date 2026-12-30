"use client";

import { useState } from "react";
import { advice, spreadAdvice, type Column } from "@/lib/advice";
import { decimal, fixed, type Lang, type Localized } from "@/lib/i18n";

export type Profile = {
  rows: number[];
  target: { kind: string; names?: string[]; share?: number[]; raw?: number[]; rawRange?: (number | null)[]; log?: number[]; logRange?: (number | null)[] };
  columns: Column[];
  correlation: { names: string[]; values: number[][] };
};
const copy = {
  en: { target: "The target", columns: "The columns", pick: "Choose a column", train: "Train", test: "Test", share: "Share of rows", average: "Average target in each range", rate: "Share of positives in each range", overall: "average", raw: "As it is", log: "After a log", rows: "rows", from: "from", to: "to", do: "What this tells you to do next", together: "Which columns move together", togetherText: "Rank correlation. Purple moves in the same direction, teal in the opposite one. A pair near 1 carries the same information twice.", missing: "empty", balance: "Share of each class", half: "The two files here are one random split, made for this chart.", none: "There is none. Nobody labelled these rows, so the charts only show how each column is spread.", all: "All rows" },
  id: { target: "Target", columns: "Kolom", pick: "Pilih kolom", train: "Train", test: "Test", share: "Porsi baris", average: "Rata-rata target di tiap rentang", rate: "Porsi kelas positif di tiap rentang", overall: "rata-rata", raw: "Apa adanya", log: "Setelah log", rows: "baris", from: "dari", to: "sampai", do: "Langkah berikutnya menurut grafik ini", together: "Kolom yang bergerak bersama", togetherText: "Korelasi peringkat. Ungu berarti searah, toska berarti berlawanan. Pasangan mendekati 1 membawa informasi yang sama dua kali.", missing: "kosong", balance: "Porsi tiap kelas", half: "Kedua file di sini adalah satu pembagian acak, dibuat untuk grafik ini.", none: "Tidak ada. Tidak ada yang memberi label pada baris ini, jadi grafik hanya menunjukkan sebaran tiap kolom.", all: "Semua baris" },
};
const short = (v: number, lang: Lang) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : Math.abs(v) >= 10 ? v.toFixed(0) : fixed(v, Math.abs(v) < 0.1 ? 3 : 2, lang));

export function Explorer({ profile, notes, lang, split }: { profile: Profile; notes: Record<string, Localized>; lang: Lang; split: boolean }) {
  const t = copy[lang];
  const none = profile.target.kind === "none", alone = none || profile.rows[1] === 0;
  const [name, setName] = useState(profile.columns[0].name);
  const [log, setLog] = useState(false);
  const [bin, setBin] = useState<number | null>(null);
  const c = profile.columns.find((x) => x.name === name)!;
  const binary = profile.target.kind === "classes" && profile.target.names!.length === 2;
  // Grower 0, 1 and 2 are names. Their average would say nothing.
  const many = profile.target.kind === "classes" && profile.target.names!.length > 2;
  const total = c.train.reduce((s, w, i) => s + (c.target[i] === null ? 0 : w), 0) || 1;
  const average = c.train.reduce((s, w, i) => s + w * (c.target[i] ?? 0), 0) / total;
  const top = Math.max(...c.train, ...c.test), most = Math.max(...c.target.map((v) => v ?? 0), average) * 1.08;
  const least = Math.min(0, ...c.target.map((v) => v ?? 0));
  const histogram = log ? profile.target.log : profile.target.raw;
  const ends = log ? profile.target.logRange : profile.target.rawRange;
  const every = Math.ceil(c.bins.length / 6), named = (b: string) => (c.range ? decimal(b, lang) : b);
  const columns = { gridTemplateColumns: `repeat(${c.bins.length}, minmax(0, 1fr))` };
  const names = profile.correlation.names;

  return (
    <div className="space-y-16">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
        <div>
          <h3 className="text-xl font-medium">{t.target}</h3>
          <p className="mt-2 leading-7 text-soft">{none ? `${profile.rows[0].toLocaleString(lang)} ${t.rows}. ${t.none}` : `${t.train}: ${profile.rows[0].toLocaleString(lang)} ${t.rows}. ${alone ? "" : `${t.test}: ${profile.rows[1].toLocaleString(lang)} ${t.rows}. ${split ? "" : t.half}`}`}</p>
        </div>
        {!none && <div className="rounded-2xl bg-card p-5 md:p-6">
          {histogram ? (
            <>
              <div className="flex gap-1" role="group">
                {[false, true].map((v) => <button key={String(v)} type="button" aria-pressed={log === v} onClick={() => setLog(v)} className={`option text-sm`}>{v ? t.log : t.raw}</button>)}
              </div>
              <div className="mt-4 flex h-32 items-end gap-0.5" role="img" aria-label={`${t.target}, ${log ? t.log : t.raw}`}>
                {histogram.map((v, i) => <span key={i} title={`${v}`} className="flex-1 rounded-t-[3px] bg-group-a" style={{ height: `${(v / Math.max(...histogram)) * 100}%` }} />)}
              </div>
              <p className="mt-2 flex justify-between text-sm tabular-nums text-muted"><span>{ends![0]!.toLocaleString(lang)}</span><span>{ends![1]!.toLocaleString(lang)}</span></p>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">{t.balance}</p>
              {profile.target.names!.map((n, i) => (
                <div key={n} className="mt-3 grid grid-cols-[minmax(2rem,auto)_minmax(0,1fr)_4rem] items-center gap-3 text-sm tabular-nums">
                  <span className="max-w-32 truncate text-soft">{n}</span>
                  <span className="h-5"><span className="block h-full rounded-r-[4px] bg-group-a" style={{ width: `max(2px, ${profile.target.share![i] * 100}%)` }} /></span>
                  <span className="text-right">{fixed(profile.target.share![i] * 100, 1, lang)}%</span>
                </div>
              ))}
            </>
          )}
        </div>}
      </section>

      <section>
        <h3 className="text-xl font-medium">{t.columns}</h3>
        <div className="mt-5 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <label className="lg:hidden">
            <span className="mb-1 block text-sm text-muted">{t.pick}</span>
            <select value={name} onChange={(e) => { setName(e.target.value); setBin(null); }} className="control h-12 w-full px-3 text-base">
              {profile.columns.map((x) => <option key={x.name}>{x.name}</option>)}
            </select>
          </label>
          <ul className="max-lg:hidden">
            {profile.columns.map((x) => (
              <li key={x.name}>
                <button type="button" aria-pressed={x.name === name} onClick={() => { setName(x.name); setBin(null); }} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-left text-sm font-medium text-change transition-colors hover:bg-change-tint aria-pressed:bg-change aria-pressed:text-white">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{x.name}</span>
                  {x.missing[0] > 0 && <span className="tabular-nums">{Math.round(x.missing[0] * 100)}% {t.missing}</span>}
                </button>
              </li>
            ))}
          </ul>
          <div className="min-w-0 rounded-2xl bg-card p-5 md:p-6">
            <p className="font-medium [overflow-wrap:anywhere]">{c.name}</p>
            {notes[c.name] && <p className="mt-1 text-sm leading-6 text-soft">{notes[c.name][lang]}</p>}
            <div className="mt-5 flex min-h-6 flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
              <span className="text-muted">{t.share}</span>
              {(alone ? [[t.all, c.train, "bg-group-a"] as const] : ([[t.train, c.train, "bg-group-a"], [t.test, c.test, "bg-group-b"]] as const)).map(([n, v, color]) => (
                <span key={n} className="flex items-center gap-2"><span className={`size-3 rounded-[3px] ${color}`} />{n}{bin !== null && <span className="tabular-nums text-ink">{fixed(v[bin] * 100, 1, lang)}%</span>}</span>
              ))}
              {bin !== null && <span className="tabular-nums text-muted">{c.name}: {named(c.bins[bin])}</span>}
            </div>
            <div onPointerLeave={() => setBin(null)}>
              <div className="mt-3 grid h-32 items-end gap-0.5 border-b border-hair" style={columns}>
                {c.bins.map((b, i) => (
                  <span key={b} onPointerEnter={() => setBin(i)} className={`flex h-full items-end gap-px ${bin === i ? "bg-press-tint" : ""}`}>
                    <span className="flex-1 rounded-t-[2px] bg-group-a" style={{ height: `${(c.train[i] / top) * 100}%` }} />
                    {!alone && <span className="flex-1 rounded-t-[2px] bg-group-b" style={{ height: `${(c.test[i] / top) * 100}%` }} />}
                  </span>
                ))}
              </div>
              {!none && !many && c.target.some((v) => v !== null) && <><p className="mt-6 flex min-h-6 flex-wrap gap-x-5 text-sm text-muted">
                {binary ? t.rate : t.average}
                <span className="tabular-nums">{t.overall} {short(average, lang)}</span>
                {bin !== null && c.target[bin] !== null && <span className="tabular-nums text-ink">{short(c.target[bin]!, lang)}</span>}
              </p>
              <div className="relative mt-3 grid h-28 gap-0.5" style={columns}>
                <span className="absolute inset-x-0 h-px bg-muted/60" style={{ bottom: `${((average - least) / (most - least)) * 100}%` }} />
                {c.target.map((v, i) => (
                  <span key={i} onPointerEnter={() => setBin(i)} className={`relative h-full ${bin === i ? "bg-press-tint" : ""}`}>
                    {v !== null && <span className="absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-group-a ring-2 ring-card" style={{ bottom: `${((v - least) / (most - least)) * 100}%` }} />}
                  </span>
                ))}
              </div></>}
              <div className="mt-2 grid gap-0.5 overflow-x-clip text-xs tabular-nums text-muted" style={columns} aria-hidden="true">
                {c.bins.map((b, i) => <span key={b} className={`whitespace-nowrap text-center ${named(b).length > 12 ? "truncate" : ""}`}>{i % every === 0 && named(b)}</span>)}
              </div>
            </div>
            <div className="sr-only"><table>
              <caption>{c.name}</caption>
              <thead><tr><th>{c.name}</th><th>{alone ? t.all : t.train}</th>{!alone && <th>{t.test}</th>}{!none && !many && <th>{t.average}</th>}</tr></thead>
              <tbody>{c.bins.map((b, i) => <tr key={b}><th>{named(b)}</th><td>{c.train[i]}</td>{!alone && <td>{c.test[i]}</td>}{!none && !many && <td>{c.target[i]}</td>}</tr>)}</tbody>
            </table></div>
            <div className="mt-6 border-t border-hair pt-5" aria-live="polite">
              <p className="text-sm text-muted">{t.do}</p>
              <ul className="mt-2 space-y-2 leading-7 text-soft">{(none ? spreadAdvice(c) : advice(c, many ? null : average, split)).map((a) => <li key={a.en} className="max-w-[68ch]">{a[lang]}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {names.length > 1 && <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
        <div>
          <h3 className="text-xl font-medium">{t.together}</h3>
          <p className="mt-2 max-w-[46ch] leading-7 text-soft">{t.togetherText}</p>
        </div>
        <div className="overflow-x-auto rounded-2xl bg-card p-5 md:p-6">
          <table className="border-separate border-spacing-0.5 text-xs tabular-nums">
            <thead><tr><td />{names.map((n) => <th key={n} scope="col" className="h-28 w-10 min-w-10 align-bottom font-normal text-muted"><span className="mx-auto block max-h-28 overflow-hidden text-left [writing-mode:vertical-rl] rotate-180">{n}</span></th>)}</tr></thead>
            <tbody>
              {names.map((n, i) => (
                <tr key={n}>
                  <th scope="row" className="whitespace-nowrap pr-2 text-right font-normal text-muted">{n}</th>
                  {profile.correlation.values[i].map((v, j) => (
                    <td key={j} className={`h-9 rounded-[3px] text-center text-ink`} style={{ background: i === j ? "transparent" : `color-mix(in oklab, var(--color-${v < 0 ? "zero" : "one"}) ${Math.round(Math.abs(v) * 35)}%, #ffffff)` }}>{i === j ? "" : fixed(v, 2, lang).replace(/0([.,])/, "$1")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>}
    </div>
  );
}
