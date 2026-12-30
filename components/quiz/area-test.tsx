"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { text, type Lang } from "@/lib/i18n";
import { setDone } from "@/lib/progress";
import type { Play } from "@/lib/quiz";
import { Player } from "./player";

/** A drawn test. `stop` is its stop on the map, when it has one. */
export function AreaTest({ questions, stop, lang }: { questions: Play[]; stop?: string; lang: Lang }) {
  const t = text[lang], router = useRouter();
  const [waiting, start] = useTransition();
  return (
    // Asking the server again draws other questions, and the new key starts the player afresh.
    <Player key={questions.map((q) => q.id).join()} questions={questions} lang={lang} onFinish={() => stop && setDone(stop, true)} saved={stop && t.map.quizDone}>
      <Link href="/roadmap" className="btn">{t.map.back}</Link>
      <button type="button" disabled={waiting} onClick={() => start(() => router.refresh())} className="btn-soft">{t.quizzes.others}</button>
      <Link href="/review" className="btn-soft">{t.quizzes.topics}</Link>
    </Player>
  );
}
