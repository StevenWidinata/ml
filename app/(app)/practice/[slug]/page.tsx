import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LineChart } from "@/components/charts/line-chart";
import { fixed } from "@/lib/i18n";
import { CopyCode } from "@/components/lesson/parts";
import { ChartNotes } from "@/components/practice/chart-notes";
import { Explorer } from "@/components/practice/explorer";
import { Gallery } from "@/components/practice/gallery";
import { Submit } from "@/components/practice/submit";
import { WhatNow } from "@/components/ui/what-now";
import { findLesson } from "@/content/lessons";
import { dataFiles, findCase, recorded, scriptScores } from "@/content/practice/cases";
import { profiles } from "@/content/practice/profiles";
import winners from "@/content/winners/data.json";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";
import { practiceFile } from "@/lib/practice";
import { scale } from "@/lib/scale";
import { metrics } from "@/lib/score";

type Props = { params: Promise<{ slug: string }> };
const copy = {
  en: {
    steps: ["Read what you must guess, then look at the charts below.", "Download the files and run the ready-made script. It writes your first guesses into a file.", "Send in that file here. Then try to beat your own [[score]]."],
    timed: "Do it against the clock", timedText: "Two hours, a day or a week, a limited number of submissions, and a leaderboard of real models to beat.",
    metric: "Scored by", split: "How to split", files: "Files", rows: "First rows", look: "Look before you model", charts: "Explore the data", starter: "A first submission", starterText: "Save it next to the files and run it. It prints a local score and writes submission.csv.", scored: (a: string, b: string) => `This file scores ${a} on the public rows and ${b} on the private ones.`,
    solution: "Worked solution", spoiler: "Open it after your own attempt. Every step was run and scored, and nothing was left out because it failed.", open: "Show the worked solution", step: "Step", local: "Local score", public: "Public", private: "Private", none: "none", chart: (name: string) => `${name} against the hidden private score`, full: "The complete script", next: "If your next competition looks like this", similar: "Past competitions like this one", first: "First-place solution", lessons: "Lessons to read first",
  },
  id: {
    steps: ["Baca apa yang harus kamu tebak, lalu lihat grafik di bawah.", "Unduh filenya dan jalankan skrip yang sudah jadi. Skrip itu menulis tebakan pertamamu ke sebuah file.", "Kirim file itu di sini. Lalu coba kalahkan [[score|skormu]] sendiri."],
    timed: "Kerjakan dengan batas waktu", timedText: "Dua jam, sehari, atau seminggu, jumlah submission terbatas, dan papan peringkat berisi model sungguhan untuk dikalahkan.",
    metric: "Dinilai dengan", split: "Cara membagi", files: "File", rows: "Baris pertama", look: "Lihat dulu sebelum membuat model", charts: "Jelajahi datanya", starter: "Submission pertama", starterText: "Simpan di samping file data lalu jalankan. Ia mencetak skor lokal dan menulis submission.csv.", scored: (a: string, b: string) => `File ini mendapat ${a} di baris publik dan ${b} di baris privat.`,
    solution: "Solusi lengkap", spoiler: "Buka setelah kamu mencoba sendiri. Tiap langkah dijalankan dan dinilai, dan langkah yang gagal tetap ditampilkan.", open: "Tampilkan solusi lengkap", step: "Langkah", local: "Skor lokal", public: "Publik", private: "Privat", none: "tidak ada", chart: (name: string) => `${name} dibanding skor privat yang tersembunyi`, full: "Skrip lengkapnya", next: "Kalau kompetisi berikutnya mirip ini", similar: "Kompetisi lama yang mirip", first: "Solusi juara 1", lessons: "Materi untuk dibaca dulu",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findCase((await params).slug)?.name.en };
}

export default async function CasePage({ params }: Props) {
  await requireSession();
  const c = findCase((await params).slug);
  if (!c) notFound();
  const lang = await getLang();
  const t = copy[lang];
  const metric = metrics[c.metric];
  const profile = profiles[c.slug], { header, sample } = profile;
  const [baseline, solution] = (await Promise.all([practiceFile(c.slug, "baseline.py"), practiceFile(c.slug, "solution.py")])).map(String);
  const steps = recorded[c.slug];
  const measured = steps.filter((s) => s.cv !== null);
  const axis = scale(measured.flatMap((s) => [s.cv!, s.private]));
  const local = c.local?.[lang] ?? t.local;
  const h2 = "text-3xl font-medium";
  const link = "link";
  const Code = (code: string) => <pre tabIndex={0} className="mt-4 max-h-[36rem] overflow-auto rounded-2xl bg-well p-5 text-sm leading-6 text-soft md:p-6"><code translate="no">{code}</code></pre>;
  const scored = (name: "baseline" | "solution") => t.scored(fixed(scriptScores[c.slug][name].public, 4, lang), fixed(scriptScores[c.slug][name].private, 4, lang));
  return (
    <article className="mx-auto max-w-6xl space-y-20 px-5 pb-28 pt-10 md:space-y-28 md:px-8 lg:pt-16">
      <header className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h1 className="text-4xl font-medium leading-[1.08] md:text-6xl">{c.name[lang]}</h1>
          <p className="mt-6 max-w-[62ch] text-lg leading-8 text-soft">{c.story[lang]}</p>
          <p className="mt-6 text-lg leading-8">{c.task[lang]}.</p>
        </div>
        <dl className="self-start rounded-2xl bg-card p-6 leading-7">
          <dt className="text-sm text-muted">{t.metric}</dt>
          <dd><span className="text-xl font-medium">{metric.label}</span><p className="mt-1 text-soft">{c.metricNote[lang]}</p></dd>
          <dt className="mt-6 text-sm text-muted">{t.split}</dt>
          <dd className="mt-1 text-soft">{c.split[lang]}</dd>
        </dl>
        <WhatNow steps={t.steps} lang={lang} className="lg:col-span-2" />
      </header>

      <section>
        <h2 className={h2}>{t.files}</h2>
        <p className="mt-5 flex flex-wrap gap-3">
          {dataFiles(c).map((f) => <a key={f} href={`/api/practice/${c.slug}/files/${f}`} download className="btn-soft">{f}</a>)}
        </p>
        <p className="mt-8 text-sm text-muted">{t.rows}</p>
        <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={t.rows}>
          <table className="w-full whitespace-nowrap text-left text-sm tabular-nums text-soft">
            <thead className="text-muted"><tr>{header.map((h) => <th key={h} className="py-2 pr-6 font-normal">{h}</th>)}</tr></thead>
            <tbody>{sample.map((r, i) => <tr key={i} className="border-t border-hair">{r.map((v, j) => <td key={j} className="py-2 pr-6">{v ?? <span className="text-muted">NaN</span>}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className={h2}>{t.charts}</h2>
        <div className="mt-8">{"charts" in profile ? <><Gallery data={profile} lang={lang} /><ChartNotes charts={c.charts!} data={profile.charts} lang={lang} /></> : <Explorer profile={{ rows: profile.rows, target: profile.target, columns: profile.columns, correlation: profile.correlation }} notes={c.columns} lang={lang} split={profile.rows.length > 1} />}</div>
      </section>

      <section>
        <h2 className={h2}>{t.look}</h2>
        <dl className="mt-6">
          {c.look.map((x) => (
            <div key={x.title.en} className="grid gap-2 border-t border-hair py-6 leading-7 md:grid-cols-2 md:gap-16">
              <dt><span className="text-lg font-medium">{x.title[lang]}</span><p className="mt-1 text-soft">{x.text[lang]}</p></dt>
              <dd className="self-center">{x.action[lang]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-2"><h2 className={h2}>{t.starter}</h2><CopyCode code={baseline} lang={lang} /></div>
          <p className="mt-3 leading-7 text-soft">{t.starterText}</p>
          {Code(baseline)}
          <p className="mt-3 text-sm text-muted">{scored("baseline")}</p>
        </div>
        <div>
          <Submit slug={c.slug} metric={metric.label} higher={metric.higher} lang={lang} />
          <h3 className="mt-12 text-xl font-medium"><Link href={`/practice/${c.slug}/timed`} className={"link"}>{t.timed}</Link></h3>
          <p className="mt-2 max-w-[62ch] leading-7 text-soft">{t.timedText}</p>
        </div>
      </section>

      <section id="solution" className="scroll-mt-24">
        <h2 className={h2}>{t.solution}</h2>
        <p className="mt-3 max-w-[62ch] leading-7 text-soft">{t.spoiler}</p>
        <details className="mt-5">
          <summary className="btn-soft">{t.open}</summary>
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
            <ol>
              {c.steps.map((s, i) => (
                <li key={s.key} className="border-t border-hair py-5">
                  <div className="flex gap-4 leading-7">
                    <span className="w-5 shrink-0 tabular-nums text-muted">{i + 1}</span>
                    <div>
                      <p className="font-medium">{s.title[lang]}</p>
                      <p className="mt-1 max-w-[58ch] text-soft">{s.text[lang]}</p>
                      <p className="mt-2 flex flex-wrap gap-x-6 text-sm tabular-nums text-muted">
                        {([[local, steps[i].cv], [t.public, steps[i].public], [t.private, steps[i].private]] as const).map(([n, v]) => <span key={n}>{n} <span className="text-ink">{v === null ? t.none : fixed(v, 4, lang)}</span></span>)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div className="self-start rounded-2xl bg-card p-5 md:p-6 lg:sticky lg:top-24">
              <p className="mb-4 text-sm text-muted">{t.chart(local)}</p>
              <LineChart lang={lang} x={measured.map((_, i) => i + 1)} even percent={false} range={axis.range} ticks={axis.ticks} xLabel={t.step} yLabel={metric.label} series={[{ name: local, color: "#5b1f57", values: measured.map((s) => s.cv!) }, { name: t.private, color: "#0f9488", values: measured.map((s) => s.private), dashed: true }]} />
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-2"><h3 className="text-xl font-medium">{t.full}</h3><CopyCode code={solution} lang={lang} /></div>
          {Code(solution)}
          <p className="mt-3 text-sm text-muted">{scored("solution")}</p>
        </details>
      </section>

      <section className="grid gap-12 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className={h2}>{t.next}</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 leading-7 text-soft marker:text-muted">{c.start.map((s) => <li key={s.en} className="pl-1">{s[lang]}</li>)}</ol>
          <p className="mt-6 leading-7 text-muted">{t.lessons}: {c.lessons.map((slug, i) => <span key={slug}>{i > 0 && ", "}<Link href={`/learn/${slug}`} className={"link"}>{findLesson(slug)!.name}</Link></span>)}</p>
        </div>
        <div>
          <h2 className={h2}>{t.similar}</h2>
          <ul className="mt-5 space-y-5 leading-7">
            {c.similar.map((id) => {
              const w = winners.winners.find((x) => x.id === id)!;
              return <li key={id}><span className="font-medium">{w.title}</span> <span className="text-muted">{w.year}</span>{w.note && <p className="text-soft">{w.note[lang]}</p>}<a href={w.url} target="_blank" rel="noreferrer" className={`block w-fit text-sm text-soft ${link}`}>{t.first}</a></li>;
            })}
          </ul>
        </div>
      </section>
    </article>
  );
}
