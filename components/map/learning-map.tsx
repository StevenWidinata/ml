"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { ClueCard } from "@/components/secret/clue";
import { Icon } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import { isDone, mainStops, sideTrails, withReview, type Area, type Stop } from "@/lib/map";
import type { Clue } from "@/lib/secrets";
import { Baku } from "./baku";
import { Path, Rows } from "./path";
import { Scene, groundOf } from "./scenes";
import { StopCard } from "./stop-card";
import { useMap } from "./use-map";

/** A real link, so it also opens in a new tab. A plain click changes the area without asking the server. */
function AreaLink({ slug, onGo, ...rest }: { slug: string; onGo: (slug: string) => void } & ComponentProps<"a">) {
  return (
    <a
      {...rest}
      href={`/roadmap?area=${slug}`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onGo(slug);
      }}
    />
  );
}

type View = "path" | "all" | "list";

export function LearningMap({ areas, clues, spot, waiting, lang }: { areas: Area[]; clues: Clue[]; spot?: string; waiting: number; lang: Lang }) {
  const t = text[lang], m = t.map;
  const { progress, track, setTrack, next, review } = useMap(areas, lang, spot, waiting);
  const asked = useSearchParams().get("area");
  const shown = areas.find((a) => a.slug === asked) ?? areas.find((a) => a.slug === next?.area) ?? areas.at(-1)!;
  const index = areas.indexOf(shown);
  const [view, setView] = useState<View>("path");
  const [open, setOpen] = useState<Stop>();
  const [seen, setSeen] = useState(true);
  /** Where to scroll once the asked area is drawn. */
  const jump = useRef<"spot" | "area">(undefined);
  const [jumps, setJumps] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  const count = (area: Area) => {
    const stops = mainStops(area, track), done = stops.filter((s) => isDone(s, progress)).length;
    return { done, all: stops.length, complete: done === stops.length };
  };
  const shownStops = (area: Area) => withReview(mainStops(area, track), area, areas, next, review);
  const here = count(shown);
  const isAway = !!next && (view !== "path" || next.area !== shown.slug || !seen);

  useEffect(() => {
    const spotNow = document.getElementById("my-spot");
    if (!spotNow) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { rootMargin: "-64px 0px -72px 0px", threshold: 0.6 });
    observer.observe(spotNow);
    return () => observer.disconnect();
  }, [shown.slug, view, next?.id]);

  useEffect(() => {
    const target = jump.current === "spot" ? document.getElementById("my-spot") : jump.current && heading.current;
    if (!target) return;
    target.scrollIntoView({ block: jump.current === "spot" ? "center" : "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
    jump.current = undefined;
  }, [shown.slug, view, jumps]);

  function go(slug: string, to: "spot" | "area") {
    jump.current = to;
    setView("path");
    setJumps((n) => n + 1);
    if (slug !== shown.slug) history.pushState(null, "", `?area=${slug}`);
  }
  const toArea = (slug: string) => go(slug, "area");
  /** Stay in this area while a card is open, even when finishing the stop moves the next one elsewhere. */
  function openStop(stop: Stop) {
    if (!asked) history.replaceState(null, "", `?area=${shown.slug}`);
    setOpen(stop);
  }
  const shared = { next, progress, lang, onOpen: openStop };
  const openArea = open && areas.find((a) => a.slug === open.area);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 md:px-8 lg:pt-10">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="text-3xl font-semibold md:text-4xl">{m.title}</h1>
        <div role="group" aria-label={m.view} className="flex gap-2">
          {(["path", "all", "list"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`option px-3.5 ${v === "all" ? "lg:hidden" : ""}`}>{m[v]}</button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[23.5rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={m.all} className={`${view === "all" ? "" : "hidden"} lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto lg:p-1`}>
          <ol className="grid grid-cols-2 gap-3 lg:gap-2.5 sm:max-lg:grid-cols-3">
            {areas.map((area, i) => {
              const { done, all, complete } = count(area), current = area === shown && view !== "all";
              return (
                <li key={area.slug}>
                  <AreaLink slug={area.slug} onGo={toArea} aria-current={current ? "true" : undefined} className="group block h-full rounded-2xl border-2 border-press/35 bg-card p-1.5 transition-colors hover:border-press hover:bg-press-tint aria-[current=true]:border-press aria-[current=true]:bg-press aria-[current=true]:text-white">
                    <span className="relative block">
                      <Scene area={area.slug} className="h-12 w-full rounded-[10px] max-lg:h-20" />
                      {next?.area === area.slug && <Baku pose="walk" className="absolute bottom-0 left-1 w-14 lg:w-12" />}
                    </span>
                    <span className="block px-1 pt-1.5 text-sm font-semibold leading-5 text-press group-aria-[current=true]:text-white">{i + 1}. {area.place}</span>
                    <span className="flex items-center gap-1 px-1 pb-0.5 text-sm tabular-nums text-soft group-aria-[current=true]:text-white">
                      {complete ? <><Icon name="check" className="size-4" />{m.isDone}</> : `${done} ${t.of} ${all}`}
                    </span>
                  </AreaLink>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className={view === "path" ? "" : view === "all" ? "hidden lg:block" : "hidden"}>
          <section aria-labelledby="area-title" className="overflow-hidden rounded-3xl" style={{ background: groundOf(shown.slug) }}>
            <div className="sm:flex sm:items-stretch">
              <Scene area={shown.slug} className="h-28 w-full sm:order-2 sm:h-auto sm:min-h-48 sm:w-[46%]" />
              <div className="flex-1 p-5 sm:p-7">
                <p className="text-soft">{m.area(index + 1, areas.length)}</p>
                <h2 id="area-title" ref={heading} tabIndex={-1} className="scroll-mt-44 text-2xl font-semibold leading-8 outline-none md:text-3xl md:leading-10">{shown.place}</h2>
                <p className="mt-1 max-w-[52ch] leading-6 text-soft">{shown.learn}</p>
                <p className="mt-3 flex items-center gap-2 font-medium tabular-nums">{here.complete && <Icon name="check" className="size-5 text-done" />}{m.stops(here.done, here.all)}</p>
              </div>
            </div>
            {shown.tracks && (
              <div role="group" aria-labelledby="track-title" className="px-5 pb-2 sm:px-7">
                <p id="track-title" className="font-medium">{m.track}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {shown.tracks.map((x) => <button key={x.key} type="button" aria-pressed={track === x.key} onClick={() => setTrack(x.key)} className="option">{x.name}</button>)}
                </div>
              </div>
            )}
            <div className="mx-auto max-w-2xl px-2 py-4 sm:px-6"><Path stops={shownStops(shown)} {...shared} /></div>
            {here.complete && (
              <div className="flex items-center gap-5 px-5 pb-6 sm:px-7">
                <Baku pose="happy" className="w-24" />
                <p className="text-lg font-semibold">{m.areaDone}</p>
              </div>
            )}
          </section>

          <ClueCard key={shown.slug} clue={clues.find((c) => c.area === shown.slug)!} all={clues} progress={progress} lang={lang} />

          {sideTrails(shown, track).length > 0 && (
            <section className="mt-6">
              <h3 className="sr-only">{m.trailHint}</h3>
              <div className="grid gap-3">
                {sideTrails(shown, track).map((trail) => (
                  <details key={trail.name} className="trail rounded-2xl bg-card">
                    <summary className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 font-medium text-press hover:bg-press-tint">
                      <span className="min-w-0 flex-1"><span className="block text-sm font-normal text-soft">{m.trail}</span>{trail.name}</span>
                      <span className="text-sm tabular-nums text-soft">{trail.stops.filter((s) => isDone(s, progress)).length} {t.of} {trail.stops.length}</span>
                      <Icon name="down" />
                    </summary>
                    <div className="px-2 pb-3"><p className="px-2 pb-2 text-soft">{m.trailHint}</p><Rows stops={trail.stops} {...shared} /></div>
                  </details>
                ))}
              </div>
            </section>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3">
            {index > 0 ? <AreaLink slug={areas[index - 1].slug} onGo={toArea} className="btn-soft flex-col gap-0"><span className="text-sm font-normal text-soft">{m.previousArea}</span>{areas[index - 1].place}</AreaLink> : <span />}
            {index < areas.length - 1 && <AreaLink slug={areas[index + 1].slug} onGo={toArea} className="btn-soft flex-col gap-0"><span className="text-sm font-normal text-soft">{m.nextArea}</span>{areas[index + 1].place}</AreaLink>}
          </div>
          <p className="mt-6 text-sm text-muted">{t.savedHere}</p>
        </div>

        {view === "list" && (
          <div className="grid gap-3 self-start">
            {areas.map((area, i) => (
              <details key={area.slug} open={area === shown} className="trail rounded-2xl bg-card">
                <summary className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 text-lg font-semibold text-press hover:bg-press-tint">
                  <span className="min-w-0 flex-1">{i + 1}. {area.place}<span className="block text-sm font-normal text-soft">{area.topic}</span></span>
                  <span className="text-sm font-normal tabular-nums text-soft">{count(area).done} {t.of} {count(area).all}</span>
                  <Icon name="down" />
                </summary>
                <div className="px-2 pb-4">
                  <Rows stops={shownStops(area)} {...shared} />
                  {sideTrails(area, track).map((trail) => <div key={trail.name}><h3 className="px-2 pb-1 pt-4 font-medium">{trail.name}</h3><Rows stops={trail.stops} {...shared} /></div>)}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>

      {isAway && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 flex justify-center px-4 lg:justify-end lg:px-8 xl:bottom-6">
          <button type="button" onClick={() => go(next.area, "spot")} className="btn pointer-events-auto max-w-full"><Icon name="map" /><span className="min-w-0"><span className="block text-sm font-normal">{m.go}</span><span className="block truncate">{next.title}</span></span></button>
        </div>
      )}
      {open && openArea && (
        <StopCard stop={open} next={next} progress={progress} lang={lang} onNext={setOpen} onClose={() => setOpen(undefined)}
          finished={mainStops(openArea, track).includes(open) && count(openArea).complete ? openArea.place : undefined} />
      )}
    </div>
  );
}
