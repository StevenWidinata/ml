import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { messyTable, messyText, presets } from "../content/clean";
import { tableCode, textCode } from "../lib/clean-code";
import { clean, ORDER } from "../lib/sim/clean";
import { cleanTable, parse, TABLE_ORDER, toCsv, type Grid } from "../lib/table";

/** Writes the Python that the cleaning desk shows, with the site's own result as the check. tests/snippets.py runs it. */
it("writes the cleaning code out", () => {
  const root = "test-output/starters/clean";
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  const lines = messyText.split("\n"), sets = [...presets.map((p) => p.steps), ORDER, ...ORDER.map((k) => [k])];
  sets.forEach((on, i) => {
    const want = lines.map((t) => clean(t, on).at(-1)!.after);
    writeFileSync(`${root}/clean_text${i}.py`, `${textCode(on)}\nfor before, after in ${JSON.stringify(lines.map((t, j) => [t, want[j]]))}:\n    assert clean(before) == after, (clean(before), after)\nprint("same as the site: ${on.join(", ")}")\n`);
  });
  const t = parse(messyTable), grid: Grid = { header: t.header, rows: t.rows.map((cells, id) => ({ id, cells })) };
  [TABLE_ORDER, ...TABLE_ORDER.map((k) => [k])].forEach((on, i) => {
    writeFileSync(`${root}/messy${i}.csv`, messyTable);
    writeFileSync(`${root}/clean_table${i}.py`, `${tableCode(on, `messy${i}.csv`).replace('"clean.csv"', `"out${i}.csv"`)}\nwant = ${JSON.stringify(toCsv(cleanTable(grid, on).grid))}\ngot = open("out${i}.csv", encoding="utf8", newline="").read().replace("\\r\\n", "\\n")\nassert got == want, got\nprint("same as the site: ${on.join(", ")}")\n`);
  });
  expect(cleanTable(grid, TABLE_ORDER).grid.header).toContain("price_was_empty");
});
