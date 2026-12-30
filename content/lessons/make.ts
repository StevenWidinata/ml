import neural from "@/research/lessons/neural.json";
import prep from "@/research/lessons/prep.json";
import signals from "@/research/lessons/signals.json";
import sweeps from "@/research/lessons/sweeps.json";
import unsupervised from "@/research/lessons/unsupervised.json";
import winners from "@/content/winners/data.json";
import type { Localized } from "@/lib/i18n";
import type { Lesson, Role, Source } from "./types";

export { l } from "./labs";
type Sweep = { type: string; x?: number[]; series?: Record<string, number[]>; rows?: Record<string, { mean: number }> };
const all = { ...sweeps, ...unsupervised, ...neural, ...signals, ...prep } as unknown as Record<string, Sweep>;
/** Stands for the decimal point until the language is known: a point in English, a comma in Indonesian. */
export const POINT = "\u2024";
/** One number from the recorded experiments, so the text can never disagree with the chart. */
export function num(key: string, name: string, x?: number, digits = 3) {
  const s = all[key];
  const value = x === undefined ? s.rows![name].mean : s.series![name][s.x!.indexOf(x)];
  if (value === undefined) throw new Error(`no result ${key} ${name} ${x}`);
  return value.toFixed(digits).replace(".", POINT);
}

type Pair = [en: string, id: string];
const both = ([en, id]: Pair): Localized => ({ en: en.replaceAll(POINT, "."), id: id.replaceAll(POINT, ",") });
type Short = {
  slug: string; name: string; /** Day the text was checked against its sources. */ checked?: string; headline: Pair; idea: Pair[]; roles: Role[]; verdict: Pair;
  /** Winner ids from the research, or a key in `sources`. */
  evidence: [source: string, ...Pair][];
  use: Pair[]; avoid: Pair[]; settings: [name: string, start: string, ...Pair][]; mistakes: [wrong: Pair, fix: Pair][];
  code: { title: Pair; text: string; result: Pair; untested?: true }; result?: { key: string; only?: string[]; title: Pair; text: Pair; action: Pair };
  quiz: [question: Pair, options: Pair[], answer: number, why: Pair][]; sources: Record<string, Source>;
};
const SK = "https://scikit-learn.org/stable/modules/";
export const sk = (page: string, title: string): Source => ({ title: `scikit-learn: ${title}`, url: `${SK}${page}.html` });

export function make(s: Short): Lesson {
  const sources = { ...s.sources };
  for (const [id] of s.evidence) {
    if (sources[id]) continue;
    const w = winners.winners.find((item) => item.id === id);
    if (!w) throw new Error(`${s.slug}: unknown source ${id}`);
    sources[id] = { title: `${w.title}, ${w.year}`, url: w.url };
  }
  return {
    slug: s.slug, name: s.name, checked: s.checked ?? "2026-12-29", headline: both(s.headline), idea: s.idea.map(both),
    verdict: { roles: s.roles, text: both(s.verdict), evidence: s.evidence.map(([source, en, id]) => ({ source, text: { en, id } })) },
    useWhen: s.use.map(both), avoidWhen: s.avoid.map(both),
    settings: s.settings.map(([name, start, en, id]) => ({ name, start, effect: { en, id } })),
    mistakes: s.mistakes.map(([wrong, fix]) => ({ wrong: both(wrong), fix: both(fix) })),
    code: { title: both(s.code.title), text: s.code.text, result: both(s.code.result), untested: s.code.untested },
    result: s.result && { key: s.result.key, only: s.result.only, title: both(s.result.title), text: both(s.result.text), action: both(s.result.action) },
    quiz: s.quiz.map(([question, options, answer, why]) => ({ question: both(question), options: options.map(both), answer, why: both(why) })),
    sources,
  };
}
