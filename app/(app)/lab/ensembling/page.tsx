import type { Metadata } from "next";
import Link from "next/link";
import { EnsembleLab } from "@/components/lab/ensemble-lab";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Ensembling lab" };
const copy = {
  en: { intro: "Ten real models guessed the same rows. Mixed well, they beat the best one alone. Every score here is calculated from their real mistakes.", steps: ["Give a model a share in the mix.", "Watch the mistake: lower is better.", "Stop when another model hardly helps. More would only follow [[noise]]."], learn: "Read first" },
  id: { intro: "Sepuluh model sungguhan menebak baris yang sama. Kalau dicampur dengan baik, mereka mengalahkan yang terbaik sendirian. Tiap skor di sini dihitung dari kesalahan asli mereka.", steps: ["Beri satu model bagian dalam campuran.", "Perhatikan kesalahannya: makin rendah makin baik.", "Berhenti saat model tambahan hampir tidak membantu. Lebih dari itu hanya mengikuti [[noise]]."], learn: "Baca dulu" },
};

export default async function EnsemblingPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang], link = "link";
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{text[lang].ensembling}</h1>
      <p className="mt-6 max-w-[66ch] leading-7 text-soft">{t.intro}</p>
      <WhatNow steps={t.steps} lang={lang} className="mt-8" />
      <p className="mb-12 mt-3 leading-7 text-muted">{t.learn}: <Link href="/learn/blending" className={link}>Blending</Link>, <Link href="/learn/hill-climbing" className={link}>Hill climbing</Link>, <Link href="/learn/stacking" className={link}>Stacking</Link></p>
      <EnsembleLab lang={lang} />
    </div>
  );
}
