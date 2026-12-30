import type { Metadata } from "next";
import Link from "next/link";
import { cases, realData, recorded } from "@/content/practice/cases";
import { requireSession } from "@/lib/auth/require-session";
import { fixed, text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { metrics } from "@/lib/score";

export const metadata: Metadata = { title: "Practice" };

const copy = {
  en: { intro: "Small competitions with a hidden test set. Look at the charts, build a model on your computer, send your file and see where you land. The data was made up for this site.", timed: "Timed run", made: "Competitions", real: "Real tables to explore", realText: "Classic public tables, charted the same way. Good for testing code quickly.", goal: "Target", lower: "lower is better", higher: "higher is better", own: "Your own data", ownTitle: "Open a CSV file", ownText: "Charts, a way to split it, models to start with and a script to run. The file never leaves your computer." },
  id: { intro: "Kompetisi kecil dengan test set tersembunyi. Lihat grafiknya, buat model di komputermu, kirim file, dan lihat posisimu. Datanya dibuat khusus untuk situs ini.", timed: "Dengan batas waktu", made: "Kompetisi", real: "Tabel nyata untuk dijelajahi", realText: "Tabel publik klasik dengan grafik yang sama. Cocok untuk menguji kode dengan cepat.", goal: "Sasaran", lower: "makin rendah makin baik", higher: "makin tinggi makin baik", own: "Datamu sendiri", ownTitle: "Buka file CSV", ownText: "Grafik, cara membaginya, model untuk memulai, dan skrip yang bisa dijalankan. Filenya tidak pernah meninggalkan komputermu." },
};

export default async function PracticePage() {
  await requireSession();
  const lang = await getLang();
  const t = copy[lang];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-5xl font-medium leading-none md:text-6xl">{text[lang].practice}</h1>
      <p className="mt-6 max-w-[62ch] leading-7 text-soft">{t.intro}</p>
      <h2 className="mb-6 mt-16 text-3xl font-medium">{t.made}</h2>
      <ul>
        {cases.map((c) => {
          const m = metrics[c.metric];
          const scores = recorded[c.slug].map((s) => s.private);
          const goal = (m.higher ? Math.max : Math.min)(...scores);
          return (
            <li key={c.slug} className="group relative grid gap-3 border-t border-hair py-7 md:grid-cols-[14rem_minmax(0,1fr)_11rem] md:gap-8">
              <h3 className="text-xl font-medium leading-7">
                <Link href={`/practice/${c.slug}`} className="text-lamp decoration-1 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{c.name[lang]}</Link>
              </h3>
              <div><p className="max-w-[60ch] leading-7 text-soft">{c.story[lang]}</p><Link href={`/practice/${c.slug}/timed`} className="relative z-10 mt-1 inline-flex min-h-11 items-center text-sm text-soft underline underline-offset-4 hover:text-paper">{t.timed}<span className="sr-only">: {c.name[lang]}</span></Link></div>
              <p className="text-sm leading-6 text-muted md:text-right">{m.label}<span className="block">{t.goal} <span className="tabular-nums text-paper">{fixed(goal, 3, lang)}</span>, {m.higher ? t.higher : t.lower}</span></p>
            </li>
          );
        })}
      </ul>
      <h2 className="mb-6 mt-16 text-3xl font-medium">{t.own}</h2>
      <div className="group relative grid gap-3 border-t border-hair py-7 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
        <h3 className="text-xl font-medium leading-7"><Link href="/practice/your-data" className="text-lamp decoration-1 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{t.ownTitle}</Link></h3>
        <p className="max-w-[62ch] leading-7 text-soft">{t.ownText}</p>
      </div>
      <h2 className="mt-16 text-3xl font-medium">{t.real}</h2>
      <p className="mb-6 mt-3 max-w-[62ch] leading-7 text-soft">{t.realText}</p>
      <ul>
        {realData.map((d) => (
          <li key={d.slug} className="group relative grid gap-3 border-t border-hair py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
            <h3 className="text-lg font-medium leading-7"><Link href={`/practice/data/${d.slug}`} className="text-lamp decoration-1 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{d.name[lang]}</Link></h3>
            <p className="max-w-[62ch] leading-7 text-soft">{d.about[lang]}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
