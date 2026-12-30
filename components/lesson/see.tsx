"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { fixed, type Lang } from "@/lib/i18n";
import { bestLine, bestS, houses, kicks, nearest, newHouse, sureDina, tea, trust, words } from "@/lib/sim/see";

const A = "var(--color-group-a)", B = "var(--color-group-b)", INK = "var(--color-ink)", SOFT = "var(--color-soft)";
const say = (lang: Lang, en: string, id: string) => (lang === "id" ? id : en);

/** Moves numbers smoothly to their new values, or at once when less motion is asked for. */
function useGlide(target: number[]) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  const key = target.join();
  useEffect(() => {
    const goal = key.split(",").map(Number), start = from.current, began = performance.now();
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380;
    let frame = requestAnimationFrame(function step(now) {
      const p = time ? Math.min(1, Math.max(0, (now - began) / time)) : 1, ease = 1 - (1 - p) ** 3;
      from.current = p < 1 ? goal.map((g, i) => start[i] + (g - start[i]) * ease) : goal;
      setShown(from.current);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return shown;
}
const T = ({ x, y, children, anchor = "middle", size = 15, bold, fill = SOFT, opacity }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; size?: number; bold?: boolean; fill?: string; opacity?: number }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={bold ? 650 : 450} fill={fill} opacity={opacity}>{children}</text>
);
const Cross = ({ x, y, r = 5 }: { x: number; y: number; r?: number }) => <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`} stroke={B} strokeWidth="3" strokeLinecap="round" />;

type Props = { step: number; lang: Lang };

function Tea({ step, lang }: Props) {
  const best = bestLine(tea), mean = tea.reduce((s, p) => s + p.y, 0) / tea.length, middle = tea.reduce((s, p) => s + p.x, 0) / tea.length;
  const [slope, line, sticks, read] = useGlide([step >= 3 ? best.slope : 0, step >= 1 ? 1 : 0, step === 2 || step === 3 ? 1 : 0, step >= 4 ? 1 : 0]);
  const x = (v: number) => 48 + ((v - 20) / 16) * 336, y = (v: number) => 252 - (v / 60) * 228, at = (v: number) => mean + slope * (v - middle);
  const day = 29, cups = best.at(day);
  return (
    <>
      {[0, 20, 40, 60].map((v) => <g key={v}><path d={`M48 ${y(v)}H388`} stroke="var(--color-hair)" /><T x={40} y={y(v) + 5} anchor="end">{v}</T></g>)}
      {[22, 26, 30, 34].map((v) => <T key={v} x={x(v)} y={272}>{v}°</T>)}
      <T x={216} y={293}>{say(lang, "Temperature", "Suhu")}</T><T x={52} y={17} anchor="start">{say(lang, "Cups sold", "Gelas terjual")}</T>
      {tea.map((p) => <path key={p.x} d={`M${x(p.x)} ${y(p.y)}V${y(at(p.x))}`} stroke={B} strokeWidth="4" opacity={sticks} />)}
      <path d={`M${x(21)} ${y(at(21))}L${x(35.5)} ${y(at(35.5))}`} stroke={A} strokeWidth="4" strokeLinecap="round" opacity={line} />
      {tea.map((p) => <circle key={p.x} cx={x(p.x)} cy={y(p.y)} r="6" fill={B} stroke="#fff" strokeWidth="1.5" />)}
      <g opacity={read}>
        <path d={`M${x(day)} 252V${y(cups)}H48`} fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" />
        <circle cx={x(day)} cy={y(cups)} r="7" fill={INK} />
        <T x={x(day) - 14} y={y(cups) - 14} anchor="end" bold fill={INK} size={17}>{say(lang, `about ${cups.toFixed(0)} cups`, `sekitar ${cups.toFixed(0)} gelas`)}</T>
      </g>
    </>
  );
}

function Kick({ step, lang }: Props) {
  const s = bestS(kicks), straight = bestLine(kicks);
  const [line, bend, read, cut] = useGlide([step >= 1 ? 1 : 0, step >= 2 ? 1 : 0, step === 3 ? 1 : 0, step === 4 ? 1 : 0]);
  const x = (v: number) => 56 + (v / 21) * 330, y = (p: number) => 218 - p * 150;
  const at = (v: number) => straight.at(v) * (1 - bend) + s.at(v) * bend;
  const path = Array.from({ length: 64 }, (_, i) => i / 3).map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)} ${y(at(v)).toFixed(1)}`).join("");
  return (
    <>
      <g opacity={cut}><rect x={x(0)} y="30" width={x(s.even) - x(0)} height="226" fill={A} opacity="0.12" /><rect x={x(s.even)} y="30" width={x(21) - x(s.even)} height="226" fill={B} opacity="0.14" /></g>
      {[0, 0.5, 1].map((p) => <g key={p}><path d={`M56 ${y(p)}H388`} stroke="var(--color-hair)" strokeWidth={p === 0.5 ? 1 : 2} /><T x={50} y={y(p) + 5} anchor="end">{p * 100}%</T></g>)}
      {[5, 10, 15, 20].map((v) => <T key={v} x={x(v)} y={274}>{v} m</T>)}
      <T x={221} y={294}>{say(lang, "Distance from the goal", "Jarak dari gawang")}</T>
      <path d={path} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity={line} />
      {kicks.map((k) => (k.y ? <circle key={k.x} cx={x(k.x)} cy={y(1)} r="6" fill="#fff" stroke={A} strokeWidth="3" /> : <Cross key={k.x} x={x(k.x)} y={y(0)} />))}
      <T x={386} y={y(1) - 14} anchor="end" bold fill={INK} opacity={1 - cut}>{say(lang, "Goal", "Gol")}</T><T x={62} y={y(0) + 26} anchor="start" bold fill={INK} opacity={1 - cut}>{say(lang, "Miss", "Meleset")}</T>
      <g opacity={read}>
        {[8, 15].map((v) => <g key={v}><path d={`M${x(v)} 256V${y(s.at(v))}`} stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" /><circle cx={x(v)} cy={y(s.at(v))} r="7" fill={INK} /><T x={x(v) + 12} y={y(s.at(v)) - 8} anchor="start" bold fill={INK} size={17}>{(s.at(v) * 100).toFixed(0)}%</T></g>)}
      </g>
      <g opacity={cut}><path d={`M${x(s.even)} 30V256`} stroke={INK} strokeWidth="3" /><T x={(x(0) + x(s.even)) / 2} y={48} bold fill={INK} size={17}>{say(lang, "Say goal", "Bilang gol")}</T><T x={(x(21) + x(s.even)) / 2} y={48} bold fill={INK} size={17}>{say(lang, "Say miss", "Bilang meleset")}</T></g>
    </>
  );
}

function Jar({ step, lang }: Props) {
  const t = trust(step >= 4 ? 300_000 : step >= 3 ? 1000 : 0);
  const [a, b, bars, out] = useGlide([step >= 1 ? t.ana : 0, step >= 1 ? t.budi : 0, step >= 1 ? 1 : 0, step >= 2 ? 1 : 0]);
  const zero = 176, tall = (w: number) => w * 17;
  const guess = a * 64 + b * 60;
  const bar = (x: number, w: number, fill: string) => (
    <g opacity={bars}>
      <rect x={x} y={Math.min(zero, zero - tall(w))} width="46" height={Math.max(1, Math.abs(tall(w)))} rx="4" fill={fill} />
      <T x={x + 23} y={w >= 0 ? zero - tall(w) - 8 : zero - tall(w) + 19} bold fill={INK} size={17}>{`${w < 0 ? "−" : "+"}${fixed(Math.abs(w), 1, lang)}`}</T>
    </g>
  );
  return (
    <>
      {[["Ana", 64, 40], ["Budi", 60, 134]].map(([name, count, x]) => (
        <g key={name}><rect x={+x - 6} y="14" width="82" height="40" rx="12" fill="#fff" stroke={SOFT} strokeWidth="1.5" /><path d={`M${+x + 28} 53l7 10 7-10`} fill="#fff" stroke={SOFT} strokeWidth="1.5" /><T x={+x + 35} y={40} bold fill={INK} size={18}>{count}</T></g>
      ))}
      <path d="M26 176H222" stroke={SOFT} strokeWidth="2" />
      {bar(52, a, A)}{bar(146, b, B)}
      <T x={75} y={274} bold fill={INK}>Ana</T><T x={169} y={274} bold fill={INK}>Budi</T>
      <T x={122} y={293} opacity={bars}>{say(lang, "How much each counts", "Seberapa besar dihitung")}</T>
      {/* The jar: sweets pile up with the guess. */}
      <path d="M262 92h104v10c10 6 14 14 14 26v96q0 18-18 18h-96q-18 0-18-18v-96c0-12 4-20 14-26Z" fill="#e6edea" stroke={SOFT} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="256" y="78" width="116" height="16" rx="5" fill="#b58b60" />
      {Array.from({ length: 80 }, (_, i) => i < Math.round(guess * out) && <circle key={i} cx={262 + (i % 9) * 13 + (Math.floor(i / 9) % 2) * 5} cy={232 - Math.floor(i / 9) * 12} r="6" fill={["#efd185", "#c9a9a2", "#88a56c"][i % 3]} />)}
      <T x={314} y={274}>{say(lang, "Your guess", "Tebakanmu")}</T>
      <T x={314} y={60} bold fill={INK} size={34}>{out > 0.5 ? guess.toFixed(0) : "?"}</T>
    </>
  );
}

function Town({ step, lang }: Props) {
  const k = [0, 0, 1, 5, houses.length][step], near = nearest(k), chosen = new Set(near.map((h) => h.i));
  const yes = near.filter((h) => h.team).length, no = k - yes;
  const [show] = useGlide([step >= 1 ? 1 : 0]);
  const x = (v: number) => 14 + v * 2.55, y = (v: number) => 286 - v * 2.75;
  return (
    <>
      <path d="M8 128Q150 96 270 142M120 290Q140 160 104 14" stroke="#fffaf0" strokeWidth="13" fill="none" strokeLinecap="round" />
      {near.map((h) => <path key={h.i} d={`M${x(newHouse.x)} ${y(newHouse.y)}L${x(h.x)} ${y(h.y)}`} stroke={INK} strokeWidth="2" opacity="0.55" />)}
      {houses.map((h, i) => (
        <g key={i} opacity={k && !chosen.has(i) ? 0.45 : 1}>
          <path d={`M${x(h.x) - 13} ${y(h.y) - 1}l13-12 13 12v13h-26Z`} fill="#fff" stroke={chosen.has(i) ? INK : "#a89f8f"} strokeWidth={chosen.has(i) ? 2.5 : 1.5} strokeLinejoin="round" />
          {h.team ? <circle cx={x(h.x)} cy={y(h.y) + 2} r="5" fill={A} /> : <Cross x={x(h.x)} y={y(h.y) + 2} r={4} />}
        </g>
      ))}
      <g opacity={show}><path d={`M${x(newHouse.x) - 15} ${y(newHouse.y) - 1}l15-14 15 14v15h-30Z`} fill={INK} /><T x={x(newHouse.x)} y={y(newHouse.y) + 10} bold fill="#fff" size={17}>?</T></g>
      <T x={340} y={40} bold fill={INK}>{say(lang, "Votes", "Suara")}</T>
      <circle cx="310" cy="78" r="8" fill={A} /><T x={328} y={85} anchor="start" bold fill={INK} size={22}>{k ? yes : "–"}</T><T x={310} y={108} anchor="start">{say(lang, "Purple", "Ungu")}</T>
      <Cross x={310} y={146} r={7} /><T x={328} y={154} anchor="start" bold fill={INK} size={22}>{k ? no : "–"}</T><T x={310} y={177} anchor="start">{say(lang, "Teal", "Toska")}</T>
      {k > 0 && <><T x={306} y={222} anchor="start">{say(lang, "The guess", "Tebakan")}</T><T x={306} y={246} anchor="start" bold fill={INK} size={20}>{yes > no ? say(lang, "Purple", "Ungu") : say(lang, "Teal", "Toska")}</T></>}
    </>
  );
}

function Notes({ step, lang }: Props) {
  const counted = step === 1 ? words.haha : step === 2 ? words.ok : null;
  const share = sureDina(step >= 4 ? ["haha", "haha", "haha", "ok"] : ["haha", "ok"]).share;
  const [end, part, copies] = useGlide([step >= 3 ? 1 : 0, step >= 3 ? share : 0.5, step >= 4 ? 1 : 0]);
  const pile = (who: "dina" | "raka", left: number, fill: string) => (
    <g>
      <T x={left + 82} y={30} bold fill={INK} size={18}>{who === "dina" ? "Dina" : "Raka"}</T>
      {Array.from({ length: 10 }, (_, i) => {
        const on = !!counted && i < counted[who], nx = left + (i % 5) * 34, ny = 46 + Math.floor(i / 5) * 46;
        return <g key={i} opacity={counted && !on ? 0.4 : 1}><rect x={nx} y={ny} width="29" height="38" rx="4" fill={on ? fill : "#fff"} stroke={on ? fill : "#a89f8f"} strokeWidth="1.5" /><path d={`M${nx + 6} ${ny + 12}h17M${nx + 6} ${ny + 20}h17M${nx + 6} ${ny + 28}h10`} stroke={on ? "#fff" : "#c9c2b4"} strokeWidth="2.5" strokeLinecap="round" /></g>;
      })}
      <T x={left + 82} y={166} bold fill={INK} size={17} opacity={counted ? 1 : 0}>{counted ? say(lang, `${counted[who]} of 10`, `${counted[who]} dari 10`) : ""}</T>
    </g>
  );
  return (
    <>
      {pile("dina", 20, A)}{pile("raka", 212, B)}
      <T x={200} y={210} bold fill={INK} size={20} opacity={1 - end}>{step === 1 ? "“haha”" : step === 2 ? "“ok”" : ""}</T>
      <g opacity={end}>
        <rect x="104" y="150" width="192" height="50" rx="6" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <T x={200} y={182} bold fill={INK} size={20} opacity={1 - copies}>haha ok</T><T x={200} y={182} bold fill={INK} size={20} opacity={copies}>haha haha haha ok</T>
        <rect x="20" y="216" width={360 * part} height="34" fill={A} /><path d={`M${20 + 360 * part} 216H380v34H${20 + 360 * part}Z`} fill={B} /><path d={`M${20 + 360 * part} 212v42`} stroke="#fff" strokeWidth="4" />
        <T x={20} y={275} anchor="start" bold fill={INK} size={18}>Dina {(part * 100).toFixed(0)}%</T><T x={380} y={275} anchor="end" bold fill={INK} size={18}>Raka {(100 - Math.round(part * 100)).toFixed(0)}%</T>
      </g>
    </>
  );
}

const pictures: Record<string, (props: Props) => ReactNode> = { "linear-regression": Tea, "logistic-regression": Kick, ridge: Jar, knn: Town, "naive-bayes": Notes };

/** The picture stays in place while the steps scroll past it. Each step has the whole explanation in words, so the picture is hidden from screen readers. */
export function See({ slug, lang, children }: { slug: string; lang: Lang; children: ReactNode[] }) {
  const [step, setStep] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // The step whose card is around two thirds down the screen, whichever way you scroll.
    const onScroll = () => {
      const line = innerHeight * 0.68;
      let now = 0;
      Array.from(list.current!.children).forEach((item, i) => {
        if (item.getBoundingClientRect().top < line) now = i;
      });
      setStep(now);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);
  const Picture = pictures[slug];
  return (
    <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
      <div className="sticky top-28 z-10 -mx-5 bg-page px-5 pb-3 pt-2 lg:order-2 lg:mx-0 lg:self-start lg:px-0 lg:pt-6">
        <svg viewBox="0 0 400 300" aria-hidden="true" className="mx-auto block max-h-[40dvh] w-full rounded-2xl bg-card p-1 sm:p-3 lg:max-h-[calc(100dvh-14rem)]"><Picture step={step} lang={lang} /></svg>
      </div>
      <ol ref={list} className="relative">
        {children.map((child, i) => (
          <li key={i} data-step={i} data-on={i === step || undefined} className="flex min-h-[46dvh] items-center py-4 last:min-h-[40dvh] lg:min-h-[60dvh]">
            <div className={`w-full rounded-2xl border-2 bg-card p-5 transition-colors ${i === step ? "border-ink" : "border-transparent"}`}>
              <p className="text-sm tabular-nums text-soft">{i + 1} / {children.length}</p>
              <p className="mt-1 text-lg leading-8">{child}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
