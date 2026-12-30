import { decimal, fixed, type Lang } from "@/lib/i18n";

export type RangeRow = { label: string; mean: number; min: number; max: number; strong?: boolean };
type Group = { title: string; rows: RangeRow[] };
type Props = { lang: Lang; groups: Group[]; range: [number, number]; ticks: number[]; format: "percent" | "decimal"; axis: string };

/** One dot per result on a shared axis; the bar behind it spans the worst to best repeat. */
export function RangeDots({ lang, groups, range, ticks, format, axis }: Props) {
  const at = (v: number) => `${((v - range[0]) / (range[1] - range[0])) * 100}%`;
  const show = (v: number) => (format === "percent" ? `${fixed(v * 100, 1, lang)}%` : fixed(v, 3, lang));
  const row = "grid grid-cols-[6.5rem_minmax(0,1fr)_3.75rem] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_4rem]";
  return (
    <div className="text-sm">
      {groups.map((group) => (
        <div key={group.title} className="mb-5">
          <p className="mb-1 text-muted">{group.title}</p>
          {group.rows.map((r) => (
            <div key={r.label} className={`${row} h-9`} title={`${r.label}: ${show(r.mean)} (${show(r.min)} – ${show(r.max)})`}>
              <span className={r.strong ? "font-medium text-ink" : "text-soft"}>{r.label}</span>
              <span className="relative h-full" aria-hidden="true">
                {ticks.map((tick) => (
                  <span key={tick} className="absolute inset-y-0 w-px bg-hair" style={{ left: at(tick) }} />
                ))}
                <span className={`absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full ${r.strong ? "bg-group-a/50" : "bg-ink/20"}`} style={{ left: at(r.min), right: `calc(100% - ${at(r.max)})` }} />
                <span className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${r.strong ? "bg-group-a" : "bg-soft"}`} style={{ left: at(r.mean) }} />
              </span>
              <span className="text-right tabular-nums text-ink">{show(r.mean)}</span>
            </div>
          ))}
        </div>
      ))}
      <div className={`${row} text-muted`} aria-hidden="true">
        <span />
        <span className="relative h-5">
          {ticks.map((tick, i) => (
            <span key={tick} className={`absolute -translate-x-1/2 tabular-nums ${i % 2 ? "max-sm:hidden" : ""}`} style={{ left: at(tick) }}>
              {format === "percent" ? `${Math.round(tick * 100)}%` : decimal(tick, lang)}
            </span>
          ))}
        </span>
        <span />
      </div>
      <p className="mt-1 text-muted">{axis}</p>
    </div>
  );
}
