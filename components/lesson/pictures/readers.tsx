"use client";

import { fixed, type Lang } from "@/lib/i18n";
import { codes, FAR, fade, found, judged, long, memory, practice, READ, review, thin, torn } from "@/lib/sim/see-text";
import { A, Arrow, B, Box, C, EDGE, Grid, HAIR, INK, No, Say, say, SOFT, T, Tick, useGlide, type Pictures, type Props } from "./kit";

const pc = (v: number, lang: Lang) => `${fixed(v * 100, 0, lang)}%`;
const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
/** Words set in lines, each with its own box, so that single words can be marked. */
const wide = (w: string, s = 16) => w.length * s * 0.56 + 14;
function flow(words: string[], y: number, room = 372, high = 44, s = 16) {
  const rows: number[][] = [[]]; let used = 0;
  words.forEach((w, i) => { const n = wide(w, s) + 5; if (used + n > room && rows.at(-1)!.length) { rows.push([]); used = 0; } rows.at(-1)!.push(i); used += n; });
  return rows.flatMap((r, k) => { let x = 200 - (r.reduce((t, i) => t + wide(words[i], s) + 5, 0) - 5) / 2; return r.map((i) => { const at = { i, x, y: y + k * high, w: wide(words[i], s) }; x += at.w + 5; return at; }); }).sort((a, b) => a.i - b.i);
}

function Memory({ step, lang }: Props) {
  const upto = [2, 4, 8, 8, 8][step], at = useGlide([14 + upto * 41.5 + 18]);
  if (step === 4) { const x = (i: number) => 58 + i * 60, y = (v: number) => 226 - (v - 0.4) * 320; return (
    <>
      <path d="M46 226H382M46 226V30" stroke={SOFT} strokeWidth="2" fill="none" />{FAR.map((d, i) => <T key={d} x={x(i)} y={246}>{d}</T>)}<path d={line(memory.map((m, i) => [x(i), y(m.plain)]))} fill="none" stroke={B} strokeWidth="4" strokeDasharray="9 6" /><path d={line(memory.map((m, i) => [x(i), y(m.gates)]))} fill="none" stroke={A} strokeWidth="4" />
      <T x={378} y={y(1) - 9} anchor="end" bold fill={INK}>{say(lang, "with a gate: 100%", "dengan gate: 100%")}</T><T x={58} y={214} anchor="start" bold fill={INK}>{say(lang, "without: a coin toss", "tanpa: seperti koin")}</T><Say y={280}>{say(lang, "words after the clue", "kata setelah petunjuk")}</Say>
    </>
  ); }
  const v = step === 3 ? fade.gates : fade.plain, x = (i: number) => 14 + i * 41.5, first = say(lang, "milk", "susu");
  return (
    <>
      {v.map((left, i) => <g key={i} opacity={i > upto ? 0.35 : 1}><rect x={x(i)} y="30" width="38" height="38" rx="6" fill={i ? "#fff" : A} stroke={i ? EDGE : A} strokeWidth="2" />{i ? <path d={`M${x(i) + 9} 49h20`} stroke={SOFT} strokeWidth="3" /> : <T x={x(0) + 19} y={54} fill="#fff" bold size={15}>{first}</T>}{i <= upto && step > 0 && <><rect x={x(i)} y="112" width="38" height="116" rx="4" fill="#fff" stroke={HAIR} strokeWidth="2" /><rect x={x(i)} y={228 - left * 116} width="38" height={left * 116} rx="4" fill={A} /></>}</g>)}
      <path d={`M${at[0]} 74l-8 13h16Z`} fill={INK} />
      {step === 0 ? <><rect x="120" y="130" width="160" height="88" rx="14" fill="#fff" stroke={INK} strokeWidth="3" /><T x={200} y={162}>{say(lang, "memory", "ingatan")}</T><rect x="136" y="178" width="128" height="22" rx="4" fill={B} /><rect x="136" y="178" width={128 * fade.plain[2] * 2.2} height="22" rx="4" fill={A} /></> : <><T x={14} y={104} anchor="start">{say(lang, "how much of it is left", "berapa yang tersisa")}</T>{step > 1 && <T x={x(8) + 38} y={250} anchor="end" bold fill={INK} size={17}>{pc(v[8], lang)}</T>}</>}
      <Say>{[say(lang, "one word at a time, one memory", "satu kata tiap kali, satu ingatan"), say(lang, "every new word takes some room", "tiap kata baru mengambil tempat"), say(lang, "after eight words it is gone", "setelah delapan kata, hilang"), say(lang, "the gate keeps chatter out", "gate menahan obrolan di luar")][step]}</Say>
    </>
  );
}

function Hole({ step, lang }: Props) {
  if (step === 3) return (
    <>
      {Array.from({ length: 21 }, (_, i) => { const x = 30 + (i % 7) * 50, y = 22 + Math.floor(i / 7) * 76; return <g key={i}><rect x={x} y={y} width="40" height="62" rx="4" fill="#fff" stroke={EDGE} strokeWidth="2" />{[14, 25, 36, 47].map((d, k) => <path key={d} d={`M${x + 7} ${y + d}h26`} stroke={(i * 3 + k) % 4 === 0 ? A : HAIR} strokeWidth={(i * 3 + k) % 4 === 0 ? 6 : 4} />)}</g>; })}
      <Say>{say(lang, "every text holds its own answers", "tiap teks memuat jawabannya sendiri")}</Say>
    </>
  );
  if (step === 4) return (
    <>
      <Box x={90} y={134} w={220} h={86} fill={A} ink="#fff" size={18}>{say(lang, "knows language", "paham bahasa")}</Box><Box x={120} y={64} w={160} h={48} fill="#fff" size={16}>{say(lang, "your question", "pertanyaanmu")}</Box><Arrow from={[200, 134]} to={[200, 114]} /><Arrow from={[200, 64]} to={[200, 42]} /><T x={200} y={32} bold fill={INK} size={18}>{say(lang, "happy or not?", "senang atau tidak?")}</T><T x={200} y={244}>{say(lang, "learned from millions of texts", "dari jutaan teks")}</T><T x={296} y={92} anchor="start">{say(lang, "few rows", "sedikit baris")}</T>
      <Say y={276}>{say(lang, "then a little training of your own", "lalu sedikit latihan sendiri")}</Say>
    </>
  );
  const hide = step === 2 ? 1 : 3, list = (step === 2 ? torn.open : torn.sure).slice(0, 3), at = flow(torn.words, 34);
  return (
    <>
      {at.map(({ i, x, y, w }) => { const gone = i === hide; return <g key={i}><rect x={x} y={y} width={w} height="36" rx="6" fill={gone ? INK : "#fff"} stroke={gone ? INK : EDGE} strokeWidth="2" /><T x={x + w / 2} y={y + 24} fill={gone ? "#fff" : INK} bold={gone} size={16}>{gone ? "?" : torn.words[i]}</T></g>; })}
      {step === 0 ? <><Arrow from={[90, 116]} to={[at[3].x - 4, 80]} stroke={SOFT} /><Arrow from={[348, 116]} to={[at[3].x + at[3].w + 6, 80]} stroke={SOFT} /><T x={84} y={138}>{say(lang, "from the left", "dari kiri")}</T><T x={320} y={138}>{say(lang, "from the right", "dari kanan")}</T></> : list.map(([w, p], i) => { const y = 112 + i * 46; return <g key={w}><T x={128} y={y + 20} anchor="end" bold={!i} fill={INK} size={17}>{w}</T><rect x="140" y={y} width="180" height="28" rx="4" fill="#fff" stroke={HAIR} strokeWidth="2" /><rect x="140" y={y} width={Math.max(2, p * 180)} height="28" rx="4" fill={A} /><T x={332} y={y + 20} anchor="start" bold fill={INK} size={17}>{pc(p, lang)}</T></g>; })}
      <Say>{[say(lang, "one word is covered", "satu kata ditutup"), say(lang, "only one word fits", "hanya satu kata cocok"), say(lang, "many words fit", "banyak kata cocok")][step]}</Say>
    </>
  );
}

const LINES = { en: ["the cat has soft fur", "we eat rice from a plate", "the bus is late again", "my dog drinks some water"], id: ["kucing punya bulu lembut", "kami makan nasi dari piring", "bus itu terlambat lagi", "anjing saya minum air"] };
function Gaps({ step, lang }: Props) {
  if (step === 3) { const x = (i: number) => 60 + i * 74, y = (v: number) => 226 - v * 240, p = practice[lang]; return (
    <>
      <path d="M46 226H382M46 226V26" stroke={SOFT} strokeWidth="2" fill="none" />{READ.map((n, i) => <T key={n} x={x(i)} y={246}>{fixed(n, 0, lang)}</T>)}<path d={line(p.map((m, i) => [x(i), y(m.same)]))} fill="none" stroke={B} strokeWidth="4" strokeDasharray="9 6" /><path d={line(p.map((m, i) => [x(i), y(m.fresh)]))} fill="none" stroke={A} strokeWidth="4" />
      <T x={x(2)} y={y(p[2].fresh) - 12} bold fill={INK} size={17}>{pc(p[2].fresh, lang)}</T><T x={x(2) + 10} y={y(p[2].same) + 22} anchor="start" bold fill={INK} size={17}>{pc(p[2].same, lang)}</T><T x={56} y={40} anchor="start">{say(lang, "gaps filled right", "lubang terisi benar")}</T><Say y={280}>{say(lang, "sentences it has read", "kalimat yang dibaca")}</Say>
    </>
  ); }
  if (step === 4) return (
    <>
      <rect x="66" y="196" width="44" height="22" fill={B} /><T x={88} y={244} bold fill={INK}>BERT</T>{Array.from({ length: 10 }, (_, i) => <rect key={i} x="178" y={196 - i * 18.6} width="44" height="16" fill={A} />)}<T x={200} y={244} bold fill={INK}>RoBERTa</T>
      {["Indonesia", "English", "Kiswahili", "Español", "Tiếng Việt", "Türkçe"].map((n, i) => <Box key={n} x={268} y={28 + i * 32} w={112} h={27} size={15}>{n}</Box>)}<T x={324} y={244} bold fill={INK}>XLM-R</T><Say y={280}>{say(lang, "same build, far more reading", "bangunan sama, bacaan jauh lebih banyak")}</Say>
    </>
  );
  return (
    <>
      {LINES[lang].map((s, r) => { const words = s.split(" "); return flow(words, 22 + r * 58, 400, 0, 15).map(({ i, x, y, w }) => { const now = i === (r * 2 + 1) % words.length, was = step === 2; return <g key={`${r}${i}`}><rect x={x} y={y} width={w} height="34" rx="5" fill={now || was ? A : "#fff"} fillOpacity={was && !now ? 0.16 : 1} stroke={now || was ? A : EDGE} strokeWidth="2" /><T x={x + w / 2} y={y + 23} fill={now ? "#fff" : INK} size={15} bold={now}>{now ? "?" : words[i]}</T></g>; }); })}
      {step === 1 && [0, 1, 2, 3].map((r) => <g key={r}><rect x="6" y={26 + r * 58} width="46" height="26" rx="13" fill={INK} /><T x={29} y={44 + r * 58} fill="#fff" bold>3×</T></g>)}
      <Say>{[say(lang, "one gap in each sentence", "satu lubang di tiap kalimat"), say(lang, "the same gaps teach only once", "lubang yang sama mengajar sekali"), say(lang, "in time every word was a gap", "lama-lama semua kata pernah jadi lubang")][step]}</Say>
    </>
  );
}

const SCATTER = [[96, 74], [150, 44], [250, 62], [330, 48], [92, 122], [196, 106], [296, 118], [72, 176], [170, 166], [262, 176], [334, 162]];
function Places({ step, lang }: Props) {
  const s = review[lang], likes = lang === "en" ? ["good", "great"] : ["bagus", "hebat"], hates = lang === "en" ? ["bad", "awful"] : ["buruk", "payah"], tone = (w: string) => (likes.includes(w) ? A : hates.includes(w) ? B : w === "not" || w === "tidak" ? C : "");
  const shown = step === 4 ? s.words.map((w, i) => (i === s.at ? say(lang, "train", "keretanya") : w)) : s.words, at = flow(shown, step === 1 ? 0 : 52, 376, 76);
  const pull = step === 3 ? s.words.map((_, i) => i).filter((i) => i > s.at && tone(s.words[i])) : [];
  return (
    <>
      {step === 1 && <path d="M40 26Q200 8 360 26L382 214Q200 246 18 214Z" fill="#efe3c8" stroke={EDGE} strokeWidth="2" />}
      {at.map(({ i, x, y, w }) => { const p = step === 1 ? { x: SCATTER[i][0] - w / 2, y: SCATTER[i][1] - 12 } : { x, y }, t = tone(shown[i]), main = i === s.at && step !== 1, bad = step === 4 && i === s.at; return <g key={i}><rect x={p.x} y={p.y} width={w} height="34" rx="6" fill={t || (main && !bad ? INK : "#fff")} stroke={bad ? INK : t || (main ? INK : EDGE)} strokeWidth={bad ? 3.5 : 2} strokeDasharray={bad ? "6 4" : undefined} opacity={step === 3 && i < s.at - 1 ? 0.35 : 1} /><T x={p.x + w / 2} y={p.y + 23} size={16} bold={!!t || main} fill={t || (main && !bad) ? "#fff" : INK}>{shown[i]}</T>{(step === 2 || step === 3) && <T x={p.x + w / 2} y={p.y + 53} bold={pull.includes(i)} fill={INK} size={16}>{i === s.at ? "0" : i < s.at ? `−${s.at - i}` : `+${i - s.at}`}</T>}{step === 4 && (bad ? <No x={p.x + w / 2} y={p.y + 48} r={5} /> : <Tick x={p.x + w / 2} y={p.y + 48} r={4} />)}</g>; })}
      {step === 0 && <T x={200} y={222} size={17} fill={INK}>{say(lang, "Is the food good?", "Apakah makanannya enak?")}</T>}
      <Say>{[say(lang, "two opinions, one question", "dua pendapat, satu pertanyaan"), say(lang, `all in one bag: ${pc(judged.bag, lang)} right`, `semua di satu tas: ${pc(judged.bag, lang)} benar`), say(lang, "each word wears its distance", "tiap kata memakai jaraknya"), say(lang, `what and where: ${pc(judged.placed, lang)} right`, `apa dan di mana: ${pc(judged.placed, lang)} benar`), say(lang, "find the swapped word", "temukan kata yang ditukar")][step]}</Say>
    </>
  );
}

const Star = ({ x, y, r = 11 }: { x: number; y: number; r?: number }) => <path d={Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return `${i ? "L" : "M"}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join("") + "Z"} fill="#f3d27a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />;
function Letter({ step, lang }: Props) {
  const looks = step < 2 ? long.slot.looks : step === 2 ? long.all.looks : long.near.looks, size = useGlide([Math.sqrt(looks / long.all.looks) * 128]);
  if (step === 4) return (
    <>
      {[[say(lang, "comment", "komentar"), 60], [say(lang, "news story", "berita"), 700], [say(lang, "long letter", "surat panjang"), 2048], [say(lang, "report", "laporan"), 6000]].map(([n, v], i) => <g key={n}><T x={128} y={50 + i * 44} anchor="end">{n}</T><rect x="138" y={32 + i * 44} width={Math.max(3, (+v / 8192) * 240)} height="26" rx="4" fill={A} /></g>)}
      <path d={`M${138 + (512 / 8192) * 240} 20V204`} stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" /><T x={138 + (512 / 8192) * 240} y={222} bold fill={INK}>512</T><path d="M378 20V204" stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" /><T x={378} y={222} bold fill={INK} anchor="end">{say(lang, "8,192", "8.192")}</T><T x={200} y={250}>{say(lang, "example lengths", "contoh panjang")}</T>
      <Say y={280}>{say(lang, "how long are your texts?", "seberapa panjang teksmu?")}</Say>
    </>
  );
  return (
    <>
      {[0, 1, 2, 3].map((p) => { const cut = step === 1 && p > 0; return <g key={p} opacity={cut ? 0.4 : 1}><rect x={18 + p * 92} y="18" width="84" height={step < 2 ? 178 : 82} rx="5" fill="#fff" stroke={cut ? EDGE : INK} strokeWidth="2" strokeDasharray={cut ? "5 4" : undefined} />{Array.from({ length: step < 2 ? 9 : 4 }, (_, i) => <path key={i} d={`M${28 + p * 92} ${36 + i * 17}h${64 - ((i * 7 + p * 5) % 4) * 9}`} stroke={cut ? HAIR : step && !cut ? A : EDGE} strokeWidth="4" />)}{p === 3 && <Star x={18 + 3 * 92 + 60} y={step < 2 ? 150 : 74} />}</g>; })}
      {step === 1 && <path d="M106 8V208" stroke={INK} strokeWidth="4" />}
      {step < 2 ? <T x={200} y={228} bold={step === 1} fill={INK} size={17}>{step ? say(lang, "512 pieces, then the cut", "512 potongan, lalu dipotong") : say(lang, "2,048 pieces", "2.048 potongan")}</T> : <><rect x="46" y="118" width="128" height="128" fill="#fff" stroke={HAIR} strokeWidth="2" /><rect x="46" y={246 - size[0]} width={size[0]} height={size[0]} fill={A} /><T x={196} y={160} anchor="start">{say(lang, "looks", "lirikan")}</T><T x={196} y={190} anchor="start" bold fill={INK} size={24}>{`${fixed(looks / 1e6, 0, lang)} ${say(lang, "million", "juta")}`}</T><T x={196} y={216} anchor="start">{say(lang, `room for 512: ${fixed(long.slot.looks / 1e6, 0, lang)}`, `tempat 512: ${fixed(long.slot.looks / 1e6, 0, lang)}`)}</T></>}
      <Say y={280}>{[say(lang, "the star can be anywhere", "bintangnya bisa di mana saja"), say(lang, `seen only ${pc(long.slot.found, lang)} of the time`, `hanya terlihat ${pc(long.slot.found, lang)} dari waktu`), say(lang, "all look at all: expensive", "semua melihat semua: mahal"), say(lang, "mostly nearby, sometimes all", "kebanyakan dekat, kadang semua")][step]}</Say>
    </>
  );
}

function Finder({ step, lang }: Props) {
  const f = found[lang], order = step === 1 ? f.words : f.meaning;
  if (step === 2) return (
    <>
      {codes[lang].map((r, k) => <g key={r.word}><T x={92} y={48 + k * 42 + (k ? 8 : 0)} anchor="end" bold={k < 2} fill={INK} size={16}>{r.word}</T><Grid values={r.cells} wide={10} x={104} y={28 + k * 42 + (k ? 8 : 0)} s={27} sy={30} most={1} /></g>)}
      <Say y={276}>{say(lang, "rabbit and goat look alike", "kelinci dan kambing mirip")}</Say>
    </>
  );
  if (step === 4) return (
    <>
      <rect x="14" y="40" width="120" height="170" rx="8" fill="#fff" stroke={EDGE} strokeWidth="2" />{Array.from({ length: 60 }, (_, i) => <rect key={i} x={24 + (i % 6) * 17} y={52 + Math.floor(i / 6) * 15} width="13" height="10" rx="1.5" fill={[14, 27, 33, 45].includes(i) ? A : HAIR} />)}<T x={74} y={232}>{say(lang, "all texts", "semua teks")}</T><Arrow from={[142, 125]} to={[176, 125]} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="188" y={56 + i * 38} width="68" height="28" rx="4" fill={A} opacity={[0.35, 1, 0.5, 0.7][i]} />)}<T x={222} y={232}>{say(lang, "quick: a few", "cepat: beberapa")}</T><Arrow from={[264, 125]} to={[296, 125]} />
      {[1, 0.7, 0.5, 0.35].map((o, i) => <g key={i}><rect x="308" y={56 + i * 38} width="68" height="28" rx="4" fill={A} opacity={o} /></g>)}<T x={342} y={252}>{say(lang, "careful: in order", "teliti: berurutan")}</T><Say y={284}>{say(lang, "two rounds", "dua babak")}</Say>
    </>
  );
  return (
    <>
      <rect x="24" y="16" width="352" height="40" rx="8" fill={INK} /><T x={200} y={42} fill="#fff" bold size={17}>{f.ask}</T>
      {(step === 0 ? f.docs.map((text, i) => ({ i, text, score: 0 })) : order).map((d, k) => { const top = step > 0 && k === 0; return <g key={d.i}><rect x="24" y={70 + k * 46} width="352" height="38" rx="6" fill="#fff" stroke={top ? A : EDGE} strokeWidth={top ? 3.5 : 2} /><T x={38} y={95 + k * 46} anchor="start" fill={INK} bold={top} size={16}>{d.text}</T>{step > 0 && <><rect x="262" y={82 + k * 46} width="64" height="14" rx="3" fill={HAIR} /><rect x="262" y={82 + k * 46} width={Math.max(0, d.score) * 64} height="14" rx="3" fill={A} /><T x={368} y={95 + k * 46} anchor="end">{fixed(d.score, 2, lang)}</T></>}</g>; })}
      <Say y={280}>{[say(lang, "which note belongs to it?", "catatan mana yang cocok?"), say(lang, "shared words: the wrong one", "kata yang sama: salah"), "", say(lang, "by meaning: the goat", "menurut arti: kambing")][step]}</Say>
    </>
  );
}

const top = Math.max(...thin.one.change.flat().map(Math.abs));
function Slice({ step, lang }: Props) {
  if (step === 0) { const words = lang === "en" ? ["the", "rabbit", "is", "very"] : ["kelinci", "itu", "sangat"], next: [string, number][] = lang === "en" ? [["hungry", 0.6], ["small", 0.3], ["late", 0.1]] : [["lapar", 0.6], ["kecil", 0.3], ["terlambat", 0.1]]; return (
    <>
      {flow([...words, "?"], 34).map(({ i, x, y, w }) => { const gap = i === words.length; return <g key={i}><rect x={x} y={y} width={w} height="38" rx="6" fill={gap ? INK : "#fff"} stroke={gap ? INK : EDGE} strokeWidth="2" /><T x={x + w / 2} y={y + 25} fill={gap ? "#fff" : INK} bold={gap} size={17}>{gap ? "?" : words[i]}</T></g>; })}
      {next.map(([w, p], i) => <g key={w}><T x={150} y={128 + i * 42} anchor="end" fill={INK} bold={!i} size={17}>{w}</T><rect x="162" y={110 + i * 42} width={p * 240} height="26" rx="4" fill={A} opacity={i ? 0.45 : 1} /></g>)}<T x={200} y={250}>{say(lang, "an example, not measured", "contoh, bukan hasil ukur")}</T><Say y={280}>{say(lang, "read, guess the next, repeat", "baca, tebak lanjutannya, ulangi")}</Say>
    </>
  ); }
  if (step === 4) return (
    <>
      <rect x="60" y="24" width="200" height="200" fill="#fff" stroke={INK} strokeWidth="2.5" /><T x={160} y={118} bold fill={INK} size={20}>{`${fixed(thin.big.all / 1e6, 1, lang)} ${say(lang, "million", "juta")}`}</T><T x={160} y={142}>{say(lang, "stay as they are", "tetap seperti semula")}</T><rect x="272" y="24" width="3" height="200" fill={A} /><rect x="60" y="234" width="200" height="3" fill={A} /><T x={288} y={118} anchor="start" bold fill={INK} size={20}>{thin.big.learn.toLocaleString(lang === "id" ? "id-ID" : "en-US")}</T><T x={288} y={142} anchor="start">{say(lang, "are learned", "dipelajari")}</T>
      <Say y={276}>{say(lang, `only ${fixed(thin.big.learn / thin.big.all * 100, 1, lang)}% of the numbers`, `hanya ${fixed(thin.big.learn / thin.big.all * 100, 1, lang)}% dari angkanya`)}</Say>
    </>
  );
  const s = step === 3 ? thin.three : thin.one, n = step === 3 ? 3 : 1;
  if (step === 1) return <><Grid values={thin.one.change.flat()} wide={24} x={98} y={22} s={8.5} signed most={top} /><T x={200} y={250}>{say(lang, "plum: up, teal: down", "ungu: naik, toska: turun")}</T><Say y={280}>{say(lang, `the change: ${s.all} numbers`, `perubahannya: ${s.all} angka`)}</Say></>;
  return (
    <>
      {Array.from({ length: n }, (_, i) => <g key={i}><rect x={60 + i * 13} y="56" width="10" height="168" fill={A} /><rect x="120" y={20 + i * 11 + (n === 1 ? 20 : 0)} width="168" height="8" fill={A} /></g>)}<T x={106} y={146} bold fill={INK} size={22}>×</T>
      <Grid values={s.made.flat()} wide={24} x={120} y={56} s={7} signed most={top} /><T x={304} y={112} anchor="start" bold fill={INK} size={26}>{pc(s.learned, lang)}</T><T x={304} y={134} anchor="start">{say(lang, "learned", "dipelajari")}</T><T x={304} y={176} anchor="start" bold fill={INK} size={20}>{s.weights}</T><T x={304} y={196} anchor="start">{say(lang, "numbers", "angka")}</T>
      <Say y={266}>{step === 2 ? say(lang, "one strip up, one strip across", "satu lajur tegak, satu datar") : say(lang, "three of each: nearly all of it", "masing-masing tiga: hampir semua")}</Say>
    </>
  );
}

const pictures: Pictures = { rnn: Memory, bert: Hole, roberta: Gaps, deberta: Places, modernbert: Letter, "sentence-embeddings": Finder, llm: Slice };
export default function Readers({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
