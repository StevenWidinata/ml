import type { Lang } from "@/lib/i18n";

type Cell = { cell_type: "markdown" | "code"; id: string; metadata: object; source: string[]; outputs?: []; execution_count?: null };

/** Turns a script with "# %%" marks into a Jupyter notebook. Notes are marked [en] or [id], and one language is kept. */
export function toNotebook(script: string, lang: Lang) {
  const cells: Cell[] = [];
  for (const part of script.replace(/\r\n/g, "\n").split(/^# %%/m).slice(1)) {
    const cut = part.indexOf("\n"), mark = part.slice(0, cut).trim(), body = part.slice(cut + 1).trim();
    if (!body || (mark && mark !== `[${lang}]`)) continue;
    const lines = (mark ? body.replace(/^# ?/gm, "") : body).split("\n"), source = lines.map((l, i) => (i < lines.length - 1 ? `${l}\n` : l)), id = `cell-${cells.length}`;
    // A blank line between lines of a note keeps its heading apart from the text.
    if (mark) cells.push({ cell_type: "markdown", id, metadata: {}, source: source.map((l) => (l.endsWith("\n") ? `${l}\n` : l)) });
    else cells.push({ cell_type: "code", id, metadata: {}, source, outputs: [], execution_count: null });
  }
  return { cells, metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" }, language_info: { name: "python" } }, nbformat: 4, nbformat_minor: 5 };
}
