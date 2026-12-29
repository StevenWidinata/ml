import type { Lang, Localized } from "@/lib/i18n";
import solutions from "@/research/cases/solutions.json";

export type Step = { key: string; cv: number | null; public: number; private: number };
export const recorded = solutions as Record<string, Step[]>;
export const l = (en: string, id: string): Localized => ({ en, id });
const at = (slug: string, key: string, board: "cv" | "public" | "private", lang: Lang = "en") => {
  const value = recorded[slug].find((s) => s.key === key)![board]!.toFixed(3);
  return lang === "id" ? value.replace(".", ",") : value;
};
/** Text with scores read from the recorded results. */
export const both = (en: (v: typeof at) => string, id: (v: typeof at) => string): Localized => l(en(at), id((a, b, c) => at(a, b, c, "id")));
