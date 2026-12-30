import { Rich } from "@/components/lesson/rich";
import { Baku } from "@/components/map/baku";
import { text, type Lang } from "@/lib/i18n";

/** Says in a few steps what this page is for. A [[key]] from the glossary becomes a word you can tap. */
export function WhatNow({ steps, lang, className = "" }: { steps: string[]; lang: Lang; className?: string }) {
  return (
    <section aria-labelledby="what-now" className={`flex max-w-3xl items-center gap-6 rounded-2xl bg-card p-5 md:p-6 ${className}`}>
      <Baku pose="point" className="w-24 max-sm:hidden" />
      <div>
        <h2 id="what-now" className="text-lg font-semibold">{text[lang].whatNow}</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-7 text-soft marker:font-semibold marker:text-ink">{steps.map((s) => <li key={s} className="pl-1"><Rich lang={lang}>{s}</Rich></li>)}</ol>
      </div>
    </section>
  );
}
