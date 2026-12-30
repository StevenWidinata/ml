import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SecretGame } from "@/components/secret/games";
import { lessons } from "@/content/lessons";
import { secrets } from "@/content/secrets";
import winners from "@/content/winners/data.json";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Hidden stop" };

export default async function SecretPage({ params }: { params: Promise<{ area: string }> }) {
  await requireSession();
  const { area } = await params;
  if (!Object.hasOwn(secrets, area)) notFound();
  const secret = secrets[area], lang = await getLang(), t = text[lang], game = secret.game;
  const winner = game.kind === "trick" ? winners.winners.find((w) => w.id === game.winner) : undefined;
  const names: Record<string, string> = { "/playbook/metrics": t.metricGuide, "/lab": t.lab };
  const name = names[secret.read] ?? lessons.find((l) => `/learn/${l.slug}` === secret.read)!.name;
  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 pt-10 md:px-8 lg:pt-16">
      <p className="text-soft">{t.secret.kind}</p>
      <h1 className="mt-1 text-4xl font-semibold leading-[1.08]">{secret.title[lang]}</h1>
      <p className="mb-8 mt-4 max-w-[60ch] text-lg leading-8 text-soft">{secret.story[lang]}</p>
      <SecretGame game={game} link={winner && { title: `${winner.title}, ${winner.year}`, url: winner.url }} lang={lang}>
        <h2 className="text-xl font-semibold">{t.secret.shows}</h2>
        <p className="mt-2 max-w-[60ch] leading-7">{secret.shows[lang]}</p>
        <p className="mt-4"><Link href={secret.read} className="btn-soft">{t.secret.read}: {name}</Link></p>
      </SecretGame>
      <p className="mt-8"><Link href={`/roadmap?area=${area}`} className="btn-soft">{t.map.back}</Link></p>
    </div>
  );
}
