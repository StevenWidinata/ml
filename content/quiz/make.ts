import type { Question } from "@/content/simple/types";
import { l } from "@/content/simple/make";
import { shapes, type Shape } from "@/lib/quiz";

type Pair = [en: string, id: string];
const p = ([en, id]: Pair) => l(en, id);

/** True or false. The explanation has to say why, because one of two answers is easily guessed. */
export const t = (said: Pair, answer: boolean, why: Pair): Question => ({ kind: "truth", question: p(said), options: [l("True", "Benar"), l("False", "Salah")], answer: answer ? 0 : 1, why: p(why) });
/** Steps in their right order. They are shuffled before they are shown. */
export const o = (goal: Pair, steps: Pair[], hint: Pair, why: Pair): Question => ({ kind: "order", question: p(goal), options: steps.map(p), answer: steps.length - 1, hint: p(hint), why: p(why) });
/** Somebody's plan with one mistake in it. */
export const s = (plan: Pair, steps: Pair[], wrong: number, hint: Pair, why: Pair): Question => ({ kind: "spot", question: p(plan), options: steps.map(p), answer: wrong, hint: p(hint), why: p(why) });
/** Guess the line before seeing the measured one. `curve` is a key and a line from content/lessons/measured.ts. */
export const g = (question: Pair, offered: Shape[], answer: Shape, hint: Pair, why: Pair, key: string, series: string, beside?: string): Question => ({ kind: "predict", question: p(question), options: offered.map((x) => shapes[x].name), shapes: offered, answer: offered.indexOf(answer), hint: p(hint), why: p(why), curve: { key, series, beside } });
export const c = (question: Pair, options: Pair[], answer: number, hint: Pair, why: Pair): Question => ({ question: p(question), options: options.map(p), answer, hint: p(hint), why: p(why) });
