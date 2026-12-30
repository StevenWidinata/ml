import type { Metadata } from "next";
import Link from "next/link";
import { CleanDesk } from "@/components/clean/clean-desk";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Cleaning desk" };
const copy = {
  en: { intro: "Paste a messy review or a table. Every step shows what it changes, and the Python below does the same to your file. Nothing you paste is sent anywhere.", back: "Experiment lab", read: "Read more:" },
  id: { intro: "Tempel ulasan atau tabel yang berantakan. Tiap langkah menunjukkan apa yang diubahnya, dan Python di bawah melakukan hal yang sama pada filemu. Yang kamu tempel tidak dikirim ke mana pun.", back: "Lab eksperimen", read: "Baca lebih lanjut:" },
};
const more = [["text-cleanup", "Text cleanup"], ["typos-and-slang", "Typos and slang"], ["missing-values", "Missing values"], ["outliers", "Outliers"], ["duplicates", "Duplicates and bad rows"]];

export default async function CleaningPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <p><Link href="/lab" className="inline-flex min-h-11 items-center text-sm text-soft underline underline-offset-4 hover:text-paper">{t.back}</Link></p>
      <h1 className="mt-2 text-5xl font-medium leading-none md:text-6xl">{text[lang].cleaning}</h1>
      <p className="mb-10 mt-6 max-w-[66ch] leading-7 text-soft">{t.intro}</p>
      <CleanDesk lang={lang} />
      <p className="mt-14 flex flex-wrap items-center gap-x-5 border-t border-hair pt-6 text-sm text-muted">{t.read} {more.map(([slug, name]) => <Link key={slug} href={`/learn/${slug}`} className="inline-flex min-h-11 items-center text-soft underline underline-offset-4 hover:text-paper">{name}</Link>)}</p>
    </div>
  );
}
