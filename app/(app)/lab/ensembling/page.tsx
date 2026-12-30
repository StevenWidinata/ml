import type { Metadata } from "next";
import Link from "next/link";
import { EnsembleLab } from "@/components/lab/ensemble-lab";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Ensembling lab" };
const copy = {
  en: { intro: "Ten models were trained on the same five folds. Mix them, watch the error fall, and stop when adding more only fits noise. The scores are exact: they are computed from the real errors of every model on every row.", learn: "Read first" },
  id: { intro: "Sepuluh model dilatih di lima fold yang sama. Campurkan, lihat kesalahannya turun, dan berhenti saat tambahan hanya mengikuti noise. Skornya persis: dihitung dari kesalahan asli tiap model di tiap baris.", learn: "Baca dulu" },
};

export default async function EnsemblingPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang], link = "text-lamp underline-offset-4 hover:underline";
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-5xl font-medium leading-none md:text-6xl">{text[lang].ensembling}</h1>
      <p className="mt-6 max-w-[66ch] leading-7 text-soft">{t.intro}</p>
      <p className="mb-12 mt-3 leading-7 text-muted">{t.learn}: <Link href="/learn/blending" className={link}>Blending</Link>, <Link href="/learn/hill-climbing" className={link}>Hill climbing</Link>, <Link href="/learn/stacking" className={link}>Stacking</Link></p>
      <EnsembleLab lang={lang} />
    </div>
  );
}
