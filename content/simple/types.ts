import type { Localized } from "@/lib/i18n";

/** What the learner has to make happen in the simulator. Every given part must be true. */
export type Goal = { /** The setting with the best score on hidden rows. */ best?: true; shape?: string; /** Score on hidden rows, at least. */ cv?: number; cvBelow?: number; /** Score on its own rows, at least. */ train?: number; /** Named values of the simulator: exactly, at least, at most. */ is?: Record<string, string | number | boolean>; min?: Record<string, number>; max?: Record<string, number> };
export type Question = { question: Localized; options: Localized[]; answer: number; /** After a wrong answer: a nudge, not the answer. */ hint: Localized; why: Localized };

/** The easy first part of a lesson. In every text, [[key]] or [[key|shown words]] makes a word from the glossary tappable. */
export type Simple = {
  /** The question the story asks. Also the one-line summary on the map. */
  question: Localized;
  story: Localized[];
  /** One sentence or three per picture change. The pictures are in components/lesson/see.tsx. */
  steps: Localized[];
  mission: { text: Localized; goal: Goal; found: Localized };
  check: Question[];
  remember: Localized[];
};
