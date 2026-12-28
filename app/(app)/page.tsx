import type { Metadata } from "next";
import { signOut } from "@/app/login/actions";
import { LanguageSwitch } from "@/components/language-switch";
import { steps } from "@/content/roadmap/steps";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Roadmap" };

export default async function RoadmapPage() {
  await requireSession();
  const lang = await getLang();
  const t = text[lang];
  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 md:px-8">
      <header className="flex h-20 items-center justify-between">
        <span className="text-xl font-semibold">ml</span>
        <div className="flex items-center gap-2">
          <LanguageSwitch lang={lang} />
          <form action={signOut}>
            <button className="h-11 cursor-pointer rounded-lg px-3 text-sm text-soft transition-colors hover:text-paper">
              {t.signOut}
            </button>
          </form>
        </div>
      </header>
      <main className="mt-12 grid gap-12 md:mt-20 md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] md:gap-16">
        <div className="md:sticky md:top-12 md:self-start">
          <h1 className="text-5xl font-medium leading-none md:text-6xl">{t.roadmap}</h1>
          <p className="mt-6 max-w-[42ch] leading-7 text-soft">{t.roadmapIntro}</p>
          <p className="mt-4 max-w-[42ch] text-sm leading-6 text-muted">{t.lessonsSoon}</p>
        </div>
        <ol className="space-y-10">
          {steps.map((step, index) => (
            <li key={step.slug} className="grid grid-cols-[2.5rem_minmax(0,1fr)]">
              <span className="text-xl tabular-nums leading-7 text-lamp">{index + 1}</span>
              <div>
                <h2 className="text-xl font-medium leading-7">{step.title[lang]}</h2>
                <p className="mt-2 leading-7 text-soft">{step.learn[lang]}</p>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {t.youCan} {step.ready[lang]}.
                </p>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
