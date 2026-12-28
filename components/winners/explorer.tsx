"use client";

import { useState } from "react";

export type Row = { id: string; title: string; about: string; year: number; kind: string; url: string; note?: string; why: string[]; tools: string[] };
type Props = {
  rows: Row[];
  read: number;
  practices: { code: string; label: string; count: number }[];
  kinds: Record<string, string>;
  labels: Record<"search" | "kind" | "all" | "onlyRead" | "bars" | "found" | "none" | "more" | "clear" | "mentions" | "post", string>;
};

const PAGE = 12;

export function Explorer({ rows, read, practices, kinds, labels }: Props) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [practice, setPractice] = useState("");
  const [onlyRead, setOnlyRead] = useState(true);
  const [shown, setShown] = useState(PAGE);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = rows.filter((r) => {
    const all = `${r.title} ${r.about} ${r.year} ${r.note ?? ""} ${r.tools.join(" ")}`.toLowerCase();
    return (!onlyRead || r.note) && (!kind || r.kind === kind) && (!practice || r.why.includes(practice)) && words.every((w) => all.includes(w));
  });
  function change(update: () => void) {
    update();
    setShown(PAGE);
  }
  const field = "h-12 w-full rounded-lg border border-hair bg-room px-3 text-base text-paper";

  return (
    <div className="grid gap-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-14">
      <div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <label className="text-sm text-soft">
            <span className="mb-1.5 block">{labels.search}</span>
            <input type="search" value={query} onChange={(e) => change(() => setQuery(e.target.value))} className={field} />
          </label>
          <label className="text-sm text-soft">
            <span className="mb-1.5 block">{labels.kind}</span>
            <select value={kind} onChange={(e) => change(() => setKind(e.target.value))} className={`${field} cursor-pointer`}>
              <option value="">{labels.all}</option>
              {Object.entries(kinds).map(([value, name]) => (
                <option key={value} value={value}>{name}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 leading-6 text-soft">
          <input type="checkbox" checked={onlyRead} onChange={(e) => change(() => { setOnlyRead(e.target.checked); setPractice(""); })} className="size-5 shrink-0 cursor-pointer accent-lamp" />
          {labels.onlyRead}
        </label>
        <p className="mb-2 mt-6 text-sm leading-6 text-muted">{labels.bars}</p>
        <ul>
          {practices.map((p) => (
            <li key={p.code}>
              <button
                type="button"
                aria-pressed={practice === p.code}
                onClick={() => change(() => { setPractice(practice === p.code ? "" : p.code); setOnlyRead(true); })}
                className="group grid min-h-11 w-full cursor-pointer grid-cols-[minmax(0,1fr)_2rem] items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors hover:bg-white/5"
              >
                <span>
                  <span className="block leading-5 text-soft group-hover:text-paper group-aria-pressed:text-lamp">{p.label}</span>
                  <span className="mt-1 block h-1.5 rounded-r bg-white/20 group-aria-pressed:bg-one" style={{ width: `${(p.count / read) * 100}%` }} />
                </span>
                <span className="text-right tabular-nums text-paper">{p.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p aria-live="polite" className="text-sm text-muted">
          <span className="tabular-nums text-paper">{found.length}</span> {labels.found}
        </p>
        <ol className="mt-2">
          {found.slice(0, shown).map((r) => (
            <li key={r.id} className="border-b border-hair py-5">
              <h3 className="font-medium leading-6">
                <a href={r.url} target="_blank" rel="noreferrer" className="underline decoration-hair decoration-1 underline-offset-4 hover:decoration-lamp">
                  {r.title}
                </a>
              </h3>
              <p className="mt-0.5 text-sm leading-6 text-muted">
                {r.year}, {kinds[r.kind].toLowerCase()}. {r.about}
              </p>
              {r.note && <p className="mt-2 max-w-[64ch] leading-7 text-soft">{r.note}</p>}
              {r.tools.length > 0 && (
                <p className="mt-2 text-sm leading-6 text-muted">
                  {labels.mentions} {r.tools.join(", ")}
                </p>
              )}
            </li>
          ))}
        </ol>
        {!found.length && (
          <div className="py-8">
            <p className="text-soft">{labels.none}</p>
            <button type="button" onClick={() => change(() => { setQuery(""); setKind(""); setPractice(""); setOnlyRead(false); })} className="mt-3 h-11 cursor-pointer rounded-lg border border-hair px-4 text-sm hover:bg-white/5">
              {labels.clear}
            </button>
          </div>
        )}
        {found.length > shown && (
          <button type="button" onClick={() => setShown(shown + PAGE)} className="mt-6 h-12 cursor-pointer rounded-lg border border-hair px-5 transition-colors hover:bg-white/5">
            {labels.more}
          </button>
        )}
      </div>
    </div>
  );
}
