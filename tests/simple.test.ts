import { describe, expect, it } from "vitest";
import { glossary } from "@/content/glossary";
import { lessons } from "@/content/lessons";
import { labs } from "@/content/lessons/labs";
import { simple } from "@/content/simple";
import type { Localized } from "@/lib/i18n";
import { curveError, makePoints } from "@/lib/sim/curves";
import { curve, makeRows } from "@/lib/sim/knn";
import { score } from "@/lib/sim/models";
import { bestLine, bestS, houses, kicks, nearest, purple, sureDina, tea, trust } from "@/lib/sim/see";

function texts(value: unknown, out: Localized[] = []) {
  if (value && typeof value === "object") {
    if ("en" in value && "id" in value) out.push(value as Localized);
    else Object.values(value).forEach((x) => texts(x, out));
  }
  return out;
}

describe.each(Object.entries(simple))("%s", (slug, s) => {
  it("belongs to a lesson with a simulator, and has every part", () => {
    expect(lessons.some((x) => x.slug === slug)).toBe(true);
    expect(labs[slug] || slug === "knn").toBeTruthy();
    expect(s.steps).toHaveLength(5);
    expect(s.remember).toHaveLength(3);
    expect(s.check.length).toBeGreaterThanOrEqual(3);
    expect([...s.steps, s.mission.text].some((t) => t.en.includes("[[")), "a word to tap").toBe(true);
    for (const q of s.check) expect(q.options[q.answer]).toBeDefined();
  });
  it("uses short sentences and only words from the glossary", () => {
    for (const t of texts(s)) for (const lang of ["en", "id"] as const) {
      const shown = t[lang].replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (_, key, words) => {
        expect(glossary, key).toHaveProperty(key);
        return words ?? glossary[key as keyof typeof glossary].word[lang];
      });
      expect(shown).not.toMatch(/[—–!]|NaN|undefined|\[\[/);
      for (const sentence of shown.split(/(?<=[.?:])\s/)) expect(sentence.split(/\s+/).length, sentence).toBeLessThanOrEqual(22);
    }
  });
});

it("says what the calculations say", () => {
  // The best line and the S really are the best: nudging them makes the fit worse.
  const line = bestLine(tea), square = (at: (x: number) => number) => tea.reduce((sum, p) => sum + (p.y - at(p.x)) ** 2, 0);
  for (const [a, b] of [[0.1, 0], [-0.1, 0], [0, 0.5], [0, -0.5]]) expect(square((x) => line.at(x) + a * (x - 27.8) + b)).toBeGreaterThan(square(line.at));
  const s = bestS(kicks), loss = (move: number) => kicks.reduce((sum, p) => sum - Math.log(p.y ? s.at(p.x + move) : 1 - s.at(p.x + move)), 0);
  expect(loss(0.3)).toBeGreaterThan(loss(0));
  expect(loss(-0.3)).toBeGreaterThan(loss(0));
  expect(s.at(s.even)).toBeCloseTo(0.5);
  expect(trust(0).budi).toBeLessThan(-3);
  expect(Math.abs(trust(1000).ana - trust(1000).budi)).toBeLessThan(0.05);
  expect(nearest(1)[0].team).toBe(0);
  expect(purple(5)).toBe(4);
  expect(purple(houses.length) * 2).toBeLessThan(houses.length);
  expect(sureDina(["haha", "ok"]).share).toBeCloseTo(2 / 3);
});

it("has missions that can be solved, and are not solved at the start", () => {
  const errors = (kind: "linear" | "ridge") => { const lab = labs[kind === "linear" ? "linear-regression" : "ridge"]; if (lab.type !== "curve") throw 0; return { lab, cv: lab.values.map((v) => curveError(kind, makePoints(lab.truth ?? "wave", lab.noise ?? 0.16, 7), v, 0.5).cv) }; };
  for (const kind of ["linear", "ridge"] as const) { const { lab, cv } = errors(kind), best = cv.indexOf(Math.min(...cv)); expect(best).toBeGreaterThan(0); expect(lab.values[best]).not.toBe(lab.start); }
  const moons = makeRows("moons", 0.22, 19), rings = makeRows("rings", 0.22, 19);
  const knn = curve(moons, { weights: "uniform", metric: "euclidean", xScale: 1 }, 9);
  expect(knn.train[0]).toBe(1); expect(knn.cv[0]).toBeLessThan(0.9); expect(knn.train[8]).toBeLessThan(1);
  expect(score("logistic", rings, { C: 1, degree: 1 }).cv).toBeLessThan(0.8);
  expect(score("logistic", rings, { C: 1, degree: 2 }).cv).toBeGreaterThan(0.8);
  expect(score("naive-bayes", moons, {}).cv).toBeLessThan(0.95);
  expect(score("naive-bayes", makeRows("blobs", 0.04, 19), {}).cv).toBeGreaterThan(0.95);
});
