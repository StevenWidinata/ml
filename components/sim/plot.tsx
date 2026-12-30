"use client";

export type Dot = { x: number; y: number; color: string; ring?: boolean; hollow?: boolean; size?: number };
type Props = {
  dots: Dot[]; lines?: { points: [number, number][]; color: string; dashed?: boolean }[];
  x: [number, number]; y: [number, number]; xTicks: [at: number, name: string][]; yTicks: [at: number, name: string][];
  xLabel?: string; alt: string; height?: number;
};

/** A scatter plot in its own units. Values outside the range are held at the edge. */
export function Plot({ dots, lines = [], x, y, xTicks, yTicks, xLabel, alt, height = 280 }: Props) {
  const W = 480, L = Math.max(16, 8 + 7.6 * Math.max(0, ...yTicks.map(([, n]) => n.length))), B = xLabel ? 44 : 26, T = 10, R = 10 + 4 * Math.max(...xTicks.map(([, n]) => n.length));
  const hold = (v: number, [a, b]: [number, number]) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const px = (v: number) => L + hold(v, x) * (W - L - R), py = (v: number) => height - B - hold(v, y) * (height - B - T);
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label={alt}>
      {yTicks.map(([v, name]) => <g key={v}><line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke="var(--color-hair)" /><text x={L - 8} y={py(v) + 4} textAnchor="end" fontSize="13" fill="var(--color-muted)" className="tabular-nums">{name}</text></g>)}
      {xTicks.map(([v, name]) => <text key={v} x={px(v)} y={height - B + 18} textAnchor="middle" fontSize="13" fill="var(--color-muted)" className="tabular-nums">{name}</text>)}
      {xLabel && <text x={(L + W - R) / 2} y={height - 5} textAnchor="middle" fontSize="13" fill="var(--color-muted)">{xLabel}</text>}
      {lines.map((l, i) => <polyline key={i} points={l.points.map(([a, b]) => `${px(a).toFixed(1)},${py(b).toFixed(1)}`).join(" ")} fill="none" stroke={l.color} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={l.dashed ? "5 4" : undefined} />)}
      {dots.map((d, i) => <circle key={i} cx={px(d.x).toFixed(1)} cy={py(d.y).toFixed(1)} r={d.size ?? 4.5} fill={d.hollow ? "var(--color-panel)" : d.color} fillOpacity={d.hollow ? 1 : 0.85} stroke={d.ring ? "var(--color-paper)" : d.color} strokeWidth={d.ring || d.hollow ? 2 : 0} />)}
    </svg>
  );
}
export function Key({ items }: { items: [color: string, name: string, shape?: "ring" | "line"][] }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
      {items.map(([color, name, shape]) => <span key={name} className="flex items-center gap-2"><span aria-hidden="true" className={shape === "line" ? "h-0.5 w-4" : "size-3 rounded-full"} style={shape === "ring" ? { border: `2px solid ${color}` } : { background: color }} />{name}</span>)}
    </p>
  );
}
