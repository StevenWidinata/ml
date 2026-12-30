import { lessons } from "@/content/lessons";
import { better, axes, datasets, label, names, sweeps } from "@/content/lessons/measured";
import { simple } from "@/content/simple";
import type { Question } from "@/content/simple/types";
import type { Lang } from "@/lib/i18n";
import type { Play } from "@/lib/quiz";
import { areaQuestions } from "./areas";
import { dataQuestions } from "./data";
import { modelQuestions } from "./models";
import { trackQuestions } from "./tracks";

const more = { ...modelQuestions, ...dataQuestions, ...trackQuestions };
/** Every question by the key it is asked under: a lesson, or an area without lessons. The key and the position are its id in the saved answers. */
export const easyQuestions: Record<string, Question[]> = { ...Object.fromEntries(lessons.map((x) => [x.slug, [...simple[x.slug].check, ...(more[x.slug] ?? [])]])), ...areaQuestions };
const expertQuestions: Record<string, Question[]> = Object.fromEntries(lessons.map((x) => [`${x.slug}:x`, x.quiz]));
const nameOf = new Map(lessons.map((x) => [x.slug, x.name]));

export type Level = "easy" | "expert";
const bank = { easy: easyQuestions, expert: expertQuestions };
const keyFor = (key: string, level: Level) => (level === "expert" ? `${key}:x` : key);

/** The same shuffle every time, so the server and the browser agree. The right order is never shown. */
function turnsFor(id: string, count: number) {
  let seed = [...id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const turns = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1));
    [turns[i], turns[j]] = [turns[j], turns[i]];
  }
  if (turns.every((t, i) => t === i)) turns.push(turns.shift()!);
  return turns;
}

function curveOf(q: Question, lang: Lang): Play["curve"] {
  const sweep = q.curve && sweeps[q.curve.key];
  if (!q.curve || sweep?.type !== "lines") return undefined;
  const shown = [q.curve.series, ...(q.curve.beside ? [q.curve.beside] : [])];
  return {
    x: sweep.x, xLabel: axes[sweep.xLabel]?.[lang] ?? sweep.xLabel, yLabel: better(sweep.metric, lang), about: (datasets[sweep.data] ?? names[sweep.data])[lang],
    lines: shown.map((key) => ({ name: label(key, lang), values: sweep.series[key] })),
  };
}

export function toPlay(id: string, lang: Lang): Play | undefined {
  const cut = id.lastIndexOf(":"), key = id.slice(0, cut), at = id.slice(cut + 1);
  const list = Object.hasOwn(easyQuestions, key) ? easyQuestions[key] : Object.hasOwn(expertQuestions, key) ? expertQuestions[key] : undefined;
  const q = /^\d{1,2}$/.test(at) ? list?.[Number(at)] : undefined;
  if (!q) return undefined;
  const turns = q.kind === "order" ? turnsFor(id, q.options.length) : undefined;
  const slug = key.replace(/:x$/, ""), name = nameOf.get(slug);
  return {
    id, kind: q.kind ?? "choose", question: q.question[lang], options: (turns ? turns.map((i) => q.options[i]) : q.options).map((x) => x[lang]), answer: q.answer, turns,
    shapes: q.shapes, hint: q.hint?.[lang], why: q.why[lang], from: name ? { name, href: `/learn/${slug}` } : undefined, curve: curveOf(q, lang),
  };
}

/** The learner is in the lesson already, so there is no link back to it. */
export const lessonPlay = (slug: string, lang: Lang): Play[] => easyQuestions[slug].map((_, i) => ({ ...toPlay(`${slug}:${i}`, lang)!, from: undefined }));

function shuffled<T>(list: T[]) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const TEST = 10;
/** A new draw each time. Every lesson gets a turn before one is asked about twice. */
export function draw(keys: string[], level: Level, lang: Lang, count = TEST): Play[] {
  const piles = shuffled(keys).map((key) => shuffled(bank[level][keyFor(key, level)].map((_, i) => `${keyFor(key, level)}:${i}`)));
  const ids: string[] = [];
  for (let i = 0; ids.length < count && piles.some((p) => p.length > i); i++) for (const pile of piles) if (pile[i] && ids.length < count) ids.push(pile[i]);
  return shuffled(ids).map((id) => toPlay(id, lang)!);
}
export const countFor = (keys: string[], level: Level = "easy") => Math.min(TEST, keys.reduce((n, key) => n + (bank[level][keyFor(key, level)]?.length ?? 0), 0));
