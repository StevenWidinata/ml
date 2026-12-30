import { describe, expect, it } from "vitest";
import { glossary } from "@/content/glossary";
import { lessons } from "@/content/lessons";
import { sweeps } from "@/content/lessons/measured";
import { topics } from "@/content/map";
import { TEST, countFor, draw, easyQuestions, lessonPlay, toPlay } from "@/content/quiz";
import type { Question } from "@/content/simple/types";
import type { Localized } from "@/lib/i18n";
import { WAITS, answered, dueCookie, dueNow, isAnswers, nextDue, readDue, strength, type Answer, type Shape } from "@/lib/quiz";

const all = Object.entries(easyQuestions).flatMap(([key, list]) => list.map((q, i) => ({ id: `${key}:${i}`, q })));

/** The shape of a curve, judged against everything drawn in the same chart. */
function shapeOf(values: number[], shown: number[][]): Shape {
  const flat = shown.flat(), unit = 0.1 * (Math.max(...flat) - Math.min(...flat));
  const first = values[0], last = values.at(-1)!, top = Math.max(...values), low = Math.min(...values);
  if (top - low <= 1.5 * unit) return "flat";
  if (top - first > 1.5 * unit && top - last > 1.5 * unit) return "hill";
  if (first - low > 1.5 * unit && last - low > 1.5 * unit) return "valley";
  const settled = values.filter((v) => Math.abs(v - last) <= 1.25 * unit).length >= values.length / 2;
  return last > first ? (settled ? "plateau" : "up") : settled ? "sink" : "down";
}

describe("questions", () => {
  it("are at least five for each lesson, of three kinds or more, and ten for an area without lessons", () => {
    for (const x of lessons) {
      const mine = easyQuestions[x.slug];
      expect(mine.length, x.slug).toBeGreaterThanOrEqual(5);
      expect(new Set(mine.map((q) => q.kind ?? "choose")).size, x.slug).toBeGreaterThanOrEqual(3);
    }
    for (const [key, list] of Object.entries(easyQuestions)) if (key.startsWith("area-")) expect(list, key).toHaveLength(TEST);
    const kinds = all.reduce<Record<string, number>>((n, { q }) => ({ ...n, [q.kind ?? "choose"]: (n[q.kind ?? "choose"] ?? 0) + 1 }), {});
    for (const kind of ["truth", "spot", "order", "predict"]) expect(kinds[kind], kind).toBeGreaterThan(25);
  });
  it("use short sentences in both languages, and only words from the glossary", () => {
    const long: string[] = [];
    for (const { id, q } of all) for (const t of [q.question, q.hint, q.why, ...q.options].filter((x): x is Localized => !!x)) for (const lang of ["en", "id"] as const) {
      const shown = t[lang].replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (_, key, words) => { expect(glossary, key).toHaveProperty(key); return words ?? "word"; });
      expect(shown, id).toBeTruthy();
      expect(shown, id).not.toMatch(/[—–!]|NaN|undefined|\[\[/);
      for (const sentence of shown.split(/(?<=[.?:])\s/)) if (sentence.split(/\s+/).length > 22) long.push(`${id}: ${sentence}`);
    }
    expect(long).toEqual([]);
  });
  it("have one valid answer, different options and a hint where a second try makes sense", () => {
    for (const { id, q } of all) {
      expect(q.options[q.answer], id).toBeDefined();
      for (const lang of ["en", "id"] as const) expect(new Set(q.options.map((o) => o[lang])).size, `${id} ${lang}`).toBe(q.options.length);
      expect(!!q.hint, id).toBe(q.kind !== "truth");
    }
    const share = (list: Question[]) => list.filter((q) => q.answer === 0).length / list.length;
    const truths = all.filter(({ q }) => q.kind === "truth").map(({ q }) => q);
    expect(share(truths)).toBeGreaterThan(0.35);
    expect(share(truths)).toBeLessThan(0.7);
  });
  it("say what the recorded experiments say", () => {
    const wrong: string[] = [];
    for (const { id, q } of all) {
      if (q.kind !== "predict") continue;
      const sweep = sweeps[q.curve!.key];
      if (sweep?.type !== "lines") throw new Error(id);
      const shown = [q.curve!.series, q.curve!.beside].filter((k): k is string => !!k).map((k) => sweep.series[k]);
      expect(shown.every(Boolean), id).toBe(true);
      const real = shapeOf(shown[0], shown);
      if (real !== q.shapes![q.answer]) wrong.push(`${id} says ${q.shapes![q.answer]}, measured ${real}`);
    }
    expect(wrong).toEqual([]);
  });
  it("show the steps of an order shuffled, and never already right", () => {
    for (const { id, q } of all) {
      if (q.kind !== "order") continue;
      const play = toPlay(id, "en")!;
      expect([...play.turns!].sort()).toEqual(q.options.map((_, i) => i));
      expect(play.turns!.every((t, i) => t === i), id).toBe(false);
      expect(play.options.map((_, turn) => play.options[play.turns!.indexOf(turn)])).toEqual(q.options.map((o) => o.en));
      expect(toPlay(id, "id")!.turns).toEqual(play.turns);
    }
  });
  it("are looked up safely", () => {
    expect(toPlay("knn:0", "en")!.from!.href).toBe("/learn/knn");
    expect(toPlay("knn:x:0", "id")!.from!.href).toBe("/learn/knn");
    expect(lessonPlay("knn", "en")[0].from).toBeUndefined();
    for (const id of ["", "knn", "knn:99", "knn:-1", "nope:0", "__proto__:0", "constructor:0", "knn:0 ", "knn:length"]) expect(toPlay(id, "en"), id).toBeUndefined();
  });
});

describe("tests", () => {
  it("cover every lesson once, and no two share an address", () => {
    const keys = topics.flatMap((x) => x.keys);
    for (const x of lessons) expect(keys.filter((k) => k === x.slug), x.slug).toHaveLength(1);
    expect(new Set(topics.map((x) => x.slug)).size).toBe(topics.length);
    for (const x of topics.filter((x) => x.onMap)) expect(countFor(x.keys), x.slug).toBe(TEST);
  });
  it("draw different questions, and ask about every lesson before asking twice", () => {
    for (const topic of topics) for (const level of ["easy", "expert"] as const) {
      const n = countFor(topic.keys, level);
      if (!n) continue;
      const ids = draw(topic.keys, level, "en").map((q) => q.id);
      expect(new Set(ids).size, topic.slug).toBe(n);
      expect(new Set(ids.map((id) => id.split(":")[0])).size).toBe(Math.min(n, topic.keys.length));
    }
  });
});

describe("review", () => {
  const day = 86_400_000, monday = new Date(2027, 0, 4, 21, 30).getTime();
  const days = (from: number, to: number) => Math.round((to - from) / day - 0.5) + 1;
  it("brings a missed question back after 1, 3, 7 and 21 days, then lets it go", () => {
    let now = monday, a: Answer = answered(undefined, false, now);
    const waits: number[] = [];
    while (a.step) {
      waits.push(days(now, a.due));
      now = a.due + 8 * 3_600_000;
      a = answered(a, true, now);
    }
    expect(waits).toEqual(WAITS);
    expect(a).toEqual({ ok: true, step: 0, due: 0 });
  });
  it("starts again after a miss, and does not count knowing it minutes later", () => {
    const missed = answered(undefined, false, monday);
    expect(answered(missed, true, monday + 60_000)).toEqual(missed);
    const later = answered(missed, true, missed.due);
    expect(later.step).toBe(2);
    expect(answered(later, false, later.due).step).toBe(1);
    expect(answered(undefined, true, monday).step).toBe(0);
  });
  it("comes back at midnight, not 24 hours later", () => {
    const { due } = answered(undefined, false, monday);
    expect(new Date(due).getHours()).toBe(0);
    expect(due - monday).toBeLessThan(3 * 3_600_000);
  });
  it("tells the server the same number as the browser", () => {
    const answers = { "knn:0": answered(undefined, false, monday), "knn:1": answered(undefined, false, monday), "ridge:0": answered(undefined, false, monday + 2 * day), "ridge:1": answered(undefined, true, monday) };
    expect(dueNow(answers, monday)).toEqual([]);
    expect(nextDue(answers, monday)).toBe(answers["knn:0"].due);
    for (const now of [monday, monday + day, monday + 3 * day]) expect(readDue(dueCookie(answers), now)).toBe(dueNow(answers, now).length);
    expect(dueNow(answers, monday + 3 * day)[2]).toBe("ridge:0");
    for (const bad of [undefined, "", "x", "1-", "-5", "1-NaN_2--4", "<script>"]) expect(readDue(bad, monday)).toBe(0);
    expect(dueCookie(answers)).toMatch(/^[\d_-]+$/);
  });
  it("judges a topic only after enough answers, and ignores other lessons", () => {
    const make = (right: number, wrong: number) => Object.fromEntries(Array.from({ length: right + wrong }, (_, i) => [`knn:${i}`, { ok: i < right, step: 0, due: 0 }]));
    expect(strength(make(4, 0), ["knn"]).level).toBe("new");
    expect(strength(make(5, 0), ["knn"])).toEqual({ seen: 5, right: 5, level: "strong" });
    expect(strength(make(3, 2), ["knn"]).level).toBe("growing");
    expect(strength(make(1, 4), ["knn"]).level).toBe("weak");
    expect(strength(make(5, 0), ["ridge", "kn"]).seen).toBe(0);
    expect(strength({ "knn:x:0": { ok: true, step: 0, due: 0 } }, ["knn", "knn:x"]).seen).toBe(1);
  });
  it("does not trust damaged storage", () => {
    expect(isAnswers({ "knn:0": answered(undefined, false, monday) })).toBe(true);
    for (const bad of [null, [], 3, { a: null }, { a: { ok: 1, step: 0, due: 0 } }, { a: { ok: true, step: 9, due: 0 } }, { a: { ok: true, step: 1, due: null } }]) expect(isAnswers(bad)).toBe(false);
  });
});
