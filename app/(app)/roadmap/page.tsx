import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LearningMap } from "@/components/map/learning-map";
import { buildMap } from "@/content/map";
import { clues } from "@/content/secrets";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";
import { SPOT_COOKIE } from "@/lib/map";
import { DUE_COOKIE } from "@/lib/quiz";
import { waiting } from "@/lib/quiz-server";

export const metadata: Metadata = { title: "Map" };

export default async function RoadmapPage() {
  await requireSession();
  const lang = await getLang();
  return <LearningMap areas={buildMap(lang)} clues={clues(lang)} spot={(await cookies()).get(SPOT_COOKIE)?.value} waiting={waiting((await cookies()).get(DUE_COOKIE)?.value)} lang={lang} />;
}
