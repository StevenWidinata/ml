"use client";

import { useState } from "react";
import { useAnswers } from "@/components/quiz/use-answers";
import { Icon } from "@/components/ui/icons";
import type { Lesson } from "@/content/lessons/types";
import { text, type Lang } from "@/lib/i18n";
import { lessonId } from "@/lib/map";
import { setDone, useProgress } from "@/lib/progress";

export function CopyCode({ code, lang }: { code: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={copy} aria-live="polite" className="font-medium text-press hover:underline underline-offset-4 h-12 cursor-pointer rounded-lg px-3 text-sm">
      {copied ? text[lang].copied : text[lang].copy}
    </button>
  );
}

/** The expert questions of a lesson, all on one page. */
export function Quiz({ quiz, lang, slug }: { quiz: Lesson["quiz"]; lang: Lang; slug: string }) {
  const t = text[lang];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const { record } = useAnswers();
  function choose(i: number, j: number) {
    if (answers[i] === undefined) record(`${slug}:x:${i}`, quiz[i].answer === j);
    setAnswers({ ...answers, [i]: j });
  }
  return (
    <ol className="space-y-10">
      {quiz.map((item, i) => {
        const chosen = answers[i];
        return (
          <li key={i}>
            <fieldset>
              <legend className="max-w-[62ch] text-lg font-medium leading-7">{item.question[lang]}</legend>
              <div className="mt-4 grid max-w-[62ch] gap-3">
                {item.options.map((option, j) => {
                  const right = chosen === j && j === item.answer, wrong = chosen === j && j !== item.answer;
                  return (
                    <label key={j} className={`relative flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 font-medium leading-6 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${right ? "border-done bg-done-tint" : wrong ? "border-wrong bg-wrong-tint" : "border-press bg-card text-press hover:bg-press-tint"}`}>
                      <input type="radio" name={`quiz-${i}`} checked={chosen === j} onChange={() => choose(i, j)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                      <span className="flex-1">{option[lang]}</span>
                      {right && <Icon name="check" className="size-6 text-done" />}
                      {wrong && <Icon name="cross" className="size-6 text-wrong" />}
                    </label>
                  );
                })}
              </div>
              <p aria-live="polite" className="mt-2 min-h-7 max-w-[62ch] leading-7 text-soft">
                {chosen !== undefined && (
                  <>
                    <span className={`font-semibold ${chosen === item.answer ? "text-done" : "text-wrong"}`}>{chosen === item.answer ? t.right : t.wrong}</span>
                    {chosen === item.answer && ` ${item.why[lang]}`}
                  </>
                )}
              </p>
            </fieldset>
          </li>
        );
      })}
    </ol>
  );
}

export function MarkDone({ slug, lang }: { slug: string; lang: Lang }) {
  const t = text[lang];
  const done = useProgress().has(lessonId(slug));
  return (
    <button type="button" aria-pressed={done} onClick={() => setDone(lessonId(slug), !done)} className={done ? "btn border-done bg-done-tint text-done shadow-none hover:bg-done-tint" : "btn"}>
      {done && <Icon name="check" />}
      {done ? t.markedDone : t.markDone}
    </button>
  );
}
