import type { Metadata } from "next";
import { Checklist } from "@/components/playbook/checklist";
import { lessons } from "@/content/lessons";
import { stages } from "@/content/playbook/checklist";
import winners from "@/content/winners/data.json";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Competition checklist" };
const intro = {
  en: { text: "Everything to do in a contest, from the hour before you join to the day after it ends.", steps: ["Enter the first and the last day of your contest. Each part then gets its own date.", "Work from top to bottom and tick what you have done.", "Come back every few days. Your ticks are kept in this browser."] },
  id: { text: "Semua yang dikerjakan dalam sebuah kompetisi, dari satu jam sebelum ikut sampai sehari setelah selesai.", steps: ["Isi hari pertama dan hari terakhir kompetisimu. Tiap bagian lalu mendapat tanggalnya sendiri.", "Kerjakan dari atas ke bawah dan centang yang sudah selesai.", "Kembali tiap beberapa hari. Centangmu tersimpan di browser ini."] },
};

export default async function ChecklistPage() {
  await requireSession();
  const lang = await getLang(), t = text[lang], used = new Set(stages.flatMap((s) => s.items.flatMap((i) => (i.winner ? [i.winner] : []))));
  const names = Object.fromEntries([["/lab", t.lab], ["/lab/ensembling", t.ensembling], ["/winners", t.winners], ["/playbook", t.playbook], ["/playbook/metrics", t.metricGuide], ["/playbook/notebooks", t.notebooks], ...lessons.map((l) => [`/learn/${l.slug}`, l.name])]);
  const notes = Object.fromEntries(winners.winners.filter((w) => used.has(w.id)).map((w) => [w.id, { title: `${w.title}, ${w.year}`, url: w.url, note: w.note?.[lang] ?? "" }]));
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{t.checklist}</h1>
      <p className="mt-6 max-w-[62ch] leading-7 text-soft">{intro[lang].text}</p>
      <WhatNow steps={intro[lang].steps} lang={lang} className="mb-10 mt-8" />
      <Checklist lang={lang} winners={notes} names={names} />
    </div>
  );
}
