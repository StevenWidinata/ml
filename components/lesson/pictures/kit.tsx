"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";

/* What every "See it" picture is made of. The canvas is 400 by 300, and text is at least 15 units high. */
export const A = "var(--color-group-a)", B = "var(--color-group-b)", INK = "var(--color-ink)", SOFT = "var(--color-soft)";
export const say = (lang: Lang, en: string, id: string) => (lang === "id" ? id : en);

/** Moves numbers smoothly to their new values, or at once when less motion is asked for. */
export function useGlide(target: number[]) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  const key = target.join();
  useEffect(() => {
    const goal = key.split(",").map(Number), start = from.current, began = performance.now();
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380;
    let frame = requestAnimationFrame(function step(now) {
      const p = time ? Math.min(1, Math.max(0, (now - began) / time)) : 1, ease = 1 - (1 - p) ** 3;
      from.current = p < 1 ? goal.map((g, i) => start[i] + (g - start[i]) * ease) : goal;
      setShown(from.current);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return shown;
}
export const T = ({ x, y, children, anchor = "middle", size = 15, bold, fill = SOFT, opacity }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; size?: number; bold?: boolean; fill?: string; opacity?: number }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={bold ? 650 : 450} fill={fill} opacity={opacity}>{children}</text>
);
export const Cross = ({ x, y, r = 5 }: { x: number; y: number; r?: number }) => <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`} stroke={B} strokeWidth="3" strokeLinecap="round" />;
export const Dot = ({ x, y, r = 6, hollow }: { x: number; y: number; r?: number; hollow?: boolean }) => <circle cx={x} cy={y} r={r} fill={hollow ? "#fff" : A} stroke={hollow ? A : "#fff"} strokeWidth={hollow ? 3 : 1.5} />;
export const Tick = ({ x, y, r = 5, stroke = INK }: { x: number; y: number; r?: number; stroke?: string }) => <path d={`M${x - r} ${y}l${r * 0.8} ${r * 0.8} ${r * 1.3} ${-r * 1.6}`} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;
export const No = ({ x, y, r = 5, stroke = INK }: { x: number; y: number; r?: number; stroke?: string }) => <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`} stroke={stroke} strokeWidth="3" strokeLinecap="round" />;
export const HAIR = "var(--color-hair)", EDGE = "#a89f8f";
/** A third group, always with its own shape as well. */
export const C = "#a87b00";
export const Say = ({ children, y = 288 }: { children: ReactNode; y?: number }) => <T x={200} y={y} bold fill={INK} size={18}>{children}</T>;
/** One row: a colour and a shape for each group, a small ring for a loner. */
export const Mark = ({ x, y, g, r = 6 }: { x: number; y: number; g: number; r?: number }) => (g < 0 ? <circle cx={x} cy={y} r={r * 0.75} fill="#fff" stroke={SOFT} strokeWidth="2" /> : g === 0 ? <Dot x={x} y={y} r={r} /> : g === 1 ? <Cross x={x} y={y} r={r * 0.85} /> : <path d={`M${x} ${y - r * 1.15}l${r * 1.1} ${r * 1.95}h${-2.2 * r}Z`} fill={C} stroke="#fff" strokeWidth="1" />);
/** A box with words in it. */
export const Box = ({ x, y, w, h = 34, children, fill = "#fff", ink = INK, edge = EDGE, size = 16, opacity }: { x: number; y: number; w: number; h?: number; children?: ReactNode; fill?: string; ink?: string; edge?: string; size?: number; opacity?: number }) => <g opacity={opacity}><rect x={x} y={y} width={w} height={h} rx="7" fill={fill} stroke={edge} strokeWidth="1.5" /><T x={x + w / 2} y={y + h / 2 + size * 0.35} bold fill={ink} size={size}>{children}</T></g>;
export const Arrow = ({ from: [a, b], to: [c, d], stroke = INK, wide = 2.5, opacity }: { from: [number, number]; to: [number, number]; stroke?: string; wide?: number; opacity?: number }) => { const t = Math.atan2(d - b, c - a), tip = (k: number) => `${(c - 9 * Math.cos(t + k)).toFixed(1)} ${(d - 9 * Math.sin(t + k)).toFixed(1)}`; return <path d={`M${a} ${b}L${c} ${d}M${tip(0.55)}L${c} ${d}L${tip(-0.55)}`} fill="none" stroke={stroke} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />; };
/** One path per shade keeps a picture of many dots light. */
export const Grid = ({ values, wide, x, y, s, sy = s, signed, most }: { /** The value that gets the full shade. */ most?: number; values: number[]; wide: number; x: number; y: number; s: number; sy?: number; signed?: boolean }) => { const top = most ?? (Math.max(...values.map(Math.abs)) || 1), by = new Map<string, string>(); values.forEach((v, i) => { const k = Math.min(6, Math.round((Math.abs(v) / top) * 6)); if (!k) return; const key = `${signed && v < 0 ? B : A}/${k}`; by.set(key, `${by.get(key) ?? ""}M${(x + (i % wide) * s).toFixed(1)} ${(y + Math.floor(i / wide) * sy).toFixed(1)}h${s}v${sy}h${-s}Z`); }); return <><rect x={x} y={y} width={wide * s} height={(values.length / wide) * sy} fill="#fff" stroke={EDGE} strokeWidth="1.5" />{[...by].map(([k, d]) => <path key={k} d={d} fill={k.split("/")[0]} fillOpacity={+k.split("/")[1] / 6} />)}</>; };
export type Props = { step: number; lang: Lang };
/** One file of pictures, one per lesson. */
export type Pictures = Record<string, (props: Props) => ReactNode>;
