import { expect, it } from "vitest";
import { lessons, library } from "../content/lessons";
import { cases, realData, recorded } from "../content/practice/cases";
import { profiles } from "../content/practice/profiles";
import { steps } from "../content/roadmap/steps";
import data from "../content/winners/data.json";
import { habits, practices } from "../content/winners/habits";
import { advice, spreadAdvice } from "../lib/advice";
import { text } from "../lib/i18n";

/** Walks everything and checks that each English text has an Indonesian one, and no em dashes slipped in. */
function check(value: unknown, path: string) {
  if (typeof value === "string") return expect(value.trim(), path).not.toBe("");
  if (!value || typeof value !== "object") return;
  if ("en" in value) {
    const { en, id } = value as Record<string, string>;
    expect(en?.length && id?.length, path).toBeTruthy();
    expect(`${en}${id}`, path).not.toContain("—");
  }
  for (const [key, child] of Object.entries(value)) check(child, `${path}.${key}`);
}

it("has both languages everywhere", () => {
  check(lessons, "lessons");
  check(steps, "steps");
  check(library, "library");
  check(habits, "habits");
  check(practices, "practices");
  check(data.winners.map((w) => w.note), "notes");
  expect(Object.keys(text.id)).toEqual(Object.keys(text.en));
});

it.each(lessons.map((l) => [l.slug, l] as const))("%s is complete and sourced", (_slug, lesson) => {
  expect(lesson.verdict.roles.length).toBeGreaterThan(0);
  expect(lesson.verdict.evidence.length).toBeGreaterThan(0);
  for (const e of lesson.verdict.evidence) expect(lesson.sources[e.source]?.url).toMatch(/^https:/);
  for (const list of [lesson.useWhen, lesson.avoidWhen, lesson.settings, lesson.mistakes, lesson.quiz]) expect(list.length).toBeGreaterThan(1);
  for (const q of lesson.quiz) expect(q.options[q.answer]).toBeDefined();
  expect(lesson.checked).toMatch(/^\d{4}-\d\d-\d\d$/);
  expect(library.some((group) => group.items.includes(lesson.name))).toBe(true);
});

it("links roadmap steps only to lessons that exist", () => {
  const known = new Set(lessons.map((l) => l.slug));
  for (const step of steps) for (const slug of step.lessons ?? []) expect(known.has(slug)).toBe(true);
});

it("backs every habit and note with a linked winner", () => {
  const byId = new Map(data.winners.map((w) => [w.id, w]));
  expect(byId.size).toBe(data.winners.length);
  for (const w of data.winners) expect(w.url).toMatch(/^https?:/);
  for (const habit of habits) for (const id of habit.examples) expect(byId.get(id)?.why?.some((code) => habit.codes.includes(code)), `${habit.slug} ${id}`).toBe(true);
  expect(data.winners.filter((w) => w.note).length).toBe(data.read);
  for (const w of data.winners) for (const code of w.why ?? []) expect(practices).toHaveProperty(code);
});

it("has a complete page for every practice case", () => {
  check(cases, "cases");
  check(realData, "realData");
  const known = new Set(lessons.map((l) => l.slug));
  for (const c of cases) {
    const profile = profiles[c.slug];
    expect(c.steps.map((s) => s.key)).toEqual(recorded[c.slug].map((s) => s.key));
    for (const slug of c.lessons) expect(known.has(slug), slug).toBe(true);
    for (const id of c.similar) expect(data.winners.some((w) => w.id === id), id).toBe(true);
    if ("charts" in profile) {
      expect(c.charts!.map((x) => x.key).every((k) => k in profile.charts)).toBe(true);
      for (const x of c.charts!) expect(Object.keys(profile.charts[x.key].series).sort()).toEqual(expect.arrayContaining(Object.keys(x.names).sort()));
      continue;
    }
    expect(profile.columns.map((x) => x.name).sort()).toEqual(Object.keys(c.columns).sort());
    for (const x of profile.columns) check(profile.target.kind === "none" ? spreadAdvice(x) : advice(x, 0.5, true), x.name);
  }
  for (const d of realData) expect(profiles[d.slug]).toBeDefined();
  for (const step of steps) for (const slug of step.cases ?? []) expect(cases.some((c) => c.slug === slug)).toBe(true);
});
