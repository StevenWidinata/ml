import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Quiz } from "@/components/lesson/parts";
import { quizzes } from "@/content/map";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage({ params }: Props) {
  await requireSession();
  const { slug } = await params;
  const quiz = quizzes.find((q) => q.slug === slug);
  if (!quiz) notFound();
  const lang = await getLang();
  const t = text[lang].map;
  const questions = quiz.lessons.flatMap((x) => x.quiz.map((q) => ({ ...q, from: { name: x.name, href: `/learn/${x.slug}` } })));
  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <h1 className="text-4xl font-semibold leading-[1.08]">{t.kinds.quiz}: {quiz.title[lang]}</h1>
      <p className="mb-10 mt-4 max-w-[60ch] text-lg leading-8 text-soft">{t.quizAbout(questions.length)}</p>
      <Quiz quiz={questions} lang={lang} id={`quiz:${slug}`} />
    </div>
  );
}
