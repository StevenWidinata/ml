import type { Metadata } from "next";
import Link from "next/link";
import { Rich } from "@/components/lesson/rich";
import { MetricLab } from "@/components/playbook/metric-lab";
import { metricGroups } from "@/content/playbook/metrics";
import { findCase } from "@/content/practice/cases";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Metric guide" };
const copy = {
  en: { intro: "A metric is the rule that turns guesses into a [[score]]. Another rule can mean another winner, so read it before you train anything.", steps: ["Play with the small table. Change a guess and watch each metric react.", "Find the metric of your contest below.", "Read what to train with and what to do as the last step."], constant: "Best single answer", train: "Train with", end: "Last step", trap: "Watch out", practise: "Practise it on" },
  id: { intro: "Metrik adalah aturan yang mengubah tebakan menjadi [[score|skor]]. Aturan lain bisa berarti juara lain, jadi baca dulu sebelum melatih apa pun.", steps: ["Mainkan tabel kecilnya. Ubah satu tebakan dan lihat reaksi tiap metrik.", "Cari metrik kompetisimu di bawah.", "Baca dengan apa melatihnya dan apa langkah terakhirnya."], constant: "Satu jawaban terbaik", train: "Latih dengan", end: "Langkah terakhir", trap: "Hati-hati", practise: "Latihan di" },
};

export default async function MetricsPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang], link = "link";
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{text[lang].metricGuide}</h1>
      <p className="mt-6 max-w-[62ch] leading-7 text-soft"><Rich lang={lang}>{t.intro}</Rich></p>
      <WhatNow steps={t.steps} lang={lang} className="mb-12 mt-8" />
      <MetricLab lang={lang} />
      {metricGroups.map((g) => (
        <section key={g.slug} className="mt-20">
          <h2 className="mb-6 text-3xl font-medium">{g.title[lang]}</h2>
          {g.metrics.map((m) => {
            const c = m.practice ? findCase(m.practice) : undefined;
            return (
              <article key={m.slug} id={m.slug} className="grid scroll-mt-24 gap-4 border-t border-hair py-8 leading-7 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
                <div><h3 className="text-xl font-medium">{m.name}</h3><a href={m.source.url} target="_blank" rel="noreferrer" className={`text-sm text-muted ${link}`}>{m.source.title}</a></div>
                <div>
                  <p className="max-w-[60ch] text-lg leading-8">{m.asks[lang]}</p>
                  <dl className="mt-4 grid gap-x-10 gap-y-4 sm:grid-cols-2">{([[t.constant, m.constant], [t.train, m.train], [t.end, m.end], [t.trap, m.trap]] as const).map(([name, value]) => <div key={name}><dt className="text-sm text-muted">{name}</dt><dd className="max-w-[48ch] text-soft">{value[lang]}</dd></div>)}</dl>
                  {c && <p className="mt-4 text-sm text-muted">{t.practise} <Link href={`/practice/${c.slug}`} className={"link"}>{c.name[lang]}</Link></p>}
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
