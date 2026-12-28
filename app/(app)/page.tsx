import { ParticleStory } from "@/components/story/particle-story";
import { story } from "@/content/story";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";

export default async function HomePage() {
  await requireSession();
  const lang = await getLang();
  return (
    <ParticleStory
      slides={story.map((s) => ({ title: s.title[lang], body: s.body[lang] }))}
      actions={[
        { href: "/roadmap", label: lang === "id" ? "Buka peta belajar" : "Open the roadmap" },
        { href: "/learn/knn", label: lang === "id" ? "Coba materi KNN" : "Try the KNN lesson" },
      ]}
    />
  );
}
