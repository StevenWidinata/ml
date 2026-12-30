import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaTest } from "@/components/quiz/area-test";
import { topics } from "@/content/map";
import { countFor, draw } from "@/content/quiz";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ level?: string | string[] }> };
export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage({ params, searchParams }: Props) {
  await requireSession();
  const { slug } = await params;
  const topic = topics.find((q) => q.slug === slug);
  if (!topic) notFound();
  const lang = await getLang(), t = text[lang], z = t.quizzes;
  const hasExpert = countFor(topic.keys, "expert") > 0;
  const level = hasExpert && (await searchParams).level === "expert" ? "expert" : "easy";
  const questions = draw(topic.keys, level, lang);
  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <h1 className="text-4xl font-semibold leading-[1.08]">{t.map.kinds.quiz}: {topic.title[lang]}</h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-8 text-soft">{level === "expert" ? z.expertAbout(questions.length) : t.map.quizAbout(questions.length)}</p>
      <div className="mt-8"><AreaTest questions={questions} stop={topic.onMap ? `quiz:${slug}` : undefined} lang={lang} /></div>
      {hasExpert && <p className="mt-6"><Link href={level === "expert" ? `/quiz/${slug}` : `/quiz/${slug}?level=expert`} className="btn-soft">{level === "expert" ? z.toEasy : z.toExpert}</Link></p>}
    </div>
  );
}
