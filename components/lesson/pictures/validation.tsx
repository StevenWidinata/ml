"use client";

import { fixed } from "@/lib/i18n";
import { bestCut, byCard, byKm, cards, champion, exam, examLike, expectedBest, FAR, flips, friends, fromNeighbours, guesses, known, lastDays, newParcels, oldParcels, piles, pileSize, pileTotal, placeOf, plant, practice, randomHidden, recordings, rightOnes, someDays, throwers, wholeHidden, winnerAgain } from "@/lib/sim/see-validation";
import { A, B, Cross, Dot, EDGE, HAIR, INK, No, say, SOFT, T, Tick, useGlide, type Pictures, type Props } from "./kit";

function Piles({ step, lang }: Props) {
  const hidden = step === 2 ? [0] : step === 3 ? [1] : step === 4 ? [0, 1, 2, 3, 4] : [];
  const lift = useGlide(piles.map((_, p) => (hidden.includes(p) ? 14 : 0)));
  const total = step === 1 ? `${cards} / ${cards}` : step === 2 || step === 3 ? `${piles[step - 2]} / ${pileSize}` : step === 4 ? `${pileTotal} / ${cards}` : "";
  return (
    <>
      {piles.map((right, p) => Array.from({ length: pileSize }, (_, i) => {
        const x = 26 + p * 72, y = 34 + i * 45 - lift[p], test = hidden.includes(p);
        return (
          <g key={`${p}${i}`}>
            <rect x={x} y={y} width="58" height="38" rx="6" fill={test ? A : "#fff"} stroke={test ? A : EDGE} strokeWidth="1.5" />
            {/* A cat has pointed ears, a dog has hanging ones. */}
            <path d={(p * 3 + i) % 2 ? `M${x + 11} ${y + 14}q9-6 18 0v12q-9 6-18 0ZM${x + 11} ${y + 14}q-6 2-4 11M${x + 29} ${y + 14}q6 2 4 11` : `M${x + 10} ${y + 9}l5 5h10l5-5v15q-10 9-20 0Z`} fill="none" stroke={test ? "#fff" : SOFT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {(test || step === 1) && (step === 1 || i < right ? <Tick x={x + 44} y={y + 19} stroke={test ? "#fff" : INK} /> : <No x={x + 45} y={y + 19} stroke="#fff" />)}
          </g>
        );
      }))}
      {hidden.map((p) => <T key={p} x={55 + p * 72} y={222} bold fill={INK} size={17}>{`${piles[p]} / ${pileSize}`}</T>)}
      <T x={200} y={step === 1 ? 246 : 256} bold fill={INK} size={24}>{total}</T>
      <T x={200} y={282}>{step === 0 ? say(lang, `${cards} photo cards`, `${cards} kartu foto`) : step === 1 ? say(lang, "tested on the same cards", "diuji di kartu yang sama") : step === 4 ? say(lang, `all piles together: ${(pileTotal / cards) * 100}%`, `semua tumpukan: ${(pileTotal / cards) * 100}%`) : say(lang, "purple is the exam", "ungu adalah ujian")}</T>
    </>
  );
}

const waves = [[4, 9, 14, 9, 4], [13, 5, 13, 5, 13], [3, 6, 9, 12, 15], [14, 10, 4, 10, 14], [7, 14, 4, 14, 7]];
function Voices({ step, lang }: Props) {
  const hidden = step === 1 || step === 2 ? randomHidden : step === 4 ? wholeHidden : [];
  const [guest] = useGlide([step === 3 ? 1 : 0]);
  const row = (who: number, y: number, name: string, opacity = 1) => (
    <g key={name} opacity={opacity}>
      <T x={16} y={y + 25} anchor="start" bold fill={INK} size={16}>{name}</T>
      {Array.from({ length: recordings }, (_, j) => {
        const i = who * recordings + j, test = hidden.includes(i), x = 82 + j * 61, met = step === 2 && test;
        return (
          <g key={j}>
            <rect x={x} y={y} width="52" height="38" rx="7" fill={test || who === 4 ? A : "#fff"} stroke={met ? INK : test || who === 4 ? A : EDGE} strokeWidth={met ? 4 : 1.5} />
            {waves[who].map((h, k) => <path key={k} d={`M${x + 12 + k * 7} ${y + 19 - h}v${h * 2}`} stroke={test || who === 4 ? "#fff" : SOFT} strokeWidth="3" strokeLinecap="round" />)}
          </g>
        );
      })}
    </g>
  );
  const met = known(hidden);
  return (
    <>
      {friends.map((f, who) => row(who, 14 + who * 47, f, step === 3 ? 0.4 : 1))}
      {row(4, 210, "Wulan", guest)}
      <T x={200} y={234} bold fill={INK} size={20} opacity={step === 2 || step === 4 ? 1 : 0}>{say(lang, `${met} of ${hidden.length} hidden voices are known`, `${met} dari ${hidden.length} suara tersembunyi dikenal`)}</T>
      <T x={200} y={272}>{step === 3 ? say(lang, "a voice it has never heard", "suara yang belum pernah didengar") : hidden.length ? say(lang, "purple is the exam", "ungu adalah ujian") : say(lang, "one box is one recording", "satu kotak adalah satu rekaman")}</T>
    </>
  );
}

function Plant({ step, lang }: Props) {
  const hidden = step === 0 ? [] : step <= 2 ? someDays : lastDays, answers = step === 2 || step === 4;
  const [show] = useGlide([answers ? 1 : 0]);
  const x = (d: number) => 44 + d * 25.5, y = (cm: number) => 250 - (cm / 15) * 226;
  return (
    <>
      {[0, 5, 10, 15].map((v) => <g key={v}><path d={`M36 ${y(v)}H390`} stroke={HAIR} /><T x={30} y={y(v) + 5} anchor="end">{v}</T></g>)}
      {[1, 4, 7, 10, 14].map((d) => <T key={d} x={x(d - 1)} y={271}>{d}</T>)}
      <T x={210} y={292}>{say(lang, "Day", "Hari")}</T><T x={40} y={18} anchor="start">{say(lang, "Height in cm", "Tinggi dalam cm")}</T>
      {plant.map((cm, d) => {
        const test = hidden.includes(d), guess = test ? fromNeighbours(d, hidden) : cm;
        return (
          <g key={d}>
            <path d={`M${x(d)} 250V${y(test ? guess : cm)}`} stroke="#88a56c" strokeWidth="4" opacity={test ? 0 : 0.55} />
            {test && <path d={`M${x(d)} ${y(cm)}V${y(guess)}`} stroke={INK} strokeWidth="4" opacity={show} />}
            {!test ? <circle cx={x(d)} cy={y(cm)} r="6" fill={B} stroke="#fff" strokeWidth="1.5" /> : <><T x={x(d)} y={y(guess) - (answers ? 14 : 0)} bold fill={INK} size={19} opacity={1 - show}>?</T><g opacity={show}><Dot x={x(d)} y={y(cm)} /><circle cx={x(d)} cy={y(guess)} r="6" fill="#fff" stroke={INK} strokeWidth="3" /></g></>}
          </g>
        );
      })}
      <g opacity={show}><circle cx="58" cy="44" r="6" fill="#fff" stroke={INK} strokeWidth="3" /><T x={72} y={49} anchor="start">{say(lang, "your guess", "tebakanmu")}</T><Dot x={58} y={68} /><T x={72} y={73} anchor="start">{say(lang, "real height", "tinggi asli")}</T></g>
    </>
  );
}

function Parcels({ step, lang }: Props) {
  const list = step === 2 || step === 4 ? newParcels : oldParcels, rule = step === 0 ? null : step <= 2 ? byCard : byKm;
  const heads: [number, string][] = [[62, "km"], [146, say(lang, "Sorry card", "Kartu maaf")], [250, say(lang, "Came", "Datang")], [346, say(lang, "Rule", "Aturan")]];
  return (
    <>
      <rect x={step >= 3 ? 30 : 100} y="4" width={step >= 3 ? 64 : 92} height="256" rx="8" fill={A} opacity={rule ? 0.12 : 0} />
      {heads.map(([x, name], i) => <T key={i} x={x} y={22} bold fill={INK} opacity={i === 3 && !rule ? 0 : 1}>{name}</T>)}
      {list.map((p, i) => {
        const y = 48 + i * 22.5, right = rule && rule(p) === p.late;
        return (
          <g key={i}>
            <path d={`M16 ${y + 6}H384`} stroke={HAIR} />
            <T x={62} y={y} fill={INK} bold={step >= 3 && p.km > FAR}>{p.km}</T>
            {p.card ? <path d={`M136 ${y - 13}h20v14h-20Zl10 8 10-8`} fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" /> : <T x={146} y={y}>–</T>}
            <T x={250} y={y} fill={INK} bold={p.late}>{p.late ? say(lang, "late", "telat") : say(lang, "on time", "tepat")}</T>
            {rule && (right ? <Tick x={346} y={y - 6} /> : <><rect x="328" y={y - 16} width="36" height="21" rx="5" fill={INK} /><No x={346} y={y - 5.5} stroke="#fff" /></>)}
          </g>
        );
      })}
      <T x={200} y={290} bold fill={INK} size={19}>{rule ? say(lang, `${rightOnes(list, rule)} of ${list.length} right, ${list === oldParcels ? "old parcels" : "this morning"}`, `${rightOnes(list, rule)} dari ${list.length} benar, ${list === oldParcels ? "paket lama" : "pagi ini"}`) : say(lang, "Old parcels", "Paket lama")}</T>
    </>
  );
}

function Throws({ step, lang }: Props) {
  const [move, wobble] = useGlide([step >= 3 ? 1 : 0, step === 1 ? 1 : 0]), y = (place: number) => 24 + place * 43;
  return (
    <>
      <T x={104} y={26} bold fill={INK} size={17}>{step === 4 ? say(lang, "Public board", "Papan publik") : say(lang, "10 throws", "10 lemparan")}</T>
      <T x={306} y={26} bold fill={INK} size={17} opacity={step >= 2 ? 1 : 0}>{step === 4 ? say(lang, "Hidden part", "Bagian tersembunyi") : say(lang, "100 throws", "100 lemparan")}</T>
      {throwers.map((p, i) => {
        const from = y(placeOf("few", i)), to = y(placeOf("many", i)), first = i === 0;
        return (
          <g key={p.name}>
            <path d={`M168 ${from}L${168 + 76 * move} ${from + (to - from) * move}`} stroke={first ? A : EDGE} strokeWidth={first ? 5 : 3} strokeLinecap="round" opacity={move ? 1 : 0} />
            {/* How far one basket more or less can carry a name. */}
            <path d={`M34 ${from - 26}V${from + 26}m-6-7 6 7 6-7M28 ${from - 19}l6-7 6 7`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={wobble && i % 2 === 0 ? wobble : 0} />
            <rect x="50" y={from - 17} width="112" height="34" rx="9" fill={first ? A : "#fff"} stroke={first ? A : EDGE} strokeWidth="1.5" />
            <T x={62} y={from + 6} anchor="start" bold fill={first ? "#fff" : INK} size={17}>{p.name}</T><T x={150} y={from + 6} anchor="end" bold fill={first ? "#fff" : INK} size={17}>{p.few}</T>
            <g opacity={step >= 2 ? 1 : 0}>
              <rect x="250" y={(step === 2 ? from : to) - 17} width="112" height="34" rx="9" fill={first && step > 2 ? A : "#fff"} stroke={first && step > 2 ? A : EDGE} strokeWidth="1.5" strokeDasharray={step === 2 ? "5 5" : undefined} />
              {step > 2 ? <><T x={262} y={to + 6} anchor="start" bold fill={first ? "#fff" : INK} size={17}>{p.name}</T><T x={350} y={to + 6} anchor="end" bold fill={first ? "#fff" : INK} size={17}>{p.many}</T></> : <T x={306} y={from + 6} bold fill={INK} size={17}>?</T>}
            </g>
          </g>
        );
      })}
      <T x={200} y={286}>{step === 4 ? say(lang, "the hidden part decides", "bagian tersembunyi yang menentukan") : step >= 2 ? say(lang, "the next 100 throws decide", "100 lemparan berikutnya menentukan") : say(lang, "baskets", "bola masuk")}</T>
    </>
  );
}

function TwoPiles({ step, lang }: Props) {
  const key = step >= 2 ? "number" : "words", cut = bestCut(key), max = key === "words" ? 13 : 40;
  const x = (v: number) => 24 + (v / max) * 352, stack = (list: number[]) => list.map((v, i) => list.slice(0, i).filter((w) => w === v).length);
  const own = [stack(practice.words), stack(exam.words)];
  const spots = useGlide([...practice[key].map(x), ...exam[key].map(x), x(cut.at), step === 1 || step >= 3 ? 1 : 0]);
  const shown = spots[21];
  const like = (v: number) => step === 4 && v >= Math.min(...examLike);
  return (
    <>
      <g opacity={shown}><rect x="14" y="30" width={spots[20] - 14} height="190" fill={A} opacity="0.1" /><rect x={spots[20]} y="30" width={386 - spots[20]} height="190" fill={B} opacity="0.13" /><path d={`M${spots[20]} 30V220`} stroke={INK} strokeWidth="3" /></g>
      <T x={20} y={22} anchor="start" bold fill={INK} size={16}>{say(lang, "Practice", "Latihan")}</T><T x={20} y={148} anchor="start" bold fill={INK} size={16}>{say(lang, "Exam", "Ujian")}</T>
      {practice.words.map((_, i) => <Dot key={i} x={spots[i]} y={96 - (key === "words" ? own[0][i] * 20 : 0)} r={like(practice.number[i]) ? 11 : 7} hollow={!like(practice.number[i])} />)}
      {exam.words.map((_, i) => <Cross key={i} x={spots[10 + i]} y={194 - (key === "words" ? own[1][i] * 20 : 0)} r={7} />)}
      <path d="M14 226H386" stroke={SOFT} strokeWidth="2" />
      {(key === "words" ? [4, 8, 12] : [10, 20, 30, 40]).map((v) => <T key={v} x={x(v) - (v === 40 ? 8 : 0)} y={246}>{v}</T>)}
      <T x={200} y={266}>{key === "words" ? say(lang, "Words on the card", "Jumlah kata di kartu") : say(lang, "Biggest number on the card", "Angka terbesar di kartu")}</T>
      <T x={200} y={291} bold fill={INK} size={18} opacity={step === 1 || step === 3 ? 1 : 0}>{say(lang, `${cut.right} of 20 told apart`, `${cut.right} dari 20 terbedakan`)}</T>
      <T x={200} y={291} bold fill={INK} size={18} opacity={step === 4 ? 1 : 0}>{say(lang, "big circles count more", "lingkaran besar dihitung lebih")}</T>
    </>
  );
}

function Coins({ step, lang }: Props) {
  const crowd = [1, 8, 100].map(expectedBest), tall = useGlide(crowd.map((v) => (step === 3 ? v : 0)));
  const column = (x: number, right: number, fill: string, strong: boolean) => Array.from({ length: flips }, (_, i) => <circle key={i} cx={x} cy={222 - i * 20} r="8" fill={i < right ? fill : "#fff"} stroke={i < right ? fill : "#c9c2b4"} strokeWidth="1.5" opacity={strong ? 1 : 0.35} />);
  if (step === 3) return (
    <>
      {crowd.map((v, i) => <g key={i}><rect x={52 + i * 112} y={236 - tall[i] * 20} width="72" height={tall[i] * 20} rx="6" fill={A} /><T x={88 + i * 112} y={226 - tall[i] * 20} bold fill={INK} size={20}>{fixed(v, 0, lang)}</T><T x={88 + i * 112} y={258} bold fill={INK} size={17}>{[1, 8, 100][i]}</T></g>)}
      <path d="M30 236H370" stroke={SOFT} strokeWidth="2" /><T x={200} y={284}>{say(lang, "people guessing, and their best result", "orang menebak, dan hasil terbaiknya")}</T>
    </>
  );
  const two = step === 2 || step === 4;
  return two ? (
    <>
      <T x={130} y={20} bold fill={INK} size={17}>{step === 4 ? say(lang, "Round 1: choose", "Ronde 1: memilih") : say(lang, "First flips", "Lemparan awal")}</T><T x={290} y={20} bold fill={INK} size={17}>{step === 4 ? say(lang, "Round 2: grade", "Ronde 2: menilai") : say(lang, "New flips", "Lemparan baru")}</T>
      {column(130, guesses[champion], A, true)}{column(290, winnerAgain, B, true)}
      <T x={130} y={258} bold fill={INK} size={20}>{`${guesses[champion]} / ${flips}`}</T><T x={290} y={258} bold fill={INK} size={20}>{`${winnerAgain} / ${flips}`}</T>
      {step === 4 ? <><path d="M210 34V240" stroke={INK} strokeWidth="3" /><T x={210} y={287}>{say(lang, "different flips for each round", "lemparan berbeda untuk tiap ronde")}</T></> : <T x={210} y={287}>{say(lang, `the same pupil, number ${champion + 1}`, `murid yang sama, nomor ${champion + 1}`)}</T>}
    </>
  ) : (
    <>
      {guesses.map((g, i) => { const on = step === 0 || i === champion; return <g key={i}>{column(46 + i * 44, g, A, on)}<T x={46 + i * 44} y={252} bold={on} fill={INK} size={17} opacity={on ? 1 : 0.6}>{g}</T></g>; })}
      <T x={200} y={284}>{say(lang, `right guesses out of ${flips}, for eight pupils`, `tebakan benar dari ${flips}, untuk delapan murid`)}</T>
    </>
  );
}

const pictures: Pictures = { "k-fold": Piles, "group-folds": Voices, "time-splits": Plant, leakage: Parcels, leaderboard: Throws, "adversarial-validation": TwoPiles, "nested-validation": Coins };
export default function Validation({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
