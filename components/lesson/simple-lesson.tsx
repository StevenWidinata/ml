import Link from "next/link";
import type { ReactNode } from "react";
import { Baku } from "@/components/map/baku";
import { Icon } from "@/components/ui/icons";
import type { Lesson } from "@/content/lessons/types";
import { stopAfter } from "@/content/map";
import { lessonPlay } from "@/content/quiz";
import type { Simple } from "@/content/simple/types";
import { text, type Lang } from "@/lib/i18n";
import { Check } from "./check";
import { LessonBar } from "./lesson-bar";
import { WithMission } from "./mission";
import { MarkDone } from "./parts";
import { Rich } from "./rich";
import { See } from "./see";
import { StoryArt } from "./story-art";

/** Story, see it, try it, check, remember. `children` is the expert part, closed until it is opened. */
export function SimpleLesson({ lesson, easy, lang, simulator, children }: { lesson: Lesson; easy: Simple; lang: Lang; simulator: ReactNode; children: ReactNode }) {
  const t = text[lang], s = t.simple;
  const next = stopAfter(`lesson:${lesson.slug}`, lang);
  const parts = (["story", "see", "try", "check", "remember"] as const).map((id) => ({ id, name: s[id] }));
  const h2 = "text-3xl font-semibold", part = "scroll-mt-32";
  return (
    <article className="pb-28">
      <LessonBar parts={parts} label={s.parts} />
      <div className="mx-auto max-w-6xl space-y-16 px-5 pt-6 md:space-y-24 md:px-8 lg:pt-12">
        <header id="story" className={`${part} grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-12`}>
          <StoryArt slug={lesson.slug} className="aspect-2/1 w-full rounded-3xl lg:order-2" />
          <div>
            <h1 className="text-lg font-semibold text-soft">{lesson.name}</h1>
            <p className="mt-1 text-balance text-3xl font-semibold leading-[1.12] md:text-5xl">{easy.question[lang]}</p>
            {easy.story.map((line) => <p key={line.en} className="mt-4 max-w-[56ch] text-lg leading-8"><Rich lang={lang}>{line}</Rich></p>)}
          </div>
        </header>

        <section id="see" className={part}>
          <h2 className={h2}>{s.see}</h2>
          <p className="mt-2 text-soft">{s.seeHint}</p>
          <See slug={lesson.slug} lang={lang}>{easy.steps.map((line) => <Rich key={line.en} lang={lang}>{line}</Rich>)}</See>
        </section>

        <div id="try" className={part}><WithMission mission={easy.mission}>{simulator}</WithMission></div>

        <section id="check" className={part}>
          <h2 className={h2}>{s.check}</h2>
          <p className="mt-2 text-soft">{s.checkHint}</p>
          <Check questions={lessonPlay(lesson.slug, lang)} slug={lesson.slug} lang={lang} />
        </section>

        <section id="remember" className={part}>
          <h2 className={h2}>{s.remember}</h2>
          <div className="mt-6 flex max-w-3xl flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Baku pose="walk" className="w-28 sm:w-36" />
            <ol className="list-decimal space-y-3 pl-6 text-xl font-medium leading-8 marker:text-soft">
              {easy.remember.map((line) => <li key={line.en} className="pl-1">{line[lang]}</li>)}
            </ol>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <MarkDone slug={lesson.slug} lang={lang} />
            {next && <Link href={next.href ?? `/roadmap?area=${next.area}`} className="btn-soft">{t.map.nextIs}: {next.title}</Link>}
            <Link href="/roadmap" className="btn-soft">{t.map.back}</Link>
          </div>
        </section>

        <details className="trail rounded-3xl bg-card" id="deeper">
          <summary className="flex min-h-20 cursor-pointer items-center gap-4 rounded-3xl p-5 hover:bg-press-tint md:p-7">
            <span className="flex-1"><span className="block text-2xl font-semibold text-press">{s.deeper}</span><span className="mt-1 block leading-6 text-soft">{s.deeperHint}</span></span>
            <span className="text-press"><Icon name="down" className="size-7" /></span>
          </summary>
          <div className="px-5 pb-8 pt-4 md:px-8">{children}</div>
        </details>
      </div>
    </article>
  );
}
