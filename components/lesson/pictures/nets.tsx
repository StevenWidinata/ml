"use client";

import { fixed } from "@/lib/i18n";
import { bath, books, choir, deaf, few, mapFew, mapMore, more, nudges, quiz, quizScores, rareTown, solo, STAIRS, townSteps, tried, WORLDS } from "@/lib/sim/see-nets";
import { hill, inWorld, TOWNS } from "@/lib/sim/table-nets";
import { A, Arrow, B, Box, C, EDGE, Grid, HAIR, INK, Mark, Say, say, SOFT, T, useGlide, type Pictures, type Props } from "./kit";

const line = (v: number[], x: (i: number) => number, y: (v: number) => number) => v.map((q, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(q).toFixed(1)}`).join("");

const Toggle = ({ x, y, up }: { x: number; y: number; up: number }) => <g><rect x={x - 11} y={y - 17} width="22" height="34" rx="5" fill="#fff" stroke={INK} strokeWidth="2" /><rect x={x - 6} y={up ? y - 12 : y} width="12" height="12" rx="2" fill={up ? A : EDGE} /></g>;
const Bulb = ({ x, y, on }: { x: number; y: number; on: boolean }) => <g><circle cx={x} cy={y} r="13" fill={on ? "#f3d27a" : "#fff"} stroke={INK} strokeWidth="2" /><path d={`M${x - 5} ${y + 13}h10v7h-10Z`} fill={INK} />{on && <path d={`M${x - 21} ${y}h-5M${x + 21} ${y}h5M${x} ${y - 21}v-5M${x - 15} ${y - 15}l-4-4M${x + 15} ${y - 15}l4-4`} stroke={INK} strokeWidth="2" strokeLinecap="round" />}</g>;
function Stairs({ step, lang }: Props) {
  if (step === 4) { const x = (i: number) => 46 + i * 8.4, y = (v: number) => 226 - v * 260; return (
    <>
      <path d="M46 226H382M46 226V26" stroke={SOFT} strokeWidth="2" fill="none" /><path d={line(nudges.map((n) => n.off), x, y)} fill="none" stroke={A} strokeWidth="4" /><T x={56} y={34} anchor="start">{say(lang, "error", "kesalahan")}</T><T x={382} y={248} anchor="end">{say(lang, "40 nudges", "40 geseran")}</T>
      <T x={250} y={90} bold fill={INK} size={17}>{say(lang, "guess, compare, nudge", "tebak, bandingkan, geser")}</T><Say>{say(lang, "it finds the weights by itself", "ia mencari bobotnya sendiri")}</Say>
    </>
  ); }
  const heads: [string, (s: (typeof STAIRS)[number]) => number, string][] = [[say(lang, "sum", "jumlah"), (s) => s.sum, B], [say(lang, "only both", "hanya dua"), (s) => s.both, C], [say(lang, "boss", "bos"), (s) => s.out, A]];
  return (
    <>
      {STAIRS.map((s, i) => { const y = 66 + i * 50; return <g key={i}><Toggle x={34} y={y} up={s.a} /><Toggle x={64} y={y} up={s.b} />{heads.slice(0, step).map(([, f, c], k) => <g key={k}><rect x={98 + k * 74} y={y - 17} width="62" height="34" rx="6" fill={f(s) ? c : "#fff"} stroke={c} strokeWidth="2" /><T x={129 + k * 74} y={y + 7} bold fill={f(s) ? "#fff" : INK} size={19}>{f(s)}</T></g>)}<Bulb x={354} y={y - 4} on={!!s.light} /></g>; })}
      <T x={49} y={34}>{say(lang, "switches", "sakelar")}</T><T x={354} y={24}>{say(lang, "lamp", "lampu")}</T>{heads.slice(0, step).map(([h], k) => <T key={h} x={129 + k * 74} y={34} bold fill={INK}>{h}</T>)}
      <Say>{[say(lang, "exactly one up: light", "tepat satu naik: menyala"), say(lang, "adding alone gives 2 at the end", "hanya menjumlah: terakhir jadi 2"), say(lang, "a helper that waits for both", "pembantu yang menunggu keduanya"), say(lang, "sum minus twice the other", "jumlah dikurangi dua kali yang lain")][step]}</Say>
    </>
  );
}

function Towns({ step, lang }: Props) {
  const m = step <= 1 ? townSteps[0] : step === 2 ? townSteps[1] : step === 3 ? townSteps[2] : rareTown, x = (a: number) => 192 + a * 70, y = (a: number) => 118 - a * 42, places = useGlide(m.at.flatMap((e) => [x(e[0]), y(e[1])]));
  if (step === 0) return (
    <>
      <path d="M22 130H378" stroke={SOFT} strokeWidth="2" />{TOWNS.map(([n, g], i) => <g key={n}><path d={`M${36 + i * 41} 124v12`} stroke={SOFT} strokeWidth="2" /><T x={36 + i * 41} y={160} bold fill={INK} size={18}>{i + 1}</T><Mark x={36 + i * 41} y={104} g={g} r={9} /></g>)}
      {[say(lang, "sea", "pantai"), say(lang, "mountains", "gunung"), say(lang, "city", "kota besar")].map((n, g) => <T key={n} x={77 + g * 123} y={74} bold fill={INK} size={16}>{n}</T>)}
      <Say>{say(lang, "in a row: 3 and 4 look close", "berurutan: 3 dan 4 terlihat dekat")}</Say>
    </>
  );
  return (
    <>
      <rect x="14" y="12" width="372" height="246" rx="8" fill="#fff" stroke={HAIR} strokeWidth="2" />
      {TOWNS.map(([n, g], i) => { const a = places[i * 2], b = places[i * 2 + 1], lost = step === 4 && i === 7; return <g key={n}><Mark x={a} y={b} g={g} r={8} />{lost && <circle cx={a} cy={b} r="17" fill="none" stroke={INK} strokeWidth="2.5" />}{lost && <T x={a + 23} y={b + 5} anchor="start" bold fill={INK} size={16}>{n}</T>}</g>; })}
      {[say(lang, "sea", "pantai"), say(lang, "mountains", "gunung"), say(lang, "city", "kota besar")].map((n, g) => <g key={n}><Mark x={[60, 164, 292][g]} y={242} g={g} r={7} /><T x={[72, 176, 304][g]} y={247} anchor="start">{n}</T></g>)}
      <Say>{["", say(lang, "two random numbers each", "dua angka acak untuk tiap kota"), say(lang, "every mistake moves a town", "tiap kesalahan menggeser kota"), say(lang, "alike in buying, close on the map", "belanja mirip, berdekatan di peta"), say(lang, "no orders: never moved", "tanpa pesanan: tidak pernah digeser")][step]}</Say>
    </>
  );
}

const Tome = ({ x, y, s = 1, fill = A }: { x: number; y: number; s?: number; fill?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-22" y="-28" width="44" height="56" rx="4" fill={fill} /><path d="M-15-28v56" stroke="#fff" strokeWidth="2" /><path d="M-7-12h20M-7-3h20" stroke="#fff" strokeWidth="3" /></g>;
function Choir({ step, lang }: Props) {
  if (step === 1 || step === 2) return (
    <>
      {step === 1 ? Array.from({ length: 8 }, (_, i) => <Tome key={i} x={62 + (i % 4) * 92} y={58 + Math.floor(i / 4) * 80} />) : <><Tome x={200} y={82} s={1.7} />{Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={24 + i * 45} y="156" width="34" height="34" rx="3" fill="#f3d27a" stroke={C} strokeWidth="1.5" /><path d={`M${31 + i * 45} 167h${12 + (i * 5) % 9}M${31 + i * 45} 176h${20 - (i * 3) % 9}`} stroke={INK} strokeWidth="2" /></g>)}</>}
      <T x={200} y={234} bold fill={INK} size={26}>{step === 1 ? books.apart : books.shared}</T><T x={200} y={256}>{say(lang, "weights", "bobot")}</T>
      <Say>{step === 1 ? say(lang, "eight whole books", "delapan buku utuh") : say(lang, "one book, eight sticky notes", "satu buku, delapan kertas tempel")}</Say>
    </>
  );
  const c = step === 0 ? solo : choir, x = (a: number) => 200 + a * 178, y = (a: number) => 138 - a * 76, at = (i: number) => x(c.grid[i]);
  return (
    <>
      <path d={line(c.grid.map(hill), at, y)} fill="none" stroke={EDGE} strokeWidth="8" opacity="0.45" />{c.X.map((a, i) => <circle key={i} cx={x(a).toFixed(1)} cy={y(c.Y[i]).toFixed(1)} r="4.5" fill="#fff" stroke={SOFT} strokeWidth="2" />)}
      {step > 2 && c.lines.map((l, i) => <path key={i} d={line(l, at, y)} fill="none" stroke={B} strokeWidth="2" opacity={step === 4 ? 0.3 : 0.9} />)}{step !== 3 && <path d={line(c.together, at, y)} fill="none" stroke={A} strokeWidth="4.5" />}
      <Say>{step === 0 ? say(lang, `one alone: off by ${fixed(solo.all, 2, lang)}`, `sendirian: meleset ${fixed(solo.all, 2, lang)}`) : step === 3 ? say(lang, "eight slightly different curves", "delapan kurva yang sedikit beda") : say(lang, `the average: off by ${fixed(choir.all, 2, lang)}`, `rata-ratanya: meleset ${fixed(choir.all, 2, lang)}`)}</Say>
    </>
  );
}

function Bath({ step, lang }: Props) {
  const cells = (thing: string) => [["38°", say(lang, "temperature", "suhu")], [thing, say(lang, "thing", "benda")], [say(lang, "Monday", "Senin"), say(lang, "day", "hari")], [say(lang, "white", "putih"), say(lang, "colour", "warna")]];
  const tub = say(lang, "bath", "bak"), fridge = say(lang, "fridge", "kulkas"), order = [1, 0, 2, 3], X = (i: number) => 14 + order[i] * 95;
  if (step === 4) { const dots = (n: number, x: number, y: number, s: number) => Array.from({ length: n }, (_, r) => <path key={r} d={`M${x} ${y + r * s}h${n * s - s * 0.35}`} stroke={A} strokeWidth={s * 0.62} strokeDasharray={`${s * 0.65} ${s * 0.35}`} />); return <>{dots(4, 48, 88, 22)}{dots(30, 186, 32, 6.4)}<T x={88} y={204} bold fill={INK} size={20}>16</T><T x={282} y={250} bold fill={INK} size={20}>900</T><T x={88} y={226}>{say(lang, "4 columns", "4 kolom")}</T><T x={150} y={250} anchor="end">{say(lang, "30 columns", "30 kolom")}</T><Arrow from={[158, 245]} to={[182, 245]} stroke={SOFT} /><Say y={290}>{say(lang, "everybody looks at everybody", "semua melihat semua")}</Say></>; }
  const row = (thing: string, y: number, good?: boolean) => <g>{cells(thing).map(([v, name], i) => <g key={name} opacity={step === 1 && i !== 0 ? 0.35 : 1}><Box x={X(i)} y={y} w={88} h={44} size={17} fill={i === 0 ? A : "#fff"} ink={i === 0 ? "#fff" : INK}>{v}</Box><T x={X(i) + 44} y={y + 62}>{name}</T></g>)}{good !== undefined && <T x={200} y={y - 12} bold fill={good ? "#0b7a70" : "#8a5a00"} size={18}>{good ? say(lang, "good", "baik") : say(lang, "bad", "buruk")}</T>}</g>;
  if (step === 3) return <>{row(tub, 38, true)}{row(fridge, 162, false)}<Say y={284}>{say(lang, "same 38, other meaning", "38 yang sama, artinya lain")}</Say></>;
  return (
    <>
      {row(tub, 152)}
      {step === 1 && <T x={X(0) + 44} y={132} bold fill={INK} size={34}>?</T>}
      {step === 2 && [1, 2, 3].map((i) => { const a = X(0) + 44, b = X(i) + 44; return <g key={i}><path d={`M${a} 148Q${(a + b) / 2} ${148 - Math.abs(b - a) * 0.75} ${b} 148`} fill="none" stroke={A} strokeWidth={1.5 + bath.heard[i] * 14} opacity={bath.heard[i] > 0.5 ? 1 : 0.5} /><T x={i === 1 ? 84 : (a + b) / 2 + 22} y={i === 1 ? 92 : 148 - Math.abs(b - a) * 0.4 - (i === 3 ? 6 : 8)} bold fill={INK} size={17}>{`${fixed(bath.heard[i] * 100, 0, lang)}%`}</T></g>; })}
      <Say y={274}>{[say(lang, "one row, four cells", "satu baris, empat sel"), say(lang, `each alone: ${fixed(deaf.score * 100, 0, lang)}% right`, `sendiri-sendiri: ${fixed(deaf.score * 100, 0, lang)}% benar`), say(lang, "whom does 38° listen to?", "38° mendengarkan siapa?")][step]}</Say>
    </>
  );
}

const small = WORLDS.map((w) => Array.from({ length: 100 }, (_, i) => inWorld(w, -0.9 + (i % 10) / 5, 0.9 - Math.floor(i / 10) / 5) - 0.5)), top = Math.max(...tried);
function Riddles({ step, lang }: Props) {
  if (step === 1 || step === 2) return (
    <>
      {small.map((v, i) => { const x = 30 + (i % 4) * 88, y = 16 + Math.floor(i / 4) * 82, ok = tried[i] > top * 0.99; return <g key={i} opacity={step === 2 && !ok ? 0.2 : 1}><g opacity="0.55"><Grid values={v} wide={10} x={x} y={y} s={7.4} signed /></g>{step === 2 && few.rows.map((p, k) => <Mark key={k} x={x + (p.x + 1) * 37} y={y + (1 - p.y) * 37} g={p.label ? 0 : 1} r={5} />)}{step === 2 && ok && <rect x={x - 3} y={y - 3} width="80" height="80" rx="4" fill="none" stroke={INK} strokeWidth="3" />}</g>; })}
      <Say>{step === 1 ? say(lang, "old, made-up riddles", "teka-teki lama buatan") : say(lang, "these agree with our three rows", "ini cocok dengan ketiga baris kita")}</Say>
    </>
  );
  const rows = step === 4 ? more.rows : few.rows;
  return (
    <>
      {step === 0 ? <rect x="80" y="14" width="240" height="240" rx="6" fill="#fff" stroke={EDGE} strokeWidth="2" /> : <g opacity="0.55"><Grid values={step === 3 ? mapFew : mapMore} wide={20} x={80} y={14} s={12} signed /></g>}
      {rows.map((p, k) => <Mark key={k} x={80 + (p.x + 1) * 120} y={14 + (1 - p.y) * 120} g={p.label ? 0 : 1} r={9} />)}{step === 0 && <T x={200} y={150} bold fill={INK} size={36}>?</T>}
      <Say>{step === 0 ? say(lang, "three rows are known", "tiga baris diketahui") : step === 3 ? say(lang, "pale: they do not agree", "pucat: mereka belum sepakat") : say(lang, "16 rows: much clearer", "16 baris: jauh lebih jelas")}</Say>
    </>
  );
}

function Cards({ step, lang }: Props) {
  const open = quiz.masks.slice(0, Math.min(step, 3)).map((m) => m.indexOf(Math.max(...m))), score = step ? quizScores[Math.min(step, 3) - 1] : 0, long = useGlide([score * 352]);
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => { const x = 28 + (i % 4) * 90, y = 14 + Math.floor(i / 4) * 92, k = open.indexOf(i), now = k === step - 1; return <g key={i} opacity={step === 4 && k < 0 ? 0.4 : 1}><rect x={x} y={y} width="74" height="82" rx="8" fill={k >= 0 ? "#fff" : B} stroke={k >= 0 ? A : B} strokeWidth={now ? 5 : 3} />{k < 0 ? <path d={`M${x + 14} ${y + 20}h46M${x + 14} ${y + 41}h46M${x + 14} ${y + 62}h46`} stroke="#fff" strokeWidth="3" opacity="0.5" /> : <><path d={`M${x + 37} ${y + 13}l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z`} fill={A} /><T x={x + 37} y={y + 74} bold fill={INK} size={14}>{say(lang, `look ${k + 1}`, `lihat ${k + 1}`)}</T></>}</g>; })}
      <rect x="24" y="214" width="352" height="20" rx="5" fill="#fff" stroke={EDGE} strokeWidth="2" /><rect x="24" y="214" width={long[0]} height="20" rx="5" fill={A} /><T x={24} y={254} anchor="start">{say(lang, "explained on new rows", "terjelaskan di baris baru")}</T><T x={376} y={256} anchor="end" bold fill={INK} size={18}>{`${fixed(score * 100, 0, lang)}%`}</T>
      <Say y={288}>{[say(lang, "eight covered cards", "delapan kartu tertutup"), say(lang, "the most useful one first", "yang paling berguna dulu"), say(lang, "then for what is left", "lalu untuk sisanya"), say(lang, "a third, and that is enough", "yang ketiga, dan cukup"), say(lang, "five cards were never needed", "lima kartu tidak dibutuhkan")][step]}</Say>
    </>
  );
}

const pictures: Pictures = { mlp: Stairs, embeddings: Towns, tabm: Choir, "ft-transformer": Bath, tabpfn: Riddles, tabnet: Cards };
export default function Nets({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
