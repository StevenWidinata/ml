import type { Metadata } from "next";
import Link from "next/link";
import { ExperimentLab } from "@/components/lab/experiment-lab";
import { recipes } from "@/content/lab/text";
import winners from "@/content/winners/data.json";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { text, type Localized } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { grids } from "@/lib/lab";

export const metadata: Metadata = { title: "Experiment lab" };

const combos = Object.values(grids).reduce((n, g) => n + Object.keys(g.runs).length, 0);
const copy = {
  en: { intro: `Is a better score real, or just luck? Here you can find out. We trained all ${combos} combinations for real, each one five times.`, steps: ["Choose a model and its [[setting|settings]].", "Look at the five dots. Only the luck of the start changed between them.", "Add two choices to your log, guess which is better, then open the [[hidden|sealed rows]]."], start: "Settings to start from", winners: "How winners repeat their runs", clean: "Cleaning desk", cleanText: "Paste a messy review or a table and watch each step change it." },
  id: { intro: `Apakah skor yang lebih baik itu nyata atau kebetulan? Di sini kamu bisa mencari tahu. Semua ${combos} kombinasi benar-benar kami latih, masing-masing lima kali.`, steps: ["Pilih model dan [[setting|setelannya]].", "Lihat lima titiknya. Yang berubah hanya keberuntungan di awal.", "Tambahkan dua pilihan ke catatan, tebak mana yang lebih baik, lalu buka [[hidden|baris tersegel]]."], start: "Setelan untuk memulai", winners: "Cara para juara mengulang run", clean: "Meja pembersihan", cleanText: "Tempel ulasan atau tabel yang berantakan dan lihat tiap langkah mengubahnya." },
};
const habits: [id: string, text: Localized][] = [
  ["623", { en: "Ran every idea with 10 seeds and kept it only when a paired t-test agreed.", id: "Menjalankan tiap ide dengan 10 seed dan menyimpannya hanya kalau paired t-test setuju." }],
  ["562", { en: "Repeated runs 10 times and accepted a feature only if the gain was larger than the noise.", id: "Mengulang run 10 kali dan menerima fitur hanya kalau kenaikannya lebih besar dari noise." }],
  ["633", { en: "Repeated the folds 10 to 20 times, because the score jumped too much from split to split.", id: "Mengulang fold 10 sampai 20 kali, karena skornya terlalu melompat antar pembagian." }],
];

export default async function LabPage() {
  await requireSession();
  const lang = await getLang();
  const t = copy[lang];
  const link = "link";
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{text[lang].lab}</h1>
      <p className="mt-6 max-w-[66ch] leading-7 text-soft">{t.intro}</p>
      <WhatNow steps={t.steps} lang={lang} className="mt-8" />
      <p className="mb-12 mt-8 max-w-[66ch] leading-7 text-soft"><Link href="/lab/cleaning" className="link">{t.clean}</Link>. {t.cleanText}</p>
      <p className="-mt-8 mb-12 max-w-[66ch] leading-7 text-soft"><Link href="/lab/ensembling" className="link">{text[lang].ensembling}</Link>. {text[lang].ensemblingDetail}.</p>
      <ExperimentLab lang={lang} />
      <section className="mt-20 md:mt-28">
        <h2 className="mb-6 text-3xl font-medium">{t.start}</h2>
        {recipes.map((r) => (
          <div key={r.name.en} className="grid gap-2 border-t border-hair py-6 leading-7 md:grid-cols-[14rem_minmax(0,1fr)_14rem] md:gap-10">
            <h3 className="font-medium">{r.name[lang]}</h3>
            <p className="max-w-[62ch] text-soft">{r.start[lang]}</p>
            <p className="text-sm text-muted">{r.repeat[lang]}<a href={r.url} target="_blank" rel="noreferrer" className={`block text-soft ${link}`}>{r.source}</a></p>
          </div>
        ))}
      </section>
      <section className="mt-20 md:mt-28">
        <h2 className="mb-6 text-3xl font-medium">{t.winners}</h2>
        <ul className="grid gap-8 md:grid-cols-3 md:gap-12">
          {habits.map(([id, note]) => {
            const w = winners.winners.find((x) => x.id === id)!;
            return <li key={id} className="leading-7"><p>{note[lang]}</p><a href={w.url} target="_blank" rel="noreferrer" className={`mt-2 inline-block text-sm text-soft ${link}`}>{w.title}, {w.year}</a></li>;
          })}
        </ul>
      </section>
    </div>
  );
}
