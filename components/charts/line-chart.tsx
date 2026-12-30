"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { decimal, fixed, type Lang } from "@/lib/i18n";

/** A value of NaN leaves a gap. */
export type Series = { name: string; color: string; values: number[]; dashed?: boolean };
type Props = {
  lang: Lang;
  /** Text labels need `even`. */
  x: (number | string)[];
  series: Series[];
  xLabel: string;
  yLabel: string;
  range: [number, number];
  ticks: number[];
  marker?: number;
  percent?: boolean;
  /** Place x values evenly instead of to scale. */
  even?: boolean;
};

const H = 260;
const EDGE = { right: 16, top: 14, bottom: 44 };

export function LineChart({ lang, x, series, xLabel, yLabel, range, ticks, marker, percent = true, even }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  // Drawn at its real width, so the text stays readable on a phone.
  const [W, setWidth] = useState(560);
  const figure = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = figure.current!;
    const observer = new ResizeObserver(() => setWidth(Math.max(240, element.clientWidth)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const digits = Math.max(...ticks.map((v) => String(v).split(".")[1]?.length ?? 0));
  const marks = ticks.map((v) => (percent ? `${Math.round(v * 100)}%` : fixed(v, digits, lang)));
  const PAD = { ...EDGE, left: Math.max(48, 14 + 8.5 * Math.max(...marks.map((m) => m.length))) };
  const px = (i: number) => {
    const share = even ? i / (x.length - 1) : (Number(x[i]) - Number(x[0])) / (Number(x[x.length - 1]) - Number(x[0]));
    return PAD.left + share * (W - PAD.left - PAD.right);
  };
  const py = (v: number) => PAD.top + ((range[1] - v) / (range[1] - range[0])) * (H - PAD.top - PAD.bottom);
  const show = (v: number) => (percent ? `${fixed(v * 100, 1, lang)}%` : fixed(v, 3, lang));
  const markerIndex = marker === undefined ? -1 : x.indexOf(marker);
  const active = hover ?? (markerIndex >= 0 ? markerIndex : null);

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * W;
    let best = 0;
    x.forEach((_, i) => {
      if (Math.abs(px(i) - at) < Math.abs(px(best) - at)) best = i;
    });
    setHover(best);
  }
  const step = Math.ceil(x.length / (W < 420 ? 5 : 8));
  const names = x.map((v) => (typeof v === "number" ? decimal(v, lang) : v));
  // A label is dropped when it would touch the one before it, as long values do on a phone.
  let taken = -Infinity;
  const labels = names.map((name, i) => {
    if (i % step && !(even && x.length <= 13)) return null;
    const end = typeof x[i] === "string" && i === x.length - 1;
    const at = px(i) + (end ? 14 : 0), wide = name.length * 7.4;
    const left = at - (end ? wide : wide / 2);
    if (left < taken + 4) return null;
    taken = left + wide;
    return { name, at, anchor: end ? ("end" as const) : ("middle" as const) };
  });

  return (
    <figure ref={figure}>
      <figcaption className="flex min-h-6 flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-2 tabular-nums">
            <svg width="18" height="4" aria-hidden="true">
              <line x1="0" x2="18" y1="2" y2="2" stroke={s.color} strokeWidth="3" strokeDasharray={s.dashed ? "4 3" : undefined} />
            </svg>
            {s.name}
            {active !== null && !Number.isNaN(s.values[active]) && <span className="text-paper">{show(s.values[active])}</span>}
          </span>
        ))}
        {active !== null && (
          <span className="tabular-nums text-muted">
            {xLabel}: {names[active]}
          </span>
        )}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full touch-pan-y" role="img" aria-label={`${yLabel}, ${xLabel}`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {ticks.map((tick, i) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={py(tick)} y2={py(tick)} stroke="var(--color-hair)" />
            <text x={PAD.left - 8} y={py(tick) + 4} textAnchor="end" fontSize="13" fill="var(--color-muted)" className="tabular-nums">
              {marks[i]}
            </text>
          </g>
        ))}
        {labels.map((label, i) =>
          label && (
            <text key={i} x={label.at} y={H - PAD.bottom + 20} textAnchor={label.anchor} fontSize="13" fill="var(--color-muted)" className="tabular-nums">
              {label.name}
            </text>
          ),
        )}
        <text x={(PAD.left + W - PAD.right) / 2} y={H - 4} textAnchor="middle" fontSize="13" fill="var(--color-muted)">
          {xLabel}
        </text>
        {active !== null && <line x1={px(active)} x2={px(active)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--color-soft)" strokeOpacity="0.5" />}
        {series.map((s) => (
          <g key={s.name}>
            <path d={s.values.map((v, i) => (Number.isNaN(v) ? "" : `${i && !Number.isNaN(s.values[i - 1]) ? "L" : "M"}${px(i).toFixed(1)} ${py(v).toFixed(1)}`)).join("")} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeDasharray={s.dashed ? "5 4" : undefined} />
            {even && x.length <= 20 && s.values.map((v, i) => <circle key={i} cx={px(i)} cy={py(v)} r="4" fill={s.color} stroke="var(--color-panel)" strokeWidth="2" />)}
            {active !== null && !Number.isNaN(s.values[active]) && <circle cx={px(active)} cy={py(s.values[active])} r="5" fill={s.color} stroke="var(--color-panel)" strokeWidth="2" />}
          </g>
        ))}
      </svg>
    </figure>
  );
}
