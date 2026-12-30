"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Baku } from "@/components/map/baku";
import { Icon } from "@/components/ui/icons";
import { text, type Lang } from "@/lib/i18n";
import { ENOUGH, dueNow, nextDue, strength, type Play, type Topic } from "@/lib/quiz";
import { Player } from "./player";
import { useAnswers, useDue } from "./use-answers";

const ROUND = 10;
const never = () => () => {};

export function Review({ topics, known, lang }: { topics: Topic[]; known: number; lang: Lang }) {
  const t = text[lang], z = t.quizzes;
  const { answers, forget } = useAnswers();
  const [now] = useState(() => Date.now());
  const due = useDue(known), next = nextDue(answers, now);
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [round, setRound] = useState<Play[]>();
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  async function start() {
    const ids = dueNow(answers, now).slice(0, ROUND);
    setState("loading");
    try {
      const reply = await fetch(`/api/questions?ids=${ids.map(encodeURIComponent).join()}`);
      if (!reply.ok) throw new Error(String(reply.status));
      const found: Play[] = await reply.json();
      const gone = ids.filter((id) => !found.some((q) => q.id === id));
      if (gone.length) forget(gone);
      setRound(found.length ? found : undefined);
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  const rows = topics.map((topic) => ({ ...topic, ...strength(answers, topic.keys) }));
  const judged = (level: string) => +(level === "new");
  const tried = rows.filter((r) => r.seen).sort((a, b) => judged(a.level) - judged(b.level) || a.right / a.seen - b.right / b.seen), untried = rows.filter((r) => !r.seen);
  const weakest = tried.find((r) => r.level === "weak" || r.level === "growing");
  return (
    <>
      <section aria-label={z.review} className="mt-8">
        {round ? (
          <Player key={round.map((q) => q.id).join()} questions={round} lang={lang} saved={z.reviewDone}>
            {due > 0 ? <button type="button" onClick={start} disabled={state === "loading"} className="btn">{z.nextRound(Math.min(due, ROUND))}</button> : <Link href="/roadmap" className="btn">{t.map.back}</Link>}
          </Player>
        ) : (
          <div className="flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-4 rounded-3xl bg-card p-5 md:p-8">
            <Baku pose={due ? "point" : "sleep"} className="w-28" />
            <div className="min-w-0 flex-1 basis-56">
              <h2 className="text-2xl font-semibold leading-8">{due ? z.ready(due) : z.nothing}</h2>
              <p className="mt-1 leading-7 text-soft">{due ? z.readyWhy : Number.isFinite(next) ? z.nextOn(new Date(next).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { weekday: "long", day: "numeric", month: "long" })) : z.nothingWhy}</p>
              {due > 0 && <button type="button" onClick={start} disabled={state === "loading"} className="btn mt-4 min-w-32"><Icon name="review" />{t.map.start}</button>}
            </div>
          </div>
        )}
        <p role="alert" className="mt-3 font-medium text-wrong empty:hidden">{state === "failed" ? z.failed : ""}</p>
      </section>

      <section aria-labelledby="topics" className="mt-14">
        <h2 id="topics" className="text-3xl font-semibold">{z.topics}</h2>
        <p className="mt-2 max-w-[62ch] leading-7 text-soft">{z.topicsHint(ENOUGH)}</p>
        <div className="min-h-[70vh]">
          {ready && tried.length > 0 && (
            <>
              {weakest && <p className="mt-5"><Link href={`/quiz/${weakest.slug}`} className="btn">{z.practise}: {weakest.title}</Link></p>}
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {tried.map((r) => (
                  <li key={r.slug} className="tile flex flex-col">
                    <h3 className="text-lg leading-6"><Link href={`/quiz/${r.slug}`}>{r.title}</Link></h3>
                    <p className="mt-1 flex items-center gap-1.5 leading-6">
                      {r.level === "strong" && <Icon name="check" className="size-4 text-done" />}
                      <span className={r.level === "strong" ? "font-semibold text-done" : r.level === "new" ? "text-muted" : "font-semibold"}>{z.level[r.level]}</span>
                    </p>
                    <span aria-hidden="true" className="mt-auto block pt-3"><span className="block h-2.5 overflow-hidden rounded-full bg-tint"><span className="block h-full rounded-full bg-ink" style={{ width: `${(r.right / r.seen) * 100}%` }} /></span></span>
                    <p className="mt-1.5 text-sm tabular-nums text-soft">{z.rightOf(r.right, r.seen)}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          {ready && untried.length > 0 && (
            <>
              <h3 className="mt-8 text-xl font-semibold">{z.untried}</h3>
              <ul className="mt-3 flex flex-wrap gap-3">{untried.map((r) => <li key={r.slug}><Link href={`/quiz/${r.slug}`} className="btn-soft">{r.title}</Link></li>)}</ul>
            </>
          )}
        </div>
        <p className="mt-6 text-sm text-muted">{t.savedHere}</p>
      </section>
    </>
  );
}
