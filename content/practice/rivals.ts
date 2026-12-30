import type { Localized } from "@/lib/i18n";
import runs from "@/research/cases/rivals.json";
import { cases, recorded } from "./cases";

/** The other teams of a timed run. Each one is a real model, trained and scored by research/cases/rivals.py or a step of the worked solution. */
export type Rival = { did: Localized; public: number; private: number };
export const rivals: Record<string, Rival[]> = Object.fromEntries(cases.map((c) => [
  c.slug,
  // Sorted by name, so the order says nothing about who is good.
  [...(runs as Record<string, Rival[]>)[c.slug], ...recorded[c.slug].map((s, i) => ({ did: c.steps[i].title, public: s.public, private: s.private }))].sort((a, b) => a.did.en.localeCompare(b.did.en, "en")),
]));
