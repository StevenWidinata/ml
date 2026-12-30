import type { Metadata } from "next";
import Link from "next/link";
import { Picker } from "@/components/playbook/picker";
import { lessons } from "@/content/lessons";
import { evidenceFor } from "@/content/playbook/evidence";
import { notebooks } from "@/content/playbook/notebooks";
import { cases } from "@/content/practice/cases";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Playbook" };
const copy = {
  en: { title: "Which model should I use?", intro: "This page gives you a plan for the first week of a contest.", steps: ["Answer five questions about your data.", "Read the plan and start with the first model on it.", "Test every idea on [[hidden|rows you kept aside]]. From then on, your own test decides."], more: "The rest of the playbook" },
  id: { title: "Model mana yang harus kupakai?", intro: "Halaman ini memberimu rencana untuk minggu pertama sebuah kompetisi.", steps: ["Jawab lima pertanyaan tentang datamu.", "Baca rencananya dan mulai dari model pertama di sana.", "Uji tiap ide di [[hidden|baris yang kamu sisihkan]]. Sejak itu, ujianmu sendiri yang menentukan."], more: "Isi playbook lainnya" },
};

export default async function PlaybookPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang], s = text[lang];
  const kinds = ["tabular", "text", "image", "audio", "time", "other"] as const;
  const evidence = Object.fromEntries(kinds.map((k) => [k, evidenceFor(k)])) as Record<(typeof kinds)[number], ReturnType<typeof evidenceFor>>;
  const names = Object.fromEntries([...lessons.map((l) => [l.slug, l.name]), ...notebooks.map((n) => [`notebook:${n.slug}`, n.name[lang]])]);
  const more = [["/playbook/checklist", s.checklist, s.checklistDetail], ["/playbook/metrics", s.metricGuide, s.metricGuideDetail], ["/playbook/notebooks", s.notebooks, s.notebooksDetail], ["/lab/ensembling", s.ensembling, s.ensemblingDetail], ["/glossary", s.words.title, s.words.detail]];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="max-w-[16ch] text-4xl font-medium leading-[1.05] md:text-6xl">{t.title}</h1>
      <p className="mt-6 max-w-[62ch] leading-7 text-soft">{t.intro}</p>
      <WhatNow steps={t.steps} lang={lang} className="mb-14 mt-8" />
      <Picker lang={lang} evidence={evidence} names={names} cases={Object.fromEntries(cases.map((c) => [c.slug, c.name[lang]]))} />
      <h2 className="mb-6 mt-20 text-3xl font-medium md:mt-28">{t.more}</h2>
      <ul className="space-y-4">{more.map(([href, name, about]) => (
        <li key={href} className="tile grid gap-2 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-8">
          <h3 className="text-xl font-medium leading-7"><Link href={href}>{name}</Link></h3>
          <p className="max-w-[62ch] leading-7 text-soft">{about}</p>
        </li>
      ))}</ul>
    </div>
  );
}
