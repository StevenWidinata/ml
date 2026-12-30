import { expect, it } from "vitest";
import { lessons } from "@/content/lessons";
import { buildMap } from "@/content/map";
import { cases, realData } from "@/content/practice/cases";
import { steps } from "@/content/roadmap/steps";
import { FIRST_TRACK, isDone, mainStops, nextStop, sideTrails, withReview, type Stop, type Track } from "@/lib/map";

const areas = buildMap("en");
const everything = areas.flatMap((a) => [...mainStops(a, FIRST_TRACK), ...sideTrails(a, FIRST_TRACK).flatMap((t) => t.stops)]);
const path = (track: Track) => areas.flatMap((a) => mainStops(a, track));
const walk = (stops: Stop[], ...ids: string[]) => nextStop(stops, new Set(ids));

it("has every lesson and practice case exactly once", () => {
  const hrefs = everything.map((s) => s.href);
  for (const x of lessons) expect(hrefs.filter((h) => h === `/learn/${x.slug}`), x.slug).toHaveLength(1);
  for (const x of cases) expect(hrefs.filter((h) => h === `/practice/${x.slug}`), x.slug).toHaveLength(1);
  for (const x of realData) expect(hrefs.filter((h) => h === `/practice/data/${x.slug}`), x.slug).toHaveLength(1);
  expect(new Set(everything.map((s) => s.id)).size).toBe(everything.length);
});

it("keeps ticks and finished lessons from before the map", () => {
  const ids = new Set(everything.flatMap((s) => s.ids));
  for (const s of steps) s.tasks.forEach((_, i) => expect(ids.has(`${s.slug}:${i}`)).toBe(true));
  for (const x of lessons) expect(ids.has(`lesson:${x.slug}`)).toBe(true);
});

it("is complete in both languages", () => {
  for (const lang of ["en", "id"] as const) for (const a of buildMap(lang)) for (const s of [...mainStops(a, "text"), ...sideTrails(a, "text").flatMap((t) => t.stops)]) {
    expect(s.title && s.about, s.id).toBeTruthy();
    expect(s.title + s.about).not.toMatch(/undefined|[—–]/);
    if (s.minutes !== undefined) expect(s.minutes, s.id).toBeGreaterThan(2);
  }
});

it("finds the next stop", () => {
  const tables = path("tables");
  expect(walk(tables)).toBe(tables[0]);
  // Skipping ahead is allowed: the next stop follows the one finished last.
  expect(walk(tables, "lesson:k-fold")?.id).toBe("lesson:group-folds");
  expect(walk(tables, "lesson:group-folds", "lesson:k-fold")?.id).toBe("stop:/practice/loan");
  // A half-ticked checkpoint is still where you are. Side trails do not move you.
  expect(walk(tables, "validation:0")?.id).toBe("check:validation");
  expect(walk(tables, "lesson:k-fold", "lesson:umap")?.id).toBe("lesson:group-folds");
  // After the end it goes back to what was skipped, and then stops.
  const all = tables.flatMap((s) => s.ids);
  expect(nextStop(tables, new Set(all.filter((id) => id !== "lesson:ridge")))?.id).toBe("lesson:ridge");
  expect(nextStop(tables, new Set(all))).toBeUndefined();
  expect(tables.every((s) => isDone(s, new Set(all)))).toBe(true);
});

it("follows the chosen track", () => {
  expect(walk(path("text"), "track:none", "check:none", ...steps.find((s) => s.slug === "features")!.tasks.map((_, i) => `features:${i}`))?.id).toBe("lesson:text-cleanup");
  expect(path("time").some((s) => s.id === "lesson:tfidf")).toBe(false);
});

it("puts the review stop just before the next one, and only while questions wait", () => {
  const review = { id: "review", ids: ["review"], kind: "review", area: "validation", title: "", about: "" } as Stop;
  const area = areas.find((a) => a.slug === "validation")!, next = area.path[3], stops = mainStops(area, "tables");
  expect(withReview(stops, area, areas, next, undefined)).toBe(stops);
  const shown = withReview(stops, area, areas, next, review);
  expect(shown.indexOf(review)).toBe(3);
  expect(shown[4]).toBe(next);
  expect(withReview(mainStops(areas[0], "tables"), areas[0], areas, next, review)).not.toContain(review);
  expect(withReview(stops, areas.at(-1)!, areas, undefined, review).at(-1)).toBe(review);
});
