"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon, type IconName } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import { isDone, type Stop, type StopKind } from "@/lib/map";
import { setDone } from "@/lib/progress";
import { Baku } from "./baku";

export const kindIcon: Record<StopKind, IconName> = { lesson: "lessons", practice: "practice", tool: "lab", quiz: "quiz", checkpoint: "checkpoint", review: "review" };

/** One stop, up close. `finished` is the name of its area when this stop completed it. */
export function StopCard({ stop, next, progress, finished, lang, onNext, onClose }: { stop: Stop; next?: Stop; progress: ReadonlySet<string>; finished?: string; lang: Lang; onNext: (stop: Stop) => void; onClose: () => void }) {
  const t = text[lang], m = t.map;
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
  }, []);
  const done = isDone(stop, progress);
  return (
    <dialog
      ref={box}
      aria-labelledby="stop-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="stop-card m-auto max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-card p-0 text-ink max-sm:mb-0 max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-soft"><Icon name={kindIcon[stop.kind]} />{m.kinds[stop.kind]}</p>
          <button type="button" onClick={() => box.current?.close()} className="-mr-3 flex h-12 cursor-pointer items-center gap-2 rounded-xl px-3 font-medium text-press hover:bg-press-tint">
            <Icon name="cross" className="size-4" />{t.close}
          </button>
        </div>
        <h2 id="stop-title" className="mt-2 text-2xl font-semibold leading-8">{stop.title}</h2>
        <p className="mt-2 leading-7 text-soft">{stop.about}</p>
        {stop.minutes && <p className="mt-3 flex items-center gap-2 text-muted"><Icon name="clock" />{m.about(stop.minutes)}</p>}

        {stop.tasks && (
          <>
            <p className="mt-5 font-medium">{m.tasks}</p>
            <ul className="mt-2">
              {stop.tasks.map((task, i) => (
                <li key={stop.ids[i]}>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg py-2 leading-6 has-focus-visible:outline-3 has-focus-visible:outline-ink">
                    <input type="checkbox" checked={progress.has(stop.ids[i])} onChange={(event) => setDone(stop.ids[i], event.target.checked)} className="size-6 shrink-0 cursor-pointer accent-done outline-none" />
                    <span>{task}</span>
                  </label>
                </li>
              ))}
            </ul>
            {stop.evidence && (
              <p className="mt-4 text-sm leading-6 text-muted">
                {t.evidence}: {stop.evidence.text} <a href={stop.evidence.url} target="_blank" rel="noreferrer" className="link">{stop.evidence.title}</a>
              </p>
            )}
          </>
        )}

        <div aria-live="polite">
          {done && (
            <div className="mt-5 flex items-center gap-4 rounded-2xl bg-done-tint p-4">
              {finished && <Baku pose="happy" className="w-20" />}
              <p>
                <span className="flex items-center gap-2 font-semibold text-done"><Icon name="check" />{m.isDone}</span>
                {finished && <span className="mt-1 block leading-6">{finished}. {m.areaDone}</span>}
              </p>
            </div>
          )}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {stop.href && <Link href={stop.href} className={`${done && next ? "btn-soft" : "btn"} min-w-32 flex-1`}>{m.start}</Link>}
          {!stop.tasks && stop.kind !== "review" && <button type="button" onClick={() => setDone(stop.ids[0], !done)} className="btn-soft flex-1">{done ? m.undo : m.markDone}</button>}
          {done && next && next.id !== stop.id && <button type="button" onClick={() => onNext(next)} className="btn w-full">{m.nextIs}: {next.title}</button>}
        </div>
      </div>
    </dialog>
  );
}
