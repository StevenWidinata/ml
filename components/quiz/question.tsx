"use client";

import Link from "next/link";
import type { Ref } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { Rich } from "@/components/lesson/rich";
import { Baku } from "@/components/map/baku";
import { Icon } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import { shapes, type Play } from "@/lib/quiz";
import { scale } from "@/lib/scale";

/** What the learner did so far. For `order`, `placed` counts the steps already in place. */
export type Tries = { tried: number[]; placed: number };
export const START: Tries = { tried: [], placed: 0 };

export const isSolved = (q: Play, { tried, placed }: Tries) =>
  q.kind === "order" ? placed === q.options.length : tried.includes(q.answer) || (q.kind === "truth" && tried.length > 0);
/** The first wrong tap. In an order, taps after a right one start clean. */
export const isRight = (q: Play, j: number, { placed }: Tries) => (q.kind === "order" ? q.turns![j] === placed : j === q.answer);

function Curve({ curve, lang }: { curve: NonNullable<Play["curve"]>; lang: Lang }) {
  const { range, ticks } = scale(curve.lines.flatMap((l) => l.values));
  return (
    <figure className="mt-5">
      <figcaption className="mb-2 leading-6"><span className="font-semibold">{text[lang].quizzes.measured}</span> {curve.about}. {curve.yLabel}.</figcaption>
      <LineChart lang={lang} x={curve.x} even percent={false} range={range} ticks={ticks} xLabel={curve.xLabel} yLabel={curve.yLabel} series={curve.lines.map((l, i) => ({ name: l.name, color: ["#5b1f57", "#0f9488"][i], values: l.values, dashed: i > 0 }))} />
    </figure>
  );
}

export function Question({ q, tries, lang, onTap, heading, id = "question" }: { q: Play; tries: Tries; lang: Lang; onTap: (j: number) => void; heading?: Ref<HTMLHeadingElement>; id?: string }) {
  const t = text[lang], z = t.quizzes;
  const { tried, placed } = tries, solved = isSolved(q, tries), missed = tried.length > 0 && !tried.every((j) => j === q.answer && q.kind !== "order");
  const order = q.kind === "order", ask = q.kind === "choose" ? undefined : z.ask[q.kind];
  const lost = solved && q.kind === "truth" && !tried.includes(q.answer);
  return (
    <>
      <h3 id={id} ref={heading} tabIndex={-1} className="mt-1 text-xl font-semibold leading-8 outline-none">
        <Rich lang={lang}>{q.question}</Rich>
        {ask && <span className="mt-1 block text-base font-normal leading-6 text-soft">{ask}</span>}
      </h3>
      <div role="group" aria-labelledby={id} className={`mt-5 grid gap-3 ${q.kind === "truth" ? "grid-cols-2" : q.kind === "predict" ? "sm:grid-cols-3" : ""}`}>
        {q.options.map((option, j) => {
          const turn = q.turns?.[j] ?? 0, set = order && turn < placed;
          const right = order ? set : (tried.includes(j) || lost) && j === q.answer, wrong = tried.includes(j) && !right;
          const off = solved || right || wrong;
          const path = q.shapes && shapes[q.shapes[j]].path;
          return (
            <button key={j} type="button" aria-pressed={right || wrong} aria-disabled={off} onClick={() => !off && onTap(j)}
              className={`flex min-h-14 gap-3 rounded-xl border-2 px-4 py-3 text-left font-medium leading-6 transition-colors ${path ? "items-center sm:flex-col sm:items-stretch" : "items-center"} ${right ? "border-done bg-done-tint" : wrong ? "border-wrong bg-wrong-tint" : solved ? "border-hair text-muted" : "cursor-pointer border-press text-press hover:bg-press-tint"}`}>
              {(order || q.kind === "spot") && (
                <span aria-hidden={order && !set ? "true" : undefined} className={`grid size-8 shrink-0 place-items-center rounded-full border-2 border-current tabular-nums ${set ? "text-done" : ""}`}>{order ? (set ? turn + 1 : "") : j + 1}</span>
              )}
              {path && <svg viewBox="0 0 100 58" aria-hidden="true" className="h-14 w-24 shrink-0 sm:mx-auto sm:h-20 sm:w-full" fill="none"><path d="M4 2V55H97" stroke="currentColor" strokeWidth="1.5" opacity="0.5" /><path d={path} stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="min-w-0 flex-1">
                  {option}
                  {/* The tick means "you found it", so on a wrong step it needs words. */}
                  {q.kind === "spot" && (right || wrong) && <span className={`block font-semibold ${right ? "text-done" : "text-wrong"}`}>{right ? z.mistake : z.fine}</span>}
                </span>
                {right && <Icon name="check" className="size-6 shrink-0 text-done" />}
                {wrong && <Icon name="cross" className="size-6 shrink-0 text-wrong" />}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4 min-h-14">
        {(solved || tried.length > 0) && (
          <div className="flex items-start gap-4">
            {!solved && <Baku pose="think" className="w-16" />}
            <p className="max-w-[62ch] leading-7">
              <span className={`block font-semibold ${solved && !lost ? "text-done" : "text-wrong"}`}>{lost ? t.wrong : solved ? t.right : order ? z.notNext : t.simple.retry}</span>
              {solved ? <Rich lang={lang}>{q.why}</Rich> : q.hint && <Rich lang={lang}>{q.hint}</Rich>}
              {q.from && (missed || lost) && <span className="block text-soft">{t.map.from}: <Link href={q.from.href} className="link">{q.from.name}</Link></span>}
            </p>
          </div>
        )}
        {solved && q.curve && <Curve curve={q.curve} lang={lang} />}
      </div>
    </>
  );
}
