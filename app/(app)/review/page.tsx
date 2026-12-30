import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Review } from "@/components/quiz/review";
import { topics } from "@/content/map";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { DUE_COOKIE } from "@/lib/quiz";
import { waiting } from "@/lib/quiz-server";

export const metadata: Metadata = { title: "Review" };

export default async function ReviewPage() {
  await requireSession();
  const lang = await getLang(), z = text[lang].quizzes;
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <h1 className="text-4xl font-semibold leading-[1.08] md:text-5xl">{z.review}</h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-8 text-soft">{z.reviewAbout}</p>
      <Review topics={topics.map((x) => ({ slug: x.slug, title: x.title[lang], keys: x.keys.flatMap((k) => [k, `${k}:x`]) }))} known={waiting((await cookies()).get(DUE_COOKIE)?.value)} lang={lang} />
    </div>
  );
}
