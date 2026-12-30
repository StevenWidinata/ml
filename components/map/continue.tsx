"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import type { Area } from "@/lib/map";
import { Baku } from "./baku";
import { Scene } from "./scenes";
import { kindIcon } from "./stop-card";
import { useMap } from "./use-map";

/** The first thing after signing in: where to go next. */
export function Continue({ areas, spot, waiting, lang }: { areas: Area[]; spot?: string; waiting: number; lang: Lang }) {
  const t = text[lang].map;
  const { next, review } = useMap(areas, lang, spot, waiting);
  const area = areas.find((a) => a.slug === next?.area);
  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-12 pt-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12 lg:pb-20 lg:pt-12">
      <div className="relative lg:order-2">
        <Scene area={next?.area ?? areas.at(-1)!.slug} className="h-40 w-full rounded-3xl sm:h-56 lg:h-80" />
        <Baku pose={next ? "point" : "happy"} flip className="absolute bottom-2 left-3 w-28 sm:w-36 lg:bottom-4 lg:left-5 lg:w-48" />
      </div>
      <div>
        {next && <p className="text-lg text-soft">{t.here}</p>}
        <h1 className="mt-1 text-4xl font-semibold leading-[1.08] md:text-5xl">{next ? next.title : t.allDone}</h1>
        {next && (
          <>
            <p className="mt-3 max-w-[56ch] text-lg leading-8 text-soft">{next.about}</p>
            <p className="mt-1 text-muted">{area?.place}{next.minutes && `, ${t.about(next.minutes).toLowerCase()}`}</p>
          </>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {next && <Link href={next.href ?? `/roadmap?area=${next.area}`} className="btn min-w-32"><Icon name={kindIcon[next.kind]} />{t.start}</Link>}
          {review && <Link href="/review" className="btn-soft"><Icon name="review" />{review.title}</Link>}
          <Link href="/roadmap" className={next ? "btn-soft" : "btn"}>{t.seeMap}</Link>
        </div>
      </div>
    </section>
  );
}
