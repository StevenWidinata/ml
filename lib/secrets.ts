/* The rules of the small games behind the hidden stops. No React here, so they can be tested. */

export type Clue = { area: string; title: string; clue: string; spots: { x: number; y: number; name: string }[] };
/** Kept in the saved progress next to the finished stops. */
export const secretId = (area: string) => `secret:${area}`;

export const CATCHES = [2, 3, 3, 4, 13];
/** All misses of one guess for five boats, plain or each times itself. */
export const totalMiss = (guess: number, squared: boolean) => CATCHES.reduce((sum, c) => sum + Math.abs(c - guess) ** (squared ? 2 : 1), 0);

export type Animal = "cat" | "elephant" | "hen" | "ostrich" | "otter" | "whale" | "clownfish" | "turtle";
export const ANIMALS: Animal[] = ["cat", "elephant", "hen", "ostrich", "otter", "whale", "clownfish", "turtle"];
/** The animals for which the answer is yes. The first three questions cut every group in half. */
export const QUESTIONS: Record<string, Animal[]> = {
  sea: ["otter", "whale", "clownfish", "turtle"],
  cat: ["cat"],
  eggs: ["hen", "ostrich", "clownfish", "turtle"],
  feathers: ["hen", "ostrich"],
  heavy: ["elephant", "ostrich", "whale", "turtle"],
  trunk: ["elephant"],
};
/** Baku keeps the bigger group, so a lucky guess does not help. */
export function ask(left: Animal[], question: string): { yes: boolean; left: Animal[] } {
  const inside = left.filter((a) => QUESTIONS[question].includes(a)), outside = left.filter((a) => !inside.includes(a));
  return inside.length > outside.length ? { yes: true, left: inside } : { yes: false, left: outside };
}

/** Rain and cold, each there or not. */
export const CASES = [[0, 0], [1, 0], [0, 1], [1, 1]];
export type Wires = { rain: number; cold: number; limit: number; /** Added when both are there, by the hidden lantern. */ both?: number };
export const total = (w: Wires, [rain, cold]: number[]) => w.rain * rain + w.cold * cold + (w.both ?? 0) * rain * cold;
export const lights = (w: Wires, at: number[]) => total(w, at) >= w.limit;
/** When the lamp should light: one of the two or both, only both, exactly one. */
export const WANTED = [[false, true, true, true], [false, false, false, true], [false, true, true, false]];
export const solves = (w: Wires, round: number) => CASES.every((at, i) => lights(w, at) === WANTED[round][i]);

export const PLAYERS = 20;
export const flips = (random: () => number = Math.random) => Array.from({ length: PLAYERS }, () => Array.from({ length: 10 }, random).filter((v) => v < 0.5).length);

/** Which of the eight questions each model got wrong. Only A, C and E together are right everywhere. */
export const WRONG: Record<string, number[]> = { A: [0, 1, 2], B: [0, 3], C: [3, 4, 5], D: [0, 6], E: [6, 7] };
export const majority = (team: string[]) => Array.from({ length: 8 }, (_, q) => team.filter((m) => !WRONG[m].includes(q)).length * 2 > team.length);
