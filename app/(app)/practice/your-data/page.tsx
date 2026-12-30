import type { Metadata } from "next";
import Link from "next/link";
import { YourData } from "@/components/practice/your-data";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Your own data" };
const copy = {
  en: "Choose the training file of a competition, or any table. Your browser reads it here and suggests how to split it and what to try first. The file is never uploaded.",
  id: "Pilih file latih dari sebuah kompetisi, atau tabel apa pun. Browsermu membacanya di sini dan menyarankan cara membaginya dan apa yang dicoba lebih dulu. Filenya tidak pernah diunggah.",
};

export default async function YourDataPage() {
  await requireSession();
  const lang = await getLang();
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <p><Link href="/practice" className="inline-flex min-h-11 items-center text-sm text-soft underline underline-offset-4 hover:text-paper">{text[lang].practice}</Link></p>
      <h1 className="mt-2 text-5xl font-medium leading-none md:text-6xl">{text[lang].ownData}</h1>
      <p className="mb-10 mt-6 max-w-[66ch] leading-7 text-soft">{copy[lang]}</p>
      <YourData lang={lang} />
    </div>
  );
}
