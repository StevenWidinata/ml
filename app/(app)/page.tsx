import { cookies } from "next/headers";
import { Continue } from "@/components/map/continue";
import { ParticleStory } from "@/components/story/particle-story";
import { buildMap } from "@/content/map";
import { story } from "@/content/story";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { SPOT_COOKIE } from "@/lib/map";
import { DUE_COOKIE } from "@/lib/quiz";
import { waiting } from "@/lib/quiz-server";

export default async function HomePage() {
  await requireSession();
  const lang = await getLang();
  // Side trails and checkpoint tasks are not needed here, so they stay on the server.
  const areas = buildMap(lang).map((a) => ({ ...a, trails: [], path: a.path.map((s) => ({ ...s, tasks: undefined, evidence: undefined })) }));
  return (
    <>
      <Continue areas={areas} spot={(await cookies()).get(SPOT_COOKIE)?.value} waiting={waiting((await cookies()).get(DUE_COOKIE)?.value)} lang={lang} />
      <ParticleStory slides={story.map((s) => ({ title: s.title[lang], body: s.body[lang], labels: s.labels.map((x) => ({ text: x.text[lang], at: x.at })) }))} actions={[{ href: "/roadmap", label: text[lang].map.seeMap }]} />
    </>
  );
}
