import type { Metadata } from "next";
import { Roadmap } from "@/components/roadmap";
import { lessons } from "@/content/lessons";
import { cases } from "@/content/practice/cases";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Roadmap" };

export default async function RoadmapPage() {
  await requireSession();
  const lang = await getLang();
  const names = Object.fromEntries([["/lab", text[lang].lab], ["/lab/ensembling", text[lang].ensembling], ["/playbook", text[lang].playbook], ["/playbook/checklist", text[lang].checklist], ["/playbook/notebooks", text[lang].notebooks], ...lessons.map((l) => [`/learn/${l.slug}`, l.name]), ...cases.map((c) => [`/practice/${c.slug}`, c.name[lang]])]);
  return <Roadmap lang={lang} names={names} />;
}
