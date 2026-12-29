import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Explorer, type Profile } from "@/components/practice/explorer";
import { realData } from "@/content/practice/cases";
import { profiles } from "@/content/practice/profiles";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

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
  const { rows, target, columns, correlation } = profiles[data.slug] as Profile;
  return (
    <article className="mx-auto max-w-6xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <h1 className="text-4xl font-medium leading-[1.08] md:text-6xl">{data.name[lang]}</h1>
      <p className="mt-6 max-w-[62ch] text-lg leading-8 text-soft">{data.about[lang]}</p>
      <p className="mb-16 mt-3 leading-7 text-muted">
        Target: {data.target[lang]}. {text[lang].sources}: <a href={data.source.url} target="_blank" rel="noreferrer" className="text-soft underline underline-offset-4 hover:text-paper">{data.source.title}</a>
      </p>
      <Explorer profile={{ rows, target, columns, correlation }} notes={{}} lang={lang} split={false} />
    </article>
  );
}
