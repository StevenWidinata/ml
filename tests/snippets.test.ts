import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { code } from "../content/lab/text";
import { lessons } from "../content/lessons";

/** Writes every lesson's code to test-output/snippets, so tests/snippets.py can run it as a reader would. */
it("writes the lesson code out", () => {
  rmSync("test-output/snippets", { recursive: true, force: true });
  mkdirSync("test-output/snippets", { recursive: true });
  for (const l of lessons) if (!l.code.untested) writeFileSync(`test-output/snippets/lesson_${l.slug}.py`, l.code.text);
  copyFileSync("data/cases/loan/train.csv", "test-output/snippets/train.csv");
  writeFileSync("test-output/snippets/lab_boosting.py", code("boosting", { rate: 0.05, leaves: 4, sample: 0.6 }, 150, 2));
  writeFileSync("test-output/snippets/lab_network.py", code("network", { rate: 0.001, batch: 64, dropout: 0.3, width: 32 }, 12, 2));
  // This one reads the reviews file, so it gets a folder of its own.
  mkdirSync("test-output/snippets/reviews", { recursive: true });
  copyFileSync("data/cases/reviews/train.csv", "test-output/snippets/reviews/train.csv");
  for (const pretrained of [0, 1]) writeFileSync(`test-output/snippets/reviews/lab_transformer${pretrained}.py`, code("transformer", { rate: 0.0005, length: 32, pretrained }, 4, 2));
  expect(lessons.length).toBeGreaterThan(1);
});
