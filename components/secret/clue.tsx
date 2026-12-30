"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Baku } from "@/components/map/baku";
import { Scene } from "@/components/map/scenes";
import { Icon } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import { setDone } from "@/lib/progress";
import { secretId, type Clue } from "@/lib/secrets";

/** A riddle about the picture of this area. The right place in the picture opens the hidden stop. */
export function ClueCard({ clue, progress, all, lang }: { clue: Clue; progress: ReadonlySet<string>; all: Clue[]; lang: Lang }) {
  const t = text[lang], s = t.secret;
  const box = useRef<HTMLDialogElement>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const found = progress.has(secretId(clue.area)), count = all.filter((c) => progress.has(secretId(c.area))).length;
  const open = <Link href={`/secret/${clue.area}`} className="btn">{s.open}</Link>;
  return (
    <section aria-labelledby="clue-title" className="mt-6 flex items-center gap-4 rounded-2xl bg-card p-4 sm:gap-6 sm:p-5">
      <Baku pose={found ? "happy" : "think"} className="w-20 max-sm:hidden sm:w-24" />
      <div className="min-w-0 flex-1">
        <h3 id="clue-title" className="text-lg font-semibold">{found ? clue.title : s.title}</h3>
        <p className="mt-1 max-w-[56ch] leading-7 text-soft">{found ? s.isFound : clue.clue}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          {found ? <Link href={`/secret/${clue.area}`} className="btn-soft">{s.open}</Link> : <button type="button" onClick={() => { setWrong([]); box.current?.showModal(); }} className="btn-soft"><Icon name="search" />{s.look}</button>}
          <p className="text-sm tabular-nums text-muted">{s.count(count, all.length)}</p>
        </div>
      </div>
      <dialog ref={box} aria-labelledby="look-title" onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()} className="stop-card m-auto max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-card p-0 text-ink max-sm:mb-0 max-sm:max-w-none max-sm:rounded-b-none">
        <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <div className="flex items-start justify-between gap-3">
            <h2 id="look-title" className="pt-2 text-2xl font-semibold leading-8">{found ? clue.title : s.where}</h2>
            <button type="button" onClick={() => box.current?.close()} className="-mr-3 flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 font-medium text-press hover:bg-press-tint"><Icon name="cross" className="size-4" />{t.close}</button>
          </div>
          <p className="mt-2 max-w-[56ch] text-lg leading-8 text-soft">{clue.clue}</p>
          <div role="group" aria-label={s.places} className="relative mt-5">
            <Scene area={clue.area} className="aspect-[2/1] w-full rounded-2xl" />
            {clue.spots.map((p, i) => {
              const right = found && i === 0, no = wrong.includes(i);
              return (
                <button key={p.name} type="button" aria-label={p.name} aria-disabled={found || no} onClick={() => { if (found || no) return; if (i) setWrong([...wrong, i]); else setDone(secretId(clue.area), true); }}
                  className={`absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-3 ring-3 ring-white transition-colors sm:size-14 ${right ? "border-done bg-done-tint text-done" : no ? "border-wrong bg-wrong-tint text-wrong" : found ? "border-transparent ring-transparent" : "cursor-pointer border-press hover:bg-press-tint/70"}`}
                  style={{ left: `${(p.x / 240) * 100}%`, top: `${(p.y / 120) * 100}%` }}>
                  {right && <Icon name="check" className="size-6" />}{no && !found && <Icon name="cross" className="size-6" />}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-5 min-h-24">
            {found ? (
              <div className="flex items-center gap-5"><Baku pose="happy" className="w-20" /><div><p className="font-semibold text-done">{s.youFound}</p><p className="mt-2">{open}</p></div></div>
            ) : wrong.length > 0 ? <p className="leading-7"><strong className="font-semibold text-wrong">{s.notHere}</strong> {s.again}</p> : <p className="leading-7 text-soft">{s.tap}</p>}
          </div>
        </div>
      </dialog>
    </section>
  );
}
