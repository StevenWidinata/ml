import { expect, it } from "vitest";
import { steps } from "@/content/roadmap/steps";
import { secrets } from "@/content/secrets";
import winners from "@/content/winners/data.json";
import { ANIMALS, CASES, PLAYERS, QUESTIONS, WRONG, ask, flips, majority, solves, totalMiss, type Animal } from "@/lib/secrets";
import { lessons } from "@/content/lessons";

it("hides one stop in every area, with spots that can be told apart by touch", () => {
  expect(Object.keys(secrets).sort()).toEqual(steps.map((s) => s.slug).sort());
  for (const [area, s] of Object.entries(secrets)) {
    expect(new Set(s.spots.map((p) => p.name.en)).size, area).toBe(s.spots.length);
    // On the narrowest phone the picture is 264 px wide, and a spot is 48 px.
    const px = 264 / 240;
    s.spots.forEach((a, i) => {
      expect(Math.min(a.x, 240 - a.x, a.y, 120 - a.y) * px, `${area} ${a.name.en}`).toBeGreaterThanOrEqual(22);
      for (const b of s.spots.slice(i + 1)) expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * px, `${area} ${a.name.en} / ${b.name.en}`).toBeGreaterThanOrEqual(48);
    });
    if (s.read.startsWith("/learn/")) expect(lessons.some((l) => `/learn/${l.slug}` === s.read), s.read).toBe(true);
    if (s.game.kind === "trick") expect(winners.winners.find((w) => w.id === (s.game as { winner: string }).winner)?.note).toBeTruthy();
  }
});

it("uses short sentences in both languages", () => {
  const texts: string[] = [];
  const collect = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    if ("en" in value && "id" in value) texts.push(String(value.en), String(value.id));
    else Object.values(value).forEach(collect);
  };
  collect(secrets);
  for (const t of texts) {
    expect(t).not.toMatch(/[—!]/);
    for (const sentence of t.split(/(?<=[.?:])\s/)) expect(sentence.split(/\s+/).length, sentence).toBeLessThanOrEqual(22);
  }
});

it("boats: the middle wins plain misses and the average wins squared ones", () => {
  const best = (squared: boolean) => Array.from({ length: 15 }, (_, g) => g).sort((a, b) => totalMiss(a, squared) - totalMiss(b, squared));
  expect(best(false)[0]).toBe(3);
  expect(best(true)[0]).toBe(5);
  expect(totalMiss(3, false)).toBeLessThan(totalMiss(best(false)[1], false));
  expect(totalMiss(5, true)).toBeLessThan(totalMiss(best(true)[1], true));
});

it("animals: three questions are enough, but only when each one halves what is left", () => {
  const names = Object.keys(QUESTIONS);
  const sizes = (qs: string[]) => qs.reduce<Animal[][]>((all, q) => [...all, ask(all.at(-1)!, q).left], [ANIMALS]).map((l) => l.length);
  const runs = names.flatMap((a) => names.flatMap((b) => names.map((c) => sizes([a, b, c]))));
  expect(sizes(["sea", "eggs", "heavy"])).toEqual([8, 4, 2, 1]);
  for (const run of runs) if (run[3] === 1) expect(run).toEqual([8, 4, 2, 1]);
  expect(runs.every((run) => run[2] > 1)).toBe(true);
  // Whatever is asked first, the six questions together always find the animal.
  const order = (rest: string[]): string[][] => (rest.length ? rest.flatMap((q) => order(rest.filter((r) => r !== q)).map((o) => [q, ...o])) : [[]]);
  for (const o of order(names)) expect(sizes(o).at(-1), o.join()).toBe(1);
});

it("lantern: one lantern can do the first two tasks and never the third, a hidden one can", () => {
  const all = [-3, -2, -1, 0, 1, 2, 3].flatMap((rain) => [-3, -2, -1, 0, 1, 2, 3].flatMap((cold) => [1, 2, 3, 4, 5, 6].map((limit) => ({ rain, cold, limit }))));
  expect(all.some((w) => solves(w, 0))).toBe(true);
  expect(all.some((w) => solves(w, 1))).toBe(true);
  expect(all.some((w) => solves(w, 2))).toBe(false);
  expect(solves({ rain: 1, cold: 1, limit: 1, both: -2 }, 2)).toBe(true);
  expect(CASES).toHaveLength(4);
});

it("coins: the best of twenty is usually worse the second time", () => {
  let worse = 0;
  for (let i = 0; i < 2000; i++) {
    const first = flips(), best = first.indexOf(Math.max(...first));
    expect(first).toHaveLength(PLAYERS);
    worse += +(flips()[best] < first[best]);
  }
  expect(worse / 2000).toBeGreaterThan(0.85);
});

it("votes: exactly one team of three is right everywhere, and it holds the two weakest", () => {
  const names = Object.keys(WRONG);
  const teams = names.flatMap((a, i) => names.slice(i + 1).flatMap((b, j) => names.slice(i + j + 2).map((c) => [a, b, c])));
  expect(teams).toHaveLength(10);
  expect(teams.filter((t) => majority(t).every(Boolean))).toEqual([["A", "C", "E"]]);
  expect(names.filter((n) => WRONG[n].length === 3)).toEqual(["A", "C"]);
});
