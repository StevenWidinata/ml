"use client";

import Link from "next/link";
import { useState } from "react";
import { text, type Lang } from "@/lib/i18n";

export type Words = { title: string; entries: { word: string; meaning: string; read?: { href: string; name: string } }[] }[];

export function WordList({ groups, lang }: { groups: Words; lang: Lang }) {
  const t = text[lang].words;
  const [asked, setAsked] = useState("");
  const q = asked.trim().toLowerCase();
  const shown = groups.map((g) => ({ ...g, entries: g.entries.filter((e) => !q || e.word.toLowerCase().includes(q) || e.meaning.toLowerCase().includes(q)) })).filter((g) => g.entries.length);
  const count = shown.reduce((n, g) => n + g.entries.length, 0);
  return (
    <>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
        <label className="grid w-full max-w-sm gap-1.5 font-medium">{t.find}<input type="search" value={asked} onChange={(event) => setAsked(event.target.value)} autoComplete="off" spellCheck={false} className="control h-12 w-full px-3.5 font-normal" /></label>
        <p aria-live="polite" className="pb-3 tabular-nums text-soft">{count ? t.shown(count) : t.none}</p>
      </div>
      <div className="min-h-[60vh]">
        {shown.map((g) => (
          <section key={g.title} className="mt-12">
            <h2 className="text-2xl font-semibold">{g.title}</h2>
            <dl className="mt-4 grid gap-x-12 md:grid-cols-2">
              {g.entries.map((e) => (
                <div key={e.word} className="border-t border-hair py-4 leading-7">
                  <dt className="text-lg font-semibold">{e.word}</dt>
                  <dd className="max-w-[56ch] text-soft">{e.meaning}{e.read && <span className="block">{t.see} <Link href={e.read.href} className="link inline-block py-1.5">{e.read.name}</Link></span>}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
