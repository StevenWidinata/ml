"use client";

import { fixed } from "@/lib/i18n";
import { MAZE } from "@/lib/sim/signals";
import { bent, cones, filled, goOn, lastWeek, learned, lists, listScore, memory, pals, shop, shopMiss, shopPast, smooth, spread, stars, swing, swingMiss, tastes, today, umbrellas, weekly, weekMean, without, yesterday } from "@/lib/sim/see-time";
import { A, Arrow, B, C, EDGE, HAIR, INK, Say, say, SOFT, T, type Pictures, type Props } from "./kit";

const line = (v: number[], x: (i: number) => number, y: (v: number) => number) => v.map((q, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(q).toFixed(1)}`).join("");
const days = { en: ["M", "T", "W", "T", "F", "S", "S"], id: ["S", "S", "R", "K", "J", "S", "M"] };

function Stall({ step, lang }: Props) {
  const x = (i: number) => 32 + i * 26, y = (v: number) => 184 - v * 2.5, known = step === 4 ? 5 : today;
  const cards: [string, string, string][] = [[say(lang, "yesterday", "kemarin"), step === 4 ? "?" : fixed(yesterday, 0, lang), C], [say(lang, "last Friday", "Jumat lalu"), step === 4 ? "?" : fixed(lastWeek, 0, lang), A], [say(lang, "7-day average", "rata-rata 7 hari"), step === 4 ? "?" : fixed(weekMean, 0, lang), B]];
  if (step === 4) cards[1][1] = fixed(lastWeek, 0, lang);
  return (
    <>
      <path d="M12 184H388" stroke={SOFT} strokeWidth="2" />
      {cones.map((v, i) => { const hide = step > 0 && (i > today || (i === today && step !== 3) || (step === 4 && i >= known)); if (hide && i > today) return null; const mark = step >= 2 && i === today - 7 ? A : step >= 2 && step < 4 && i === today - 1 ? C : EDGE; return <g key={i}>{hide ? <rect x={x(i)} y={y(39)} width="20" height={184 - y(39)} rx="4" fill="none" stroke={i === today ? INK : EDGE} strokeWidth="2" strokeDasharray="5 4" /> : <rect x={x(i)} y={y(v)} width="20" height={184 - y(v)} rx="4" fill={step === 0 ? A : i === today ? INK : mark} />}{hide && <T x={x(i) + 10} y={y(18)} bold fill={i === today ? INK : SOFT} size={17}>?</T>}<T x={x(i) + 10} y={201} bold={i === today && step > 0} fill={i === today && step > 0 ? INK : SOFT}>{days[lang][i % 7]}</T>{(step === 0 || (step === 3 && i === today)) && <T x={x(i) + 10} y={y(v) - 6} bold fill={INK} size={14}>{v}</T>}</g>; })}
      {step >= 2 && step < 4 && <path d={`M${x(today - 7)} 32H${x(today - 1) + 20}M${x(today - 7)} 26v12M${x(today - 1) + 20} 26v12`} stroke={B} strokeWidth="2.5" fill="none" />}
      {step >= 2 && cards.map(([name, v, colour], i) => <g key={i} opacity={step === 4 && i !== 1 ? 0.5 : 1}><rect x={14 + i * 126} y="212" width="120" height="50" rx="7" fill="#fff" stroke={colour} strokeWidth="2.5" /><T x={74 + i * 126} y={229} size={14}>{name}</T><T x={74 + i * 126} y={253} bold fill={INK} size={20}>{v}</T></g>)}
      <Say>{[say(lang, "two weeks of ice cream", "dua minggu es krim"), say(lang, "how many on Friday?", "berapa di hari Jumat?"), say(lang, "three hints in Friday's row", "tiga petunjuk di baris Jumat"), say(lang, "last Friday came closest", "Jumat lalu paling dekat"), say(lang, "a week ahead, only one is known", "seminggu sebelumnya, cuma satu diketahui")][step]}</Say>
    </>
  );
}

const slow = smooth(0.05), middle = smooth(0.3), fast = smooth(0.9), fade = memory(0.3);
function Umbrella({ step, lang }: Props) {
  const x = (i: number) => 30 + i * 18.4, y = (v: number) => 246 - v * 9;
  if (step === 4) return (
    <>
      <path d="M20 226H380" stroke={SOFT} strokeWidth="2" />
      {fade.map((v, i) => <g key={i}><rect x={346 - i * 35} y={226 - v * 560} width="28" height={v * 560} rx="4" fill={A} opacity={1 - i * 0.07} />{i < 5 && <T x={360 - i * 35} y={218 - v * 560} bold fill={INK} size={15}>{fixed(v, 2, lang)}</T>}</g>)}
      <T x={360} y={246} bold fill={INK} anchor="end">{say(lang, "today", "hari ini")}</T><T x={24} y={246} anchor="start">{say(lang, "nine days ago", "sembilan hari lalu")}</T>
      <Say>{say(lang, "the past fades away", "masa lalu memudar")}</Say>
    </>
  );
  const now = [null, middle, slow, fast][step];
  return (
    <>
      {[0, 10, 20].map((v) => <g key={v}><path d={`M24 ${y(v)}H388`} stroke={v ? HAIR : SOFT} strokeWidth={v ? 1.5 : 2} /><T x={18} y={y(v) + 5} anchor="end" size={14}>{v}</T></g>)}
      {umbrellas.map((v, i) => <rect key={i} x={x(i) - 6} y={y(v)} width="12" height={y(0) - y(v)} rx="3" fill={EDGE} opacity={step ? 0.45 : 1} />)}
      {step === 0 && <><T x={x(7)} y={y(24) - 8} bold fill={INK} size={16}>24</T><T x={x(16)} y={y(20) - 14} bold fill={INK} size={16}>{say(lang, "rains", "hujan")}</T></>}
      {now && <path d={line(now, x, y)} fill="none" stroke={A} strokeWidth="4" strokeLinejoin="round" />}{now && <circle cx={x(19)} cy={y(now[19])} r="6" fill={A} stroke="#fff" strokeWidth="2" />}
      <Say>{[say(lang, "umbrellas sold each day", "payung terjual tiap hari"), say(lang, "our idea of a normal day", "perkiraan kita tentang hari biasa"), say(lang, "slow: calm, but too late", "lambat: tenang, tapi terlambat"), say(lang, "fast: awake, but nervous", "cepat: sigap, tapi gelisah")][step]}</Say>
    </>
  );
}

const oneBack = goOn(14, 1), twoBack = goOn(14, 2);
function Swing({ step, lang }: Props) {
  const x = (i: number) => 24 + i * 14.2, y = (v: number) => 142 - v * 1.05, seen = swing.slice(0, 14), more = step === 2 ? oneBack : step === 3 ? twoBack.slice(0, 2) : step === 4 ? twoBack : [];
  return (
    <>
      <path d={`M16 ${y(0)}H388`} stroke={HAIR} strokeWidth="2" /><path d={`M${x(13.5)} 28V252`} stroke={SOFT} strokeWidth="2" strokeDasharray="6 5" /><T x={x(13.5) + 8} y={42} anchor="start">{say(lang, "from here: guess", "dari sini: tebak")}</T>
      {step >= 1 && swing.slice(14).map((v, i) => <circle key={i} cx={x(i + 14)} cy={y(v)} r="4.5" fill="#fff" stroke={EDGE} strokeWidth="2" />)}
      <path d={line(seen, x, y)} fill="none" stroke={A} strokeWidth="2.5" opacity="0.5" />{seen.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="5.5" fill={A} opacity={step === 1 && i < 13 ? 0.25 : step === 3 && i < 12 ? 0.25 : 1} />)}
      {step === 1 && <><circle cx={x(13)} cy={y(swing[13])} r="12" fill="none" stroke={INK} strokeWidth="2.5" /><Arrow from={[x(13) + 13, y(swing[13]) - 9]} to={[x(13) + 34, y(swing[13]) - 34]} /><Arrow from={[x(13) + 13, y(swing[13]) + 9]} to={[x(13) + 34, y(swing[13]) + 34]} /><T x={x(13) + 46} y={y(swing[13]) + 8} bold fill={INK} size={22}>?</T></>}
      {step === 3 && [12, 13].map((i) => <circle key={i} cx={x(i)} cy={y(swing[i])} r="12" fill="none" stroke={INK} strokeWidth="2.5" />)}
      {more.length > 0 && <path d={line([swing[13], ...more], (i) => x(i + 13), y)} fill="none" stroke={B} strokeWidth="4" strokeLinejoin="round" />}{more.map((v, i) => <circle key={i} cx={x(i + 14)} cy={y(v)} r="4.5" fill={B} />)}
      <Say>{[say(lang, "how far from the middle", "seberapa jauh dari tengah"), say(lang, "one look: up or down?", "satu pandangan: naik atau turun?"), say(lang, `one look back: off by ${fixed(swingMiss(14, 1), 0, lang)}`, `satu ke belakang: meleset ${fixed(swingMiss(14, 1), 0, lang)}`), say(lang, "two looks show the direction", "dua pandangan menunjukkan arah"), say(lang, "two looks back: it fits", "dua ke belakang: cocok")][step]}</Say>
    </>
  );
}

const straight = bent(0), folded = bent(4), week = [...weekly, weekly[0]];
function Shop({ step, lang }: Props) {
  if (step === 1) { const x = (i: number) => 52 + i * 50, y = (v: number) => 152 - v * 5.6; return (
    <>
      <path d="M22 152H378" stroke={SOFT} strokeWidth="2" />{week.slice(0, 7).map((v, i) => <g key={i}><rect x={x(i) - 17} y={Math.min(152, y(v))} width="34" height={Math.abs(y(v) - 152)} rx="4" fill={v > 0 ? A : B} /><T x={x(i)} y={v > 0 ? y(v) - 8 : y(v) + 19} bold fill={INK} size={16}>{`${v > 0 ? "+" : ""}${fixed(v, 0, lang)}`}</T><T x={x(i)} y={250}>{(lang === "id" ? ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])[i]}</T></g>)}
      <Say>{say(lang, "the beat of the week", "ketukan mingguan")}</Say>
    </>
  ); }
  const x = (i: number) => 14 + i * 3.35, y = (v: number) => 262 - (v - 35) * 2.7, guess = step === 3 ? straight : folded;
  return (
    <>
      <path d="M14 262H388" stroke={SOFT} strokeWidth="2" /><path d={line(shopPast, x, y)} fill="none" stroke={step === 0 ? A : EDGE} strokeWidth="2" opacity={step === 0 ? 1 : 0.7} />
      {step === 2 && <path d={line(without, x, y)} fill="none" stroke={A} strokeWidth="3.5" strokeLinejoin="round" />}
      {step >= 3 && <><path d={`M${x(83.5)} 24V262`} stroke={SOFT} strokeWidth="2" strokeDasharray="6 5" /><path d={line(shop.slice(84), (i) => x(i + 84), y)} fill="none" stroke={EDGE} strokeWidth="2" opacity="0.7" /><path d={line(guess, (i) => x(i + 84), y)} fill="none" stroke={B} strokeWidth="3" /></>}
      <Say>{[say(lang, "twelve weeks of sales", "penjualan dua belas minggu"), "", say(lang, "without the beat: the slow line", "tanpa ketukan: garis pelannya"), say(lang, `straight on: off by ${fixed(shopMiss(0), 0, lang)}`, `lurus saja: meleset ${fixed(shopMiss(0), 0, lang)}`), say(lang, `with bends: off by ${fixed(shopMiss(4), 0, lang)}`, `dengan tekukan: meleset ${fixed(shopMiss(4), 0, lang)}`)][step]}</Say>
    </>
  );
}

const Book = ({ x, y, good, w = 130, faint }: { x: number; y: number; good: boolean; w?: number; faint?: boolean }) => <g opacity={faint ? 0.35 : 1}><rect x={x} y={y} width={w} height="27" rx="4" fill={good ? A : "#fff"} stroke={good ? A : EDGE} strokeWidth="2" /><path d={`M${x + 10} ${y + 2}v23`} stroke={good ? "#fff" : EDGE} strokeWidth="2" />{good && <path d={`M${x + w / 2 - 14} ${y + 17}q8-14 16-5 6 6 12-2-2 12-14 10-8-2-14-3Z`} fill="#fff" />}</g>;
function Books({ step, lang }: Props) {
  if (step === 0 || step === 4) return (
    <>
      {Array.from({ length: 96 }, (_, i) => { const c = i % 12, r = Math.floor(i / 12), good = [14, 41, 77, 62].includes(i), lost = i === 62; return <rect key={i} x={18 + c * 13} y={26 + r * 27} width="9" height="22" rx="2" fill={good ? (lost && step === 4 ? C : A) : EDGE} opacity={good ? 1 : 0.55} />; })}
      <Arrow from={[186, 134]} to={[238, 134]} />{lists[0].map((g, i) => <Book key={i} x={254} y={44 + i * 32} good={g} />)}
      {step === 4 && <><circle cx={18 + 2 * 13 + 4.5} cy={26 + 5 * 27 + 11} r="19" fill="none" stroke={INK} strokeWidth="2.5" /><path d="M50 178L112 240" stroke={INK} strokeWidth="2" /><T x={120} y={256} anchor="start" bold fill={INK} size={16}>{say(lang, "left behind", "tertinggal")}</T></>}
      <Say>{step === 0 ? say(lang, "from very many, pick six", "dari banyak sekali, pilih enam") : say(lang, "left out here means lost", "tidak terpilih di sini berarti hilang")}</Say>
    </>
  );
  const which = [0, 0, 1, 2][step];
  return (
    <>
      {lists[which].map((g, i) => <g key={i}><T x={92} y={42 + i * 36} anchor="end" bold fill={INK} size={17}>{i + 1}</T><Book x={104} y={22 + i * 36} good={g} w={150} /></g>)}
      {step === 1 ? <T x={322} y={136} size={16}>{say(lang, "3 good", "3 bagus")}</T> : <><T x={326} y={120} size={16}>{say(lang, "score", "skor")}</T><T x={326} y={152} bold fill={INK} size={30}>{fixed(listScore(which), 2, lang)}</T></>}
      <Say>{["", say(lang, "purple books are the loved ones", "buku ungu adalah yang disukai"), say(lang, "all three on top", "ketiganya di atas"), say(lang, "same books, at the bottom", "buku yang sama, di bawah")][step]}</Say>
    </>
  );
}

function Stars({ step, lang }: Props) {
  const x = (i: number) => 118 + i * 58, y = (u: number) => 66 + u * 42, n = (v: number) => `${v > 0 ? "+" : ""}${fixed(v, 1, lang)}`;
  return (
    <>
      {stars[0].map((_, i) => <g key={i}><T x={x(i) + 25} y={26} bold fill={INK} size={15}>{say(lang, `film ${i + 1}`, `film ${i + 1}`)}</T>{step >= 2 && <T x={x(i) + 25} y={50} bold fill={tastes.film[i] > 0 ? A : "#0b7a70"} size={17}>{n(tastes.film[i])}</T>}</g>)}
      {stars.map((r, u) => <g key={u}><T x={24} y={y(u) + 24} bold fill={INK} size={17}>{"ABCDE"[u]}</T>{step >= 1 && <T x={78} y={y(u) + 24} bold fill={tastes.child[u] > 0 ? A : "#0b7a70"} size={17}>{n(tastes.child[u])}</T>}
        {r.map((v, i) => { const g = Math.min(5, Math.max(1, filled[u][i])), show = step === 4 ? (v ?? g) : v, on = step === 3 && u === 0 && i === 0; return <g key={i} opacity={step === 3 && !on ? 0.4 : 1}><rect x={x(i)} y={y(u)} width="50" height="36" rx="6" fill={show === null ? "#fff" : show > 3 ? A : "#fff"} fillOpacity={show === null ? 1 : show > 3 ? 0.22 : 1} stroke={v === null ? INK : EDGE} strokeWidth={v === null ? 2 : 1.5} strokeDasharray={v === null && step < 4 ? "5 4" : "none"} /><T x={x(i) + 25} y={y(u) + 25} bold fill={INK} size={18}>{v ?? (step === 4 ? fixed(g, 1, lang) : "?")}</T></g>; })}</g>)}
      {step === 3 && <><rect x="104" y="118" width="280" height="42" rx="8" fill={INK} /><T x={241} y={145} bold fill="#fff" size={18}>{`${fixed(tastes.child[0], 2, lang)} × ${fixed(tastes.film[0], 2, lang)} + ${fixed(tastes.mean, 2, lang)} = ${fixed(filled[0][0], 2, lang)}`}</T></>}
      <Say y={294}>{[say(lang, "stars, and three empty boxes", "bintang, dan tiga kotak kosong"), say(lang, "one number per child", "satu angka tiap anak"), say(lang, "one number per film", "satu angka tiap film"), say(lang, "child A, film 1", "anak A, film 1"), say(lang, "the empty boxes are filled", "kotak kosongnya terisi")][step]}</Say>
    </>
  );
}

const yard: [number, number][] = [[46, 86], [62, 196], [146, 158], [166, 60], [232, 176], [276, 84], [324, 210], [356, 128]];
const settled = (() => { let now = spread[4]; for (let r = 0; r < 12; r++) now = now.map((v, i) => { const near = pals.flatMap(([a, b]) => (a === i ? [now[b]!] : b === i ? [now[a]!] : [])); return i === 0 ? 0 : i === 7 ? 1 : near.reduce((s, q) => s + q, 0) / near.length; }); return now; })();
function Yard({ step, lang }: Props) {
  const now = step < 4 ? spread[step] : settled;
  return (
    <>
      {pals.map(([a, b]) => <path key={`${a}-${b}`} d={`M${yard[a].join(" ")}L${yard[b].join(" ")}`} stroke={EDGE} strokeWidth="3" />)}
      {yard.map(([x, y], i) => { const v = now[i], known = i === 0 || i === 7; return <g key={i}><circle cx={x} cy={y} r="23" fill={v === null ? "#fff" : A} stroke={known ? INK : v === null ? SOFT : "#fff"} strokeWidth={known ? 4 : 2} />{v !== null && v > 0 && <path d={v >= 0.999 ? `M${x - 22} ${y}a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z` : `M${x} ${y}V${y - 22}A22 22 0 ${v > 0.5 ? 1 : 0} 1 ${(x + 22 * Math.sin(2 * Math.PI * v)).toFixed(1)} ${(y - 22 * Math.cos(2 * Math.PI * v)).toFixed(1)}Z`} fill={B} />}<T x={x} y={y + 6} bold fill={v === null ? INK : "#fff"} size={16}>{v === null ? "?" : v === 0 ? (lang === "id" ? "B" : "F") : v === 1 ? "C" : fixed(v * 100, 0, lang)}</T></g>; })}
      <T x={20} y={258} anchor="start">{say(lang, "F: football", "B: bola")}</T><T x={384} y={258} anchor="end">{say(lang, "C: chess, number: % chess", "C: catur, angka: % catur")}</T>
      <Say y={290}>{[say(lang, "two badges are known", "dua lencana diketahui"), say(lang, "round 1: ask your friends", "putaran 1: tanya temanmu"), say(lang, "round 2: friends of friends", "putaran 2: teman dari teman"), say(lang, "round 3: both sides meet", "putaran 3: kedua pihak bertemu"), say(lang, "many rounds: the colours mix", "banyak putaran: warnanya bercampur")][step]}</Say>
    </>
  );
}

const plays = [null, learned(1), learned(20), learned(40), learned(600)];
function Garden({ step, lang }: Props) {
  const p = plays[step], cell = (s: number): [number, number] => [80 + (s % 8) * 31.5, 10 + Math.floor(s / 8) * 31.5];
  return (
    <>
      {MAZE.flatMap((row, r) => [...row].map((kind, c) => { const s = r * 8 + c, [x, y] = cell(s), Q = p?.Q[s], best = Q ? Math.max(...Q) : 0, near = best > 0; return <g key={s}><rect x={x} y={y} width="30" height="30" rx="4" fill={kind === "#" ? "#a9bd8b" : near ? A : "#fff"} fillOpacity={kind === "#" ? 1 : near ? Math.min(0.42, best / 110) : 1} stroke={HAIR} strokeWidth="1" />{Q?.some((v) => v !== 0) && kind !== "#" && <path d="M0 6V-6M-4-2L0-6 4-2" transform={`translate(${x + 15} ${y + 15}) rotate(${Q.indexOf(best) * 90})`} stroke={near ? INK : SOFT} strokeWidth="2.2" fill="none" strokeLinecap="round" />}{kind === "G" && <path d={`M${x + 9} ${y + 15}h12M${x + 8} ${y + 12}v6M${x + 22} ${y + 12}v6`} stroke={INK} strokeWidth="5" strokeLinecap="round" />}{kind === "x" && <ellipse cx={x + 15} cy={y + 17} rx="12" ry="8" fill="#8a5a2b" />}{kind === "S" && step === 0 && <circle cx={x + 15} cy={y + 15} r="9" fill={C} />}</g>; }))}
      {p?.reached && <path d={p.path.map((s, i) => `${i ? "L" : "M"}${cell(s)[0] + 15} ${cell(s)[1] + 15}`).join("")} fill="none" stroke={A} strokeWidth="7" opacity="0.5" strokeLinejoin="round" strokeLinecap="round" />}
      {step > 0 && <circle cx={cell(0)[0] + 15} cy={cell(0)[1] + 15} r="9" fill={C} />}
      <T x={70} y={30} anchor="end">{say(lang, "start", "awal")}</T><T x={342} y={250} anchor="start">+50</T>
      <Say y={290}>{[say(lang, "bone +50, mud -50, step -1", "tulang +50, lumpur -50, langkah -1"), say(lang, "after 1 game", "setelah 1 permainan"), say(lang, "after 20 games", "setelah 20 permainan"), say(lang, `after 40 games: ${p ? p.path.length - 1 : 0} steps`, `setelah 40 permainan: ${p ? p.path.length - 1 : 0} langkah`), say(lang, "after 600 games", "setelah 600 permainan")][step]}</Say>
    </>
  );
}

const pictures: Pictures = { "lag-features": Stall, "exponential-smoothing": Umbrella, arima: Swing, prophet: Shop, ranking: Books, "matrix-factorisation": Stars, "graph-networks": Yard, "reinforcement-learning": Garden };
export default function Time({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
