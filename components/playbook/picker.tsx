"use client";

import Link from "next/link";
import { useState } from "react";
import { Pick } from "@/components/sim/lab-ui";
import { choose, goalsFor, labels, type Answers, type Data, type Plan } from "@/content/playbook/picker";
import type { Lang, Localized } from "@/lib/i18n";

/** What first-place posts since 2023 named, per kind of competition. Counted on the server. */
export type Evidence = { since: number; posts: number; tools: { name: string; count: number }[]; examples: { title: string; year: number; url: string; note: Localized }[] };
const copy = {
  en: { data: "What do you have?", goal: "What must you predict?", rows: "How many training rows?", hidden: "What is in the hidden test set?", gpu: "Do you have a GPU?", yes: "Yes", no: "No", first: "Start with", main: "Then spend your time on", partner: "Add to the blend", split: "Split it like this", careful: "Watch out", evidence: (n: number, y: number, mixed: boolean) => `What winners used. ${n} first-place posts ${mixed ? "outside tables, text, images, sound and time series" : "on this kind of data"} since ${y} were searched for these names. A mention is not proof that it was in the final solution.`, similar: "Winners of this kind", practise: "Practise it first", notebook: "Start from a notebook", of: (a: number, b: number) => `${a} of ${b}` },
  id: { data: "Apa yang kamu punya?", goal: "Apa yang harus diprediksi?", rows: "Berapa baris latih?", hidden: "Apa isi test set tersembunyi?", gpu: "Kamu punya GPU?", yes: "Ya", no: "Tidak", first: "Mulai dengan", main: "Lalu habiskan waktumu di", partner: "Tambahkan ke blend", split: "Bagi seperti ini", careful: "Hati-hati", evidence: (n: number, y: number, mixed: boolean) => `Yang dipakai para juara. ${n} tulisan juara pertama ${mixed ? "di luar tabel, teks, gambar, suara, dan deret waktu" : "untuk jenis data ini"} sejak ${y} dicari untuk nama-nama ini. Disebut bukan berarti pasti ada di solusi akhir.`, similar: "Juara di jenis ini", practise: "Latihan dulu", notebook: "Mulai dari notebook", of: (a: number, b: number) => `${a} dari ${b}` },
};

export function Picker({ lang, evidence, names, cases }: { lang: Lang; evidence: Record<Plan["kind"], Evidence>; names: Record<string, string>; cases: Record<string, string> }) {
  const t = copy[lang], [a, setA] = useState<Answers>({ data: "table", goal: "yesno", rows: "small", gpu: false, hidden: "same" });
  const plan = choose(a), e = evidence[plan.kind], goals = goalsFor[a.data], options = <K extends string>(set: Record<K, Localized>, keys = Object.keys(set) as K[]) => keys.map((value) => ({ value, label: set[value][lang] }));
  const link = "text-lamp underline decoration-1 underline-offset-4 hover:decoration-2";
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] lg:gap-20">
      <div className="space-y-5 self-start text-soft lg:sticky lg:top-28">
        <Pick label={t.data} value={a.data} options={options(labels.data)} onChange={(data: Data) => setA({ ...a, data, goal: goalsFor[data].includes(a.goal) ? a.goal : goalsFor[data][0] })} />
        {goals.length > 1 && <Pick label={t.goal} value={a.goal} options={options(labels.goal, goals)} onChange={(goal) => setA({ ...a, goal })} />}
        <Pick label={t.rows} value={a.rows} options={options(labels.rows)} onChange={(rows) => setA({ ...a, rows })} />
        {a.data !== "groups" && a.data !== "time" && <Pick label={t.hidden} value={a.hidden} options={options(labels.hidden)} onChange={(hidden) => setA({ ...a, hidden })} />}
        <Pick label={t.gpu} value={a.gpu ? "yes" : "no"} options={[{ value: "no", label: t.no }, { value: "yes", label: t.yes }]} onChange={(v) => setA({ ...a, gpu: v === "yes" })} />
      </div>
      <div className="min-w-0">
        <div aria-live="polite">
          {([[t.first, plan.first], [t.main, plan.main], [t.partner, plan.partner], [t.split, plan.split]] as const).map(([title, m], i) => (
            <div key={title} className={`grid gap-1 border-hair py-6 leading-7 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8 ${i ? "border-t" : "pt-0"}`}>
              <h2 className="text-muted">{title}</h2>
              <div><Link href={`/learn/${m.slug}`} className={`font-medium ${i === 1 ? "text-3xl leading-tight" : "text-xl"} ${link}`}>{names[m.slug]}</Link><p className="mt-1 max-w-[58ch] text-soft">{m.why[lang]}</p></div>
            </div>
          ))}
          {plan.careful.length > 0 && <div className="grid gap-1 border-t border-hair py-6 leading-7 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8"><h2 className="text-muted">{t.careful}</h2><ul className="max-w-[58ch] space-y-3 text-soft">{plan.careful.map((c) => <li key={c.en}>{c[lang]}</li>)}</ul></div>}
          <p className="flex flex-wrap gap-x-8 gap-y-2 border-t border-hair py-6 text-muted">
            <span>{t.practise}: <Link href={`/practice/${plan.practice}`} className={link}>{cases[plan.practice]}</Link></span>
            {plan.notebook && <span>{t.notebook}: <Link href={`/playbook/notebooks#${plan.notebook}`} className={link}>{names[`notebook:${plan.notebook}`]}</Link></span>}
          </p>
        </div>
        <div className="mt-8 rounded-2xl bg-panel p-6 md:p-8">
          <p className="max-w-[62ch] text-sm leading-6 text-muted">{t.evidence(e.posts, e.since, plan.kind === "other")}</p>
          <ul className="mt-5 grid gap-x-10 gap-y-3 sm:grid-cols-2">{e.tools.map((x) => (
            <li key={x.name}><div className="flex justify-between gap-4"><span>{x.name}</span><span className="whitespace-nowrap tabular-nums text-muted">{t.of(x.count, e.posts)}</span></div><div aria-hidden="true" className="mt-1.5 h-1.5 bg-field"><div className="h-full bg-brass" style={{ width: `${(x.count / e.posts) * 100}%` }} /></div></li>
          ))}</ul>
          {e.examples.length > 0 && <h3 className="mt-8 font-medium">{t.similar}</h3>}
          <ul className="mt-3 space-y-4 leading-7">{e.examples.map((x) => <li key={x.url}><p className="text-soft">{x.note[lang]}</p><a href={x.url} target="_blank" rel="noreferrer" className="text-sm text-muted underline underline-offset-4 hover:text-paper">{x.title}, {x.year}</a></li>)}</ul>
        </div>
      </div>
    </div>
  );
}
