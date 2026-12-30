"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Baku } from "@/components/map/baku";
import { text, type Lang } from "@/lib/i18n";
import type { Play } from "@/lib/quiz";
import { Question, START, isRight, isSolved, type Tries } from "./question";
import { useAnswers } from "./use-answers";

/** One question at a time. A wrong answer gives a hint and another try, and the question comes back on a later day. */
export function Player({ questions, lang, onFinish, saved, children }: { questions: Play[]; lang: Lang; onFinish?: () => void; /** Said at the end. */ saved?: string; /** Buttons at the end. */ children?: ReactNode }) {
  const t = text[lang].simple, z = text[lang].quizzes;
  const { record } = useAnswers();
  const [at, setAt] = useState(0);
  const [tries, setTries] = useState<Tries>(START);
  const [slips, setSlips] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    // After a long answer the next question can start above the screen.
    const box = heading.current?.closest("[data-player]");
    if (box && box.getBoundingClientRect().top < 72) box.scrollIntoView({ block: "start" });
  }, [at]);

  const q = questions[at], over = !q, solved = !over && isSolved(q, tries);
  function tap(j: number) {
    const right = isRight(q, j, tries), slipped = slips.includes(at);
    const next: Tries = right ? { tried: q.kind === "order" ? [] : [...tries.tried, j], placed: tries.placed + 1 } : { ...tries, tried: [...tries.tried, j] };
    setTries(next);
    if (!right && !slipped) {
      setSlips([...slips, at]);
      record(q.id, false);
    } else if (!slipped && isSolved(q, next)) record(q.id, true);
  }
  function go(to: number) {
    moved.current = true;
    setAt(to);
    setTries(START);
    if (to === 0) setSlips([]);
    if (to === questions.length) onFinish?.();
  }
  return (
    <div data-player className="max-w-3xl scroll-mt-36 rounded-3xl bg-card p-5 md:p-8">
      {over ? (
        <div className="flex flex-wrap items-center gap-5">
          <Baku pose="happy" className="w-28" />
          <div className="min-w-0 flex-1 basis-56">
            <h3 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">{t.firstTry(questions.length - slips.length, questions.length)}</h3>
            <p className="mt-1 leading-7 text-soft">{saved} {slips.length > 0 && z.comeBack(slips.length)}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {children}
              <button type="button" onClick={() => go(0)} className="btn-soft">{t.again}</button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="text-soft">{t.question(at + 1, questions.length)}</p>
          <Question key={at} q={q} tries={tries} lang={lang} onTap={tap} heading={heading} />
          {solved && <button type="button" onClick={() => go(at + 1)} className="btn mt-4">{at + 1 < questions.length ? t.nextQuestion : t.finish}</button>}
        </>
      )}
    </div>
  );
}
