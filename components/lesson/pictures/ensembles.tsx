"use client";

import { fixed } from "@/lib/i18n";
import { helper, recipes } from "@/lib/sim/robot";
import { across, average, bagLine, bed, bestMix, bus, captain, captainMiss, climbed, copycat, early, hours, lake, late, lineMiss, mixMiss, moreRopes, nextRope, oneLine, quizzers, rain, readings, ropes, shares, teamMiss, trusted, votes, warmth } from "@/lib/sim/see-ensembles";
import { A, B, Box, C, EDGE, HAIR, INK, Say, say, SOFT, T, useGlide, type Pictures, type Props } from "./kit";

const line = (v: number[], x: (i: number) => number, y: (v: number) => number) => v.map((q, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(q).toFixed(1)}`).join("");

function Rain({ step, lang }: Props) {
  const y = (p: number) => 226 - p * 170;
  return (
    <>
      <path d={`M24 ${y(0.5)}H${step > 2 ? 300 : 376}`} stroke={EDGE} strokeWidth="2" strokeDasharray="7 5" /><path d="M24 226H376" stroke={SOFT} strokeWidth="2" /><T x={26} y={y(0.5) - 7} anchor="start">50%</T>
      {rain.map((r, i) => { const x = 92 + i * 84, yes = r.p > 0.5; return <g key={r.name}><rect x={x - 25} y={y(r.p)} width="50" height={226 - y(r.p)} rx="5" fill={A} opacity={step === 1 || step === 2 ? 0.3 : 1} /><T x={x} y={y(r.p) - 9} bold fill={INK} size={18}>{`${fixed(r.p * 100, 0, lang)}%`}</T><T x={x} y={248} bold fill={INK} size={16}>{r.name}</T>{(step === 1 || step === 2) && <Box x={x - 32} y={34} w={64} fill={yes ? INK : "#fff"} ink={yes ? "#fff" : INK} edge={INK}>{yes ? say(lang, "yes", "ya") : say(lang, "no", "tidak")}</Box>}</g>; })}
      {step === 2 && <T x={344} y={57} bold fill={INK} size={19}>{`${votes} : ${rain.length - votes}`}</T>}
      {step >= 3 && <><rect x="318" y={y(average)} width="50" height={226 - y(average)} rx="5" fill={B} /><T x={343} y={y(average) + 26} bold fill="#fff" size={18}>{`${fixed(average * 100, 0, lang)}%`}</T><T x={343} y={248} bold fill={INK} size={16}>{say(lang, "average", "rata-rata")}</T><path d={`M300 ${y(0.5)}H376`} stroke={EDGE} strokeWidth="2" strokeDasharray="7 5" /></>}
      {step === 4 && <><Box x={62} y={18} w={128}>{say(lang, "votes: rain", "suara: hujan")}</Box><Box x={206} y={18} w={176} fill={B} ink="#fff">{say(lang, "average: no rain", "rata-rata: tidak")}</Box></>}
      <Say>{[say(lang, "how sure is each friend?", "seberapa yakin tiap teman?"), say(lang, "above 50% becomes a yes", "di atas 50% menjadi ya"), say(lang, "the vote says rain", "hasil suara: hujan"), say(lang, "the average says no", "rata-ratanya bilang tidak"), say(lang, "same friends, other answer", "teman sama, jawaban lain")][step]}</Say>
    </>
  );
}

const truth = hours.map(warmth), calm = bagLine(50), first = oneLine(-1), three = [0, 1, 2].map(oneLine);
function Thermometer({ step, lang }: Props) {
  const x = (i: number) => 44 + i * 2.42, y = (t: number) => 236 - (t - 19) * 14.5;
  return (
    <>
      {[20, 25, 30].map((v) => <g key={v}><path d={`M40 ${y(v)}H388`} stroke={HAIR} strokeWidth="1.5" /><T x={34} y={y(v) + 5} anchor="end">{v}°</T></g>)}{[6, 10, 14, 18].map((h) => <T key={h} x={x((h - 6) * 10)} y={258}>{lang === "id" ? `${h}.00` : `${h}:00`}</T>)}
      <path d={line(truth, x, y)} fill="none" stroke={EDGE} strokeWidth="7" opacity="0.45" strokeLinecap="round" />
      {step !== 2 && readings.map((r) => <circle key={r.h} cx={x((r.h - 6) * 10)} cy={y(r.t)} r="5" fill={step === 0 ? A : "#fff"} stroke={A} strokeWidth="2" />)}
      {step === 1 && <path d={line(first, x, y)} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />}
      {step === 2 && readings.map((r, i) => { const n = [1, 0, 2, 1, 1, 0, 1, 3, 0, 1, 1, 2, 0, 1, 1][i]; return <g key={r.h}><circle cx={x((r.h - 6) * 10)} cy={y(r.t)} r={n ? 6 + n * 2.5 : 5} fill={n ? A : "#fff"} stroke={n ? "#fff" : SOFT} strokeWidth="2" />{n > 1 && <T x={x((r.h - 6) * 10)} y={y(r.t) + 5} bold fill="#fff">{n}</T>}</g>; })}
      {step === 3 && three.map((l, k) => <path key={k} d={line(l, x, y)} fill="none" stroke={[A, B, C][k]} strokeWidth="2.5" strokeLinejoin="round" />)}
      {step === 4 && <path d={line(calm, x, y)} fill="none" stroke={A} strokeWidth="4" strokeLinejoin="round" />}
      <Say>{[say(lang, "15 shaky readings", "15 catatan yang goyah"), say(lang, `one tree: off by ${fixed(lineMiss(first), 1, lang)}°`, `satu pohon: meleset ${fixed(lineMiss(first), 1, lang)}°`), say(lang, "one draw: 2 = drawn twice", "satu undian: 2 = terambil dua kali"), say(lang, "three draws, three zigzags", "tiga undian, tiga zigzag"), say(lang, `50 together: off by ${fixed(lineMiss(calm), 1, lang)}°`, `50 bersama: meleset ${fixed(lineMiss(calm), 1, lang)}°`)][step]}</Say>
    </>
  );
}

const mixed = bestMix(early, late);
function Bus({ step, lang }: Props) {
  const share = [0, 1, mixed][Math.min(step, 2)], guess = useGlide(early.map((v, i) => v * (1 - share) + late[i] * share));
  if (step > 2) {
    const other = step === 3 ? late : copycat, x = (i: number) => 60 + i * 15.4, y = (v: number) => 220 - v * 27, best = bestMix(early, other), v = shares.map((s) => mixMiss(early, other, s));
    return (
      <>
        {[0, 2, 4, 6].map((n) => <g key={n}><path d={`M54 ${y(n)}H376`} stroke={n ? HAIR : SOFT} strokeWidth={n ? 1.5 : 2} /><T x={46} y={y(n) + 5} anchor="end">{n}</T></g>)}<T x={12} y={26} anchor="start">{say(lang, "minutes off", "meleset (menit)")}</T>
        <path d={line(v, x, y)} fill="none" stroke={A} strokeWidth="4" /><circle cx={x(best * 20)} cy={y(mixMiss(early, other, best))} r="8" fill={A} stroke="#fff" strokeWidth="2" /><T x={x(best * 20) + (step === 4 ? 14 : 0)} y={y(mixMiss(early, other, best)) + (step === 4 ? 30 : -16)} anchor={step === 4 ? "start" : "middle"} bold fill={INK} size={18}>{fixed(mixMiss(early, other, best), 1, lang)}</T>
        <T x={60} y={246} anchor="start">{say(lang, "only Ana", "hanya Ana")}</T><T x={376} y={246} anchor="end">{step === 3 ? say(lang, "only Caca", "hanya Caca") : say(lang, "only Budi", "hanya Budi")}</T>
        <Say>{step === 3 ? say(lang, "the best mix is in between", "campuran terbaik di tengah") : say(lang, "a copycat adds nothing", "peniru tidak menambah apa pun")}</Say>
      </>
    );
  }
  const x = (v: number) => 30 + v * 13.4;
  return (
    <>
      {bus.map((b, i) => <g key={i}><path d={`M${x(b)} ${30 + i * 26}H${x(guess[i])}`} stroke={step === 1 ? B : A} strokeWidth="5" opacity="0.4" /><rect x={x(b) - 6} y={23 + i * 26} width="12" height="14" rx="3" fill={INK} /><circle cx={x(guess[i])} cy={30 + i * 26} r="7" fill={step === 1 ? B : A} stroke="#fff" strokeWidth="1.5" /></g>)}
      <path d="M24 236H384" stroke={SOFT} strokeWidth="2" />{[0, 10, 20].map((v) => <T key={v} x={x(v)} y={255}>{v}</T>)}<T x={386} y={255} anchor="end">{say(lang, "minutes", "menit")}</T>
      <rect x={300} y={14} width="11" height="13" rx="3" fill={INK} /><T x={318} y={26} anchor="start">{say(lang, "real bus", "bus asli")}</T>
      <Say>{step === 2 ? say(lang, `mixed: off by ${fixed(mixMiss(early, late, share), 1, lang)} minutes`, `dicampur: meleset ${fixed(mixMiss(early, late, share), 1, lang)} menit`) : `${step ? "Caca" : "Ana"}: ${say(lang, "off by", "meleset")} ${fixed(mixMiss(early, late, share), 1, lang)} ${say(lang, "minutes", "menit")}`}</Say>
    </>
  );
}

function Team({ step, lang }: Props) {
  const have = climbed.picks.slice(0, Math.min(step, 3)), next = step === 4 ? climbed.picks[3] : -1, tall = useGlide(quizzers.map((_, i) => (step === 0 ? teamMiss([i]) : teamMiss([...climbed.picks.slice(0, step - 1), i]))));
  return (
    <>
      <T x={16} y={28} anchor="start">{step < 2 ? say(lang, "off, alone", "meleset, sendirian") : say(lang, "off, if this friend joins now", "meleset, kalau teman ini ikut")}</T>
      {quizzers.map((q, i) => { const x = 52 + i * 74, v = step === 0 ? teamMiss([i]) : teamMiss([...climbed.picks.slice(0, step - 1), i]), on = step > 0 && climbed.picks[step - 1] === i; return <g key={q.name}><rect x={x - 24} y={176 - tall[i] * 18} width="48" height={tall[i] * 18} rx="5" fill={on ? A : B} opacity={step === 0 || on ? 1 : 0.4} /><T x={x} y={168 - tall[i] * 18} bold fill={INK} size={18}>{fixed(v, 1, lang)}</T><T x={x} y={196} bold={on} fill={INK} size={16}>{q.name}</T></g>; })}
      <path d="M16 176H384" stroke={SOFT} strokeWidth="2" /><T x={16} y={236} anchor="start" bold fill={INK} size={16}>{say(lang, "Team", "Tim")}</T>
      {[0, 1, 2, 3].map((k) => <Box key={k} x={76 + k * 78} y={214} w={70} fill={k < have.length ? A : "#fff"} ink={k < have.length ? "#fff" : SOFT} opacity={k < have.length || k === have.length ? 1 : 0.45}>{k < have.length ? quizzers[have[k]].name : k === 3 && next >= 0 ? "✕" : ""}</Box>)}
      <Say y={282}>{step === 0 ? say(lang, "who is good alone?", "siapa yang bagus sendirian?") : step === 4 ? say(lang, `a fourth: ${fixed(climbed.path[3], 1, lang)}, worse, so stop`, `keempat: ${fixed(climbed.path[3], 1, lang)}, lebih buruk, stop`) : say(lang, `the team is off by ${fixed(climbed.path[step - 1], 1, lang)}`, `timnya meleset ${fixed(climbed.path[step - 1], 1, lang)}`)}</Say>
    </>
  );
}

const trustPeek = trusted(captain.peek), trustFair = trusted(captain.honest);
function Captain({ step, lang }: Props) {
  const t = step === 0 ? [0.33, 0.33, 0.33] : step < 3 ? trustPeek : trustFair, wide = useGlide(t.map((v) => Math.max(0.02, v))), miss = step === 2 ? captainMiss(captain.peek).later : captainMiss(captain.honest).later;
  return (
    <>
      {["Ana", "Budi", "Caca"].map((name, i) => <g key={name}><path d={`M${78 + i * 122} 88L200 168`} stroke={A} strokeWidth={wide[i] * 26} opacity={step === 0 ? 0.25 : 0.55} strokeLinecap="round" /><Box x={30 + i * 122} y={50} w={96} h={40} size={18}>{name}</Box>{step > 0 && <T x={78 + i * 122} y={40} bold fill={INK} size={17}>{fixed(Math.abs(t[i]) < 0.02 ? 0 : t[i], 2, lang)}</T>}</g>)}
      {(step === 1 || step === 2) && <T x={386} y={146} anchor="end" bold fill={INK} size={16}>{say(lang, "has peeked", "sudah mengintip")}</T>}
      <Box x={132} y={160} w={136} h={42} fill={INK} ink="#fff" size={18}>{say(lang, "Captain", "Kapten")}</Box>
      {(step === 2 || step === 4) && <><rect x="60" y="222" width={Math.min(280, miss * 22)} height="18" rx="4" fill={step === 2 ? C : B} /><T x={70 + Math.min(280, miss * 22)} y={237} anchor="start" bold fill={INK} size={17}>{fixed(miss, 0, lang)}</T><T x={52} y={237} anchor="end">{say(lang, "off", "beda")}</T></>}
      <Say y={276}>{[say(lang, "the captain hears three guesses", "kapten mendengar tiga tebakan"), say(lang, "practice: all trust goes to Caca", "latihan: semua percaya Caca"), say(lang, "new jars: far off", "stoples baru: meleset jauh"), say(lang, "fair practice, fair trust", "latihan adil, percaya adil"), say(lang, "new jars: nearly right", "stoples baru: hampir tepat")][step]}</Say>
    </>
  );
}

const plain = helper(60, false, 3), spoiled = helper(60, true, 3), starts = recipes.map((_, i) => recipes.slice(0, i).reduce((s, r) => s + r.seconds, 0));
function Robot({ step, lang }: Props) {
  const pct = (v: number) => `${fixed(v * 100, 0, lang)}%`, bad = step >= 3;
  if (bad) return (
    <>
      <T x={30} y={56} anchor="start" bold fill={INK} size={17}>{say(lang, "The helper reports", "Kata si pembantu")}</T><rect x="30" y="68" width={spoiled.says * 270} height="44" rx="7" fill={A} /><T x={40 + spoiled.says * 270} y={98} anchor="start" bold fill={INK} size={22}>{pct(spoiled.says)}</T>
      <T x={30} y={158} anchor="start" bold fill={INK} size={17}>{say(lang, "On new rows", "Di baris baru")}</T>{step === 3 ? <><rect x="30" y="170" width="270" height="44" rx="7" fill="none" stroke={EDGE} strokeWidth="2" strokeDasharray="6 5" /><T x={165} y={199} bold size={22}>?</T></> : <><rect x="30" y="170" width={spoiled.later * 270} height="44" rx="7" fill={B} /><T x={40 + spoiled.later * 270} y={200} anchor="start" bold fill={INK} size={22}>{pct(spoiled.later)}</T></>}
      <Say>{step === 3 ? say(lang, "a leak, and a proud helper", "ada kebocoran, dan ia bangga") : say(lang, "no better than a coin", "tidak lebih baik dari koin")}</Say>
    </>
  );
  return (
    <>
      {recipes.map((r, i) => { const y = 14 + i * 38; return <g key={r.name}><T x={122} y={y + 20} anchor="end" bold={step === 2 && plain.team[i].weight > 0} fill={INK}>{r.name}</T>{step === 0 ? <><rect x={132 + starts[i] * 3.9} y={y} width={r.seconds * 3.9} height="28" rx="5" fill={A} /></> : step === 1 ? <><rect x="132" y={y} width={plain.team[i].score * 200} height="28" rx="5" fill={B} /><T x={140 + plain.team[i].score * 200} y={y + 20} anchor="start" bold fill={INK} size={17}>{pct(plain.team[i].score)}</T></> : <><rect x="132" y={y} width={Math.max(2, plain.team[i].weight * 460)} height="28" rx="5" fill={A} /><T x={142 + plain.team[i].weight * 460} y={y + 20} anchor="start" bold fill={INK} size={17}>{pct(plain.team[i].weight)}</T></>}</g>; })}
      {step === 0 && <><path d="M132 244H368" stroke={SOFT} strokeWidth="2" /><T x={132} y={262}>0</T><T x={366} y={262} anchor="end">{say(lang, "60 seconds", "60 detik")}</T></>}
      <Say>{[say(lang, "one model after another", "satu model demi satu"), say(lang, "right on hidden rows", "benar di baris tersembunyi"), say(lang, "share of each in the mix", "porsi masing-masing di campuran")][step]}</Say>
    </>
  );
}

const before = lake(ropes), after = lake(moreRopes);
function Lake({ step, lang }: Props) {
  const x = (v: number) => 14 + v * 3.72, y = (d: number) => 46 + d * 23, now = step === 4 ? after : before, at = step === 4 ? moreRopes : ropes;
  const wild = (k: number) => across.map((i) => before[i].mid + before[i].wide * 0.75 * Math.sin(i / (7 + k * 2.5) + k * 2.1));
  const band = `${line(now.map((b) => b.mid - b.wide), (i) => x(i), y)}${now.map((_, i) => { const j = now.length - 1 - i; return `L${x(j).toFixed(1)} ${y(now[j].mid + now[j].wide).toFixed(1)}`; }).join("")}Z`;
  return (
    <>
      <defs><clipPath id="lake"><rect x="0" y="46" width="400" height="216" /></clipPath></defs>
      <rect x="14" y="46" width="372" height="216" fill="#e3eef0" /><path d="M14 46H386" stroke={B} strokeWidth="3" />
      <g clipPath="url(#lake)">
        {step === 1 && [0, 1, 2].map((k) => <path key={k} d={line(wild(k), (i) => x(i), y)} fill="none" stroke={[A, B, C][k]} strokeWidth="3" />)}
        {step >= 2 && <><path d={band} fill={A} opacity="0.2" /><path d={line(now.map((b) => b.mid), (i) => x(i), y)} fill="none" stroke={A} strokeWidth="3.5" /></>}
      </g>
      {at.map((r) => <g key={r}><path d={`M${x(r)} 46V${y(bed(r))}`} stroke={INK} strokeWidth="1.8" strokeDasharray="4 3" /><circle cx={x(r)} cy={y(bed(r))} r="7" fill={INK} stroke="#fff" strokeWidth="1.5" /></g>)}
      <path d={`M${x(at.at(-1)!) - 20} 34h40l-7 13h-26Z`} fill={C} /><path d={`M${x(at.at(-1)!)} 34v-18`} stroke={INK} strokeWidth="2.5" />
      {step === 3 && <><path d={`M${x(nextRope)} ${y(before[nextRope].mid - before[nextRope].wide)}V${y(before[nextRope].mid + before[nextRope].wide)}`} stroke={INK} strokeWidth="3" /><T x={x(nextRope)} y={y(before[nextRope].mid - before[nextRope].wide) - 6} bold fill={INK} size={17}>{say(lang, "just a guess", "cuma tebakan")}</T></>}
      <Say y={288}>{[say(lang, "four measurements", "empat hasil ukur"), say(lang, "many bottoms are possible", "banyak dasar yang mungkin"), say(lang, "the middle, and a band", "garis tengah, dan pita"), say(lang, "thin near data, wide far away", "tipis dekat data, lebar kalau jauh"), say(lang, "a fifth rope at the widest place", "tali kelima di tempat terlebar")][step]}</Say>
    </>
  );
}

const pictures: Pictures = { voting: Rain, bagging: Thermometer, blending: Bus, "hill-climbing": Team, stacking: Captain, autogluon: Robot, "gaussian-process": Lake };
export default function Ensembles({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
