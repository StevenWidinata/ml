import type { Metadata } from "next";
import Link from "next/link";
import { Picker } from "@/components/playbook/picker";
import { lessons } from "@/content/lessons";
import { evidenceFor } from "@/content/playbook/evidence";
import { notebooks } from "@/content/playbook/notebooks";
import { cases } from "@/content/practice/cases";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Playbook" };
const copy = {
  en: { title: "Which model should I use?", intro: "Answer five questions about your competition. The plan is a starting point that gets you to a strong first week. Your own folds decide after that.", more: "The rest of the playbook" },
  id: { title: "Model mana yang harus kupakai?", intro: "Jawab lima pertanyaan tentang kompetisimu. Rencananya adalah titik awal untuk minggu pertama yang kuat. Sesudah itu, fold-mu sendiri yang menentukan.", more: "Isi playbook lainnya" },
};

export default async function PlaybookPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang], s = text[lang];
  const kinds = ["tabular", "text", "image", "audio", "time", "other"] as const;
  const evidence = Object.fromEntries(kinds.map((k) => [k, evidenceFor(k)])) as Record<(typeof kinds)[number], ReturnType<typeof evidenceFor>>;
  const names = Object.fromEntries([...lessons.map((l) => [l.slug, l.name]), ...notebooks.map((n) => [`notebook:${n.slug}`, n.name[lang]])]);
  const more = [["/playbook/checklist", s.checklist, s.checklistDetail], ["/playbook/metrics", s.metricGuide, s.metricGuideDetail], ["/playbook/notebooks", s.notebooks, s.notebooksDetail], ["/lab/ensembling", s.ensembling, s.ensemblingDetail]];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="max-w-[16ch] text-5xl font-medium leading-none md:text-6xl">{t.title}</h1>
      <p className="mb-14 mt-6 max-w-[62ch] leading-7 text-soft">{t.intro}</p>
      <Picker lang={lang} evidence={evidence} names={names} cases={Object.fromEntries(cases.map((c) => [c.slug, c.name[lang]]))} />
      <h2 className="mb-6 mt-20 text-3xl font-medium md:mt-28">{t.more}</h2>
      <ul>{more.map(([href, name, about]) => (
        <li key={href} className="group relative grid gap-2 border-t border-hair py-7 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-8">
          <h3 className="text-xl font-medium leading-7"><Link href={href} className="text-lamp decoration-1 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{name}</Link></h3>
          <p className="max-w-[62ch] leading-7 text-soft">{about}</p>
        </li>
      ))}</ul>
    </div>
  );
}
