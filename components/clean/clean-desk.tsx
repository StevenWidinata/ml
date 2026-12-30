"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { CopyCode } from "@/components/lesson/parts";
import { Pick } from "@/components/sim/lab-ui";
import { messyTable, messyText, presets, tableSteps, textSteps } from "@/content/clean";
import type { Lang } from "@/lib/i18n";
import { tableCode, textCode } from "@/lib/clean-code";
import { clean, ORDER, type StepKey } from "@/lib/sim/clean";
import { cleanTable, parse, TABLE_ORDER, toCsv, type Grid, type TableStep } from "@/lib/table";
import { changedWords, Marked } from "./marked";

const LETTERS = 6000, BYTES = 2_000_000, ROWS = 5000, SHOWN = 40;
const copy = {
  en: {
    text: "Text", table: "Table", input: "Your text, one review per line", tableInput: "Your table, with the column names in the first line", example: "Back to the example", steps: "Steps, always in this order", show: "Show the changes of", all: "All steps together", changed: "What changed", changedNote: "Struck through went away, amber came in.", empty: "Nothing to clean yet. Paste a few lines on the left.",
    words: (n: number) => `${n} ${n === 1 ? "word" : "words"}`, vocabulary: "Different words", vocabularyNote: "Fewer different words means more examples of each one.", code: "The same steps in Python", download: "Download clean.csv", open: "Or open a CSV file. It stays on this computer.", tooBig: "That file is larger than 2 MB. Clean a sample of it here, then run the Python on the whole file.", unreadable: "This file could not be read. Save it as CSV in UTF-8 and try again.",
    cells: (n: number) => `${n} ${n === 1 ? "cell" : "cells"}`, rows: (n: number) => `${n} ${n === 1 ? "row" : "rows"} removed`, columns: (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n)} ${Math.abs(n) === 1 ? "column" : "columns"}`, none: "nothing", now: "The table now", more: (n: number, all: number) => `First ${n} of ${all} rows.`, amber: "Amber cells changed.", cut: `Only the first ${ROWS.toLocaleString("en")} rows were read.`, blank: "empty",
  },
  id: {
    text: "Teks", table: "Tabel", input: "Teksmu, satu ulasan per baris", tableInput: "Tabelmu, dengan nama kolom di baris pertama", example: "Kembali ke contoh", steps: "Langkah, selalu dengan urutan ini", show: "Tampilkan perubahan dari", all: "Semua langkah sekaligus", changed: "Yang berubah", changedNote: "Yang dicoret hilang, yang kuning masuk.", empty: "Belum ada yang dibersihkan. Tempel beberapa baris di kiri.",
    words: (n: number) => `${n} kata`, vocabulary: "Kata berbeda", vocabularyNote: "Makin sedikit kata berbeda, makin banyak contoh untuk masing-masing.", code: "Langkah yang sama di Python", download: "Unduh clean.csv", open: "Atau buka file CSV. File tetap di komputer ini.", tooBig: "File itu lebih besar dari 2 MB. Bersihkan sebagian di sini, lalu jalankan Python di seluruh file.", unreadable: "File ini tidak bisa dibaca. Simpan sebagai CSV dalam UTF-8 dan coba lagi.",
    cells: (n: number) => `${n} sel`, rows: (n: number) => `${n} baris dibuang`, columns: (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n)} kolom`, none: "tidak ada", now: "Tabelnya sekarang", more: (n: number, all: number) => `${n} baris pertama dari ${all}.`, amber: "Sel kuning berubah.", cut: `Hanya ${ROWS.toLocaleString("id")} baris pertama yang dibaca.`, blank: "kosong",
  },
};
const area = "mt-1 w-full rounded-lg border border-hair bg-field p-3 text-base leading-7 text-paper", quiet = "h-11 cursor-pointer rounded-lg border border-hair px-3 text-sm text-paper transition-colors hover:bg-white/5";
const vocabulary = (t: string) => new Set(t.toLowerCase().match(/\S+/g) ?? []).size;
const lines = (t: string) => t.split(/\r?\n/);

function Steps<K extends string>({ order, on, names, counts, lang, onChange }: { order: K[]; on: K[]; names: Record<K, { name: { en: string; id: string }; note: { en: string; id: string } }>; counts: Partial<Record<K, string>>; lang: Lang; onChange: (on: K[]) => void }) {
  return (
    <ul className="divide-y divide-hair">
      {order.map((k) => (
        <li key={k}>
          <label className="grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] gap-x-3 py-3">
            <input type="checkbox" checked={on.includes(k)} onChange={(e) => onChange(e.target.checked ? [...on, k] : on.filter((x) => x !== k))} className="mt-0.5 size-5 cursor-pointer accent-lamp" />
            <span className="font-medium">{names[k].name[lang]}<span className="mt-0.5 block text-sm font-normal leading-6 text-muted">{names[k].note[lang]}</span></span>
            <span className="text-sm leading-6 tabular-nums text-soft">{on.includes(k) ? counts[k] : ""}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
function Code({ code, title, lang }: { code: string; title: string; lang: Lang }) {
  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="text-2xl font-medium">{title}</h2><CopyCode code={code} lang={lang} /></div>
      <pre tabIndex={0} className="mt-3 max-h-[28rem] overflow-auto rounded-2xl bg-panel p-5 text-sm leading-6 text-soft"><code>{code}</code></pre>
    </section>
  );
}

function TextDesk({ lang }: { lang: Lang }) {
  const t = copy[lang], [text, setText] = useState(messyText), [on, setOn] = useState<StepKey[]>(presets[0].steps), [focus, setFocus] = useState<StepKey | "all">("all");
  const runs = useMemo(() => { const rows = lines(text).map((line) => clean(line, on)); return ORDER.filter((k) => on.includes(k)).map((key, i) => ({ key, before: rows.map((r) => r[i].before), after: rows.map((r) => r[i].after) })); }, [text, on]);
  const counts = useMemo(() => Object.fromEntries(runs.map((r) => [r.key, t.words(r.before.reduce((n, b, i) => n + changedWords(b, r.after[i]), 0))])), [runs, t]);
  const one = focus !== "all" ? runs.find((r) => r.key === focus) : undefined, before = one?.before ?? lines(text), after = one?.after ?? runs.at(-1)?.after ?? before;
  const now = (runs.at(-1)?.after ?? lines(text)).join("\n");
  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-12">
        <div className="min-w-0">
          <label className="block text-sm text-soft">{t.input}<textarea value={text} rows={7} maxLength={LETTERS} spellCheck={false} onChange={(e) => setText(e.target.value)} className={area} /></label>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {presets.map((p) => <button key={p.name.en} type="button" aria-pressed={ORDER.every((k) => p.steps.includes(k) === on.includes(k))} onClick={() => setOn(p.steps)} className={`${quiet} aria-pressed:bg-surface aria-pressed:text-lamp`}>{p.name[lang]}</button>)}
            {text !== messyText && <button type="button" onClick={() => setText(messyText)} className={quiet}>{t.example}</button>}
          </div>
          <section aria-live="polite" className="mt-8 rounded-2xl bg-panel p-5 md:p-7">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl font-medium">{t.changed}</h2><p className="mt-1 text-sm text-muted">{t.changedNote}</p></div>
              <div className="w-full text-sm text-soft sm:w-60"><Pick label={t.show} value={one ? focus : "all"} options={[{ value: "all" as const, label: t.all }, ...runs.map((r) => ({ value: r.key, label: textSteps[r.key].name[lang] }))]} onChange={setFocus} /></div></div>
            {text.trim() ? <ol className="mt-5 space-y-4">{before.map((b, i) => b.trim() && <li key={i} className="break-words text-lg leading-8 [overflow-wrap:anywhere]"><Marked before={b} after={after[i]} /></li>)}</ol> : <p className="mt-5 leading-7 text-soft">{t.empty}</p>}
            <p className="mt-6 border-t border-hair pt-5 text-soft"><span className="mr-3">{t.vocabulary}</span><span className="text-2xl font-medium tabular-nums text-paper">{vocabulary(text)}</span><span aria-hidden="true" className="mx-2 text-muted">→</span><span className="text-2xl font-medium tabular-nums text-lamp">{vocabulary(now)}</span><span className="mt-1 block text-sm text-muted">{t.vocabularyNote}</span></p>
          </section>
        </div>
        <div><h2 className="mb-1 text-sm text-muted">{t.steps}</h2><Steps order={ORDER} on={on} names={textSteps} counts={counts} lang={lang} onChange={setOn} /></div>
      </div>
      <Code code={textCode(on)} title={t.code} lang={lang} />
    </>
  );
}

function TableDesk({ lang }: { lang: Lang }) {
  const t = copy[lang], [text, setText] = useState(messyTable), [name, setName] = useState("messy.csv"), [on, setOn] = useState<TableStep[]>(TABLE_ORDER), [problem, setProblem] = useState("");
  const read = useMemo(() => parse(text, ROWS + 1), [text]);
  const start = useMemo<Grid>(() => ({ header: read.header, rows: read.rows.slice(0, ROWS).map((cells, id) => ({ id, cells })) }), [read]);
  const { grid, log } = useMemo(() => cleanTable(start, on), [start, on]);
  const old = useMemo(() => new Map(start.rows.map((r) => [r.id, new Map(start.header.map((h, i) => [h.trim(), r.cells[i]]))])), [start]);
  const counts = Object.fromEntries(log.map((l) => [l.key, [l.cells && t.cells(l.cells), l.rows && t.rows(l.rows), l.columns && t.columns(l.columns)].filter(Boolean).join(", ") || t.none]));
  async function open(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > BYTES) return setProblem(t.tooBig);
    try { setText(await file.text()); setName(file.name); setProblem(""); } catch { setProblem(t.unreadable); }
  }
  function save() {
    const url = URL.createObjectURL(new Blob([toCsv(grid)], { type: "text/csv" })), a = document.createElement("a");
    a.href = url; a.download = "clean.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-12">
        <div className="min-w-0">
          <label className="block text-sm text-soft">{t.tableInput}<textarea value={text.length > 60_000 ? `${text.slice(0, 60_000)}…` : text} readOnly={text.length > 60_000} rows={7} wrap="off" spellCheck={false} onChange={(e) => { setText(e.target.value); setName("messy.csv"); }} className={`${area} overflow-x-auto font-mono text-sm leading-6`} /></label>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <label className="min-w-0 text-sm text-soft">{t.open}<input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={open} className="mt-1 block max-w-full cursor-pointer text-sm text-soft file:mr-3 file:h-11 file:cursor-pointer file:rounded-lg file:border-0 file:bg-surface file:px-4 file:font-medium file:text-lamp" /></label>
            {text !== messyTable && <button type="button" onClick={() => { setText(messyTable); setName("messy.csv"); setProblem(""); }} className={quiet}>{t.example}</button>}
          </div>
          {problem && <p role="alert" className="mt-3 text-refuse">{problem}</p>}
          {read.rows.length > ROWS && <p className="mt-3 text-sm text-muted">{t.cut}</p>}
          <section className="mt-8 rounded-2xl bg-panel p-5 md:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-2xl font-medium">{t.now}</h2>{grid.rows.length > 0 && <button type="button" onClick={save} className={quiet}>{t.download}</button>}</div>
            {grid.rows.length ? <>
              <p className="mt-1 text-sm text-muted">{t.amber} {grid.rows.length > SHOWN && t.more(SHOWN, grid.rows.length)}</p>
              <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t.now}><table className="w-full whitespace-nowrap text-left text-sm tabular-nums">
                <thead className="text-muted"><tr>{grid.header.map((h, i) => <th key={i} className="max-w-48 truncate py-2 pr-5 font-normal">{h}</th>)}</tr></thead>
                <tbody>{grid.rows.slice(0, SHOWN).map((r) => <tr key={r.id} className="border-t border-hair">{r.cells.map((v, i) => { const was = old.get(r.id)!.get(grid.header[i]), moved = was !== v; return <td key={i} title={moved && was !== undefined ? was : undefined} className={`max-w-60 truncate py-2 pr-5 ${moved ? "text-lamp" : "text-soft"}`}>{v || <span className={moved ? "" : "text-muted"}>{t.blank}</span>}</td>; })}</tr>)}</tbody>
              </table></div>
            </> : <p className="mt-4 leading-7 text-soft">{t.empty}</p>}
          </section>
        </div>
        <div><h2 className="mb-1 text-sm text-muted">{t.steps}</h2><Steps order={TABLE_ORDER} on={on} names={tableSteps} counts={counts} lang={lang} onChange={setOn} /></div>
      </div>
      <Code code={tableCode(on, name, read.separator)} title={t.code} lang={lang} />
    </>
  );
}

export function CleanDesk({ lang }: { lang: Lang }) {
  const t = copy[lang], [kind, setKind] = useState<"text" | "table">("text");
  return (
    <>
      <div role="group" className="mb-8 flex w-fit gap-1 rounded-xl bg-panel p-1">
        {(["text", "table"] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="h-11 min-w-28 cursor-pointer rounded-lg px-4 text-soft transition-colors hover:text-paper aria-pressed:bg-surface aria-pressed:text-lamp">{t[k]}</button>)}
      </div>
      {kind === "text" ? <TextDesk lang={lang} /> : <TableDesk lang={lang} />}
    </>
  );
}
