import type { Localized } from "@/lib/i18n";

export type Source = { title: string; url: string };
export type Role = "main" | "ensemble" | "baseline" | "features" | "rare";

export type Lesson = {
  slug: string;
  name: string;
  checked: string;
  headline: Localized;
  idea: Localized[];
  /** What the competition record says. No source, no claim. */
  verdict: { roles: Role[]; text: Localized; evidence: { text: Localized; source: string }[] };
  useWhen: Localized[];
  avoidWhen: Localized[];
  settings: { name: string; start: string; effect: Localized }[];
  mistakes: { wrong: Localized; fix: Localized }[];
  code: { title: Localized; text: string; result: Localized; untested?: true };
  /** One recorded experiment from research/lessons/*.json, and what to do about it. */
  result?: { key: string; /** Lines to draw, when the file has more. */ only?: string[]; title: Localized; text: Localized; action: Localized };
  quiz: { question: Localized; options: Localized[]; answer: number; why: Localized }[];
  sources: Record<string, Source>;
};
