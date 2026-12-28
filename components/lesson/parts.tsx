"use client";

import { useState } from "react";
import type { Lesson } from "@/content/lessons/types";
import { text, type Lang } from "@/lib/i18n";
import { lessonId, setDone, useProgress } from "@/lib/progress";

export function CopyCode({ code, lang }: { code: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={copy} aria-live="polite" className="h-11 cursor-pointer rounded-lg px-3 text-sm text-soft transition-colors hover:text-paper">
      {copied ? text[lang].copied : text[lang].copy}
    </button>
  );
}

export function Quiz({ quiz, lang }: { quiz: Lesson["quiz"]; lang: Lang }) {
  const t = text[lang];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  return (
    <ol className="space-y-10">
      {quiz.map((item, i) => {
        const chosen = answers[i];
        return (
          <li key={i}>
            <fieldset>
              <legend className="max-w-[62ch] text-lg font-medium leading-7">{item.question[lang]}</legend>
              <div className="mt-3">
                {item.options.map((option, j) => (
                  <label key={j} className="flex min-h-11 cursor-pointer items-center gap-3 leading-6 text-soft has-checked:text-paper">
                    <input type="radio" name={`quiz-${i}`} checked={chosen === j} onChange={() => setAnswers({ ...answers, [i]: j })} className="size-5 shrink-0 cursor-pointer accent-lamp" />
                    {option[lang]}
                  </label>
                ))}
              </div>
              <p aria-live="polite" className="mt-2 min-h-7 max-w-[62ch] leading-7 text-soft">
                {chosen !== undefined && (
                  <>
                    <span className={chosen === item.answer ? "text-lamp" : "text-refuse"}>{chosen === item.answer ? t.right : t.wrong}</span>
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
    <button type="button" aria-pressed={done} onClick={() => setDone(lessonId(slug), !done)} className="h-12 cursor-pointer rounded-lg bg-lamp px-5 font-medium text-room transition-colors hover:bg-[#ffd48f] aria-pressed:bg-surface aria-pressed:text-lamp">
      {done ? t.markedDone : t.markDone}
    </button>
  );
}
