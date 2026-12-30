import type { Metadata } from "next";
import Link from "next/link";
import { lessons, library } from "@/content/lessons";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Lessons" };

export default async function LessonsPage() {
  await requireSession();
  const lang = await getLang();
  const t = text[lang];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-4xl font-medium leading-[1.05] md:text-6xl">{t.lessons}</h1>
      <p className="mt-6 max-w-[60ch] leading-7 text-soft">{t.lessonsIntro} <Link href="/glossary" className="link">{t.words.title}</Link></p>
      <dl className="mt-12">
        {library.map((group) => (
          <div key={group.en} className="grid gap-3 border-t border-hair py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
            <dt className="text-lg font-medium leading-7">{group[lang]}</dt>
            <dd>
              <ul className="flex flex-wrap gap-3 text-muted">
                {group.items.map((name) => {
                  const lesson = lessons.find((l) => l.name === name);
                  return (
                    <li key={name}>
                      {lesson ? (
                        <Link href={`/learn/${lesson.slug}`} className="btn-soft min-h-12 px-3.5 py-1 text-[0.95rem]">
                          {name}
                        </Link>
                      ) : (
                        name
                      )}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
