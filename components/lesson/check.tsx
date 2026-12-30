"use client";

import { Player } from "@/components/quiz/player";
import { text, type Lang } from "@/lib/i18n";
import { lessonId } from "@/lib/map";
import { setDone } from "@/lib/progress";
import type { Play } from "@/lib/quiz";

/** The questions of one lesson. Finishing them marks the lesson as done. */
export function Check({ questions, slug, lang }: { questions: Play[]; slug: string; lang: Lang }) {
  return <div className="mt-6"><Player questions={questions} lang={lang} onFinish={() => setDone(lessonId(slug), true)} saved={text[lang].simple.saved} /></div>;
}
