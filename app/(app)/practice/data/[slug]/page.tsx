import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Explorer, type Profile } from "@/components/practice/explorer";
import { FirstTable } from "@/components/practice/first-table";
import { Icon } from "@/components/ui/icons";
import { WhatNow } from "@/components/ui/what-now";
import { stopAfter } from "@/content/map";
import { realData } from "@/content/practice/cases";
import { profiles } from "@/content/practice/profiles";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

const copy = {
  en: { target: "Target", first: "Your first table", intro: "A computer cannot taste. It only sees a table like this one. Here are a few real bottles from a table of 178.", deeper: "The whole table, with charts", hint: "For later: how each column is spread, and which columns move together. Skip it on your first visit.", steps: ["Look at the target first. That is what a model has to guess.", "Choose a column and see how its values are spread.", "Read the line below the chart. It says what to do next."] },
  id: { target: "Target", first: "Tabel pertamamu", intro: "Komputer tidak bisa mencicipi. Ia hanya melihat tabel seperti ini. Ini beberapa botol sungguhan dari tabel berisi 178 botol.", deeper: "Seluruh tabel, dengan grafik", hint: "Untuk nanti: sebaran tiap kolom, dan kolom mana yang bergerak bersama. Lewati dulu di kunjungan pertama.", steps: ["Lihat targetnya dulu. Itulah yang harus ditebak model.", "Pilih satu kolom dan lihat sebaran nilainya.", "Baca kalimat di bawah grafik. Di sana tertulis langkah berikutnya."] },
};

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => realData.find((d) => d.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).slug)?.name.en };
}

export default async function DataPage({ params }: Props) {
  await requireSession();
  const data = find((await params).slug);
  if (!data) notFound();
  const lang = await getLang();
  const t = copy[lang], profile = profiles[data.slug] as Profile, first = data.slug === "wine";
  // The numbers of three growers are names, so they have no place among the correlations.
  const names = profile.correlation.names.slice(0, (profile.target.names?.length ?? 0) > 2 ? -1 : undefined);
  const correlation = { names, values: profile.correlation.values.slice(0, names.length).map((v) => v.slice(0, names.length)) };
  const about = (
    <>
      <p className="max-w-[62ch] text-lg leading-8 text-soft">{data.about[lang]}</p>
      <p className="mt-3 leading-7 text-muted">
        {t.target}: {data.target[lang]}. {text[lang].sources}: <a href={data.source.url} target="_blank" rel="noreferrer" className="link">{data.source.title}</a>
      </p>
    </>
  );
  const charts = <Explorer profile={{ rows: profile.rows, target: profile.target, columns: profile.columns, correlation }} notes={{}} lang={lang} split={false} />;
  const stop = `stop:/practice/data/${data.slug}`, next = stopAfter(stop, lang);
  if (first) return (
    <article className="mx-auto max-w-4xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <h1 className="text-4xl font-medium leading-[1.08] md:text-6xl">{t.first}</h1>
      <p className="mb-8 mt-5 max-w-[56ch] text-lg leading-8">{t.intro}</p>
      <FirstTable stop={stop} next={next?.href ? { title: next.title, href: next.href } : undefined} lang={lang} />
      <details className="trail mt-16 rounded-3xl bg-card" id="deeper">
        <summary className="flex min-h-20 cursor-pointer items-center gap-4 rounded-3xl p-5 hover:bg-press-tint md:p-7">
          <span className="flex-1"><span className="block text-2xl font-semibold text-press">{t.deeper}</span><span className="mt-1 block leading-6 text-soft">{t.hint}</span></span>
          <span className="text-press"><Icon name="down" className="size-7" /></span>
        </summary>
        <div className="px-5 pb-8 pt-4 md:px-8">{about}<div className="mt-12">{charts}</div></div>
      </details>
    </article>
  );
  return (
    <article className="mx-auto max-w-6xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <h1 className="mb-6 text-4xl font-medium leading-[1.08] md:text-6xl">{data.name[lang]}</h1>
      {about}
      <WhatNow steps={t.steps} lang={lang} className="mb-14 mt-8" />
      {charts}
    </article>
  );
}
