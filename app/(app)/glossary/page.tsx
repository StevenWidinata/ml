import type { Metadata } from "next";
import { WordList } from "@/components/word-list";
import { lessons } from "@/content/lessons";
import { wordGroups } from "@/content/words";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Word list" };

export default async function GlossaryPage() {
  await requireSession();
  const lang = await getLang(), t = text[lang];
  const pages: Record<string, string> = { "/lab": t.lab, "/practice": t.practice, "/practice/your-data": t.ownData, "/practice/data/wine": lang === "id" ? "Tabel pertamamu" : "Your first table", "/playbook/metrics": t.metricGuide, "/playbook/notebooks": t.notebooks, "/winners": t.winners };
  const read = (ref?: string) => (!ref ? undefined : ref.startsWith("/") ? { href: ref, name: pages[ref.split("#")[0]] } : { href: `/learn/${ref}`, name: lessons.find((l) => l.slug === ref)!.name });
  const groups = wordGroups.map((g) => ({ title: g.title[lang], entries: g.entries.map((e) => ({ word: e.word[lang], meaning: e.meaning[lang], read: read(e.read) })).sort((a, b) => a.word.localeCompare(b.word, lang)) }));
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{t.words.title}</h1>
      <p className="mb-8 mt-6 max-w-[62ch] leading-7 text-soft">{t.words.intro}</p>
      <WordList groups={groups} lang={lang} />
    </div>
  );
}
