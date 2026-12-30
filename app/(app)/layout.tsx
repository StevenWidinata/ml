import Link from "next/link";
import { signOut } from "@/app/login/actions";
import { LanguageSwitch } from "@/components/language-switch";
import { Menu } from "@/components/menu";
import { Search, type SearchItem } from "@/components/search";
import { lessons } from "@/content/lessons";
import { cases, realData } from "@/content/practice/cases";
import { habits } from "@/content/winners/habits";
import { steps } from "@/content/roadmap/steps";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  const lang = await getLang();
  const t = text[lang];
  const items: SearchItem[] = [
    ...lessons.map((l) => ({ title: l.name, detail: l.headline[lang], href: `/learn/${l.slug}` })),
    ...cases.map((c) => ({ title: c.name[lang], detail: c.task[lang], href: `/practice/${c.slug}` })),
    ...realData.map((d) => ({ title: d.name[lang], detail: d.about[lang], href: `/practice/data/${d.slug}` })),
    ...steps.map((s) => ({ title: s.title[lang], detail: s.learn[lang], href: `/roadmap#${s.slug}` })),
    ...habits.map((h) => ({ title: h.title[lang], detail: h.next[lang], href: `/winners#${h.slug}` })),
  ];
  items.push({ title: t.lab, detail: t.labDetail, href: "/lab" }, { title: t.cleaning, detail: t.cleaningDetail, href: "/lab/cleaning" }, { title: t.ownData, detail: t.ownDataDetail, href: "/practice/your-data" });
  const account = (
    <>
      <LanguageSwitch lang={lang} />
      <form action={signOut}>
        <button className="h-11 cursor-pointer rounded-lg px-3 text-sm text-soft transition-colors hover:text-paper">{t.signOut}</button>
      </form>
    </>
  );
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only z-50 rounded-lg bg-lamp px-4 py-3 text-room focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-hair bg-room">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-3 md:px-6">
          <Link href="/" className="flex h-11 items-center rounded-lg px-2 text-xl font-semibold">
            ml
          </Link>
          <Menu label={t.menu} items={[["/roadmap", t.roadmap], ["/learn", t.lessons], ["/practice", t.practice], ["/lab", t.lab], ["/winners", t.winners]].map(([href, label]) => ({ href, label }))} />
          <Search items={items} labels={{ search: t.search, hint: t.searchHint, none: t.noResults, close: t.close }} />
          <div className="ml-2 hidden items-center md:flex">{account}</div>
        </div>
      </header>
      <main id="content" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-hair px-3 py-4 md:hidden">
        <div className="flex justify-between">{account}</div>
      </footer>
    </div>
  );
}
