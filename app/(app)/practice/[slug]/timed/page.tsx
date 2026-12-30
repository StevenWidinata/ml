import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Timed } from "@/components/practice/timed";
import { dataFiles, findCase } from "@/content/practice/cases";
import { rivals } from "@/content/practice/rivals";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";
import { metrics } from "@/lib/score";

export const metadata: Metadata = { title: "Timed run" };
type Props = { params: Promise<{ slug: string }> };
const copy = {
  en: { title: "timed run", files: "Files", scored: "Scored by" },
  id: { title: "berbatas waktu", files: "File", scored: "Dinilai dengan" },
};

export default async function TimedPage({ params }: Props) {
  await requireSession();
  const c = findCase((await params).slug);
  if (!c) notFound();
  const lang = await getLang(), t = copy[lang], metric = metrics[c.metric];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <Link href={`/practice/${c.slug}`} className="text-sm text-soft underline underline-offset-4 hover:text-paper">{c.name[lang]}</Link>
      <h1 className="mt-4 text-4xl font-medium leading-[1.08] md:text-6xl">{c.name[lang]}, {t.title}</h1>
      <p className="mt-6 max-w-[62ch] text-lg leading-8 text-soft">{c.story[lang]} {c.task[lang]}.</p>
      <p className="mt-4 max-w-[62ch] leading-7 text-soft"><span className="text-paper">{t.scored} {metric.label}.</span> {c.metricNote[lang]}</p>
      <p className="mb-14 mt-6 flex flex-wrap gap-3" aria-label={t.files}>
        {dataFiles(c).map((f) => <a key={f} href={`/api/practice/${c.slug}/files/${f}`} download className="flex min-h-11 items-center rounded-lg bg-surface px-4 text-sm font-medium text-lamp transition-colors hover:bg-[#2c241c]">{f}</a>)}
      </p>
      {/* Only public scores reach the browser here. The rest comes from /reveal at the end. */}
      <Timed slug={c.slug} metric={metric.label} higher={metric.higher} rivals={rivals[c.slug].map((r) => r.public)} lang={lang} />
    </div>
  );
}
