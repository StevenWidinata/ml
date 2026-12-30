"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fixed, type Lang } from "@/lib/i18n";
import { useStored } from "@/lib/stored";
import { problemText, reveal, Upload, type Scored } from "./upload";

type Run = { start: number; hours: number; limit: number; list: Scored[]; picks: number[]; end: { mine: number[]; rivals: { private: number; did: Record<Lang, string> }[] } | null };
type Saved = { run: Run | null; past: { place: number; of: number; at: number; hours: number }[] };
const EMPTY: Saved = { run: null, past: [] };
const num = Number.isFinite;
const isSaved = (v: unknown): v is Saved => {
  const s = v as Saved | null, r = s?.run;
  return !!s && typeof s === "object" && Array.isArray(s.past) && s.past.every((p) => p && num(p.place) && num(p.of) && num(p.at)) && (r === null || (!!r && num(r.start) && num(r.hours) && num(r.limit) && Array.isArray(r.picks) && Array.isArray(r.list) && r.list.every((e) => e && typeof e.file === "string" && num(e.public) && num(e.at) && typeof e.sealed === "string")
    && (r.end === null || (!!r.end && Array.isArray(r.end.mine) && r.end.mine.length === r.list.length && Array.isArray(r.end.rivals) && r.end.rivals.every((x) => x && num(x.private) && typeof x.did?.en === "string" && typeof x.did?.id === "string")))));
};
const FORMATS = [{ hours: 2, limit: 5 }, { hours: 24, limit: 10 }, { hours: 168, limit: 20 }];

const copy = {
  en: {
    choose: "How long do you want?", format: (h: number) => (h === 2 ? "Two hours" : h === 24 ? "One day" : "One week"), sends: (n: number) => `${n} submissions`,
    about: ["Two hours teach you to reach a valid file fast.", "One day leaves time for features and one blend.", "One week is close to a real competition."], start: "Start the clock",
    rules: ["The clock keeps running when you close the page.", "You see public scores only, from about 30% of the test rows.", "Before the end, tick the two files you trust most. The better one on the private rows counts.", "The worked solution is on the case page. Leave it closed until you finish."],
    left: "Time left", over: "Time is up", used: (a: number, b: number) => `${a} of ${b} submissions used`, finish: "End now and open the private board", open: "Open the private board", sure: "Yes, end the run", back: "Keep going",
    mine: "Your files", file: "File", pub: "Public", priv: "Private", pick: "Final pick", auto: "Nothing ticked, so your two best public files count.", none: "Send at least one file to be ranked.",
    board: "Public board", final: "Private board", place: "Place", team: "Team", you: "You", anon: (i: number) => `Team ${i}`, moved: "Moved", did: "What they did",
    teams: (n: number) => `The other ${n} teams are real models that we trained and scored on this case.`, later: "You learn what each one did at the end.",
    result: (p: number, of: number) => `You finished ${p} of ${of}`, notRanked: "You sent no file, so you are not ranked.", from: (a: number, b: number) => (a === b ? `You held the place you had on the public board.` : a > b ? `You were number ${a} on the public board and climbed to ${b}.` : `You were number ${a} on the public board and fell to ${b}.`),
    missed: (f: string, s: string) => `Your best private file was ${f} with ${s}, and you did not pick it. What did you trust instead?`, good: "You picked your best private file. That is a skill of its own.",
    next: "Now read the worked solution", again: "Start another run", past: "Earlier runs", pastRow: (p: number, of: number) => `${p} of ${of}`, day: "d", hour: "h", min: "min", sec: "s",
  },
  id: {
    choose: "Berapa lama waktumu?", format: (h: number) => (h === 2 ? "Dua jam" : h === 24 ? "Satu hari" : "Satu minggu"), sends: (n: number) => `${n} submission`,
    about: ["Dua jam melatihmu membuat file yang valid dengan cepat.", "Satu hari cukup untuk fitur dan satu blend.", "Satu minggu mendekati kompetisi sungguhan."], start: "Mulai hitung waktu",
    rules: ["Waktu tetap berjalan saat halaman ditutup.", "Kamu hanya melihat skor publik, dari sekitar 30% baris test.", "Sebelum selesai, centang dua file yang paling kamu percaya. Yang lebih baik di baris privat yang dihitung.", "Solusi lengkap ada di halaman kasus. Jangan dibuka sampai kamu selesai."],
    left: "Sisa waktu", over: "Waktu habis", used: (a: number, b: number) => `${a} dari ${b} submission terpakai`, finish: "Akhiri sekarang dan buka papan privat", open: "Buka papan privat", sure: "Ya, akhiri", back: "Lanjutkan",
    mine: "File-mu", file: "File", pub: "Publik", priv: "Privat", pick: "Pilihan akhir", auto: "Tidak ada yang dicentang, jadi dua file publik terbaikmu yang dihitung.", none: "Kirim minimal satu file supaya masuk peringkat.",
    board: "Papan publik", final: "Papan privat", place: "Peringkat", team: "Tim", you: "Kamu", anon: (i: number) => `Tim ${i}`, moved: "Bergeser", did: "Yang mereka lakukan",
    teams: (n: number) => `${n} tim lain adalah model sungguhan yang kami latih dan nilai di kasus ini.`, later: "Di akhir kamu tahu apa yang dilakukan masing-masing.",
    result: (p: number, of: number) => `Kamu selesai di peringkat ${p} dari ${of}`, notRanked: "Kamu tidak mengirim file, jadi tidak masuk peringkat.", from: (a: number, b: number) => (a === b ? `Peringkatmu sama dengan di papan publik.` : a > b ? `Di papan publik kamu peringkat ${a}, lalu naik ke ${b}.` : `Di papan publik kamu peringkat ${a}, lalu turun ke ${b}.`),
    missed: (f: string, s: string) => `File privat terbaikmu adalah ${f} dengan ${s}, tetapi tidak kamu pilih. Apa yang kamu percaya sebagai gantinya?`, good: "Kamu memilih file privat terbaikmu. Itu keterampilan tersendiri.",
    next: "Sekarang baca solusi lengkapnya", again: "Mulai lagi", past: "Sebelumnya", pastRow: (p: number, of: number) => `${p} dari ${of}`, day: "h", hour: "j", min: "mnt", sec: "d",
  },
};

/** The current time once a second, or null until the page runs in the browser. */
function useNow(on: boolean) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    const tick = () => setNow(Date.now()), first = setTimeout(tick, 0), timer = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [on]);
  return now;
}

type Row = { name: string; me: boolean; score: number; before?: number; did?: string };
export function Timed({ slug, metric, higher, rivals, lang }: { slug: string; metric: string; higher: boolean; /** Public scores of the other teams. */ rivals: number[]; lang: Lang }) {
  const t = copy[lang], [saved, setSaved] = useStored<Saved>(`ml:timed:${slug}`, EMPTY, isSaved), run = saved.run;
  const [format, setFormat] = useState(0), [asking, setAsking] = useState(false), [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  const now = useNow(!!run && !run.end), left = run && now !== null ? Math.max(0, run.start + run.hours * 3_600_000 - now) : null;
  const better = (a: number, b: number) => (higher ? a > b : a < b), change = (next: (r: Run) => Partial<Run>) => setSaved((s) => (s.run ? { ...s, run: { ...s.run, ...next(s.run) } } : s));
  const button = "min-h-11 cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50", quiet = `${button} bg-surface text-paper hover:bg-[#2c241c]`, strong = `${button} bg-lamp text-room hover:bg-[#ffd48f]`;

  if (!run) {
    return (
      <section>
        <fieldset>
          <legend className="text-3xl font-medium">{t.choose}</legend>
          <div className="mt-6 max-w-2xl">
            {FORMATS.map((f, i) => (
              <label key={f.hours} className="flex cursor-pointer items-start gap-4 border-t border-hair py-4 has-focus-visible:outline-2 has-focus-visible:outline-lamp">
                <input type="radio" name="format" checked={format === i} onChange={() => setFormat(i)} className="mt-1 size-5 shrink-0 cursor-pointer accent-lamp outline-none" />
                <span className="leading-7"><span className="font-medium">{t.format(f.hours)}</span> <span className="text-muted">{t.sends(f.limit)}</span><span className="block text-soft">{t.about[i]}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <ul className="mt-6 max-w-[62ch] list-disc space-y-2 pl-5 leading-7 text-soft marker:text-brass">{t.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        <button type="button" onClick={() => setSaved({ ...saved, run: { start: Date.now(), ...FORMATS[format], list: [], picks: [], end: null } })} className={`${strong} mt-8 h-12 px-6 text-base`}>{t.start}</button>
        {saved.past.length > 0 && <div className="mt-14"><h2 className="font-medium">{t.past}</h2><ul className="mt-3 text-soft">{saved.past.map((p) => <li key={p.at} className="flex max-w-sm justify-between border-t border-hair py-3 tabular-nums"><span>{new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(p.at)}, {t.format(p.hours).toLowerCase()}</span><span className="text-paper">{t.pastRow(p.place, p.of)}</span></li>)}</ul></div>}
      </section>
    );
  }

  const { list, end } = run, over = left === 0, order = list.map((_, i) => i).sort((a, b) => (better(list[a].public, list[b].public) ? -1 : 1));
  const ticked = list.flatMap((e, i) => (run.picks.includes(e.at) ? [i] : [])), picks = ticked.length ? ticked : order.slice(0, 2);
  const placeOf = (score: number, field: number[]) => 1 + field.filter((r) => better(r, score)).length;
  const publicPlace = list.length ? placeOf(list[order[0]].public, rivals) : null, counted = end && list.length ? picks.reduce((a, b) => (better(end.mine[b], end.mine[a]) ? b : a)) : null;
  const finalPlace = end && counted !== null ? placeOf(end.mine[counted], end.rivals.map((r) => r.private)) : null, field = rivals.length + (list.length ? 1 : 0);
  const rows: Row[] = rivals.map((score, i) => (end ? { name: t.anon(i + 1), me: false, score: end.rivals[i].private, before: placeOf(score, [...rivals, ...(list.length ? [list[order[0]].public] : [])]), did: end.rivals[i].did[lang] } : { name: t.anon(i + 1), me: false, score }));
  if (list.length) rows.push({ name: t.you, me: true, score: end ? end.mine[counted!] : list[order[0]].public, before: publicPlace!, did: end ? list[counted!].file : undefined });
  rows.sort((a, b) => (a.score === b.score ? +b.me - +a.me : better(a.score, b.score) ? -1 : 1));

  async function finish() {
    setBusy(true); setProblem("");
    const result = await reveal(slug, list.map((e) => e.sealed));
    setBusy(false); setAsking(false);
    if ("code" in result) return setProblem(problemText(lang, result.code));
    change(() => ({ end: result, picks: picks.map((i) => list[i].at) }));
  }
  function again() {
    setSaved({ run: null, past: finalPlace ? [{ place: finalPlace, of: field, at: run!.start, hours: run!.hours }, ...saved.past].slice(0, 10) : saved.past });
  }
  const clock = left === null ? "" : (() => { const s = Math.floor(left / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return d ? `${d} ${t.day} ${h} ${t.hour}` : h ? `${h} ${t.hour} ${m} ${t.min}` : `${m} ${t.min} ${String(s % 60).padStart(2, "0")} ${t.sec}`; })();
  const missed = end && counted !== null ? end.mine.findIndex((v) => better(v, end.mine[counted])) : -1, bestMissed = missed < 0 ? -1 : end!.mine.reduce((a, v, i) => (better(v, end!.mine[a]) ? i : a), 0);

  return (
    <div className="space-y-16">
      {end ? (
        <section aria-live="polite">
          <h2 className="text-4xl font-medium leading-tight md:text-5xl">{finalPlace ? t.result(finalPlace, field) : t.notRanked}</h2>
          {finalPlace && <p className="mt-5 max-w-[62ch] text-lg leading-8 text-soft">{t.from(publicPlace!, finalPlace)} {bestMissed >= 0 ? t.missed(list[bestMissed].file, fixed(end.mine[bestMissed], 4, lang)) : t.good}</p>}
          <div className="mt-6 flex flex-wrap gap-3"><Link href={`/practice/${slug}#solution`} className={`${strong} inline-flex items-center`}>{t.next}</Link><button type="button" onClick={again} className={quiet}>{t.again}</button></div>
        </section>
      ) : (
        <section className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-sm text-muted">{over ? t.over : t.left}</p>
            <p role="timer" className="mt-1 min-h-14 text-5xl font-medium tabular-nums leading-none md:text-6xl">{over ? "0" : clock}</p>
            <p className="mt-4 text-soft">{t.used(list.length, run.limit)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {over || asking ? <button type="button" disabled={busy} onClick={finish} className={strong}>{over ? t.open : t.sure}</button> : <button type="button" onClick={() => setAsking(true)} className={quiet}>{t.finish}</button>}
              {asking && !over && <button type="button" onClick={() => setAsking(false)} className={quiet}>{t.back}</button>}
            </div>
            <p role="alert" className="mt-3 min-h-6 text-refuse">{problem}</p>
          </div>
          <Upload slug={slug} lang={lang} disabled={over || list.length >= run.limit} onScored={(e) => change((r) => ({ list: [...r.list, e] }))} />
        </section>
      )}

      <section className={end ? "" : "grid gap-14 lg:grid-cols-2 lg:gap-16"}>
        {!end && (
          <div>
            <h2 className="text-2xl font-medium">{t.mine}</h2>
            {list.length ? (
              <>
                <table className="mt-4 w-full table-fixed text-left text-sm">
                  <thead className="text-muted"><tr><th className="py-2 font-normal">{t.file}</th><th className="w-24 text-right font-normal">{t.pub}</th><th className="w-28 text-right font-normal">{t.pick}</th></tr></thead>
                  <tbody>{list.map((e) => (
                    <tr key={e.at} className="border-t border-hair">
                      <td className="truncate pr-3 text-soft">{e.file}</td><td className="text-right tabular-nums">{fixed(e.public, 4, lang)}</td>
                      <td><label className="ml-auto flex size-11 cursor-pointer items-center justify-end"><input type="checkbox" aria-label={`${t.pick}: ${e.file}`} checked={run.picks.includes(e.at)} disabled={!run.picks.includes(e.at) && run.picks.length >= 2} onChange={(x) => { const on = x.target.checked; change((r) => ({ picks: on ? [...r.picks, e.at] : r.picks.filter((p) => p !== e.at) })); }} className="size-5 cursor-pointer accent-lamp disabled:cursor-not-allowed" /></label></td>
                    </tr>
                  ))}</tbody>
                </table>
                {!run.picks.length && <p className="mt-3 text-sm text-muted">{t.auto}</p>}
              </>
            ) : <p className="mt-4 leading-7 text-soft">{t.none}</p>}
          </div>
        )}
        <div>
          <h2 className="text-2xl font-medium">{end ? t.final : t.board}</h2>
          <p className="mt-2 max-w-[62ch] text-sm leading-6 text-muted">{t.teams(rivals.length)}{!end && ` ${t.later}`}</p>
          <table className="mt-4 w-full text-left text-sm">
            <thead className="text-muted"><tr><th className="w-12 py-2 font-normal"><span className="sr-only">{t.place}</span></th><th className="font-normal">{end ? t.did : t.team}</th>{end && <th className="w-20 text-right font-normal">{t.moved}</th>}<th className="w-24 text-right font-normal">{metric}</th></tr></thead>
            <tbody>{rows.map((r, i) => {
              const up = r.before === undefined ? 0 : r.before - (i + 1);
              return (
                <tr key={r.name} className={`border-t border-hair ${r.me ? "bg-surface font-medium text-lamp" : ""}`}>
                  <td className="py-2.5 pl-2 tabular-nums text-muted">{i + 1}</td>
                  <td className="py-2.5 pr-3">{r.me ? <>{r.name}{r.did && <span className="font-normal text-soft [overflow-wrap:anywhere]">, {r.did}</span>}</> : <span className="text-soft">{r.did ?? r.name}</span>}</td>
                  {end && <td className="text-right tabular-nums text-muted">{up > 0 ? `+${up}` : up < 0 ? `−${-up}` : "0"}</td>}
                  <td className="pr-2 text-right tabular-nums">{fixed(r.score, 4, lang)}</td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
