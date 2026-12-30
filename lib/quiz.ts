import type { Localized } from "@/lib/i18n";

export type Shape = "up" | "down" | "hill" | "valley" | "plateau" | "sink" | "flat";
export const shapes: Record<Shape, { name: Localized; path: string }> = {
  up: { name: { en: "It keeps rising", id: "Terus naik" }, path: "M8 50C34 44 66 24 92 8" },
  down: { name: { en: "It keeps falling", id: "Terus turun" }, path: "M8 8C34 24 66 44 92 50" },
  hill: { name: { en: "It rises, then falls again", id: "Naik, lalu turun lagi" }, path: "M8 50C28 4 62 -2 92 46" },
  valley: { name: { en: "It falls, then rises again", id: "Turun, lalu naik lagi" }, path: "M8 8C28 54 62 60 92 12" },
  plateau: { name: { en: "It rises, then stays level", id: "Naik, lalu mendatar" }, path: "M8 50C20 16 32 10 48 10H92" },
  sink: { name: { en: "It falls, then stays level", id: "Turun, lalu mendatar" }, path: "M8 8C20 42 32 48 48 48H92" },
  flat: { name: { en: "It hardly changes", id: "Hampir tidak berubah" }, path: "M8 29H92" },
};

export type Kind = "choose" | "truth" | "spot" | "order" | "predict";
/** A question in one language, ready to show. */
export type Play = {
  id: string;
  kind: Kind;
  question: string;
  options: string[];
  /** Position of the right option. Not used by `order`. */
  answer: number;
  /** For `order`: which turn each shown option has. */
  turns?: number[];
  shapes?: Shape[];
  hint?: string;
  why: string;
  from?: { name: string; href: string };
  curve?: { x: number[]; xLabel: string; yLabel: string; about: string; lines: { name: string; values: number[] }[] };
};

/** Days until a missed question comes back, and then again after each right answer. */
export const WAITS = [1, 3, 7, 21];
/** `step` is 0 when nothing is waiting, else the turn in WAITS. `due` is the start of a day, in milliseconds. */
export type Answer = { ok: boolean; step: number; due: number };
export type Answers = Record<string, Answer>;
export const isAnswers = (value: unknown): value is Answers =>
  !!value && typeof value === "object" && !Array.isArray(value) && Object.values(value).every((a) => !!a && typeof a === "object" && typeof a.ok === "boolean" && WAITS.length >= a.step && a.step >= 0 && Number.isFinite(a.due));

/** Midnight at the start of the day that is `days` from now, on the learner's own clock. */
function dayStart(now: number, days: number) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

/** `ok` means right on the first try. */
export function answered(before: Answer | undefined, ok: boolean, now: number): Answer {
  if (!ok) return { ok: false, step: 1, due: dayStart(now, WAITS[0]) };
  if (!before?.step) return { ok: true, step: 0, due: 0 };
  if (now < before.due) return before; // Knowing it minutes later proves little, so it still comes back.
  return before.step === WAITS.length ? { ok: true, step: 0, due: 0 } : { ok: true, step: before.step + 1, due: dayStart(now, WAITS[before.step]) };
}

/** Questions that may come back now, the longest waiting first. */
export const dueNow = (answers: Answers, now: number) => Object.entries(answers).filter(([, a]) => a.step && a.due <= now).sort(([, a], [, b]) => a.due - b.due).map(([id]) => id);
export const nextDue = (answers: Answers, now: number) => Math.min(...Object.values(answers).filter((a) => a.step && a.due > now).map((a) => a.due));

/** Tells the server how many questions wait and from when, so the map can be drawn with its review stop at once. */
export const DUE_COOKIE = "review";
export function dueCookie(answers: Answers) {
  const days = new Map<number, number>();
  for (const a of Object.values(answers)) if (a.step) days.set(a.due, (days.get(a.due) ?? 0) + 1);
  return [...days].sort(([a], [b]) => a - b).slice(0, 12).map(([due, n]) => `${due / 1000}-${n}`).join("_");
}
export const readDue = (cookie: string | undefined, now: number) =>
  (cookie ?? "").split("_").filter((part) => /^\d{10}-\d{1,3}$/.test(part)).map((part) => part.split("-").map(Number)).reduce((sum, [due, n]) => (due * 1000 <= now ? sum + n : sum), 0);

export type Strength = "new" | "weak" | "growing" | "strong";
export const ENOUGH = 5;
/** `keys` are lesson names: a question of a lesson is stored as "lesson:number". */
export function strength(answers: Answers, keys: string[]): { seen: number; right: number; level: Strength } {
  const mine = Object.entries(answers).filter(([id]) => keys.includes(id.slice(0, id.lastIndexOf(":")))).map(([, a]) => a);
  const seen = mine.length, right = mine.filter((a) => a.ok).length, share = right / seen;
  return { seen, right, level: seen < ENOUGH ? "new" : share >= 0.8 ? "strong" : share >= 0.5 ? "growing" : "weak" };
}

export type Topic = { slug: string; title: string; keys: string[] };
