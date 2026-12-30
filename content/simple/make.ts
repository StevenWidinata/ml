import { fixed, type Lang, type Localized } from "@/lib/i18n";

export const l = (en: string, id: string): Localized => ({ en, id });
/** The same sentence in both languages around calculated numbers. */
export const both = (en: (n: (value: number, digits?: number) => string) => string, id: (n: (value: number, digits?: number) => string) => string): Localized => {
  const n = (lang: Lang) => (value: number, digits = 0) => fixed(value, digits, lang).replace("-", "−").replace(/^(−?\d+)(?=\d{3}(?!\d))/, `$1${lang === "en" ? "," : "."}`);
  return l(en(n("en")), id(n("id")));
};
export const q = (question: Localized, options: Localized[], answer: number, hint: Localized, why: Localized) => ({ question, options, answer, hint, why });
