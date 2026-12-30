"use client";

import { useEffect, useRef, useState } from "react";
import { Baku } from "@/components/map/baku";
import { Icon } from "@/components/ui/icons";
import type { Question } from "@/content/simple/types";
import { text, type Lang } from "@/lib/i18n";
import { lessonId } from "@/lib/map";
import { setDone } from "@/lib/progress";
import { Rich } from "./rich";

/** One question at a time. A wrong answer gives a hint and another try. Finishing marks the lesson as done. */
export function Check({ questions, slug, lang }: { questions: Question[]; slug: string; lang: Lang }) {
  const t = text[lang].simple;
  const [at, setAt] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const [first, setFirst] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [at]);

  const over = at === questions.length;
  const q = questions[at];
  const solved = !over && tried.includes(q.answer);
  function choose(j: number) {
    if (solved || tried.includes(j)) return;
    if (j === q.answer && !tried.length) setFirst((n) => n + 1);
    setTried([...tried, j]);
  }
  function go(to: number) {
    moved.current = true;
    setAt(to);
    setTried([]);
    if (to === 0) setFirst(0);
    if (to === questions.length) setDone(lessonId(slug), true);
  }
  return (
    <div className="mt-6 max-w-3xl rounded-3xl bg-card p-5 md:p-8">
      {over ? (
        <div className="flex flex-wrap items-center gap-5">
          <Baku pose="happy" className="w-28" />
          <div className="min-w-0 flex-1 basis-56">
            <h3 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">{t.firstTry(first, questions.length)}</h3>
            <p className="mt-1 leading-7 text-soft">{t.saved}</p>
            <button type="button" onClick={() => go(0)} className="btn-soft mt-4">{t.again}</button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-soft">{t.question(at + 1, questions.length)}</p>
          <h3 id="question" ref={heading} tabIndex={-1} className="mt-1 text-xl font-semibold leading-8 outline-none"><Rich lang={lang}>{q.question}</Rich></h3>
          <div role="group" aria-labelledby="question" className="mt-5 grid gap-3">
            {q.options.map((option, j) => {
              const picked = tried.includes(j), right = picked && j === q.answer, wrong = picked && !right;
              return (
                <button key={`${at}-${j}`} type="button" aria-pressed={picked} aria-disabled={solved || picked} onClick={() => choose(j)}
                  className={`flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left font-medium leading-6 transition-colors ${right ? "border-done bg-done-tint" : wrong ? "border-wrong bg-wrong-tint" : solved ? "border-hair text-muted" : "cursor-pointer border-press text-press hover:bg-press-tint"}`}>
                  <span className="flex-1">{option[lang]}</span>
                  {right && <Icon name="check" className="size-6 text-done" />}
                  {wrong && <Icon name="cross" className="size-6 text-wrong" />}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-4 min-h-14">
            {tried.length > 0 && (
              <div className="flex items-start gap-4">
                {!solved && <Baku pose="think" className="w-16" />}
                <p className="leading-7">
                  <span className={`block font-semibold ${solved ? "text-done" : "text-wrong"}`}>{solved ? text[lang].right : t.retry}</span>
                  <Rich lang={lang}>{solved ? q.why : q.hint}</Rich>
                </p>
              </div>
            )}
          </div>
          {solved && <button type="button" onClick={() => go(at + 1)} className="btn mt-4">{at + 1 < questions.length ? t.nextQuestion : t.finish}</button>}
        </>
      )}
    </div>
  );
}
