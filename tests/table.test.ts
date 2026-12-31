import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe as group, expect, it } from "vitest";
import tremor from "../content/cases/tremor.json";
import { cleanTable, describeAll, guessTarget, parse, readDate, readGoal, review, script, spearman, toColumn, toCsv, type Grid } from "../lib/table";

const load = (slug: string, file = "train") => parse(readFileSync(`data/cases/${slug}/${file}.csv`, "utf8"));
function open(slug: string, withTest = true) {
  const table = load(slug), cols = describeAll(table), t = withTest ? load(slug, "test") : null, test = t ? { cols: describeAll(t), table: t } : undefined;
  const goal = readGoal(cols.find((c) => c.name === guessTarget(cols, test?.cols)));
  return { table, cols, test, goal, report: review(cols, goal, table, test) };
}

group("reading files", () => {
  it("handles quotes, line breaks, other separators and ragged rows", () => {
    expect(parse('a,b\r\n"x, ""y""","1\n2"\r\n3,\r\n').rows).toEqual([['x, "y"', "1\n2"], ["3", ""]]);
    expect(parse("a;b\n1,5;2\n")).toMatchObject({ separator: ";", rows: [["1,5", "2"]] });
    expect(parse("\uFEFFa,a,\n1\n1,2,3,4\n")).toMatchObject({ header: ["a", "a.1", "column_3"], odd: 2, rows: [["1", "", ""], ["1", "2", "3"]] });
    expect(parse("").rows).toEqual([]);
    expect(parse('a\n"never closed').rows).toEqual([["never closed"]]);
  });
  it("reads dates in both orders", () => {
    expect(readDate("2024-03-05")).toBe(Date.UTC(2024, 2, 5));
    expect(readDate("5/3/2024")).toBe(Date.UTC(2024, 2, 5));
    expect(readDate("3/25/2024")).toBe(Date.UTC(2024, 2, 25));
    expect(readDate("2024-13-05")).toBeNull();
  });
  it("survives dates that are no days and numbers without end", () => {
    for (const odd of ["99/99/9999", "2024-13-45"]) {
      const cols = describeAll(parse(`when,x,target\n${Array.from({ length: 40 }, (_, i) => `${odd},${i === 3 ? "1e999" : i * 1.5},${i % 2}`).join("\n")}`)), goal = readGoal(cols[2]);
      expect(cols[0].kind).toBe("category");
      expect(toColumn(cols[0], goal).bins).toEqual([odd]);
      expect(cols[1].values[3]).toBeNull();
      expect(toColumn(cols[1], goal).bins.join()).not.toMatch(/NaN|Infinity/);
    }
  });
  it("charts a column like research/cases/profile.py", () => {
    const { cols, goal, test } = open("tremor");
    for (const want of tremor.columns.filter((c) => ["heart_rate", "device", "shake_hz"].includes(c.name))) {
      const mine = toColumn(cols.find((c) => c.name === want.name)!, goal, test!.cols.find((c) => c.name === want.name));
      expect(mine).toMatchObject({ type: want.type, unique: want.unique });
      want.train.forEach((v, i) => expect(Math.abs(mine.train[i] - v)).toBeLessThan(0.012));
      want.target.forEach((v, i) => v !== null && mine.target[i] !== null && mine.train[i] > 0.02 && expect(Math.abs(mine.target[i]! - v)).toBeLessThan(0.03));
    }
    expect(spearman([1, 2, 3, null, 5], [2, 4, 4, 1, 9])).toBeCloseTo(0.9487, 4);
  });
});

group("proposals", () => {
  it("finds the split that each practice case asks for", () => {
    expect(open("tremor").report.split).toMatchObject({ code: "group", column: "patient", sure: true });
    expect(open("tremor", false)).toMatchObject({ goal: { name: "tremor" }, report: { split: { code: "group", column: "patient", sure: false } } });
    expect(open("sales").report.split).toMatchObject({ code: "time", column: "date", sure: true });
    expect(open("fraud").report.split).toMatchObject({ code: "time", column: "minute", sure: true });
    expect(open("churn").report.split).toEqual({ code: "stratified" });
    expect(open("prices").report.split).toEqual({ code: "plain" });
    expect(open("reviews").report.models[0]).toBe("tfidf");
    expect(open("reviews").report.warnings.some((w) => w.code === "copies")).toBe(true);
  });
  it("points at leaks, constants and mixed spelling", () => {
    const rows = Array.from({ length: 300 }, (_, i) => `${i},${i % 2},${(i % 2) * 5 + (i % 7) / 10},${i % 3 ? "Paris" : "paris "},same,${i % 5 ? i % 11 : "-"}`);
    const table = parse(`id,target,after,city,flat,n\n${rows.join("\n")}\n`), cols = describeAll(table), goal = readGoal(cols[1]), codes = review(cols, goal, table).warnings.map((w) => w.code);
    expect(codes).toEqual(expect.arrayContaining(["leak", "id", "constant", "odd-empty", "spelling"]));
  });
  it("survives strange files", () => {
    for (const text of ["", "a\n", "a,b\n1,\n", "x\n?\n?\n", `y,"q""\n"\n1,${"é".repeat(5000)}\n`]) {
      const table = parse(text), cols = describeAll(table), goal = readGoal(cols[0]);
      expect(() => { review(cols, goal, table); cols.map((c) => toColumn(c, goal)); }).not.toThrow();
    }
  });
});

it("cleans a table step by step", () => {
  const g: Grid = { header: ["city", "price", "note"], rows: [["Bandung ", "Rp 1.200.000", "x"], ["bandung", "1,300,000", "x"], ["Bandung", "1250000", "x"], ["Bandung", "1250000", "x"], ["Solo", "?", "x"], ["Solo", "1100000", "x"], ["Solo", "125000000", "x"], ["Solo", "1150000", "x"]].map((cells, id) => ({ id, cells })) };
  const { grid, log } = cleanTable(g, ["spaces", "empties", "numbers", "spelling", "copies", "flat", "outliers", "fill"]);
  expect(grid.header).toEqual(["city", "price", "price_was_empty"]);
  expect(grid.rows.map((r) => r.cells)).toEqual([["Bandung", "1200000", "0"], ["Bandung", "1300000", "0"], ["Bandung", "1250000", "0"], ["Solo", "1200000", "1"], ["Solo", "1100000", "0"], ["Solo", "1200000", "1"], ["Solo", "1150000", "0"]]);
  expect(log.find((l) => l.key === "copies")!.rows).toBe(1);
  expect(toCsv({ header: ["a"], rows: [{ id: 0, cells: ["=1+1"] }, { id: 1, cells: ["-5"] }, { id: 2, cells: ['x,"y"'] }] })).toBe('a\n\'=1+1\n-5\n"x,""y"""\n');
});

it("writes a starter script for five practice files", () => {
  for (const slug of ["churn", "prices", "sales", "tremor", "reviews"]) {
    const { table, cols, goal, report } = open(slug), dir = `test-output/starters/${slug}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/train.csv`, readFileSync(`data/cases/${slug}/train.csv`));
    writeFileSync(`${dir}/starter_${slug}.py`, script("train.csv", table, cols, goal, report));
  }
});
