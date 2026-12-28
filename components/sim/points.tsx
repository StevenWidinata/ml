"use client";

import { useEffect, useRef, useState } from "react";

const COLORS = ["#c98a2b", "#4f93d8", "#c55a9a"];
export const groupStyle = (g: number) => (g < 0 ? { color: "#7d7362", shape: 3 } : { color: COLORS[g % 3], shape: Math.floor(g / 3) % 3 });
type Point = readonly [number, number];
type Props = {
  points: Point[]; alt: string;
  /** Group of each point. -1 is drawn as a small grey cross. */
  groups?: number[];
  /** 0 to 1, drawn as size and brightness in place of groups. */
  heat?: number[];
  marked?: boolean[]; centres?: Point[]; ellipses?: { mean: Point; cov: readonly [number, number, number] }[]; ring?: number;
};

/** A square scatter plot with colour and shape per group. Coordinates run from -1 to 1. */
export function Points({ points, alt, groups, heat, marked, centres, ellipses, ring }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const element = canvas.current!;
    const observer = new ResizeObserver(() => setSize(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!size) return;
    const element = canvas.current!, ratio = Math.min(2, devicePixelRatio), g = element.getContext("2d")!;
    element.width = element.height = size * ratio;
    g.scale(ratio, ratio);
    const px = (p: Point) => [((p[0] + 1) / 2) * size, ((1 - p[1]) / 2) * size] as const;
    g.lineWidth = 1.8;
    ellipses?.forEach(({ mean, cov: [a, b, c] }, k) => {
      const t = Math.atan2(2 * b, a - c) / 2, m = (a + c) / 2, d = Math.hypot((a - c) / 2, b), [x, y] = px(mean);
      g.strokeStyle = groupStyle(k).color;
      g.beginPath();
      g.ellipse(x, y, Math.sqrt(m + d) * size, Math.sqrt(Math.max(1e-6, m - d)) * size, -t, 0, Math.PI * 2);
      g.stroke();
    });
    points.forEach((p, i) => {
      const [x, y] = px(p), { color, shape } = groups ? groupStyle(groups[i]) : { color: "#ffc873", shape: 0 }, r = heat ? 2 + heat[i] * 9 : 3.6;
      if (heat) g.globalAlpha = 0.25 + heat[i] * 0.6;
      g.fillStyle = g.strokeStyle = color;
      g.beginPath();
      if (shape === 3) { g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.stroke(); }
      else { if (shape === 0) g.arc(x, y, r, 0, Math.PI * 2); else if (shape === 1) g.rect(x - 3.4, y - 3.4, 6.8, 6.8); else { g.moveTo(x, y - 4.6); g.lineTo(x + 4.4, y + 3.4); g.lineTo(x - 4.4, y + 3.4); g.closePath(); } g.fill(); }
      g.globalAlpha = 1;
      if (marked?.[i]) { g.strokeStyle = "#f4ead9"; g.beginPath(); g.arc(x, y, r + 3, 0, Math.PI * 2); g.stroke(); }
    });
    centres?.forEach((c, k) => {
      const [x, y] = px(c);
      g.fillStyle = groupStyle(k).color;
      g.strokeStyle = "#f4ead9";
      g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); g.stroke();
    });
    if (ring) { g.strokeStyle = "#cdbfa9"; g.beginPath(); g.arc(size - 16 - (ring / 2) * size, 16 + (ring / 2) * size, (ring / 2) * size, 0, Math.PI * 2); g.stroke(); }
  }, [points, groups, heat, marked, centres, ellipses, ring, size]);
  return <canvas ref={canvas} role="img" aria-label={alt} className="aspect-square w-full rounded-lg bg-field" />;
}
