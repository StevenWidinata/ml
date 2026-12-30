import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LearningMap } from "@/components/map/learning-map";
import { buildMap } from "@/content/map";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";
import { SPOT_COOKIE } from "@/lib/map";

export const metadata: Metadata = { title: "Map" };

export default async function RoadmapPage() {
  await requireSession();
  const lang = await getLang();
  return <LearningMap areas={buildMap(lang)} spot={(await cookies()).get(SPOT_COOKIE)?.value} lang={lang} />;
}
