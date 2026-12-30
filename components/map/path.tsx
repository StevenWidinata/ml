"use client";

import { Icon } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import { isDone, type Stop } from "@/lib/map";
import { Baku } from "./baku";
import { Prop } from "./scenes";
import { kindIcon } from "./stop-card";

type Props = { stops: Stop[]; next?: Stop; progress: ReadonlySet<string>; lang: Lang; onOpen: (stop: Stop) => void };
/** How far along the width each stop sits, in percent. The road swings between them. */
const swing = [22, 72, 30, 80];
const R = 36;

export function Path({ stops, next, progress, lang, onOpen }: Props) {
  const t = text[lang].map;
  const rows = stops.map((stop, i) => ({ stop, x: swing[i % 4], h: stop.id === next?.id ? 216 : 116 }));
  const top = rows.map((_, i) => rows.slice(0, i).reduce((sum, r) => sum + r.h, 0));
  const height = top.at(-1)! + rows.at(-1)!.h;
  const at = (i: number) => ({ x: rows[i].x, y: top[i] + rows[i].h / 2 });
  const piece = (i: number) => {
    const a = at(i), b = at(i + 1), mid = (a.y + b.y) / 2;
    return `M${a.x} ${a.y}C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
  };
  const pieces = rows.slice(1).map((_, i) => i);
  return (
    <div className="relative" style={{ height }}>
      {/* The width stretches with the screen, the line widths do not. */}
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full" fill="none" strokeLinecap="round">
        {pieces.map((i) => <path key={i} d={piece(i)} stroke="#dccba6" strokeWidth="20" vectorEffect="non-scaling-stroke" />)}
        {pieces.map((i) => <path key={i} d={piece(i)} stroke="#fffaf0" strokeWidth="15" vectorEffect="non-scaling-stroke" />)}
        {pieces.map((i) => isDone(rows[i].stop, progress) && <path key={i} d={piece(i)} stroke="var(--color-done)" strokeWidth="5" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <ol>
        {rows.map(({ stop, x, h }, i) => {
          const left = x < 50, done = isDone(stop, progress), here = stop.id === next?.id;
          return (
            <li key={stop.id} className="absolute inset-x-0" style={{ top: top[i], height: h }}>
              <button
                type="button"
                id={here ? "my-spot" : undefined}
                onClick={() => onOpen(stop)}
                style={left ? { left: `calc(${x}% - ${R}px)`, maxWidth: `calc(${100 - x}% + ${R - 8}px)` } : { right: `calc(${100 - x}% - ${R}px)`, maxWidth: `calc(${x}% + ${R - 8}px)` }}
                className={`stop group absolute flex cursor-pointer gap-3 rounded-2xl ${left ? "text-left" : "flex-row-reverse text-right"} ${here ? "bottom-[calc(50%-36px)] items-end" : "top-1/2 -translate-y-1/2 items-center"}`}
              >
                <span className={`relative grid size-[72px] shrink-0 place-items-center rounded-full border-3 transition-[transform,box-shadow] duration-100 group-active:translate-y-1 group-active:shadow-none ${here ? "border-press-deep bg-press text-white shadow-[0_5px_0_var(--color-press-deep)]" : done ? "border-done bg-done-tint text-done shadow-[0_5px_0_var(--color-done)]" : "border-press bg-card text-press shadow-[0_5px_0_var(--color-press)] group-hover:bg-press-tint"}`}>
                  <Icon name={kindIcon[stop.kind]} className="size-8" />
                  {done && <span className="absolute -right-1.5 -top-1.5 grid size-7 place-items-center rounded-full bg-done text-white"><Icon name="check" className="size-4" /></span>}
                </span>
                <span className={`min-w-0 max-w-56 ${here ? "pb-4" : ""}`}>
                  {here && <Baku pose="walk" flip={left} className={`mb-1 w-20 ${left ? "" : "ml-auto"}`} />}
                  {here && <span className="block text-sm leading-5 text-soft">{t.here}</span>}
                  <span className={`block break-words leading-5 ${here ? "text-lg font-semibold" : "font-medium"}`}>{stop.title}</span>
                  {done && <span className="block text-sm leading-5 text-done">{t.isDone}</span>}
                </span>
              </button>
              {i % 3 === 0 && <Prop area={stop.area} className={`absolute top-1/2 hidden size-16 -translate-y-1/2 sm:block ${left ? "right-[6%]" : "left-[6%]"}`} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The same stops without the drawing: side trails and the list view. */
export function Rows({ stops, next, progress, lang, onOpen }: Props) {
  const t = text[lang].map;
  return (
    <ul className="grid gap-x-3 gap-y-1 sm:grid-cols-2">
      {stops.map((stop) => {
        const done = isDone(stop, progress), here = stop.id === next?.id;
        return (
          <li key={stop.id}>
            <button type="button" onClick={() => onOpen(stop)} className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-left font-medium leading-5 text-press hover:bg-press-tint">
              <span className={`grid size-9 shrink-0 place-items-center rounded-full border-2 ${done ? "border-done bg-done text-white" : here ? "border-press bg-press text-white" : "border-press bg-card"}`}><Icon name={done ? "check" : kindIcon[stop.kind]} className="size-5" /></span>
              <span className="min-w-0 flex-1 break-words">{stop.title}</span>
              {(done || here) && <span className={`text-sm ${done ? "text-done" : "text-soft"}`}>{done ? t.isDone : t.nextIs}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
