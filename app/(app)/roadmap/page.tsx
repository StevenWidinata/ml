import type { Metadata } from "next";
import { Roadmap } from "@/components/roadmap";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Roadmap" };

export default async function RoadmapPage() {
  await requireSession();
  return <Roadmap lang={await getLang()} />;
}
