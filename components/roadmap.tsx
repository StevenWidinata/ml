"use client";

import Link from "next/link";
import { steps } from "@/content/roadmap/steps";
import { text, type Lang } from "@/lib/i18n";
import { setDone, taskId, useProgress } from "@/lib/progress";

// The learning curve: each step is one point on it.
const at = (i: number) => ({ x: 16 + i * 32, y: 150 - 128 * (1 - Math.exp(-i / 3.4)) });
const path = (count: number) => Array.from({ length: count }, (_, i) => `${i ? "L" : "M"}${at(i).x} ${at(i).y.toFixed(1)}`).join("");

/** `names` maps a link to its title, so this page does not have to load every lesson. */
export function Roadmap({ lang, names }: { lang: Lang; names: Record<string, string> }) {
  const t = text[lang];
  const progress = useProgress();
  const states = steps.map((step) => {
    const done = step.tasks.map((_, i) => progress.has(taskId(step.slug, i)));
    return { step, done, complete: done.every(Boolean) };
  });
  const completed = states.filter((s) => s.complete).length;
  const nextStep = states.find((s) => !s.complete);
  const nextTask = nextStep?.step.tasks[nextStep.done.indexOf(false)];
  const reached = nextStep ? states.indexOf(nextStep) : steps.length - 1;

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-28 pt-12 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-20 lg:pt-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h1 className="text-5xl font-medium leading-none md:text-6xl">{t.roadmap}</h1>
        <p className="mt-6 max-w-[42ch] leading-7 text-soft">{t.roadmapIntro}</p>
        <svg viewBox="0 0 320 168" className="mt-8 w-full max-w-sm" role="img" aria-label={`${completed} ${t.of} ${steps.length} ${t.steps} ${t.done}`}>
          <path d={path(steps.length)} fill="none" stroke="var(--color-hair)" strokeWidth="2" />
          <path d={path(reached + 1)} fill="none" stroke="var(--color-lamp)" strokeWidth="2.5" strokeLinecap="round" />
          {states.map(({ step, complete }, i) => (
            <circle key={step.slug} cx={at(i).x} cy={at(i).y} r={i === reached && nextStep ? 7 : 5} strokeWidth="2.5" stroke={i <= reached ? "var(--color-lamp)" : "#5c5143"} fill={complete ? "var(--color-lamp)" : "var(--color-room)"} />
          ))}
        </svg>
        <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
          {completed} {t.of} {steps.length} {t.steps} {t.done}
        </p>
        <div className="mt-6 max-w-[42ch]">
          <p className="text-sm text-muted">{nextTask ? t.next : ""}</p>
          {nextStep && nextTask ? (
            <a href={`#${nextStep.step.slug}`} className="mt-1 block leading-7 text-paper underline decoration-lamp decoration-1 underline-offset-4 hover:decoration-2">
              {nextTask[lang]}
            </a>
          ) : (
            <p className="leading-7">{t.allDone}</p>
          )}
        </div>
        <p className="mt-6 text-sm text-muted">{t.savedHere}</p>
      </div>

      <ol>
        {states.map(({ step, done, complete }, index) => (
          <li key={step.slug} id={step.slug} className="grid scroll-mt-24 grid-cols-[2.75rem_minmax(0,1fr)] border-t border-hair py-8 first:border-t-0 first:pt-0">
            <span className={`text-xl tabular-nums leading-7 ${complete || index === reached ? "text-lamp" : "text-muted"}`}>{index + 1}</span>
            <div>
              <h2 className="text-2xl font-medium leading-7">{step.title[lang]}</h2>
              <p className="mt-2 max-w-[60ch] leading-7 text-soft">{step.learn[lang]}</p>
              <ul className="mt-4">
                {step.tasks.map((task, i) => (
                  <li key={i}>
                    <label className="flex cursor-pointer gap-3 rounded-lg py-2 leading-6 has-focus-visible:outline-2 has-focus-visible:outline-lamp">
                      <input type="checkbox" checked={done[i]} onChange={(event) => setDone(taskId(step.slug, i), event.target.checked)} className="peer mt-0.5 size-5 shrink-0 cursor-pointer accent-lamp outline-none" />
                      <span className="max-w-[60ch] peer-checked:text-muted">{task[lang]}</span>
                    </label>
                  </li>
                ))}
              </ul>
              {([[t.lessons, step.lessons?.map((slug) => `/learn/${slug}`)], [t.practice, [...(step.cases?.map((slug) => `/practice/${slug}`) ?? []), ...(step.lab ? ["/lab"] : []), ...(step.pages ?? [])]]] as const).map(([label, list]) => !!list?.length && (
                <p key={label} className="mt-3 leading-8 text-muted">
                  {label}: {list.map((href, i) => <span key={href}>{i > 0 && ", "}<Link href={href} className="font-medium text-lamp underline decoration-1 underline-offset-4 hover:decoration-2">{names[href]}</Link></span>)}
                </p>
              ))}
              {step.evidence && (
                <p className="mt-4 max-w-[62ch] text-sm leading-6 text-muted">
                  <span className="text-soft">{t.evidence}:</span> {step.evidence.text[lang]}{" "}
                  <a href={step.evidence.url} target="_blank" rel="noreferrer" className="text-soft underline underline-offset-4 hover:text-paper">
                    {step.evidence.title}
                  </a>
                </p>
              )}
              <p className="mt-3 max-w-[62ch] text-sm leading-6 text-muted">
                <span className="text-soft">{t.youCan}</span> {step.ready[lang]}.
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
