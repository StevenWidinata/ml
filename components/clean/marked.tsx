import { difference } from "@/lib/sim/clean";

/** The new text with what was taken out struck through and what came in lit up. */
export function Marked({ before, after }: { before: string; after: string }) {
  return (
    <>
      {difference(before, after).map((p, i) => (
        <span key={i}>{i > 0 && " "}{p.kind === "gone" ? <del className="text-muted decoration-muted/70">{p.text}</del> : p.kind === "new" ? <ins className="rounded bg-tint px-0.5 font-semibold text-ink no-underline">{p.text}</ins> : p.text}</span>
      ))}
    </>
  );
}
/** Words that differ, counted as the larger of what left and what arrived. */
export function changedWords(before: string, after: string) {
  let gone = 0, came = 0;
  for (const p of difference(before, after)) { const n = p.text.split(/\s+/).length; if (p.kind === "gone") gone += n; else if (p.kind === "new") came += n; }
  return Math.max(gone, came);
}
