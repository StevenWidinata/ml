import type { Metadata } from "next";
import Link from "next/link";
import { MetricLab } from "@/components/playbook/metric-lab";
import { metricGroups } from "@/content/playbook/metrics";
import { findCase } from "@/content/practice/cases";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Metric guide" };
const copy = {
  en: { intro: "The metric decides what a good model is. Read its entry before you train anything, because it changes the loss, the last step and even the best guess when you know nothing.", constant: "Best single answer", train: "Train with", end: "Last step", trap: "Watch out", practise: "Practise it on" },
  id: { intro: "Metrik menentukan model seperti apa yang bagus. Baca bagiannya sebelum melatih apa pun, karena metrik mengubah loss, langkah terakhir, bahkan tebakan terbaik saat kamu belum tahu apa-apa.", constant: "Satu jawaban terbaik", train: "Latih dengan", end: "Langkah terakhir", trap: "Hati-hati", practise: "Latihan di" },
};

export default async function MetricsPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang], link = "underline underline-offset-4 hover:text-paper";
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-5xl font-medium leading-none md:text-6xl">{text[lang].metricGuide}</h1>
      <p className="mb-12 mt-6 max-w-[62ch] leading-7 text-soft">{t.intro}</p>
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
                  {c && <p className="mt-4 text-sm text-muted">{t.practise} <Link href={`/practice/${c.slug}`} className={`text-lamp ${link}`}>{c.name[lang]}</Link></p>}
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
