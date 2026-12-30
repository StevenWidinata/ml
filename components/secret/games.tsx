"use client";

import { useState, type ReactNode } from "react";
import { Baku } from "@/components/map/baku";
import { Slider } from "@/components/sim/lab-ui";
import { Icon } from "@/components/ui/icons";
import type { Game, Round } from "@/content/secrets";
import { text, type Lang } from "@/lib/i18n";
import { ANIMALS, CASES, CATCHES, QUESTIONS, WANTED, WRONG, ask, flips, lights, majority, solves, total, totalMiss, type Animal, type Wires } from "@/lib/secrets";

type Props = { lang: Lang; onDone: () => void };
/** What just happened, with Baku beside it. The space is kept, so the buttons below stay in place. */
const Say = ({ good, children }: { good?: boolean; children: ReactNode }) => (
  <div aria-live="polite" className="my-5 flex min-h-20 items-center gap-4">{children && <><Baku pose={good ? "happy" : "think"} className="w-16" /><div className="max-w-[52ch] leading-7">{children}</div></>}</div>
);
const face = (right: boolean, wrong: boolean) => `rounded-xl border-2 px-4 py-3 text-left leading-6 transition-colors ${right ? "border-done bg-done-tint" : wrong ? "border-wrong bg-wrong-tint" : "cursor-pointer border-press bg-card text-press hover:bg-press-tint"}`;
const Right = ({ lang }: { lang: Lang }) => <strong className="font-semibold text-done">{text[lang].right}</strong>;
const Wrong = ({ lang }: { lang: Lang }) => <strong className="font-semibold text-wrong">{text[lang].secret.notThis}</strong>;

function Find({ rounds, lang, onDone }: Props & { rounds: Round[] }) {
  const s = text[lang].secret;
  const [at, setAt] = useState(0), [tried, setTried] = useState<number[]>([]);
  const r = rounds[at], solved = tried.some((i) => r.answer.includes(i)), last = at === rounds.length - 1;
  function tap(i: number) {
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
    if (last && r.answer.includes(i)) onDone();
  }
  return (
    <>
      <p className="text-soft">{s.round(at + 1, rounds.length)}</p>
      <h2 className="mt-1 text-xl font-semibold leading-8">{r.ask[lang]}</h2>
      <div role="group" aria-label={r.ask[lang]} className="mt-4 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]">
        {r.cards.map((c, i) => {
          const right = solved && r.answer.includes(i), no = tried.includes(i) && !right;
          return (
            <button key={i} type="button" aria-disabled={solved || no} onClick={() => tap(i)} className={`${face(right, no)} flex items-center gap-3 sm:flex-col sm:items-start sm:gap-1`}>
              <span className="max-w-[55%] shrink-0 font-semibold sm:max-w-none sm:shrink sm:flex-1">{c.title[lang]}</span>
              <span className={`flex min-w-0 flex-1 flex-wrap justify-end gap-x-3 sm:flex-col sm:justify-start ${right || no ? "" : "text-ink"}`}>{c.lines.map((line, j) => <span key={j}>{line[lang]}</span>)}</span>
              {right ? <Icon name="check" className="size-5 shrink-0 text-done" /> : no ? <Icon name="cross" className="size-5 shrink-0 text-wrong" /> : <span className="size-5 shrink-0" />}
            </button>
          );
        })}
      </div>
      <Say good={solved}>{solved ? <p><Right lang={lang} /> {r.why[lang]}</p> : tried.length > 0 ? <p><Wrong lang={lang} /> {s.lookAgain}</p> : null}</Say>
      {solved && !last && <button type="button" onClick={() => { setAt(at + 1); setTried([]); }} className="btn">{s.next}</button>}
    </>
  );
}

function Trick({ game, link, lang, onDone }: Props & { game: Extract<Game, { kind: "trick" }>; link?: { title: string; url: string } }) {
  const s = text[lang].secret;
  const [guess, setGuess] = useState<number>();
  const over = guess !== undefined;
  return (
    <>
      <h2 className="text-xl font-semibold leading-8">{game.ask[lang]}</h2>
      <div role="group" aria-label={game.ask[lang]} className="mt-4 grid gap-3">
        {game.options.map((o, i) => {
          const right = over && i === game.answer, no = over && i === guess && !right;
          return (
            <button key={i} type="button" aria-disabled={over} onClick={() => { if (!over) { setGuess(i); onDone(); } }} className={`${over && !right && !no ? "rounded-xl border-2 border-hair px-4 py-3 text-left leading-6 text-muted" : face(right, no)} flex min-h-13 items-center justify-between gap-3 font-medium`}>
              {o[lang]}{right && <Icon name="check" className="size-5 shrink-0 text-done" />}{no && <Icon name="cross" className="size-5 shrink-0 text-wrong" />}
            </button>
          );
        })}
      </div>
      <Say good={guess === game.answer}>
        {over ? <><p>{guess === game.answer ? <Right lang={lang} /> : <strong className="font-semibold">{s.surprise}</strong>} {game.why[lang]}</p>{link && <p className="mt-2 text-sm text-soft">{s.from}: <a href={link.url} target="_blank" rel="noreferrer" className="link">{link.title}</a></p>}</> : <p className="text-soft">{s.guess}</p>}
      </Say>
    </>
  );
}

function Boats({ lang, onDone }: Props) {
  const s = text[lang].secret.boats;
  const [guess, setGuess] = useState(9), [squared, setSquared] = useState(false), [found, setFound] = useState<boolean[]>([]);
  const miss = totalMiss(guess, squared), best = guess === (squared ? 5 : 3);
  function set(g: number, sq: boolean) {
    setGuess(g);
    setSquared(sq);
    if (g !== (sq ? 5 : 3) || found.includes(sq)) return;
    setFound([...found, sq]);
    if (found.length) onDone();
  }
  const x = (v: number) => 20 + v * 25;
  return (
    <>
      <h2 className="text-xl font-semibold leading-8">{s.ask}</h2>
      <svg viewBox="0 0 400 212" role="img" aria-label={s.picture(guess)} className="mt-4 block w-full rounded-xl bg-well">
        {CATCHES.map((c, i) => {
          const y = 26 + i * 34;
          return (
            <g key={i}>
              <path d={`M20 ${y}H372`} stroke="var(--color-hair)" />
              <path d={`M${x(guess)} ${y}H${x(c)}`} stroke="var(--color-group-a)" strokeWidth={squared ? 9 : 5} strokeLinecap="round" />
              <circle cx={x(c)} cy={y} r="8" fill="var(--color-group-a)" stroke="#fff" strokeWidth="2" />
              <text x={x(c) + (c < guess ? -14 : 14)} y={y + 6} textAnchor={c < guess ? "end" : "start"} fontSize="18" fontWeight="600" fill="var(--color-ink)">{c}</text>
            </g>
          );
        })}
        <path d={`M${x(guess)} 8V180`} stroke="var(--color-change)" strokeWidth="3" />
        <text x={x(guess)} y="203" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--color-change)">{s.you} {guess}</text>
      </svg>
      <div className="mt-4 grid grid-cols-2 gap-x-6"><Slider id="boat-guess" label={s.guess} shown={String(guess)} min={0} max={14} value={guess} onChange={(g) => set(g, squared)} /></div>
      <div role="group" aria-label={s.how} className="mt-3 flex flex-wrap gap-3">{[false, true].map((v) => <button key={String(v)} type="button" aria-pressed={squared === v} onClick={() => set(guess, v)} className="option">{v ? s.squared : s.plain}</button>)}</div>
      <p className="mt-4 text-lg"><span className="text-soft">{s.total}: </span><strong className="font-semibold tabular-nums">{miss}</strong></p>
      <Say good={best}>{best ? <p><strong className="font-semibold text-done">{s.lowest}</strong> {squared ? s.mean : s.middle}{found.length < 2 && ` ${s.other}`}</p> : <p className="text-soft">{squared ? s.whySquared : s.goal}</p>}</Say>
    </>
  );
}

function Animals({ lang, onDone }: Props) {
  const s = text[lang].secret.animals;
  const [left, setLeft] = useState<Animal[]>(ANIMALS), [log, setLog] = useState<{ q: string; yes: boolean }[]>([]);
  const over = left.length === 1;
  function tap(q: string) {
    const now = ask(left, q);
    setLeft(now.left);
    setLog([...log, { q, yes: now.yes }]);
    if (now.left.length === 1 && log.length === 2) onDone();
  }
  return (
    <>
      <h2 className="text-xl font-semibold leading-8">{s.left(left.length)}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ANIMALS.map((a) => <li key={a} className={`rounded-xl px-3 py-2.5 leading-6 ${left.includes(a) ? "bg-tint font-semibold" : "text-muted line-through"}`}>{s.names[a]}{!left.includes(a) && <span className="sr-only"> ({s.out})</span>}</li>)}
      </ul>
      <div role="group" aria-label={s.asks} className="mt-5 grid gap-3 sm:grid-cols-2">
        {Object.keys(QUESTIONS).map((q) => {
          const answer = log.find((x) => x.q === q);
          return <button key={q} type="button" aria-disabled={!!answer || over} onClick={() => !answer && !over && tap(q)} className={`flex min-h-13 items-center justify-between gap-3 text-left font-medium ${answer || over ? "rounded-xl border-2 border-hair px-4 py-3 leading-6 text-soft" : face(false, false)}`}>{s.questions[q as keyof typeof s.questions]}{answer && <strong className="font-semibold text-ink">{answer.yes ? s.yes : s.no}</strong>}</button>;
        })}
      </div>
      <Say good={over && log.length === 3}>{over ? <p>{log.length === 3 ? <strong className="font-semibold text-done">{s.three}</strong> : <strong className="font-semibold">{s.more(log.length)}</strong>} {s.itIs(s.names[left[0]])} {log.length > 3 && s.hint}</p> : <p className="text-soft">{log.length ? s.asked(log.length) : s.start}</p>}</Say>
      {log.length > 0 && <button type="button" onClick={() => { setLeft(ANIMALS); setLog([]); }} className={over && log.length > 3 ? "btn" : "btn-soft"}>{s.again}</button>}
    </>
  );
}

function LanternGame({ lang, onDone }: Props) {
  const s = text[lang].secret.lantern;
  const start: Wires = { rain: 1, cold: 1, limit: 5 };
  const [round, setRound] = useState(0), [w, setW] = useState<Wires>(start), [helped, setHelped] = useState(false);
  const wires = helped ? { rain: 1, cold: 1, limit: 1, both: -2 } : w, solved = solves(wires, round);
  const change = (key: keyof Wires) => (v: number) => setW({ ...w, [key]: v });
  return (
    <>
      <p className="text-soft">{text[lang].secret.round(round + 1, 3)}</p>
      <h2 className="mt-1 text-xl font-semibold leading-8">{s.asks[round]}</h2>
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
        {helped ? <p className="col-span-2 leading-7 text-soft">{s.wired}</p> : <>
          <Slider id="w-rain" label={s.rain} shown={String(w.rain)} min={-3} max={3} value={w.rain} onChange={change("rain")} />
          <Slider id="w-cold" label={s.cold} shown={String(w.cold)} min={-3} max={3} value={w.cold} onChange={change("cold")} />
          <Slider id="w-limit" label={s.limit} shown={String(w.limit)} min={1} max={6} value={w.limit} onChange={change("limit")} />
        </>}
      </div>
      <ul className="mt-4 divide-y divide-hair">
        {CASES.map((at, i) => {
          const on = lights(wires, at), ok = on === WANTED[round][i];
          return (
            <li key={i} className="flex min-h-14 items-center gap-3 py-2 leading-6">
              <svg viewBox="0 0 32 32" aria-hidden="true" className="size-9 shrink-0">{on && <circle cx="16" cy="16" r="15" fill="#efd189" opacity="0.6" />}<rect x="9" y="8" width="14" height="17" rx="4" fill={on ? "#efd189" : "#fff"} stroke="#8c6844" strokeWidth="2" /></svg>
              <span className="min-w-0 flex-1"><span className="font-medium">{s.cases[i]}</span><span className="block text-sm text-soft">{s.sum(total(wires, at), wires.limit)}. {on ? s.on : s.off}</span></span>
              <span className={`flex shrink-0 items-center gap-1.5 text-sm font-semibold ${ok ? "text-done" : "text-wrong"}`}><Icon name={ok ? "check" : "cross"} className="size-4" />{ok ? s.fine : WANTED[round][i] ? s.shouldOn : s.shouldOff}</span>
            </li>
          );
        })}
      </ul>
      <Say good={solved}>{solved ? <p><Right lang={lang} /> {s.why[round]}</p> : <p className="text-soft">{s.tips[round]}</p>}</Say>
      {solved && round < 2 && <button type="button" onClick={() => { setRound(round + 1); setW(start); }} className="btn">{text[lang].secret.next}</button>}
      {round === 2 && !helped && <button type="button" onClick={() => { setHelped(true); onDone(); }} className="btn-soft">{s.cannot}</button>}
    </>
  );
}

function Coins({ lang, onDone }: Props) {
  const s = text[lang].secret.coins;
  const [first, setFirst] = useState<number[]>(), [second, setSecond] = useState<number[]>(), [games, setGames] = useState(0), [worse, setWorse] = useState(0);
  const best = first ? first.indexOf(Math.max(...first)) : -1, shown = second ?? first;
  function flip() {
    const now = flips();
    if (!first || second) {
      setFirst(now);
      setSecond(undefined);
      return;
    }
    setSecond(now);
    setGames(games + 1);
    if (now[best] < first[best]) setWorse(worse + 1);
    if (games === 2) onDone();
  }
  const stack: Record<number, number> = {};
  // The best player goes last, so the marked dot is on top, right under its name.
  const dots = shown ? [...[...shown.keys()].filter((p) => p !== best), best].map((p) => ({ p, heads: shown[p], row: (stack[shown[p]] = (stack[shown[p]] ?? 0) + 1) - 1 })) : [];
  return (
    <>
      <h2 className="text-xl font-semibold leading-8">{!first ? s.ask : second ? s.after : s.before}</h2>
      <svg viewBox="0 0 400 226" role="img" aria-label={shown ? s.picture(best + 1, shown[best]) : s.empty} className="mt-4 block w-full rounded-xl bg-well">
        <path d="M24 178H376" stroke="#a89f8f" strokeWidth="2" />
        {Array.from({ length: 11 }, (_, h) => <text key={h} x={40 + h * 32} y="196" textAnchor="middle" fontSize="17" fill="var(--color-soft)">{h}</text>)}
        <text x="200" y="218" textAnchor="middle" fontSize="17" fill="var(--color-soft)">{s.axis}</text>
        {dots.map((d) => <circle key={d.p} cx={40 + d.heads * 32} cy={168 - d.row * 16} r="7" fill={d.p === best ? "var(--color-group-a)" : "#a89f8f"} />)}
        {shown && <text x={Math.min(330, Math.max(70, 40 + shown[best] * 32))} y={Math.max(16, 168 - stack[shown[best]] * 16)} textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--color-ink)">{s.player} {best + 1}</text>}
      </svg>
      <Say good={!!second && games >= 3}>{first ? <><p>{second ? s.then(best + 1, first[best], second[best]) : s.winner(best + 1, first[best])}</p>{games > 0 && second && <p className="mt-1 text-soft">{s.tally(worse, games)}</p>}</> : <p className="text-soft">{s.start}</p>}</Say>
      <button type="button" onClick={flip} className="btn">{!first ? s.flip : second ? s.again : s.flipAgain}</button>
    </>
  );
}

function Votes({ lang, onDone }: Props) {
  const s = text[lang].secret.votes;
  const [team, setTeam] = useState<string[]>([]);
  const result = team.length === 3 ? majority(team) : undefined, right = result?.filter(Boolean).length ?? 0;
  function toggle(m: string) {
    const now = team.includes(m) ? team.filter((x) => x !== m) : [...team, m];
    setTeam(now);
    if (now.length === 3 && majority(now).every(Boolean)) onDone();
  }
  const marks = (ok: (q: number) => boolean) => <span className="grid flex-1 grid-cols-8">{Array.from({ length: 8 }, (_, q) => <span key={q} className="flex justify-center">{<Icon name={ok(q) ? "check" : "cross"} className={`size-4 ${ok(q) ? "text-done" : "text-wrong"}`} />}<span className="sr-only">{ok(q) ? s.ok : s.no}</span></span>)}</span>;
  return (
    <>
      <h2 className="text-xl font-semibold leading-8">{s.ask}</h2>
      <div role="group" aria-label={s.ask} className="mt-4 grid gap-2.5">
        {Object.keys(WRONG).map((m) => {
          const on = team.includes(m);
          return (
            <button key={m} type="button" aria-pressed={on} onClick={() => toggle(m)} className={`flex min-h-13 cursor-pointer items-center gap-2 rounded-xl border-2 border-change px-3 text-left font-semibold ${on ? "bg-change-tint" : "bg-card hover:bg-change-tint/50"}`}>
              <span className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-change ${on ? "bg-change text-white" : "bg-card"}`}>{on && <Icon name="check" className="size-4" />}</span>
              <span className="w-5 text-change-deep sm:w-20"><span className="max-sm:sr-only">{s.model} </span>{m}</span>
              {marks((q) => !WRONG[m].includes(q))}
              <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums text-soft">{8 - WRONG[m].length}/8</span>
            </button>
          );
        })}
        <div className="flex min-h-13 items-center gap-2 border-t-2 border-ink px-3.5 font-semibold">
          <span className="w-13 shrink-0 text-sm sm:w-28 sm:text-base">{s.vote}</span>
          {result ? marks((q) => result[q]) : <span className="flex-1 text-center text-sm font-normal text-muted">{team.length > 3 ? s.tooMany : s.choose(3 - team.length)}</span>}
          <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums text-soft">{result && `${right}/8`}</span>
        </div>
      </div>
      <Say good={right === 8}>{right === 8 ? <p><Right lang={lang} /> {s.why}</p> : result ? <p><strong className="font-semibold">{s.nearly(right)}</strong> {s.hint}</p> : <p className="text-soft">{s.start}</p>}</Say>
    </>
  );
}

/** The game of one hidden stop. What it shows appears when the game is done. */
export function SecretGame({ game, link, lang, children }: { game: Game; link?: { title: string; url: string }; lang: Lang; children: ReactNode }) {
  const [done, setDone] = useState(false);
  const shared = { lang, onDone: () => setDone(true) };
  return (
    <>
      <div className="rounded-3xl bg-card p-5 md:p-8">
        {game.kind === "find" ? <Find rounds={game.rounds} {...shared} /> : game.kind === "trick" ? <Trick game={game} link={link} {...shared} /> : game.kind === "boats" ? <Boats {...shared} /> : game.kind === "animals" ? <Animals {...shared} /> : game.kind === "lantern" ? <LanternGame {...shared} /> : game.kind === "coins" ? <Coins {...shared} /> : <Votes {...shared} />}
      </div>
      <div aria-live="polite">{done && <div className="mt-6 rounded-3xl bg-done-tint p-5 md:p-8">{children}</div>}</div>
    </>
  );
}
