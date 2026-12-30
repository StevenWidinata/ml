import type { Metadata } from "next";
import Link from "next/link";
import { cases, realData, recorded } from "@/content/practice/cases";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { fixed, text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { metrics } from "@/lib/score";

export const metadata: Metadata = { title: "Practice" };

const copy = {
  en: { intro: "Small contests, like the real ones but without the pressure. The data was made up for this site.", steps: ["Open a contest and look at its charts.", "Download the files and run the ready-made Python script on your computer.", "Send the file with your guesses. You get a [[score]] and see how you did on [[hidden|hidden rows]]."], timed: "Timed run", made: "Competitions", real: "Real tables to explore", realText: "Well-known public tables with the same kind of charts. Good for a first look at data.", goal: "Score to beat", lower: "lower is better", higher: "higher is better", own: "Your own data", ownTitle: "Open a CSV file", ownText: "You get charts, a fair way to test, first models to try and a script to run. The file never leaves your computer." },
  id: { intro: "Kompetisi kecil, mirip yang sungguhan tetapi tanpa tekanan. Datanya dibuat khusus untuk situs ini.", steps: ["Buka satu kompetisi dan lihat grafiknya.", "Unduh filenya dan jalankan skrip Python yang sudah jadi di komputermu.", "Kirim file berisi tebakanmu. Kamu mendapat [[score|skor]] dan melihat hasilmu di [[hidden|baris tersembunyi]]."], timed: "Dengan batas waktu", made: "Kompetisi", real: "Tabel nyata untuk dijelajahi", realText: "Tabel publik terkenal dengan jenis grafik yang sama. Cocok untuk pertama kali melihat data.", goal: "Skor yang dikejar", lower: "makin rendah makin baik", higher: "makin tinggi makin baik", own: "Datamu sendiri", ownTitle: "Buka file CSV", ownText: "Kamu mendapat grafik, cara menguji yang adil, model pertama untuk dicoba, dan skrip yang bisa dijalankan. Filenya tidak pernah meninggalkan komputermu." },
};

export default async function PracticePage() {
  await requireSession();
  const lang = await getLang();
  const t = copy[lang];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{text[lang].practice}</h1>
      <p className="mt-6 max-w-[62ch] leading-7 text-soft">{t.intro}</p>
      <WhatNow steps={t.steps} lang={lang} className="mt-8" />
      <h2 className="mb-6 mt-16 text-3xl font-medium">{t.made}</h2>
      <ul className="space-y-4">
        {cases.map((c) => {
          const m = metrics[c.metric];
          const scores = recorded[c.slug].map((s) => s.private);
          const goal = (m.higher ? Math.max : Math.min)(...scores);
          return (
            <li key={c.slug} className="tile grid gap-3 md:grid-cols-[14rem_minmax(0,1fr)_11rem] md:gap-8">
              <h3 className="text-xl font-medium leading-7">
                <Link href={`/practice/${c.slug}`}>{c.name[lang]}</Link>
              </h3>
              <div><p className="max-w-[60ch] leading-7 text-soft">{c.story[lang]}</p><Link href={`/practice/${c.slug}/timed`} className="link relative z-10 mt-1 inline-flex min-h-12 items-center text-sm">{t.timed}<span className="sr-only">: {c.name[lang]}</span></Link></div>
              <p className="text-sm leading-6 text-muted md:text-right">{m.label}<span className="block">{t.goal} <span className="tabular-nums text-ink">{fixed(goal, 3, lang)}</span>, {m.higher ? t.higher : t.lower}</span></p>
            </li>
          );
        })}
      </ul>
      <h2 className="mb-6 mt-16 text-3xl font-medium">{t.own}</h2>
      <div className="tile grid gap-3 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
        <h3 className="text-xl font-medium leading-7"><Link href="/practice/your-data" >{t.ownTitle}</Link></h3>
        <p className="max-w-[62ch] leading-7 text-soft">{t.ownText}</p>
      </div>
      <h2 className="mt-16 text-3xl font-medium">{t.real}</h2>
      <p className="mb-6 mt-3 max-w-[62ch] leading-7 text-soft">{t.realText}</p>
      <ul className="space-y-4">
        {realData.map((d) => (
          <li key={d.slug} className="tile grid gap-3 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
            <h3 className="text-lg font-medium leading-7"><Link href={`/practice/data/${d.slug}`}>{d.name[lang]}</Link></h3>
            <p className="max-w-[62ch] leading-7 text-soft">{d.about[lang]}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
