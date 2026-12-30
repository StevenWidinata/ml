"use client";

import type { ReactNode } from "react";
import { fixed, type Lang } from "@/lib/i18n";
import { cut, drawn, halved, house, letter, level, longWindow, looks, oneWindow, rare, repaired, reviews, shortWindow, SIDE, slid, song, spellings, story, upright, voice, washed } from "@/lib/sim/see-senses";
import { A, Arrow, B, Box, C, EDGE, INK, Mark, No, Say, say, SOFT, T, type Pictures, type Props } from "./kit";

/** Breaks a text into lines that fit. */
const lines = (text: string, room: number) => text.split(" ").reduce<string[]>((out, w) => { const last = out.at(-1); if (last !== undefined && (last + w).length < room) out[out.length - 1] = `${last} ${w}`; else out.push(w); return out; }, []);
const Sheet = ({ children, h = 206 }: { children: ReactNode; h?: number }) => <><rect x="22" y="26" width="356" height={h} rx="8" fill="#fff" stroke={EDGE} strokeWidth="2" />{children}</>;

function Wash({ step, lang }: Props) {
  const small = lang === "en" ? "not" : "tidak";
  return (
    <>
      <Sheet>{lines(washed(lang, step), 26).map((row, i) => <text key={i} x="42" y={66 + i * 34} fontSize="21" fill={INK} fontWeight="500">{row}</text>)}</Sheet>
      {step === 4 && <><T x={200} y={176} size={18}>{say(lang, "gone as well:", "ikut hilang:")}</T><Box x={152} y={188} w={96} fill="#fff" edge={C} size={19}>{small}</Box></>}
      <Say>{[say(lang, "just as it arrived", "apa adanya"), say(lang, "tags, broken letters, link: gone", "tag, huruf rusak, tautan: hilang"), say(lang, "the face became a word", "wajahnya menjadi kata"), say(lang, "same things, same spelling", "hal sama, ejaan sama"), say(lang, "scrubbed too hard", "digosok terlalu keras")][step]}</Say>
    </>
  );
}

function Letters({ step, lang }: Props) {
  const row = rare(lang), n = row.length, w = 340 / n;
  if (step === 0) return (
    <>
      {reviews[lang].map((r, i) => <g key={r}><rect x="60" y={24 + i * 57} width="280" height="46" rx="6" fill={i ? "#fff" : A} stroke={i ? EDGE : A} strokeWidth="2" /><T x={200} y={54 + i * 57} bold={!i} fill={i ? INK : "#fff"} size={19}>{r}</T></g>)}
      <Say>{say(lang, "four short letters", "empat surat pendek")}</Say>
    </>
  );
  if (step === 4) return (
    <>
      {(lang === "en" ? ["not bad, really good", "not good, really bad"] : ["tidak jelek, sangat bagus", "tidak bagus, sangat jelek"]).map((r, k) => <g key={r}><T x={106 + k * 190} y={50} bold fill={INK} size={14}>{r}</T><path d={`M${22 + k * 190} 214h168`} stroke={SOFT} strokeWidth="2" />{(lang === "en" ? ["not", "bad", "really", "good"] : ["tidak", "jelek", "sangat", "bagus"]).map((word, i) => <g key={word}><rect x={28 + k * 190 + i * 41} y="100" width="32" height="114" rx="4" fill={A} /><T x={44 + k * 190 + i * 41} y={232} size={13}>{word}</T></g>)}</g>)}
      <T x={201} y={166} bold fill={INK} size={26}>=</T>
      <Say>{say(lang, "opposite meaning, same bars", "arti berlawanan, batang sama")}</Say>
    </>
  );
  return (
    <>
      <path d="M26 224H374" stroke={SOFT} strokeWidth="2" />
      {row.map((r, i) => { const x = 30 + i * w + w / 2, v = step === 3 ? r.weight : step === 2 ? r.docs / 4 : 0.35, h = v * (step === 3 ? 230 : 160); return <g key={r.word}><rect x={x - 27} y={224 - h} width="54" height={h} rx="5" fill={step === 2 ? B : A} /><T x={x} y={215 - h} bold fill={INK} size={18}>{step === 1 ? "1" : step === 2 ? say(lang, `${r.docs} of 4`, `${r.docs} dari 4`) : fixed(r.weight, 2, lang)}</T><T x={x} y={246} bold fill={INK} size={16}>{r.word}</T></g>; })}
      <Say>{["", say(lang, "every word once", "tiap kata satu kali"), say(lang, "how many letters have it?", "ada di berapa surat?"), say(lang, "rare words weigh more", "kata jarang lebih berbobot")][step]}</Say>
    </>
  );
}

function Spelling({ step, lang }: Props) {
  if (step === 1) return (
    <>
      {(lang === "en" ? [["gr8", "great"], ["thx", "thanks"], ["pls", "please"]] : [["bgt", "banget"], ["thx", "thanks"], ["yg", "yang"]]).map(([a, b], i) => <g key={a}><Box x={62} y={50 + i * 62} w={98} h={44} size={20}>{a}</Box><Arrow from={[172, 72 + i * 62]} to={[224, 72 + i * 62]} /><Box x={236} y={50 + i * 62} w={108} h={44} size={20} fill={A} ink="#fff" edge={A}>{b}</Box></g>)}
      <Say>{say(lang, "a list of short forms", "daftar singkatan")}</Say>
    </>
  );
  if (step === 4) return (
    <>
      <Box x={40} y={92} w={130} h={56} size={24}>Batang</Box><Arrow from={[182, 120]} to={[226, 120]} /><Box x={238} y={92} w={130} h={56} size={24} edge={C}>{repaired("Batang")}</Box><No x={303} y={176} />
      <T x={105} y={176}>{say(lang, "a town in Java", "kota di Jawa")}</T><T x={303} y={214}>{say(lang, "means: things", "bukan kota itu")}</T>
      <Say>{say(lang, "repaired, although it was right", "diperbaiki, padahal sudah benar")}</Say>
    </>
  );
  const joined = step === 3;
  return (
    <>
      {spellings.map((s, i) => <g key={s}><Box x={28} y={26 + i * 45} w={120} h={36} size={18}>{s}</Box>{joined ? <path d={`M150 ${44 + i * 45}Q200 ${44 + i * 45} 236 134`} fill="none" stroke={EDGE} strokeWidth="3" /> : step === 2 ? <><Arrow from={[156, 44 + i * 45]} to={[212, 44 + i * 45]} /><T x={226} y={50 + i * 45} anchor="start" bold fill={A} size={18}>{repaired(s)}</T></> : <><rect x="172" y={30 + i * 45} width="34" height="28" rx="4" fill={A} /><T x={218} y={50 + i * 45} anchor="start" bold fill={INK} size={18}>1</T></>}</g>)}
      {joined && <><rect x="240" y="112" width="112" height="44" rx="6" fill={A} /><T x={296} y={141} bold fill="#fff" size={20}>battery</T><T x={296} y={186} bold fill={INK} size={28}>5</T></>}
      <Say>{[say(lang, "five spellings, five columns", "lima ejaan, lima kolom"), "", say(lang, "the nearest known word", "kata terdekat yang dikenal"), say(lang, "one column, counted five times", "satu kolom, dihitung lima kali")][step]}</Say>
    </>
  );
}

const Face = ({ x, y, happy }: { x: number; y: number; happy: boolean | null }) => <g><circle cx={x} cy={y} r="19" fill={happy === null ? "#fff" : "#f3d27a"} stroke={INK} strokeWidth="2" /><circle cx={x - 6} cy={y - 4} r="2" fill={INK} /><circle cx={x + 6} cy={y - 4} r="2" fill={INK} /><path d={happy ? `M${x - 8} ${y + 5}q8 8 16 0` : `M${x - 8} ${y + 10}q8-8 16 0`} stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /></g>;
function Postcard({ step, lang }: Props) {
  const words = letter(lang), keep = step === 0 ? [[0, words.length]] : cut(lang, (["head", "head", "tail", "ends", "windows"] as const)[step]), rows: [string, number][][] = [[]];
  let room = 0;
  words.forEach((w, i) => { room += w.length + 1; if (room > 35) { rows.push([]); room = w.length + 1; } rows.at(-1)!.push([w, i]); });
  return (
    <>
      <Sheet h={172}>{rows.map((row, r) => <text key={r} x="40" y={60 + r * 32} fontSize="17">{row.map(([w, i]) => { const on = keep.some(([f, t]) => i >= f && i < t); return <tspan key={i} fill={on ? INK : "#b9b2a6"} fontWeight={on && step > 0 ? 600 : 400}>{`${w} `}</tspan>; })}</text>)}</Sheet>
      {step === 0 && <><Face x={150} y={232} happy={false} /><Arrow from={[180, 232]} to={[220, 232]} /><Face x={250} y={232} happy /></>}{step === 1 && <Face x={200} y={232} happy={false} />}{step === 2 && <Face x={200} y={232} happy />}{step === 3 && <><Face x={174} y={232} happy={false} /><Face x={226} y={232} happy /></>}
      {step === 4 && keep.map(([f, t], i) => <g key={i}><path d={`M${40 + f * (320 / words.length)} ${212 + i * 12}h${(t - f) * (320 / words.length)}`} stroke={i % 2 ? B : A} strokeWidth="8" strokeLinecap="butt" /></g>)}
      <Say>{[say(lang, "first sad, then happy", "awalnya sedih, lalu senang"), say(lang, "the start only: sad", "hanya awalnya: sedih"), say(lang, "the end only: happy", "hanya akhirnya: senang"), say(lang, "five words from each end", "lima kata dari tiap ujung"), say(lang, `${keep.length} windows, ${keep.length} runs`, `${keep.length} jendela, ${keep.length} kali jalan`)][step]}</Say>
    </>
  );
}

const maps = { en: story("en"), id: story("id") }, corner: [number, number][] = [[70, 66], [330, 66], [200, 226]], asks = { en: ["sleeps", "hungry", "hot", "ticket"], id: ["tidur", "lapar", "panas", "tiket"] };
/** Every word stands nearer to the corner whose words it is most like. */
const places = (lang: Lang) => maps[lang].at.map((a, i) => { const p = a.map((v) => v ** 3), all = p.reduce((s, v) => s + v, 0), g = Math.floor(i / 4), k = i % 4; return [0, 1].map((d) => p.reduce((s, v, j) => s + (v / all) * corner[j][d], 0) + (d ? [-24, -2, 20, 40][k] : [-8, 12, -14, 8][k]) * (g === 2 && d ? 0.85 : 1)); });
const spots = { en: places("en"), id: places("id") };
function Wug({ step, lang }: Props) {
  const { m, groups } = maps[lang], all = groups.flat();
  if (step === 0) return (
    <>
      <Sheet h={94}><text x="44" y="64" fontSize="19" fill={INK}>{say(lang, "The", "")}</text><rect x={lang === "en" ? 84 : 44} y="44" width="74" height="28" rx="5" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 4" /><text x={lang === "en" ? 168 : 128} y="64" fontSize="19" fill={INK}>{say(lang, "sleeps in the sun.", "tidur di bawah matahari.")}</text><text x="44" y="103" fontSize="19" fill={INK}>{say(lang, "We feed the", "Kami memberi makan")}</text><rect x={lang === "en" ? 156 : 226} y="83" width="74" height="28" rx="5" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 4" /></Sheet>
      {[all[0], all[1], all[8]].map((w, i) => <g key={w}><Box x={40 + i * 110} y={152} w={100} h={42} size={19} fill={i < 2 ? A : "#fff"} ink={i < 2 ? "#fff" : INK}>{w}</Box><T x={90 + i * 110} y={222} bold fill={INK}>{i < 2 ? say(lang, "fits", "cocok") : say(lang, "does not fit", "tidak cocok")}</T></g>)}
      <Say>{say(lang, "who fits into the gap?", "siapa yang cocok di sini?")}</Say>
    </>
  );
  if (step < 3) { const show = [0, 1, 4, 8], put = asks[lang].map((w) => m.near.indexOf(w)), big = Math.max(...show.flatMap((t) => put.map((p) => m.vector.get(all[t])![p]))); return (
    <>
      {asks[lang].map((w, j) => <T key={w} x={144 + j * 70} y={40} bold fill={INK}>{w}</T>)}
      {show.map((t, i) => <g key={t} opacity={step === 2 && i !== 0 && i !== 1 ? 0.35 : 1}><T x={98} y={80 + i * 48} anchor="end" bold fill={INK} size={17}>{all[t]}</T>{put.map((p, j) => { const v = m.vector.get(all[t])![p] / big; return <rect key={j} x={114 + j * 70} y={54 + i * 48} width="60" height="38" rx="5" fill={A} fillOpacity={v} stroke={EDGE} strokeWidth="1.5" />; })}</g>)}
      {step === 2 && <><rect x="20" y="48" width="372" height="98" rx="8" fill="none" stroke={INK} strokeWidth="2.5" /><T x={200} y={260} bold fill={INK} size={16}>{say(lang, `alike: ${fixed(m.alike(all[0], all[1]), 2, lang)}`, `kemiripan: ${fixed(m.alike(all[0], all[1]), 2, lang)}`)}</T></>}
      <Say>{step === 1 ? say(lang, "darker: more often together", "makin gelap: makin sering bersama") : say(lang, "two rows that look alike", "dua baris yang mirip")}</Say>
    </>
  ); }
  const odd = say(lang, "bat", "bisa");
  return (
    <>
      {step === 3 ? all.map((w, i) => { const [x, y] = spots[lang][i], g = Math.floor(i / 4); return <g key={w}><Mark x={x - 22} y={y} g={g} r={7} /><T x={x - 10} y={y + 6} anchor="start" bold fill={INK} size={16}>{w}</T></g>; })
        : <><Arrow from={[176, 118]} to={[96, 74]} /><Arrow from={[224, 118]} to={[304, 74]} /><circle cx="200" cy="134" r="11" fill={INK} /><T x={200} y={174} bold fill={INK} size={24}>{odd}</T><T x={92} y={54} bold fill={A} size={18}>{say(lang, "the animal", "mampu")}</T><T x={308} y={54} bold fill="#0b7a70" size={18}>{say(lang, "for baseball", "racun ular")}</T></>}
      <Say>{step === 3 ? say(lang, "they sort themselves", "mereka mengelompok sendiri") : say(lang, "two meanings, one place", "dua arti, satu tempat")}</Say>
    </>
  );
}

/** One path per shade keeps a picture of many dots light. */
const Grid = ({ values, wide, x, y, s, sy = s, signed }: { values: number[]; wide: number; x: number; y: number; s: number; sy?: number; signed?: boolean }) => { const top = Math.max(...values.map(Math.abs)) || 1, by = new Map<string, string>(); values.forEach((v, i) => { const k = Math.round((Math.abs(v) / top) * 6); if (!k) return; const key = `${signed && v < 0 ? B : A}/${k}`; by.set(key, `${by.get(key) ?? ""}M${(x + (i % wide) * s).toFixed(1)} ${(y + Math.floor(i / wide) * sy).toFixed(1)}h${s}v${sy}h${-s}Z`); }); return <><rect x={x} y={y} width={wide * s} height={(values.length / wide) * sy} fill="#fff" stroke={EDGE} strokeWidth="1.5" />{[...by].map(([k, d]) => <path key={k} d={d} fill={k.split("/")[0]} fillOpacity={+k.split("/")[1] / 6} />)}</>; };
const edges = slid(upright), floors = slid(level), half = halved(floors);
function Window({ step, lang }: Props) {
  const k = step === 3 ? level : upright, row = 5, col = 2;
  return (
    <>
      {step === 0 ? <Grid values={house} wide={SIDE} x={92} y={24} s={18} /> : step === 4 ? <><Grid values={floors} wide={SIDE} x={30} y={52} s={13.5} signed /><Arrow from={[202, 133]} to={[244, 133]} /><Grid values={half} wide={6} x={262} y={92} s={13.5} /></>
        : <><Grid values={house} wide={SIDE} x={24} y={60} s={12} /><rect x={24 + (col - 1) * 12} y={60 + (row - 1) * 12} width="36" height="36" fill="none" stroke={INK} strokeWidth="3" />
          {step > 1 && k.map((v, i) => <T key={i} x={181 + (i % 3) * 19} y={20 + Math.floor(i / 3) * 16} size={13} fill={INK}>{v}</T>)}
          {step === 1 ? <>{k.map((v, i) => { const on = house[(row - 1 + Math.floor(i / 3)) * SIDE + col - 1 + (i % 3)]; return <g key={i}><rect x={214 + (i % 3) * 52} y={48 + Math.floor(i / 3) * 52} width="50" height="50" rx="4" fill={on ? A : "#fff"} fillOpacity={on ? 0.25 : 1} stroke={EDGE} strokeWidth="1.5" /><T x={239 + (i % 3) * 52} y={80 + Math.floor(i / 3) * 52} bold fill={INK} size={20}>{v}</T></g>; })}<T x={291} y={236} bold fill={INK} size={20}>{say(lang, "sum", "jumlah")} {edges[row * SIDE + col]}</T></>
            : <Grid values={step === 2 ? edges : floors} wide={SIDE} x={232} y={60} s={12} signed />}</>}
      <Say>{[say(lang, "12 by 12 dots", "12 kali 12 titik"), say(lang, "nine numbers look at nine dots", "sembilan angka, sembilan titik"), say(lang, "upright edges light up", "tepi tegak menyala"), say(lang, "roof and floor light up", "atap dan lantai menyala"), say(lang, "half the size, the strongest stay", "setengahnya, yang kuat tinggal")][step]}</Say>
    </>
  );
}

const three = [drawn(3), drawn(3, { right: 1 }), drawn(3, { noise: 3 }), drawn(3, { right: -1 })], mirrored = drawn(3, { mirror: true }), six = drawn(6), nine = drawn(6, { turn: true });
const Name = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <Box x={x - 22} y={y} w={44} h={32} size={19}>{children}</Box>;
function Digits({ step, lang }: Props) {
  if (step === 0) return <><Grid values={three[0]} wide={8} x={120} y={26} s={20} /><Name x={200} y={204}>3</Name><Say>{say(lang, "one picture and its name", "satu gambar dan namanya")}</Say></>;
  if (step === 2) return <>{three.map((d, i) => <g key={i}><Grid values={d} wide={8} x={14 + i * 95} y={70} s={10.8} /><Name x={57 + i * 95} y={172}>3</Name></g>)}<Say>{say(lang, "one example became four", "satu contoh menjadi empat")}</Say></>;
  const [a, b] = step === 1 ? [three[0], three[2]] : step === 3 ? [three[0], mirrored] : [six, nine], name = step === 4 ? 6 : 3;
  return (
    <>
      <Grid values={a} wide={8} x={34} y={48} s={16} /><Arrow from={[174, 112]} to={[222, 112]} /><Grid values={b} wide={8} x={236} y={48} s={16} /><Name x={98} y={190}>{name}</Name><Name x={300} y={190}>{name}</Name>{step > 1 && <No x={344} y={206} />}
      <Say>{step === 1 ? say(lang, "some noise: still a three", "sedikit noise: tetap tiga") : step === 3 ? say(lang, "mirrored: not a three", "dicerminkan: bukan tiga") : say(lang, `looks like ${looks(6, { turn: true })}, named 6`, `mirip ${looks(6, { turn: true })}, bernama 6`)}</Say>
    </>
  );
}

const flat = (s: number[][]) => { const high = s[0].length; return Array.from({ length: high }, (_, r) => s.map((c) => c[high - 1 - r])).flat(); };
const songFlat = flat(song), short = flat(shortWindow), long = flat(longWindow), wavePath = voice.map((v, i) => `${i ? "L" : "M"}${(18 + (i / voice.length) * 364).toFixed(1)} ${(72 - v * 36).toFixed(1)}`).join("");
function Song({ step, lang }: Props) {
  const high = oneWindow.length;
  if (step === 4) return (
    <>
      {[[short, shortWindow, say(lang, "short window", "jendela pendek")], [long, longWindow, say(lang, "long window", "jendela panjang")]].map(([v, s, name], k) => { const c = s as number[][]; return <g key={k}><Grid values={v as number[]} wide={c.length} x={24 + k * 190} y={52} s={160 / c.length} sy={176 / c[0].length} /><T x={104 + k * 190} y={40} bold fill={INK} size={16}>{name as string}</T></g>; })}
      <T x={200} y={254}>{say(lang, "two close tones", "dua nada berdekatan")}</T><Say>{say(lang, "one stripe, or two", "satu garis, atau dua")}</Say>
    </>
  );
  if (step === 3) return <><Grid values={songFlat} wide={song.length} x={52} y={24} s={328 / song.length} sy={204 / high} /><Arrow from={[36, 224]} to={[36, 30]} stroke={SOFT} /><T x={216} y={252}>{say(lang, "time to the right, pitch upwards", "waktu ke kanan, nada ke atas")}</T><Say>{say(lang, "the song climbs", "kicauannya menanjak")}</Say></>;
  const y = step === 0 ? 72 : 0;
  return (
    <>
      <g transform={`translate(0 ${step === 0 ? 56 : 0})`}><path d={wavePath} fill="none" stroke={A} strokeWidth="1" /></g>
      {step > 0 && <><rect x="232" y="26" width="32" height="92" rx="4" fill="none" stroke={INK} strokeWidth="3" /><path d={`M248 ${120 - y}V136`} stroke={INK} strokeWidth="2.5" /></>}
      {step === 1 && oneWindow.map((v, i) => <rect key={i} x={96 + i * (300 / high)} y={250 - v * 100} width={300 / high - 2} height={Math.max(1, v * 100)} fill={A} />)}{step === 1 && <><path d="M92 250H396" stroke={SOFT} strokeWidth="2" /><T x={84} y={240} anchor="end">{say(lang, "low", "rendah")}</T><T x={392} y={150} anchor="end">{say(lang, "high", "tinggi")}</T></>}
      {step === 2 && <><Grid values={oneWindow.slice().reverse()} wide={1} x={226} y={140} s={44} sy={118 / high} /><T x={284} y={152} anchor="start">{say(lang, "high", "tinggi")}</T><T x={284} y={256} anchor="start">{say(lang, "low", "rendah")}</T></>}
      <Say>{[say(lang, "the air pushes and pulls", "udara mendorong dan menarik"), say(lang, "how much of each pitch?", "berapa banyak tiap nada?"), say(lang, "one window, one column", "satu jendela, satu kolom")][step]}</Say>
    </>
  );
}

const pictures: Pictures = { "text-cleanup": Wash, tfidf: Letters, "typos-and-slang": Spelling, truncation: Postcard, "word-vectors": Wug, cnn: Window, augmentation: Digits, spectrograms: Song };
export default function Senses({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
