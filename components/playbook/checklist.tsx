"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { stages } from "@/content/playbook/checklist";
import type { Lang } from "@/lib/i18n";
import { setDone, useProgress } from "@/lib/progress";
import { useStored } from "@/lib/stored";

type Dates = { from: string; to: string };
const NONE: Dates = { from: "", to: "" }, DAY = 86_400_000;
const isDay = (v: unknown): v is string => typeof v === "string" && (v === "" || /^\d{4}-\d\d-\d\d$/.test(v));
const isDates = (v: unknown): v is Dates => !!v && typeof v === "object" && isDay((v as Dates).from) && isDay((v as Dates).to);
const at = (v: string) => (v ? Date.parse(`${v}T00:00:00Z`) : NaN);
const copy = {
  en: { from: "You start on", to: "The competition ends on", plan: "Enter both dates to get a plan.", wrong: "The end must be after the start.", days: (n: number) => `${n} ${n === 1 ? "day" : "days"}`, now: "You are here", read: "Read more", winner: (n: string) => `Winner: ${n}`, count: (a: number, b: number) => `${a} of ${b} done`, reset: "Start a new competition", sure: "Untick everything?", yes: "Yes, untick all", no: "Keep them", saved: "Ticks and dates are saved in this browser only." },
  id: { from: "Kamu mulai tanggal", to: "Kompetisi berakhir tanggal", plan: "Isi kedua tanggal untuk mendapat rencana.", wrong: "Tanggal akhir harus sesudah tanggal mulai.", days: (n: number) => `${n} hari`, now: "Kamu di sini", read: "Baca lagi", winner: (n: string) => `Juara: ${n}`, count: (a: number, b: number) => `${a} dari ${b} selesai`, reset: "Mulai kompetisi baru", sure: "Hapus semua centang?", yes: "Ya, hapus semua", no: "Biarkan", saved: "Centang dan tanggal hanya disimpan di browser ini." },
};

export function Checklist({ lang, winners, names }: { lang: Lang; winners: Record<string, { title: string; url: string; note: string }>; names: Record<string, string> }) {
  const t = copy[lang], progress = useProgress(), [dates, setDates] = useStored<Dates>("ml:plan", NONE, isDates), [asking, setAsking] = useState(false), [today, setToday] = useState<number | null>(null);
  useEffect(() => { const timer = setTimeout(() => { const d = new Date(); setToday(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); }, 0); return () => clearTimeout(timer); }, []);
  const a = at(dates.from), b = at(dates.to), ok = b > a, both = !!dates.from && !!dates.to, day = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", timeZone: "UTC" });
  const id = (s: string, i: number) => `check:${s}:${i}`, all = stages.flatMap((s) => s.items.map((_, i) => id(s.slug, i))), done = all.filter((x) => progress.has(x)).length;
  const span = (from: number, to: number) => { const n = Math.round((b - a) / DAY), x = Math.min(n, Math.round(from * n)), y = to === from ? x : Math.max(x, Math.round(to * n) - (to < 1 ? 1 : 0)); return [a + x * DAY, a + y * DAY] as const; };
  const field = "mt-1 block h-11 w-full rounded-lg border border-hair bg-field px-3 text-paper [color-scheme:dark]", quiet = "min-h-11 cursor-pointer rounded-lg bg-surface px-4 py-2 text-sm text-paper transition-colors hover:bg-[#2c241c]";
  return (
    <>
      <div className="grid max-w-2xl gap-5 text-sm text-soft sm:grid-cols-2">
        <label>{t.from}<input type="date" name="from" value={dates.from} max={dates.to || undefined} onChange={(e) => setDates({ ...dates, from: e.target.value })} className={field} /></label>
        <label>{t.to}<input type="date" name="to" value={dates.to} min={dates.from || undefined} onChange={(e) => setDates({ ...dates, to: e.target.value })} className={field} /></label>
      </div>
      <p role="status" className={`mt-3 text-sm ${both && !ok ? "text-refuse" : "text-muted"}`}>{!both ? t.plan : ok ? t.days(Math.round((b - a) / DAY)) : t.wrong}</p>
      <ol className="mt-12">{stages.map((s) => {
        const [x, y] = both && ok ? span(s.from, s.to) : [NaN, NaN], here = today !== null && s.slug !== "after" && s.slug !== "before" && today >= x && today <= y;
        return (
          <li key={s.slug} id={s.slug} className="grid scroll-mt-24 gap-4 border-t border-hair py-10 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-12">
            <div className="leading-7 md:sticky md:top-24 md:self-start">
              <h2 className="text-2xl font-medium leading-8">{s.title[lang]}</h2>
              {both && ok && <p className="tabular-nums text-lamp">{x === y || s.slug === "before" ? day.format(x) : day.formatRange(x, y)}{here && <span className="block text-sm text-paper">{t.now}</span>}</p>}
              <p className="mt-1 text-soft">{s.goal[lang]}</p>
            </div>
            <ul>{s.items.map((item, i) => {
              const key = id(s.slug, i), w = item.winner ? winners[item.winner] : null;
              return (
                <li key={key} className="py-2">
                  <label className="flex cursor-pointer gap-3 rounded-lg leading-7 has-focus-visible:outline-2 has-focus-visible:outline-lamp"><input type="checkbox" checked={progress.has(key)} onChange={(e) => setDone(key, e.target.checked)} className="peer mt-1 size-5 shrink-0 cursor-pointer accent-lamp outline-none" /><span className="max-w-[62ch] peer-checked:text-muted">{item.text[lang]}</span></label>
                  {(item.href || w) && <p className="ml-8 max-w-[62ch] text-sm leading-6 text-muted">{w && <>{w.note} <a href={w.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-paper">{t.winner(w.title)}</a>. </>}{item.href && <Link href={item.href} className="text-soft underline underline-offset-4 hover:text-paper">{names[item.href]}</Link>}</p>}
                </li>
              );
            })}</ul>
          </li>
        );
      })}</ol>
      <div className="flex flex-wrap items-center gap-4 border-t border-hair pt-8">
        <p className="mr-auto text-soft">{t.count(done, all.length)}. <span className="text-muted">{t.saved}</span></p>
        {asking ? <><span>{t.sure}</span><button type="button" onClick={() => { all.forEach((x) => setDone(x, false)); setDates(NONE); setAsking(false); }} className={quiet}>{t.yes}</button><button type="button" onClick={() => setAsking(false)} className={quiet}>{t.no}</button></> : done > 0 && <button type="button" onClick={() => setAsking(true)} className={quiet}>{t.reset}</button>}
      </div>
    </>
  );
}
