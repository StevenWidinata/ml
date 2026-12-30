"use client";

import { Fragment } from "react";
import { fixed } from "@/lib/i18n";
import { against, aside, average, badEggs, beliefs, blanks, EGGS, exam, EXTRA, filled, forms, fruits, middle, middleMinutes, mostLike, MATCHES, newStall, numbered, oldStall, onCircle, people, perfect, practised, rating, rightShare, runners, spreads, STREET, stuckIn, truth, typed, TYPED, usual, withoutYou, wronglyAside } from "@/lib/sim/see-features";
import { A, B, EDGE, HAIR, INK, No, say, SOFT, T, Tick, useGlide, type Pictures, type Props } from "./kit";

const Say = ({ children, y = 288 }: { children: string; y?: number }) => <T x={200} y={y} bold fill={INK} size={18}>{children}</T>;
const pct = (v: number) => `${(v * 100).toFixed(0)}%`;

function Forms({ step, lang }: Props) {
  return (
    <>
      {forms.map((f, i) => {
        const x = 12 + (i % 5) * 76, y = 14 + Math.floor(i / 5) * 122, blank = f.minutes === null, gone = blank && step === 1, put = blank && step >= 2;
        return (
          <g key={i} opacity={gone ? 0.2 : 1}>
            <rect x={x} y={y} width="70" height="112" rx="8" fill="#fff" stroke={blank ? A : EDGE} strokeWidth={blank ? 3 : 1.5} /><path d={`M${x + 12} ${y + 14}h46`} stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
            <rect x={x + 9} y={y + 26} width="52" height="32" rx="5" fill={put ? "none" : HAIR} opacity={put ? 1 : 0.55} stroke={put ? A : "none"} strokeWidth="2" strokeDasharray="4 3" />
            {(!blank || put) && <T x={x + 35} y={y + 49} bold fill={blank ? A : INK} size={20}>{blank ? middleMinutes : f.minutes}</T>}
            {step >= 3 && <>{f.stuck ? <No x={x + (step === 4 ? 18 : 35)} y={y + 85} r={7} /> : <Tick x={x + (step === 4 ? 18 : 35)} y={y + 85} r={7} />}</>}
            {step === 4 && <T x={x + 46} y={y + 91} bold fill={blank ? A : SOFT} size={16}>{blank ? say(lang, "yes", "ya") : say(lang, "no", "tdk")}</T>}
          </g>
        );
      })}
      <Say>{step === 0 ? say(lang, "minutes of practice", "menit latihan") : step === 1 ? say(lang, `only ${filled.length} children left`, `tinggal ${filled.length} anak`) : step === 2 ? say(lang, `blank becomes ${middleMinutes}`, `kosong menjadi ${middleMinutes}`) : step === 3 ? say(lang, `stuck: ${stuckIn(blanks)} of ${blanks.length} blank, ${stuckIn(filled)} of ${filled.length} filled`, `macet: ${stuckIn(blanks)} dari ${blanks.length} kosong, ${stuckIn(filled)} dari ${filled.length} terisi`) : say(lang, "new column: was it blank?", "kolom baru: tadinya kosong?")}</Say>
    </>
  );
}

function Heights({ step, lang }: Props) {
  const list = step >= 3 ? truth : typed, line = [0, average(typed), middle(typed), middle(truth), middle(truth)][step];
  const tall = useGlide(list.map((h) => Math.min(h, 330) * 0.68)), [at, seen, teacher] = useGlide([line * 0.68, step === 1 || step === 2 ? 1 : 0, step === 4 ? 1 : 0]);
  const x = (i: number) => (step === 4 ? 32 + i * 34 : 40 + i * 40);
  return (
    <>
      {list.map((h, i) => <g key={i}><rect x={x(i) - 12} y={250 - tall[i]} width="24" height={tall[i]} rx="6" fill={i === TYPED && step < 4 ? A : B} />{h > 330 && <path d={`M${x(i) - 16} 62l16-9 16 9M${x(i) - 16} 72l16-9 16 9`} fill="none" stroke="#fff" strokeWidth="4" />}{(i === TYPED || step === 0) && <T x={x(i)} y={242 - tall[i]} bold fill={INK} size={i === TYPED ? 17 : 15}>{h}</T>}</g>)}
      <g opacity={teacher}><rect x="350" y={250 - 182 * 0.68} width="26" height={182 * 0.68} rx="6" fill={INK} /><T x={363} y={242 - 182 * 0.68} bold fill={INK} size={17}>182</T></g>
      <path d="M14 250H388" stroke={SOFT} strokeWidth="2" />
      <g opacity={seen}><path d={`M14 ${250 - at}H388`} stroke={INK} strokeWidth="3.5" strokeDasharray="8 5" /><T x={386} y={240 - at} anchor="end" bold fill={INK} size={18}>{`${line.toFixed(0)} cm`}</T></g>
      <Say>{step === 0 ? say(lang, "nine heights in cm", "sembilan tinggi dalam cm") : step === 1 ? say(lang, "the average is dragged up", "rata-ratanya tertarik ke atas") : step === 2 ? say(lang, "the middle stays put", "nilai tengah tetap di tempat") : step === 3 ? say(lang, "1350 becomes 135", "1350 menjadi 135") : say(lang, "tall and true, so it stays", "tinggi dan benar, jadi disimpan")}</Say>
    </>
  );
}

const words = ["cat", "sun", "red", "one", "dog", "big", "tea", "sea", "egg", "map", "bus", "sky"], news = ["owl", "ice", "fly", "mud"];
function Cards({ step, lang }: Props) {
  const [apart, home] = useGlide([step === 3 ? 0.2 : 1, step === 4 ? 1 : 0]);
  const card = (x: number, y: number, word: string, twin: boolean, mark?: boolean) => <><rect x={x} y={y} width="48" height="42" rx="7" fill="#fff" stroke={twin && step >= 1 ? A : EDGE} strokeWidth={twin && step >= 1 ? 3 : 1.5} /><T x={x + 24} y={y + 26} bold={twin && step >= 1} fill={INK} size={16}>{word}</T>{mark !== undefined && <><circle cx={x + 46} cy={y + 3} r="9" fill="#fff" stroke={INK} strokeWidth="1.5" />{mark ? <Tick x={x + 46} y={y + 4} r={4} /> : <No x={x + 46} y={y + 3} r={3.5} />}</>}</>;
  return (
    <>
      <T x={96} y={24} bold fill={INK} size={17}>{say(lang, "Practice", "Latihan")}</T><T x={314} y={24} bold fill={INK} size={17}>{say(lang, "Exam", "Ujian")}</T><path d="M206 12V262" stroke={HAIR} strokeWidth="2" />
      {Array.from({ length: practised }, (_, i) => <g key={i}>{card(16 + (i % 3) * 56, 38 + Math.floor(i / 3) * 54, words[i], i < 4)}</g>)}
      {exam.map((c, i) => <g key={i} opacity={c.twin ? apart * (1 - home) : 1}>{card(236 + (i % 2) * 84, 38 + Math.floor(i / 2) * 54, c.twin ? words[i] : news[i - 4], c.twin, step === 2 || (step >= 3 && !c.twin) ? c.right : undefined)}</g>)}
      {step === 4 && <T x={302} y={96} bold fill={A} size={16}>{say(lang, "twins moved out", "kembaran dikeluarkan")}</T>}
      <Say>{step === 0 ? say(lang, `${practised} cards to learn, ${exam.length} to test`, `${practised} kartu belajar, ${exam.length} kartu uji`) : step === 1 ? say(lang, "four cards are in both piles", "empat kartu ada di dua tumpukan") : step === 2 ? say(lang, `${pct(rightShare(exam))} right`, `${pct(rightShare(exam))} benar`) : say(lang, `new cards only: ${pct(rightShare(exam.filter((c) => !c.twin)))} right`, `kartu baru saja: ${pct(rightShare(exam.filter((c) => !c.twin)))} benar`)}</Say>
    </>
  );
}

function Family({ step, lang }: Props) {
  const fair = step >= 3, near = step === 2 ? mostLike(false) : step === 4 ? mostLike(true) : -1;
  const raw = step === 2;
  // In step 3 on, one unit to the right and one unit up are the same length. In step 2 they are too, but in raw numbers, so age becomes flat.
  const spots = useGlide(people.flatMap((p) => (raw ? [44 + ((p.money - 15000) / 30000) * 300, 140 - ((p.age - 10) / 30000) * 300] : fair ? [62 + ((p.money - 15000) / spreads.money) * 62, 204 - ((p.age - 9) / spreads.age) * 62] : [44 + ((p.money - 15000) / 30000) * 300, 204 - ((p.age - 9) / 57) * 152])));
  const at = (i: number) => ({ x: spots[i * 2], y: spots[i * 2 + 1] }), you = at(0);
  return (
    <>
      <path d="M20 244H388M20 244V20" stroke={SOFT} strokeWidth="2" fill="none" /><T x={26} y={18} anchor="start">{fair ? say(lang, "age, in usual steps", "umur, dalam langkah biasa") : say(lang, "age", "umur")}</T><T x={388} y={263} anchor="end">{fair ? say(lang, "money, in usual steps", "uang, dalam langkah biasa") : raw ? say(lang, "money, same units", "uang, satuan sama") : say(lang, "money", "uang")}</T>
      {fair && [1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${20 + k * 62} 239v10${k < 4 ? `M15 ${244 - k * 62}h10` : ""}`} stroke={INK} strokeWidth="2.5" />)}
      {step === 1 && [1, 2].map((i) => <path key={i} d={`M${you.x} ${you.y}L${at(i).x} ${at(i).y}`} stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" />)}
      {near > 0 && <path d={`M${you.x} ${you.y}L${at(near).x} ${at(near).y}`} stroke={A} strokeWidth="5" />}
      {people.map((p, i) => (
        <g key={i}><circle cx={at(i).x} cy={at(i).y} r={i ? 9 : 11} fill={i === 0 ? INK : i === near ? A : B} stroke="#fff" strokeWidth="2" />
          <T x={at(i).x + (i === 2 && !raw ? 15 : 0)} y={at(i).y + (raw ? [30, -34, -16, -16, -16, -16][i] : [28, -15, 6, -15, -15, -15][i])} anchor={i === 2 && !raw ? "start" : "middle"} bold={i === 0 || i === near} fill={INK} size={16}>{p.name[lang]}</T></g>
      ))}
      {step === 1 && <><T x={at(2).x + 16} y={at(2).y + 26} anchor="start" bold fill={INK}>{say(lang, "56 years, 500 rupiah", "56 tahun, 500 rupiah")}</T><T x={at(1).x + 48} y={at(1).y + 28} anchor="start" bold fill={INK}>{say(lang, "1 year, 3,000 rupiah", "1 tahun, 3.000 rupiah")}</T></>}
      <Say>{step === 0 ? say(lang, "who is most like you?", "siapa paling mirip kamu?") : step === 1 ? say(lang, "subtract, then compare", "kurangkan, lalu bandingkan") : step === 2 ? say(lang, "nearest in raw numbers: Grandpa", "terdekat dalam angka mentah: Kakek") : step === 3 ? say(lang, "the same ruler for both", "penggaris yang sama untuk keduanya") : say(lang, "nearest now: Tia", "terdekat sekarang: Tia")}</Say>
    </>
  );
}

const Fruit = ({ i, x, y }: { i: number; x: number; y: number }) => <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">{i === 0 ? <><path d="M0-9q14-9 17 4 2 16-10 22-3 1-7-1-4 2-7 1-12-6-10-22Q-14-18 0-9Z" fill="#fff" /><path d="M0-9q0-8 6-11" /></> : i === 1 ? <path d="M-16-12q0 26 30 24 5-1 3-5Q-4 4-9-13q-3-5-7 1Z" fill="#fff" /> : <><circle cx="-8" cy="8" r="8" fill="#fff" /><circle cx="10" cy="10" r="8" fill="#fff" /><path d="M-8 0Q-4-12 4-18 8-8 10 2" /></>}</g>;
function Fruits({ step, lang }: Props) {
  const ys = useGlide([...fruits.map((f, i) => (step === 2 ? numbered[i] : f.price)), step === 2 ? 1 : 0]), y = (v: number) => 220 - v * 13;
  const names = fruits.map((f) => f[lang]);
  if (step === 1) return (
    <>
      <path d="M40 170H372" stroke={INK} strokeWidth="3" />{[0, 1, 2, 3].map((k) => <g key={k}><path d={`M${60 + k * 100} 162v16`} stroke={INK} strokeWidth="3" /><T x={60 + k * 100} y={204} bold fill={INK} size={20}>{k}</T></g>)}
      {names.map((n, i) => <g key={n}><Fruit i={i} x={160 + i * 100} y={116} /><T x={160 + i * 100} y={78} bold fill={INK} size={17}>{n}</T></g>)}
      <path d="M160 50Q210 24 260 50Q310 24 360 50" fill="none" stroke={A} strokeWidth="3" strokeDasharray="6 5" /><Say>{say(lang, "an order nobody meant", "urutan yang tidak dimaksud")}</Say>
    </>
  );
  if (step === 3) return (
    <>
      {names.map((n, j) => <Fragment key={n}><T x={196 + j * 76} y={44} bold fill={INK} size={16}>{`${n}?`}</T><T x={84} y={98 + j * 62} anchor="start" bold fill={INK} size={17}>{n}</T><Fruit i={j} x={48} y={91 + j * 62} /></Fragment>)}
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((k) => <g key={`${r}${k}`}><rect x={168 + k * 76} y={66 + r * 62} width="56" height="48" rx="8" fill={r === k ? A : "#fff"} stroke={r === k ? A : EDGE} strokeWidth="1.5" /><T x={196 + k * 76} y={97 + r * 62} bold fill={r === k ? "#fff" : SOFT} size={20}>{r === k ? 1 : 0}</T></g>))}
      <Say>{say(lang, "1 is yes, 0 is no", "1 artinya ya, 0 artinya tidak")}</Say>
    </>
  );
  return (
    <>
      {[0, 5, 10].map((v) => <g key={v}><path d={`M48 ${y(v)}H388`} stroke={HAIR} /><T x={40} y={y(v) + 5} anchor="end">{v}</T></g>)}<T x={12} y={34} anchor="start">{say(lang, "price, thousand rupiah", "harga, ribu rupiah")}</T>
      {fruits.map((f, i) => <g key={f.en}><rect x={84 + i * 104} y={y(f.price)} width="56" height={220 - y(f.price)} rx="6" fill={B} /><T x={112 + i * 104} y={211} bold fill="#fff" size={18}>{f.price}</T><T x={112 + i * 104} y={244} bold fill={INK} size={17}>{f[lang]}</T>{step === 2 && <T x={112 + i * 104} y={262}>{i + 1}</T>}</g>)}
      <g opacity={ys[3]}><path d={`M72 ${y(numbered[0]) + 5}L360 ${y(numbered[2]) - 5}`} stroke={A} strokeWidth="4" /></g>
      {(step === 2 || step === 4) && fruits.map((f, i) => <circle key={f.en} cx={112 + i * 104} cy={y(ys[i])} r="8" fill={A} stroke="#fff" strokeWidth="2" />)}
      {step === 2 && <T x={226} y={y(numbered[1]) - 16} anchor="end" bold fill={INK} size={17}>{fixed(numbered[1], 1, lang)}</T>}
      <Say>{step === 0 ? say(lang, "three fruits, three prices", "tiga buah, tiga harga") : step === 2 ? say(lang, "the line misses every price", "garisnya meleset di semua harga") : say(lang, "own weight, right price", "bobot sendiri, harga tepat")}</Say>
    </>
  );
}

function Stalls({ step, lang }: Props) {
  const extra = step >= 2 ? EXTRA : 0, r = [rating(oldStall, extra), step === 4 ? withoutYou : rating(newStall, extra)], tall = useGlide(step ? [step === 2 ? 0 : r[0] * 150, step === 2 ? 0 : r[1] * 150] : [0, 0]);
  const crowd = (cx: number, s: typeof oldStall, you: boolean) => (
    <>
      {Array.from({ length: s.all }, (_, i) => { const x = cx + (s.all === 1 ? 0 : -76 + (i % 10) * 17), y = 58 + Math.floor(i / 10) * 17; return i < s.liked ? <circle key={i} cx={x} cy={y} r={s.all === 1 ? 9 : 6.5} fill={A} opacity={you && step === 4 ? 0.25 : 1} /> : <circle key={i} cx={x} cy={y} r="5.5" fill="#fff" stroke={A} strokeWidth="2" />; })}
      {extra > 0 && Array.from({ length: EXTRA }, (_, i) => <circle key={`e${i}`} cx={cx - 76 + i * 17} cy={130} r="6" fill={i < EXTRA * STREET ? B : "#fff"} stroke={B} strokeWidth="2" />)}
    </>
  );
  return (
    <>
      <T x={110} y={28} bold fill={INK} size={18}>{say(lang, "Old stall", "Warung lama")}</T><T x={300} y={28} bold fill={INK} size={18}>{say(lang, "New stall", "Warung baru")}</T>
      {crowd(110, oldStall, false)}{crowd(300, newStall, true)}{step === 4 && <T x={318} y={64} anchor="start" bold fill={INK} size={16}>{say(lang, "you", "kamu")}</T>}
      {step >= 1 && step !== 2 && [110, 300].map((cx, i) => <g key={cx}><rect x={cx - 76} y="164" width="152" height="24" rx="6" fill={HAIR} opacity="0.7" /><rect x={cx - 76} y="164" width={tall[i] * 1.0133} height="24" rx="6" fill={A} /><T x={cx} y={222} bold fill={INK} size={24}>{pct(r[i])}</T></g>)}
      {step === 0 && [[110, oldStall], [300, newStall]].map(([cx, s], i) => <T key={i} x={cx as number} y={190} bold fill={INK} size={18}>{say(lang, `${(s as typeof oldStall).liked} of ${(s as typeof oldStall).all}`, `${(s as typeof oldStall).liked} dari ${(s as typeof oldStall).all}`)}</T>)}
      <Say y={276}>{step === 0 ? say(lang, "full dot: liked it", "titik penuh: suka") : step === 1 ? say(lang, "one visitor beats thirty?", "satu mengalahkan tiga puluh?") : step === 2 ? say(lang, `ten imaginary visitors, ${STREET * EXTRA} of them happy`, `sepuluh khayalan, ${STREET * EXTRA} di antaranya puas`) : step === 3 ? say(lang, "the old stall leads now", "sekarang warung lama unggul") : say(lang, "your own answer is out", "jawabanmu sendiri dikeluarkan")}</Say>
    </>
  );
}

function Laps({ step, lang }: Props) {
  const own = step >= 3, x = (v: number) => 60 + ((v - 44) / 32) * 316, xo = (v: number) => 200 + v * 15;
  const spots = useGlide(runners.flatMap((r) => [...r.laps, r.today].map((s) => (own ? xo(s - usual(r)) : x(s)))));
  return (
    <>
      {own && <><path d="M200 40V226" stroke={INK} strokeWidth="3" /><T x={200} y={30} bold fill={INK} size={16}>{say(lang, "usual", "biasanya")}</T></>}
      {runners.map((r, k) => {
        const y = 92 + k * 90, now = spots[k * 6 + 5], diff = against(r);
        return (
          <g key={r.name}><T x={14} y={y - 30} anchor="start" bold fill={INK} size={18}>{r.name}</T><path d={`M20 ${y}H388`} stroke={HAIR} strokeWidth="3" />
            {step >= 1 && r.laps.map((_, i) => <circle key={i} cx={spots[k * 6 + i]} cy={y} r="7" fill={B} opacity={step >= 3 ? 0.4 : 0.75} />)}
            {step === 2 && <><path d={`M${x(usual(r))} ${y - 20}v40`} stroke={INK} strokeWidth="4" /><T x={x(usual(r))} y={y - 27} bold fill={INK} size={18}>{usual(r)}</T></>}
            {own && <path d={`M200 ${y}H${now}`} stroke={A} strokeWidth="6" />}<circle cx={now} cy={y} r="10" fill={A} stroke="#fff" strokeWidth="2" />
            <T x={now} y={y + 31} bold fill={INK} size={18}>{own ? (step === 4 ? (diff > 0 ? say(lang, "slower than usual", "lebih lambat") : say(lang, "great day", "hari hebat")) : `${diff > 0 ? "+" : "−"}${Math.abs(diff)}`) : r.today}</T>
          </g>
        );
      })}
      {!own && [50, 60, 70].map((v) => <T key={v} x={x(v)} y={250}>{`${v}`}</T>)}{own && <><T x={62} y={250}>{say(lang, "faster", "lebih cepat")}</T><T x={336} y={250}>{say(lang, "slower", "lebih lambat")}</T></>}
      <Say>{step === 0 ? say(lang, "today, in seconds", "hari ini, dalam detik") : step === 1 ? say(lang, "and the five days before", "dan lima hari sebelumnya") : step === 2 ? say(lang, "each runner's own usual", "kebiasaan tiap pelari") : say(lang, "today against the usual", "hari ini dibanding biasanya")}</Say>
    </>
  );
}

const hours = Array.from({ length: 24 }, (_, i) => i);
function Hours({ step, lang }: Props) {
  const round = step >= 2, spots = useGlide(hours.flatMap((h) => { const [r, u] = onCircle(h); return round ? [200 + r * 100, 144 - u * 100] : [28 + h * 15, 150]; })), at = (h: number) => [spots[h * 2], spots[h * 2 + 1]];
  if (step === 4) return (
    <>
      <rect x="24" y="52" width="112" height="126" rx="12" fill="#fff" stroke={INK} strokeWidth="2.5" /><path d="M24 64q0-12 12-12h88q12 0 12 12v20H24Z" fill={A} /><T x={80} y={75} bold fill="#fff" size={16}>{say(lang, "August", "Agustus")}</T><T x={80} y={146} bold fill={INK} size={50}>17</T>
      <path d="M144 115h22m-8-8 8 8-8 8" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[say(lang, "weekday", "hari"), say(lang, "Monday", "Senin")], [say(lang, "weekend", "akhir pekan"), say(lang, "no", "tidak")], [say(lang, "holiday", "libur"), say(lang, "yes", "ya")], [say(lang, "month", "bulan"), "8"]].map(([k, v], i) => <g key={k}><rect x="178" y={36 + i * 42} width="206" height="36" rx="7" fill="#fff" stroke={EDGE} strokeWidth="1.5" /><T x={190} y={60 + i * 42} anchor="start" size={16}>{k}</T><T x={372} y={60 + i * 42} anchor="end" bold fill={INK} size={17}>{v}</T></g>)}
      <Say>{say(lang, "one date, four columns", "satu tanggal, empat kolom")}</Say>
    </>
  );
  const [ax, ay] = at(23), [bx] = at(0);
  return (
    <>
      <path d={hours.map((h) => `${h ? "L" : "M"}${at(h)[0].toFixed(1)} ${at(h)[1].toFixed(1)}`).join("") + (round ? "Z" : "")} fill="none" stroke={EDGE} strokeWidth="3" strokeLinejoin="round" />
      {step === 1 && <><path d={`M${bx} 124Q200 40 ${ax} 124`} fill="none" stroke={INK} strokeWidth="3" strokeDasharray="7 5" /><T x={200} y={66} bold fill={INK} size={18}>{say(lang, "23 steps", "23 langkah")}</T></>}
      {step === 3 && <><path d={`M200 144V${ay}M200 ${ay}H${ax}`} stroke={INK} strokeWidth="4" fill="none" /><circle cx="200" cy="144" r="4" fill={INK} /></>}
      {hours.map((h) => { const [x, y] = at(h), key = h === 0 || h === 23, [r, u] = onCircle(h); return <g key={h}><circle cx={x} cy={y} r={key ? 10 : 5} fill={key ? A : B} stroke="#fff" strokeWidth="1.5" />{(key || h % 6 === 0) && <T x={round ? x + r * 26 + (h === 0 ? 8 : 0) : x} y={round ? y - u * 20 + 5 : 186} bold={key} fill={INK} size={key ? 18 : 15}>{h}</T>}</g>; })}
      {step === 3 && <><T x={232} y={132} anchor="start" bold fill={INK}>{say(lang, "up", "ke atas")}</T><T x={232} y={152} anchor="start" bold fill={INK}>{fixed(onCircle(23)[1], 2, lang)}</T><T x={14} y={42} anchor="start" bold fill={INK}>{say(lang, "right", "ke kanan")}</T><T x={14} y={62} anchor="start" bold fill={INK}>{fixed(onCircle(23)[0], 2, lang).replace("-", "−")}</T></>}
      <Say>{step === 0 ? say(lang, "hours on a ruler", "jam di penggaris") : step === 1 ? say(lang, "really only one hour", "sebenarnya hanya satu jam") : step === 2 ? say(lang, "now they are neighbours", "sekarang bertetangga") : say(lang, "23:00 becomes two numbers", "23.00 menjadi dua angka")}</Say>
    </>
  );
}

function Signs({ step, lang }: Props) {
  if (step === 4) return (
    <>
      {[[say(lang, "Choose here", "Pilih di sini"), A, 4], [say(lang, "Check here", "Cek di sini"), B, 2]].map(([name, color, rows], k) => <g key={k}><T x={104 + k * 192} y={44} bold fill={INK} size={18}>{name}</T>{Array.from({ length: rows as number }, (_, r) => Array.from({ length: 4 }, (_, c) => <rect key={`${r}${c}`} x={36 + k * 192 + c * 35} y={60 + r * 42} width="30" height="36" rx="5" fill={color as string} opacity={c === 1 ? 1 : 0.28} />))}</g>)}
      <path d="M200 30V240" stroke={INK} strokeWidth="3" /><Say>{say(lang, "a chosen column, tested on new rows", "kolom terpilih, diuji di baris baru")}</Say>
    </>
  );
  if (step === 3) return (
    <>
      {[say(lang, "First 6 matches", "6 laga pertama"), say(lang, "Next 6 matches", "6 laga berikutnya")].map((name, k) => <g key={name}><T x={110 + k * 180} y={44} bold fill={INK} size={17}>{name}</T>{perfect.map((b, i) => { const right = k ? b.next : b.first; return <g key={i}>{Array.from({ length: MATCHES }, (_, m) => <circle key={m} cx={48 + k * 180 + m * 25} cy={96 + i * 62} r="10" fill={m < right ? (k ? B : A) : "#fff"} stroke={m < right ? (k ? B : A) : EDGE} strokeWidth="2" />)}</g>; })}<T x={110 + k * 180} y={222} bold fill={INK} size={24}>{perfect.reduce((s, b) => s + (k ? b.next : b.first), 0)} / {perfect.length * MATCHES}</T></g>)}
      <Say>{say(lang, "the luck did not last", "keberuntungannya tidak bertahan")}</Say>
    </>
  );
  return (
    <>
      {beliefs.map((b, i) => { const x = 56 + (i % 10) * 29, y = 10 + Math.floor(i / 10) * 25.5, star = step === 2 && b.first === MATCHES; return <g key={i} opacity={step === 2 && !star ? 0.3 : 1}><rect x={x} y={y} width="25" height="22" rx="5" fill={step === 0 ? HAIR : A} opacity={step === 0 || star ? 1 : 0.06 + (b.first / MATCHES) * 0.4} />{step > 0 && <T x={x + 12.5} y={y + 16.5} bold={star} fill={star ? "#fff" : INK}>{b.first}</T>}</g>; })}
      <Say>{step === 0 ? say(lang, "100 signs that know nothing", "100 tanda yang tidak tahu apa-apa") : step === 1 ? say(lang, "right in how many of 6?", "tepat berapa dari 6?") : say(lang, `${perfect.length} look like magic`, `${perfect.length} tampak seperti sihir`)}</Say>
    </>
  );
}

function Eggs({ step, lang }: Props) {
  const lined = step === 4, order = lined ? [...aside, ...Array.from({ length: EGGS }, (_, i) => i).filter((i) => !aside.includes(i))] : [];
  const spots = useGlide(Array.from({ length: EGGS }, (_, i) => { const at = lined ? order.indexOf(i) : i; return [40 + (at % 20) * 17, lined ? 78 + Math.floor(at / 20) * 30 : 34 + Math.floor(at / 20) * 38]; }).flat());
  return (
    <>
      {Array.from({ length: EGGS }, (_, i) => {
        const x = spots[i * 2], y = spots[i * 2 + 1], bad = badEggs.includes(i), out = step >= 3 && aside.includes(i);
        return <g key={i} opacity={step === 2 && !bad ? 0.3 : 1}>{out && !lined && <rect x={x - 9} y={y - 14} width="18" height="28" rx="5" fill="none" stroke={INK} strokeWidth="2.5" />}<ellipse cx={x} cy={y} rx="6.5" ry="9" fill={bad ? "#fff" : B} opacity={bad ? 1 : 0.55} stroke={bad ? A : "none"} strokeWidth="2" />{bad && <No x={x} y={y} r={3.5} stroke={A} />}</g>;
      })}
      {lined && <><path d={`M${40 + 7.5 * 17} 56V100`} stroke={INK} strokeWidth="4" /><T x={34} y={48} anchor="start" bold fill={INK} size={16}>{say(lang, "check these", "periksa ini")}</T><T x={380} y={48} anchor="end" size={16}>{say(lang, "less likely to be bad", "makin kecil peluang busuk")}</T></>}
      <T x={200} y={252} size={16}>{step === 1 || step === 2 ? say(lang, "the lazy helper: all good", "penolong malas: semua bagus") : step === 3 ? say(lang, `the careful helper: ${EGGS - wronglyAside} of ${EGGS} right`, `penolong teliti: ${EGGS - wronglyAside} dari ${EGGS} benar`) : ""}</T>
      <Say>{step === 0 ? say(lang, `${EGGS} eggs, ${badEggs.length} of them bad`, `${EGGS} telur, ${badEggs.length} di antaranya busuk`) : step === 1 ? say(lang, `${EGGS - badEggs.length} of ${EGGS} right`, `${EGGS - badEggs.length} dari ${EGGS} benar`) : step === 2 ? say(lang, `bad eggs found: 0 of ${badEggs.length}`, `telur busuk ditemukan: 0 dari ${badEggs.length}`) : step === 3 ? say(lang, `bad eggs found: ${badEggs.length} of ${badEggs.length}`, `telur busuk ditemukan: ${badEggs.length} dari ${badEggs.length}`) : say(lang, "you choose where the line is", "kamu yang memilih batasnya")}</Say>
    </>
  );
}

const pictures: Pictures = { "missing-values": Forms, outliers: Heights, duplicates: Cards, scaling: Family, encoding: Fruits, "target-encoding": Stalls, "group-statistics": Laps, dates: Hours, "feature-selection": Signs, "class-imbalance": Eggs };
export default function Features({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
