import { expect, it } from "vitest";
import { glossary } from "@/content/glossary";
import { lessons } from "@/content/lessons";
import { metricGroups } from "@/content/playbook/metrics";
import { story } from "@/content/story";
import { wordGroups } from "@/content/words";
import { STAGES } from "@/components/story/shapes";

const entries = wordGroups.flatMap((g) => g.entries);
const short = (t: string) => {
  expect(t).not.toMatch(/[—!]/);
  for (const sentence of t.split(/(?<=[.?:])\s/)) expect(sentence.split(/\s+/).length, sentence).toBeLessThanOrEqual(22);
};

it("the word list holds every word of the lessons, once, in short sentences", () => {
  for (const lang of ["en", "id"] as const) {
    const names = entries.map((e) => e.word[lang].toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    for (const g of Object.values(glossary)) expect(names).toContain(g.word[lang].toLowerCase());
    entries.forEach((e) => short(e.meaning[lang]));
  }
});

it("every word leads to a lesson, metric or page that exists", () => {
  const metrics = metricGroups.flatMap((g) => g.metrics.map((m) => m.slug)) as string[];
  for (const { read } of entries) {
    if (!read) continue;
    if (read.includes("#")) expect(metrics).toContain(read.split("#")[1]);
    else if (!read.startsWith("/")) expect(lessons.some((l) => l.slug === read), read).toBe(true);
  }
});

it("the home story has one short slide for each shape", () => {
  expect(story).toHaveLength(STAGES);
  for (const s of story) for (const lang of ["en", "id"] as const) {
    short(s.body[lang]);
    expect(s.labels.length).toBeGreaterThan(0);
  }
});
