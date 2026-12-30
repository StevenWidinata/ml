import type { Metadata } from "next";
import Link from "next/link";
import { CleanDesk } from "@/components/clean/clean-desk";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Cleaning desk" };
const copy = {
  en: { intro: "Real data is messy. Here you clean it one step at a time. Nothing you paste is sent anywhere.", steps: ["Choose text or a table. Use our example, or paste your own.", "Switch a step on and see what it changes.", "Copy the Python code. It does the same to your own file."], back: "Experiment lab", read: "Read more:" },
  id: { intro: "Data sungguhan itu berantakan. Di sini kamu membersihkannya satu langkah per kali. Yang kamu tempel tidak dikirim ke mana pun.", steps: ["Pilih teks atau tabel. Pakai contoh kami, atau tempel milikmu.", "Nyalakan satu langkah dan lihat apa yang berubah.", "Salin kode Python-nya. Kode itu melakukan hal yang sama pada filemu."], back: "Lab eksperimen", read: "Baca lebih lanjut:" },
};
const more = [["text-cleanup", "Text cleanup"], ["typos-and-slang", "Typos and slang"], ["missing-values", "Missing values"], ["outliers", "Outliers"], ["duplicates", "Duplicates and bad rows"]];

export default async function CleaningPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <p><Link href="/lab" className="link inline-flex min-h-12 items-center text-sm">{t.back}</Link></p>
      <h1 className="mt-2 text-4xl font-medium leading-[1.05] md:text-6xl">{text[lang].cleaning}</h1>
      <p className="mt-6 max-w-[66ch] leading-7 text-soft">{t.intro}</p>
      <WhatNow steps={t.steps} lang={lang} className="mb-10 mt-8" />
      <CleanDesk lang={lang} />
      <p className="mt-14 flex flex-wrap items-center gap-x-5 border-t border-hair pt-6 text-sm text-muted">{t.read} {more.map(([slug, name]) => <Link key={slug} href={`/learn/${slug}`} className="link inline-flex min-h-12 items-center">{name}</Link>)}</p>
    </div>
  );
}
