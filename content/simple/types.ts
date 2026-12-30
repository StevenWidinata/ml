import type { Localized } from "@/lib/i18n";
import type { Kind, Shape } from "@/lib/quiz";

/** What the learner has to make happen in the simulator. Every given part must be true. */
export type Goal = { /** The setting with the best score on hidden rows. */ best?: true; shape?: string; /** Score on hidden rows, at least. */ cv?: number; cvBelow?: number; /** Score on its own rows, at least. */ train?: number; /** Named values of the simulator: exactly, at least, at most. */ is?: Record<string, string | number | boolean>; min?: Record<string, number>; max?: Record<string, number> };
export type Question = {
  /** Left out for a plain choice. `truth` has the options true and false. `order` lists its options in the right order. */
  kind?: Kind;
  question: Localized;
  options: Localized[];
  answer: number;
  /** After a wrong answer: a nudge, not the answer. */
  hint?: Localized;
  why: Localized;
  /** For `predict`: the shapes on offer, and the recorded curve that shows what really happened. */
  shapes?: Shape[];
  curve?: { key: string; series: string; beside?: string };
};

/** The easy first part of a lesson. In every text, [[key]] or [[key|shown words]] makes a word from the glossary tappable. */
export type Simple = {
  /** The question the story asks. Also the one-line summary on the map. */
  question: Localized;
  story: Localized[];
  /** One sentence or three per picture change. The pictures are in components/lesson/see.tsx. */
  steps: Localized[];
  mission: { text: Localized; goal: Goal; found: Localized };
  /** Three questions. Two more of other kinds are in content/quiz. */
  check: Question[];
  remember: Localized[];
};
