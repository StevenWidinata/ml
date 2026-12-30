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
export type Props = { step: number; lang: Lang };
/** One file of pictures, one per lesson. */
export type Pictures = Record<string, (props: Props) => ReactNode>;
