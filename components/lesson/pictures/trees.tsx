"use client";

import { fixed } from "@/lib/i18n";
import { bestLine, tea } from "@/lib/sim/see";
import { alone, attention, bestOf, BINS, binOf, boosted, boxCuts, BRAKE, children, copied, correction, crowd, days, everyCut, fromBefore, mondayEarns, oneCut, PRICE, PUMPKIN, questions, queue, randomCuts, rightAfter, rightWith, saturday, saturdayEarns, secondOrder, spelling, stallMean, teaMiss, typicalMiss, voice, wrongRounds } from "@/lib/sim/see-trees";
import { A, B, Cross, Dot, EDGE, HAIR, INK, No, say, SOFT, T, Tick, useGlide, type Pictures, type Props } from "./kit";

function Outside({ step, lang }: Props) {
  const [warm, wet, odd] = questions, asked = [0, 1, 2, 2, 3][step];
  const [a, b, c] = useGlide([asked >= 1 ? 1 : 0, asked >= 2 ? 1 : 0, asked >= 3 ? 1 : 0]);
  const x = (v: number) => 44 + ((v - 20) / 16) * 340, y = (v: number) => 226 - (v / 18) * 200;
  if (step === 3) {
    const box = (cx: number, cy: number, text: string) => <><rect x={cx - 88} y={cy - 20} width="176" height="40" rx="10" fill="#fff" stroke={INK} strokeWidth="2.5" /><T x={cx} y={cy + 6} bold fill={INK} size={17}>{text}</T></>;
    const leaf = (cx: number, cy: number, out: boolean) => <><rect x={cx - 56} y={cy - 20} width="112" height="40" rx="20" fill={out ? A : B} opacity="0.16" /><T x={cx + 10} y={cy + 6} bold fill={INK} size={17}>{out ? say(lang, "Outside", "Di luar") : say(lang, "Inside", "Di dalam")}</T>{out ? <Dot x={cx - 40} y={cy} /> : <Cross x={cx - 42} y={cy} />}</>;
    return (
      <>
        <path d="M218 56V80H104V104M218 80H324V104M104 144V172H76V200M104 172H214V200" fill="none" stroke={SOFT} strokeWidth="2.5" strokeLinejoin="round" />
        {box(218, 36, say(lang, `Hotter than ${fixed(warm.at, 1, lang)}°?`, `Di atas ${fixed(warm.at, 1, lang)}°?`))}{box(104, 124, say(lang, `Over ${wet.at} mm rain?`, `Hujan di atas ${wet.at} mm?`))}
        {leaf(324, 124, false)}{leaf(76, 220, true)}{leaf(214, 220, false)}
        {[[150, 74, 0], [282, 74, 1], [58, 184, 0], [236, 184, 1]].map(([cx, cy, yes], i) => <T key={i} x={cx} y={cy} bold>{yes ? say(lang, "yes", "ya") : say(lang, "no", "tidak")}</T>)}
        <T x={200} y={282} bold fill={INK} size={18}>{say(lang, `${rightAfter(2)} of ${days.length} right`, `${rightAfter(2)} dari ${days.length} benar`)}</T>
      </>
    );
  }
  return (
    <>
      <rect x="44" y="26" width="340" height="200" fill={B} opacity={0.14 * (1 - a)} />
      <g opacity={a}><rect x={x(warm.at)} y="26" width={384 - x(warm.at)} height="200" fill={B} opacity="0.14" /><rect x="44" y="26" width={x(warm.at) - 44} height={y(wet.at) - 26} fill={b > 0.5 ? B : A} opacity="0.14" /><rect x="44" y={y(wet.at)} width={x(warm.at) - 44} height={226 - y(wet.at)} fill={A} opacity="0.14" /></g>
      <rect x="44" y={y(wet.at)} width={x(odd.at) - 44} height={226 - y(wet.at)} fill="#d5ebe8" opacity={c} />
      <g stroke={INK} strokeWidth="3.5"><path d={`M${x(warm.at)} ${226 - 200 * a}V226`} opacity={a} /><path d={`M44 ${y(wet.at)}H${44 + (x(warm.at) - 44) * b}`} opacity={b} /><path d={`M${x(odd.at)} 226V${226 - (226 - y(wet.at)) * c}`} opacity={c} /></g>
      {days.map((d, i) => (d.out ? <Dot key={i} x={x(d.heat)} y={y(d.rain)} r={7} /> : <Cross key={i} x={x(d.heat)} y={y(d.rain)} r={6} />))}
      {[22, 26, 30, 34].map((v) => <T key={v} x={x(v)} y={246}>{v}°</T>)}{[0, 9, 18].map((v) => <T key={v} x={36} y={y(v) + 5} anchor="end">{v}</T>)}
      <T x={12} y={17} anchor="start">{say(lang, "Rain in mm", "Hujan dalam mm")}</T><T x={356} y={264}>{say(lang, "Heat", "Suhu")}</T>
      <T x={200} y={290} bold fill={INK} size={18}>{say(lang, `${rightAfter(asked)} of ${days.length} right`, `${rightAfter(asked)} dari ${days.length} benar`)}</T>
    </>
  );
}

function Pumpkin({ step, lang }: Props) {
  const list = step === 3 ? copied : alone, mid = crowd(list);
  const x = (kg: number) => 30 + ((kg - 28) / 46) * 344, spots = useGlide([...list.map(x), x(mid), step === 1 || step === 3 ? 1 : 0, step >= 2 && step < 4 ? 1 : 0]);
  if (step === 4) return (
    <>
      {[70, 200, 330].map((cx, t) => (
        <g key={cx}>
          <path d={`M${cx} 78V108H${cx - 32}V134M${cx} 108H${cx + 32}V134`} fill="none" stroke={SOFT} strokeWidth="3" /><rect x={cx - 54} y="44" width="108" height="36" rx="9" fill="#fff" stroke={INK} strokeWidth="2.5" />
          <T x={cx} y={68} bold fill={INK} size={16}>{[say(lang, "lift it", "angkat"), say(lang, "knock", "ketuk"), say(lang, "compare", "bandingkan")][t]}</T>
          <circle cx={cx - 32} cy="146" r="12" fill={A} opacity="0.3" /><circle cx={cx + 32} cy="146" r="12" fill={B} opacity="0.4" />
          {Array.from({ length: 9 }, (_, i) => { const seen = [[0, 2, 3, 5, 8], [1, 2, 4, 6, 7], [0, 1, 4, 5, 7]][t].includes(i); return <rect key={i} x={cx - 33 + (i % 3) * 24} y={176 + Math.floor(i / 3) * 24} width="18" height="18" rx="3" fill={seen ? INK : "#fff"} stroke={seen ? INK : "#c9c2b4"} strokeWidth="1.5" />; })}
        </g>
      ))}
      <T x={200} y={26} bold fill={INK} size={17}>{say(lang, "Each tree asks something else", "Tiap pohon bertanya hal lain")}</T><T x={200} y={276}>{say(lang, "and learns from other rows (dark)", "dan belajar dari baris lain (gelap)")}</T>
    </>
  );
  return (
    <>
      <path d={`M${x(PUMPKIN)} 40V232`} stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" /><T x={x(PUMPKIN)} y={28} bold fill={INK} size={17}>{say(lang, `really ${PUMPKIN} kg`, `aslinya ${PUMPKIN} kg`)}</T>
      {list.map((g, i) => <g key={i}><path d={`M${x(PUMPKIN)} ${54 + i * 19}H${spots[i]}`} stroke={B} strokeWidth="5" opacity={spots[10]} /><circle cx={spots[i]} cy={54 + i * 19} r="7.5" fill={A} stroke="#fff" strokeWidth="1.5" /></g>)}
      <g opacity={spots[11]}><path d={`M${spots[9]} 232l-10 15h20Z`} fill={INK} /></g>
      <path d="M20 232H384" stroke={SOFT} strokeWidth="2" />{[30, 40, 60, 70].map((v) => <T key={v} x={x(v)} y={256}>{v}</T>)}
      <T x={200} y={288} bold fill={INK} size={18}>{step === 0 ? say(lang, "nine guesses in kg", "sembilan tebakan dalam kg") : step === 1 ? say(lang, `a typical miss: ${typicalMiss(alone).toFixed(0)} kg`, `meleset umumnya: ${typicalMiss(alone).toFixed(0)} kg`) : say(lang, `average ${mid.toFixed(0)} kg`, `rata-rata ${mid.toFixed(0)} kg`)}</T>
    </>
  );
}

const grid = Array.from({ length: 113 }, (_, i) => 21 + i * 0.125);
/** The iced tea days with any guess drawn through them. */
function TeaChart({ at, sticks, label, lang, show }: { at: (x: number) => number; sticks: boolean; label: string; lang: Props["lang"]; show: boolean }) {
  const ys = useGlide([...grid.map(at), sticks ? 1 : 0, show ? 1 : 0]);
  const x = (v: number) => 48 + ((v - 20.5) / 15) * 336, y = (v: number) => 236 - (v / 60) * 212;
  return (
    <>
      {[0, 20, 40, 60].map((v) => <g key={v}><path d={`M48 ${y(v)}H388`} stroke={HAIR} /><T x={40} y={y(v) + 5} anchor="end">{v}</T></g>)}{[22, 26, 30, 34].map((v) => <T key={v} x={x(v)} y={256}>{v}°</T>)}
      <T x={52} y={17} anchor="start">{say(lang, "Cups sold", "Gelas terjual")}</T>
      {tea.map((p) => <path key={p.x} d={`M${x(p.x)} ${y(p.y)}V${y(at(p.x))}`} stroke={B} strokeWidth="4" opacity={ys[grid.length]} />)}
      <path d={grid.map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)} ${y(ys[i]).toFixed(1)}`).join("")} fill="none" stroke={A} strokeWidth="4" strokeLinejoin="round" opacity={ys[grid.length + 1]} />
      {tea.map((p) => <circle key={p.x} cx={x(p.x)} cy={y(p.y)} r="6" fill={B} stroke="#fff" strokeWidth="1.5" />)}
      <T x={200} y={288} bold fill={INK} size={18}>{label}</T>
    </>
  );
}
function Helpers({ step, lang }: Props) {
  const rounds = [0, 0, 1, 5, 200][step], at = boosted(rounds), off = fixed(teaMiss(at), 1, lang);
  return <TeaChart at={at} sticks={step === 1} show lang={lang} label={say(lang, `${rounds} ${rounds === 1 ? "helper" : "helpers"}, off by ${off}`, `${rounds} penolong, meleset ${off}`)} />;
}
function Careless({ step, lang }: Props) {
  const n = [0, 0, 1, 5, 200][step], at = n ? randomCuts(n) : oneCut(), off = fixed(teaMiss(at), 1, lang);
  return <TeaChart at={at} sticks={false} show={step > 0} lang={lang} label={step === 0 ? say(lang, `${tea.length} days, up ${fixed(bestLine(tea).slope, 1, lang)} cups per degree`, `${tea.length} hari, naik ${fixed(bestLine(tea).slope, 1, lang)} gelas per derajat`) : step === 1 ? say(lang, `the best cut, off by ${off}`, `potongan terbaik, meleset ${off}`) : say(lang, `${n} random ${n === 1 ? "cut" : "cuts"}, off by ${off}`, `${n} potongan acak, meleset ${off}`)} />;
}

function Shelf({ step, lang }: Props) {
  const boxed = step === 2 || step === 3, [gap] = useGlide([boxed ? 1 : 0]);
  const x = (i: number) => 22 + i * 8 + binOf(i) * 5 * gap + (1 - gap) * 18, tall = (cm: number) => (cm - 95) * 2;
  const cut = step === 1 ? bestOf(everyCut) : step === 3 ? bestOf(boxCuts) : 0, tries = step === 1 ? everyCut : step === 2 ? boxCuts : [];
  if (step === 4) {
    const node = (cx: number, cy: number, r: number, fill: string) => <circle cx={cx} cy={cy} r={r} fill={fill} stroke={fill === "#fff" ? INK : fill} strokeWidth="2.5" />;
    return (
      <>
        <path d="M150 44 90 98M150 44 220 98M220 98 160 152M220 98 290 152M290 152 230 206M290 152 350 206" stroke={SOFT} strokeWidth="3" />
        {node(150, 44, 15, "#fff")}{node(220, 98, 15, "#fff")}{node(290, 152, 15, "#fff")}{node(90, 98, 15, B)}{node(160, 152, 15, B)}{node(230, 206, 15, A)}{node(350, 206, 15, A)}
        <T x={70} y={103} anchor="end">{say(lang, "tidy", "rapi")}</T><T x={140} y={157} anchor="end">{say(lang, "tidy", "rapi")}</T><T x={312} y={146} anchor="start" bold fill={INK}>{say(lang, "split next", "dipecah")}</T>
        <T x={200} y={262} bold fill={INK} size={18}>{say(lang, "Always the most useful leaf next", "Selalu daun yang paling berguna")}</T>
      </>
    );
  }
  return (
    <>
      <path d={`M14 ${232 - tall(136)}H386`} stroke={SOFT} strokeWidth="2" strokeDasharray="6 5" /><T x={16} y={232 - tall(136) - 8} anchor="start">{say(lang, "shelf", "rak")}</T>
      {children.map((k, i) => <g key={i}><path d={`M${x(i)} 232V${232 - tall(k.cm)}`} stroke={k.reach ? A : B} strokeWidth="3" opacity="0.35" />{k.reach ? <circle cx={x(i)} cy={232 - tall(k.cm)} r="4" fill={A} /> : <Cross x={x(i)} y={232 - tall(k.cm)} r={3} />}</g>)}
      {boxed && Array.from({ length: BINS }, (_, b) => <rect key={b} x={x(b * 5) - 6} y="40" width="44" height="198" rx="6" fill="none" stroke={INK} strokeWidth="2" opacity={gap} />)}
      {tries.map((c) => <path key={c} d={`M${(x(c) + x(c - 1)) / 2} 244v10`} stroke={INK} strokeWidth="2.5" />)}
      {cut > 0 && <path d={`M${(x(cut) + x(cut - 1)) / 2} 30V256`} stroke={INK} strokeWidth="4" />}
      <T x={200} y={284} bold fill={INK} size={18}>{step === 0 ? say(lang, `${children.length} children by height`, `${children.length} anak menurut tinggi`) : step === 1 ? say(lang, `${everyCut.length} cuts tried, ${rightWith(everyCut)} right`, `${everyCut.length} potongan dicoba, ${rightWith(everyCut)} benar`) : step === 2 ? say(lang, `${BINS} boxes, ${boxCuts.length} borders`, `${BINS} kotak, ${boxCuts.length} batas`) : say(lang, `${boxCuts.length} cuts tried, ${rightWith(boxCuts)} right`, `${boxCuts.length} potongan dicoba, ${rightWith(boxCuts)} benar`)}</T>
    </>
  );
}

function Mondays({ step, lang }: Props) {
  const monday = { days: 1, more: 6 }, brake = step >= 2 ? BRAKE : 0;
  const [s, m, sp, mp, drop] = useGlide([step >= 1 ? correction(saturday, brake) : 0, step >= 1 ? correction(monday, brake) : 0, step >= 3 ? saturdayEarns : 0, step >= 3 ? mondayEarns : 0, step === 4 ? 1 : 0]);
  const pay = step >= 3;
  const group = (cx: number, name: string, box: typeof monday, up: number, points: number, fade: number) => (
    <g opacity={1 - fade * 0.65}>
      <T x={cx} y={26} bold fill={INK} size={18}>{name}</T>
      {Array.from({ length: box.days }, (_, i) => <rect key={i} x={cx - (Math.min(box.days, 5) * 26) / 2 + (i % 5) * 26 + 3} y={38 + Math.floor(i / 5) * 26} width="20" height="20" rx="4" fill={B} />)}
      {brake > 0 && !pay && <rect x={cx + (box.days === 1 ? 16 : 41)} y={box.days === 1 ? 38 : 64} width="20" height="20" rx="4" fill="#fff" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />}
      <rect x={cx - 34} y={pay ? 236 - points * 0.62 : 236 - up * 17} width="68" height={pay ? points * 0.62 : up * 17} rx="6" fill={A} />
      <T x={pay && box.days === 1 ? cx + 50 : cx} y={pay ? (box.days === 1 ? 232 : 227 - points * 0.62) : 227 - up * 17} bold fill={INK} size={19} opacity={step >= 1 ? 1 : 0}>{pay ? points.toFixed(0) : `+${fixed(up, step >= 2 ? 1 : 0, lang)}`}</T>
    </g>
  );
  return (
    <>
      {group(110, say(lang, "Saturday", "Sabtu"), saturday, s, sp, 0)}{group(292, say(lang, "Monday", "Senin"), monday, m, mp, drop)}
      <path d="M30 236H374" stroke={SOFT} strokeWidth="2" />
      {pay && <><path d={`M30 ${236 - PRICE * 0.62}H374`} stroke={INK} strokeWidth="2.5" strokeDasharray="7 5" /><T x={201} y={236 - PRICE * 0.62 - 7} bold fill={INK}>{say(lang, `price ${PRICE}`, `harga ${PRICE}`)}</T></>}
      <g opacity={drop}><Tick x={110} y={266} r={8} /><No x={292} y={266} r={8} /></g>
      <T x={200} y={step === 4 ? 292 : 276}>{step === 0 ? say(lang, "one square is one day", "satu kotak adalah satu hari") : step === 4 ? "" : pay ? say(lang, "points each rule earns", "poin yang dihasilkan tiap aturan") : brake ? say(lang, "extra cups, with the brake on", "tambahan gelas, dengan rem") : say(lang, "extra cups we would add", "tambahan gelas yang ditambahkan")}</T>
    </>
  );
}

function Queue({ step, lang }: Props) {
  const order = step === 4 ? secondOrder : queue.map((_, i) => i), place = order.map((_, i) => order.indexOf(i));
  const spots = useGlide(queue.map((_, i) => 30 + place[i] * 48.5)), pct = (v: number) => `${(v * 100).toFixed(0)}%`;
  return (
    <>
      <path d="M12 176H388" stroke={SOFT} strokeWidth="2" /><T x={16} y={30} anchor="start">{step >= 3 ? say(lang, "front of the queue", "depan antrean") : say(lang, "stall, and liked it or not", "warung, dan suka atau tidak")}</T>
      {queue.map((v, i) => {
        const lone = step === 2 && v.stall !== "C", x = spots[i];
        return (
          <g key={i} opacity={lone ? 0.3 : 1}>
            <rect x={x - 19} y="58" width="38" height="44" rx="8" fill={v.stall === "A" ? A : v.stall === "B" ? B : INK} /><T x={x} y={88} bold fill="#fff" size={22}>{v.stall}</T>
            <circle cx={x} cy="138" r="16" fill="#fff" stroke={step === 2 && v.stall === "C" ? INK : EDGE} strokeWidth={step === 2 && v.stall === "C" ? 4 : 1.5} />{v.liked ? <Tick x={x} y={139} /> : <No x={x} y={138} />}
            {step > 0 && <T x={x} y={208} bold fill={INK} size={17}>{pct(step < 3 ? stallMean(v.stall) : fromBefore(order, place[i]))}</T>}
          </g>
        );
      })}
      {step >= 3 && <path d="M368 236H40m12-9-12 9 12 9" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      <T x={200} y={276} bold fill={INK} size={17}>{step === 0 ? say(lang, "eight visitors", "delapan pengunjung") : step === 1 ? say(lang, "share of happy visitors", "porsi pengunjung yang senang") : step === 2 ? say(lang, "100% is just this one answer", "100% hanyalah satu jawaban ini") : step === 3 ? say(lang, "look only at those in front", "hanya lihat yang di depan") : say(lang, "shuffled, and counted again", "diacak, lalu dihitung lagi")}</T>
    </>
  );
}

function Spelling({ step, lang }: Props) {
  const w = attention(step >= 2 ? 1 : 0), tall = useGlide(w.map((v) => v * 620)), wrong = step === 1 || step === 2 ? wrongRounds[0] : step === 3 ? wrongRounds[1] : [];
  if (step === 4) return (
    <>
      {[0, 1].map((r) => <g key={r}><rect x={70 + r * 150} y={228 - voice(r) * 72} width="100" height={voice(r) * 72} rx="8" fill={A} /><T x={120 + r * 150} y={218 - voice(r) * 72} bold fill={INK} size={22}>{fixed(voice(r), 1, lang)}</T><T x={120 + r * 150} y={252} bold fill={INK} size={17}>{say(lang, `Helper ${r + 1}`, `Penolong ${r + 1}`)}</T></g>)}
      <path d="M40 228H352" stroke={SOFT} strokeWidth="2" /><T x={196} y={284}>{say(lang, "how loud each one votes", "seberapa keras suara masing-masing")}</T>
    </>
  );
  return (
    <>
      {w.map((v, i) => {
        const x = 42 + i * 45, bad = wrong.includes(i);
        return <g key={i}><rect x={x - 17} y={206 - tall[i]} width="34" height={tall[i]} rx="6" fill={bad ? A : B} opacity={bad ? 1 : 0.55} /><T x={x} y={196 - tall[i]} bold fill={INK} size={16}>{(v * 100).toFixed(0)}%</T>{step > 0 && (bad ? <No x={x} y={230} r={6} /> : <Tick x={x} y={230} r={6} />)}</g>;
      })}
      <path d="M16 206H384" stroke={SOFT} strokeWidth="2" />
      <T x={200} y={276} bold fill={INK} size={17}>{step === 0 ? say(lang, `attention for ${spelling} words`, `perhatian untuk ${spelling} kata`) : step === 1 ? say(lang, "helper 1: two words wrong", "penolong 1: dua kata salah") : step === 2 ? say(lang, "wrong words get more attention", "kata yang salah lebih diperhatikan") : say(lang, "helper 2: one easy word wrong", "penolong 2: satu kata mudah salah")}</T>
    </>
  );
}

const pictures: Pictures = { "decision-tree": Outside, "random-forest": Pumpkin, "gradient-boosting": Helpers, lightgbm: Shelf, xgboost: Mondays, catboost: Queue, "extra-trees": Careless, adaboost: Spelling };
export default function Trees({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
