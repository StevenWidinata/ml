import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lessons } from "../content/lessons";

/** Writes every lesson's code to test-output/snippets, so tests/snippets.py can run it as a reader would. */
it("writes the lesson code out", () => {
  rmSync("test-output/snippets", { recursive: true, force: true });
  mkdirSync("test-output/snippets", { recursive: true });
  for (const l of lessons) writeFileSync(`test-output/snippets/lesson_${l.slug}.py`, l.code.text);
  expect(lessons.length).toBeGreaterThan(1);
});
