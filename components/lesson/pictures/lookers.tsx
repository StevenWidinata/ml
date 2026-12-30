"use client";

import { fixed, type Lang } from "@/lib/i18n";
import { chirp, crossRing, field, learnt, market, nets, news, SEEN, station, tiles, works } from "@/lib/sim/see-image";
import { leaf } from "@/lib/sim/image-nets";
import { OBJECTS, PROPOSED } from "@/lib/sim/signals";
import { hill } from "@/lib/sim/table-nets";
import { A, Arrow, B, Box, C, EDGE, Grid, HAIR, INK, No, Say, say, SOFT, T, useGlide, type Pictures, type Props } from "./kit";

const pc = (v: number, lang: Lang) => `${fixed(v * 100, 0, lang)}%`, whole = (v: number, lang: Lang) => v.toLocaleString(lang === "id" ? "id-ID" : "en-US");
const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

function Whispered({ step, lang }: Props) {
  if (step === 2 || step === 3) { const skip = step === 3; return (
    <>
      {[0, 1, 2, 3, 4].map((i) => { const x = 26 + i * 74; return <g key={i}><rect x={x} y="112" width="46" height="60" rx="8" fill={skip ? "#fff" : B} stroke={B} strokeWidth="3" /><T x={x + 23} y={skip ? 149 : 148} bold fill={skip ? INK : "#fff"} size={skip ? 22 : 15}>{skip ? "+" : "?"}</T>{i < 4 && <Arrow from={[x + 48, 142]} to={[x + 72, 142]} opacity={skip ? 1 : 1 - i * 0.22} />}{skip && <path d={`M${x - 10} 138Q${x + 23} 52 ${x + 56} 134`} fill="none" stroke={A} strokeWidth="5" strokeLinecap="round" />}</g>; })}
      {!skip && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={26 + i * 74} y="196" width={46 * 0.62 ** i} height="12" rx="3" fill={A} />)}
      <T x={200} y={234}>{skip ? say(lang, "plum: passed on unchanged", "ungu: diteruskan apa adanya") : say(lang, "a sketch: what is left of the start", "sketsa: yang tersisa dari awal")}</T><Say y={274}>{skip ? say(lang, "each layer only adds a correction", "tiap lapisan hanya menambah koreksi") : say(lang, "every layer rebuilds everything", "tiap lapisan membangun ulang semuanya")}</Say>
    </>
  ); }
  const d = step === 0 ? nets.few : step === 1 ? nets.many : nets.short, x = (a: number) => 200 + a * 178, y = (a: number) => 134 - a * 72;
  return (
    <>
      <path d={line(d.grid.map((a) => [x(a), y(hill(a))]))} fill="none" stroke={EDGE} strokeWidth="8" opacity=".45" /><path d={line(d.grid.map((a, i) => [x(a), y(d.line[i])]))} fill="none" stroke={A} strokeWidth="4.5" />{d.X.map((a, i) => <circle key={i} cx={x(a).toFixed(1)} cy={y(d.Y[i]).toFixed(1)} r="4.5" fill="#fff" stroke={SOFT} strokeWidth="2" />)}
      <T x={200} y={252} size={16}>{say(lang, `off by ${fixed(d.off, 2, lang)}`, `meleset ${fixed(d.off, 2, lang)}`)}</T><Say y={280}>{[say(lang, "4 layers", "4 lapisan"), say(lang, "32 layers, and much worse", "32 lapisan, dan jauh lebih buruk"), "", "", say(lang, "32 layers with short cuts", "32 lapisan dengan jalan pintas")][step]}</Say>
    </>
  );
}

const Sheets = ({ x, y, n = 5, lit }: { x: number; y: number; n?: number; lit: (i: number) => boolean }) => <>{Array.from({ length: n }, (_, k) => { const i = n - 1 - k, a = x + i * 13, b = y - i * 13; return <g key={i}><rect x={a} y={b} width="78" height="78" fill="#fff" stroke={EDGE} strokeWidth="2" />{lit(i) && <rect x={a + 20} y={b + 20} width="38" height="38" fill={A} stroke="#fff" strokeWidth="1.5" />}</g>; })}</>;
function Kitchen({ step, lang }: Props) {
  const wide = useGlide([step === 0 ? works.each : step === 1 ? works.one : step === 2 ? works.each : works.each + works.mix]);
  if (step === 4) return (
    <>
      {[[62, 44, 44, 3], [196, 78, 78, 6]].map(([x, w, h, n], g) => <g key={g}>{Array.from({ length: n }, (_, i) => { const k = n - 1 - i; return <rect key={i} x={x + k * 12} y={206 - h - k * 12} width={w} height={h} fill={k ? "#fff" : A} fillOpacity={k ? 1 : 0.25} stroke={A} strokeWidth="2.5" />; })}</g>)}<Arrow from={[142, 170]} to={[182, 170]} stroke={SOFT} />
      <T x={62} y={230} anchor="start">{say(lang, "small", "kecil")}</T><T x={196} y={230} anchor="start">{say(lang, "all three grow a little", "ketiganya tumbuh sedikit")}</T><Say y={272}>{say(lang, "deeper, wider, larger picture", "lebih dalam, lebih lebar, lebih besar")}</Say>
    </>
  );
  return (
    <>
      <g key={step < 2 ? "one" : "two"}>{step < 2 ? <Sheets x={70} y={100} lit={() => true} /> : <Sheets x={30} y={100} lit={(i) => step === 2 || i === 0} />}
      {step < 2 ? <><Arrow from={[226, 118]} to={[264, 118]} />{Array.from({ length: step ? 4 : 1 }, (_, k, n = step ? 4 : 1) => { const i = n - 1 - k; return <rect key={i} x={274 + i * 12} y={92 - i * 12} width="62" height="62" fill={i ? "#fff" : B} fillOpacity={i ? 1 : 0.35} stroke={B} strokeWidth="2.5" />; })}{step === 1 && <T x={304} y={182} bold fill={INK} size={17}>32 ×</T>}</> : <><Arrow from={[188, 118]} to={[218, 118]} />{Array.from({ length: 5 }, (_, k) => { const i = 4 - k; return <rect key={i} x={228 + i * 13} y={100 - i * 13} width="70" height="70" fill="#fff" stroke={A} strokeWidth="2.5" />; })}{step === 3 && <><path d="M252 132L330 54" stroke={B} strokeWidth="12" strokeLinecap="round" /><Arrow from={[338, 118]} to={[372, 118]} stroke={B} /></>}</>}</g>
      <rect x="24" y="200" width={Math.max(4, (wide[0] / works.one) * 352)} height="18" rx="4" fill={A} /><rect x="24" y="200" width="352" height="18" rx="4" fill="none" stroke={EDGE} strokeWidth="1.5" /><T x={200} y={242} bold fill={INK} size={17}>{`${whole([works.each, works.one, works.each, works.split][step], lang)} ${say(lang, "weights", "bobot")}`}</T>
      <Say y={276}>{[say(lang, "one filter reads all channels", "satu filter membaca semua channel"), say(lang, "32 of them: expensive", "32 filter: mahal"), say(lang, "one small filter per channel", "satu filter kecil per channel"), say(lang, "then mix: a seventh in total", "lalu campur: total sepertujuh")][step]}</Say>
    </>
  );
}

const Tile = ({ i, x, y, s, edge = EDGE }: { i: number; x: number; y: number; s: number; edge?: string }) => <><Grid values={tiles[i]} wide={8} x={x} y={y} s={s} most={1.3} />{edge !== EDGE && <rect x={x} y={y} width={s * 8} height={s * 8} fill="none" stroke={edge} strokeWidth="3.5" />}</>;
const FROM = 12, STEM: [number, number] = [0, 3];
function Tiles({ step, lang }: Props) {
  if (step === 4) { const x = (i: number) => 58 + i * 60, y = (v: number) => 226 - (v - 0.4) * 320; return (
    <>
      <path d="M46 226H382M46 226V30" stroke={SOFT} strokeWidth="2" fill="none" />{SEEN.map((n, i) => <T key={n} x={x(i)} y={246}>{whole(n, lang)}</T>)}<path d={line(learnt.map((m, i) => [x(i), y(m.filter)]))} fill="none" stroke={B} strokeWidth="4" strokeDasharray="9 6" /><path d={line(learnt.map((m, i) => [x(i), y(m.tiles)]))} fill="none" stroke={A} strokeWidth="4" />
      {[0, 1].map((k) => { const s = crossRing.find((c) => c.kind === k)!; return <Grid key={k} values={s.px.map((v) => Math.max(0, v - 0.2))} wide={8} x={262 + k * 62} y={152} s={6.6} most={1} />; })}<T x={60} y={44} anchor="start" bold fill={INK}>{say(lang, "sliding filter", "filter bergeser")}</T><T x={60} y={158} anchor="start" bold fill={INK}>{say(lang, "each place anew", "tiap tempat dari awal")}</T><Say y={280}>{say(lang, "pictures it has seen", "gambar yang pernah dilihat")}</Say>
    </>
  ); }
  if (step === 2) return <>{tiles.map((_, i) => { const x = 18 + (i % 8) * 46, y = 44 + Math.floor(i / 8) * 90; return <g key={i}><Tile i={i} x={x} y={y} s={5.2} /><T x={x + 21} y={y + 61} bold fill={INK}>{i + 1}</T></g>; })}<Say>{say(lang, "read like a sentence", "dibaca seperti kalimat")}</Say></>;
  const gap = step ? 8 : 0, s = 6.6, at = (k: number) => 200 - (4 * 8 * s + 3 * gap) / 2 + k * (8 * s + gap), y = (k: number) => 16 + k * (8 * s + gap);
  return (
    <>
      {step === 0 ? <Grid values={leaf} wide={32} x={at(0)} y={16} s={s} most={1.3} /> : tiles.map((_, i) => <Tile key={i} i={i} x={at(i % 4)} y={y(Math.floor(i / 4))} s={s} edge={step === 3 && i === FROM ? INK : undefined} />)}
      {step === 3 && [2, 3, 6, 7, 11].map((i) => <path key={i} d={`M${at(STEM[0]) + 26} ${y(STEM[1]) + 26}L${at(i % 4) + 26} ${y(Math.floor(i / 4)) + 26}`} stroke={C} strokeWidth="3" strokeLinecap="round" />)}
      <Say>{[say(lang, "a leaf", "sehelai daun"), say(lang, "16 tiles, 16 words", "16 petak, 16 kata"), "", say(lang, "each tile can look anywhere", "tiap petak bisa melihat ke mana saja")][step]}</Say>
    </>
  );
}

function Yards({ step, lang }: Props) {
  const at = [0, 0, 3, 2, 3][step], s = step < 3 ? news.stuck : news.moved, now = step < 2 ? s.steps[0] : s.steps[at], was = step < 3 ? now : s.steps[at - 1], cuts = step === 0 ? [] : [1, 2, 3, 4, 5, 6, 7].filter((k) => s.home(k, Math.max(0, at - 1)) !== s.home(k - 1, Math.max(0, at - 1)));
  return (
    <>
      {now.map((k, i) => <rect key={i} x={84 + (i % 8) * 29} y={12 + Math.floor(i / 8) * 29} width="26" height="26" rx="3" fill={was[i] ? A : k ? C : "#fff"} stroke={k ? "none" : HAIR} strokeWidth="1.5" />)}{cuts.map((k) => <path key={k} d={`M${82.5 + k * 29} 6V248M78 ${10.5 + k * 29}H320`} stroke={INK} strokeWidth="3" />)}
      <T x={332} y={122} anchor="start" bold fill={INK} size={22}>{step < 2 ? whole(step ? news.room : news.all, lang) : now.filter(Boolean).length}</T><T x={332} y={142} anchor="start">{step < 2 ? say(lang, "looks", "lirikan") : say(lang, "know it", "tahu")}</T>
      <Say y={276}>{[say(lang, "all look at all", "semua melihat semua"), say(lang, "only inside the window", "hanya di dalam jendela"), say(lang, "three layers later: stuck", "tiga lapisan kemudian: mentok"), say(lang, "windows shifted: it crosses", "jendela digeser: menyeberang"), say(lang, "back again: all know it", "kembali lagi: semua tahu")][step]}</Say>
    </>
  );
}

const Cat = ({ o }: { o: (typeof OBJECTS)[number] }) => { const x = o.x * 4, y = o.y * 4, w = o.w * 4, h = o.h * 4, m = x + w / 2, r = Math.min(w, h) * 0.24; return <g><ellipse cx={m} cy={y + h * 0.7} rx={w * 0.42} ry={h * 0.3} fill="#c9b48b" stroke="#8a7350" strokeWidth="2" /><path d={`M${m - r} ${y + r}l${r * 0.1} ${-r}l${r * 0.7} ${r * 0.55}M${m + r} ${y + r}l${-r * 0.1} ${-r}l${-r * 0.7} ${r * 0.55}`} fill="#c9b48b" stroke="#8a7350" strokeWidth="2" /><circle cx={m} cy={y + r * 1.35} r={r} fill="#c9b48b" stroke="#8a7350" strokeWidth="2" /><circle cx={m - r * 0.4} cy={y + r * 1.25} r="2.6" fill={INK} /><circle cx={m + r * 0.4} cy={y + r * 1.25} r="2.6" fill={INK} /><path d={`M${m - 4} ${y + r * 1.65}q4 4 8 0`} fill="none" stroke={INK} strokeWidth="2" /></g>; };
function Cats({ step, lang }: Props) {
  const kept = step ? market[step - 1].kept : [];
  return (
    <>
      <path d="M0 140Q200 112 400 140V252H0Z" fill="#dfe8cf" /><path d="M326 58a10 10 0 0 1 3-19 13 13 0 0 1 24-3 11 11 0 0 1 9 22Z" fill="#dbe3e4" stroke="#a9b6b9" strokeWidth="2" /><ellipse cx="150" cy="212" rx="24" ry="10" fill="#c9c2b4" />{OBJECTS.map((o, i) => <Cat key={i} o={o} />)}
      {kept.map((i) => { const b = PROPOSED[i], sure = `${fixed(b.score * 100, 0, lang)}%`; return <g key={i}><rect x={b.x * 4} y={b.y * 4} width={b.w * 4} height={b.h * 4} fill="none" stroke={A} strokeWidth="3" />{step > 2 && <><rect x={b.x * 4} y={b.y * 4 - 21} width="42" height="21" fill={A} /><T x={b.x * 4 + 21} y={b.y * 4 - 5} fill="#fff" bold>{sure}</T></>}</g>; })}
      {step === 4 && <No x={OBJECTS[2].x * 4 + 78} y={OBJECTS[2].y * 4 + 6} r={9} />}
      <Say y={280}>{[say(lang, "what is it, and where?", "itu apa, dan di mana?"), say(lang, "one look, nine boxes", "sekali lihat, sembilan kotak"), say(lang, "the unsure ones are gone", "yang ragu sudah dibuang"), say(lang, "the doubles are gone too", "yang ganda juga dibuang"), say(lang, "too strict: one cat is lost", "terlalu ketat: satu kucing hilang")][step]}</Say>
    </>
  );
}

function Leaf({ step, lang }: Props) {
  if (step === 3) return (
    <>
      {[[24, 24, 60], [70, 104, 40], [112, 168, 24]].map(([x, y, s], i) => <g key={i}><rect x={x} y={y} width={s} height={s} fill={A} fillOpacity={0.3 + i * 0.35} stroke={A} strokeWidth="2.5" /><rect x={400 - x - s} y={y} width={s} height={s} fill={B} fillOpacity={0.3 + i * 0.35} stroke={B} strokeWidth="2.5" /><Arrow from={[x + s + 10, y + s / 2]} to={[400 - x - s - 10, y + s / 2]} stroke={C} wide={4} /></g>)}<Arrow from={[52, 90]} to={[72, 118]} stroke={SOFT} /><Arrow from={[92, 150]} to={[110, 172]} stroke={SOFT} /><Arrow from={[290, 172]} to={[308, 150]} stroke={SOFT} /><Arrow from={[328, 118]} to={[348, 90]} stroke={SOFT} />
      <T x={200} y={44} bold fill={INK}>{say(lang, "bridges", "jembatan")}</T><T x={14} y={216} anchor="start">{say(lang, "down: what?", "turun: apa?")}</T><T x={386} y={216} anchor="end">{say(lang, "up: where?", "naik: di mana?")}</T><Say y={266}>{say(lang, "go down, and come up again", "turun, lalu naik lagi")}</Say>
    </>
  );
  const r = step === 4 ? field.both : step === 2 ? field.rough : field.fine;
  return (
    <>
      <Grid values={r.photo.map((p) => Math.max(0, p))} wide={32} x={step ? 14 : 92} y={step ? 44 : 18} s={step ? 5.6 : 6.7} most={1.15} />
      {step > 0 && <><Grid values={r.mark.map((m, i) => (m ? (leaf[i] ? 1 : -1) : leaf[i] ? 0.2 : 0))} wide={32} x={207} y={44} s={5.6} most={1} signed /><T x={104} y={30}>{say(lang, "photo", "foto")}</T><T x={296} y={30}>{say(lang, "marked as leaf", "ditandai daun")}</T><T x={296} y={248} bold fill={INK} size={17}>{pc(r.overlap, lang)}</T></>}
      <Say y={280}>{[say(lang, "a leaf, and dust", "sehelai daun, dan debu"), say(lang, "only close: dust counts as leaf", "hanya dekat: debu dianggap daun"), say(lang, "only from afar: just blocks", "hanya dari jauh: cuma balok"), "", say(lang, "both together", "keduanya bersama")][step]}</Say>
    </>
  );
}

const flat = chirp[0].flatMap((_, r) => chirp.map((c) => c[chirp[0].length - 1 - r]));
const widths = (w: string) => w.length * 9 + 14;
function Station({ step, lang }: Props) {
  const h = station[lang], row = (words: string[], y: number, wrong?: (w: string, i: number) => boolean) => { const all = words.reduce((t, w) => t + widths(w) + 5, -5); return words.map((w, i) => { const x = 200 - all / 2 + words.slice(0, i).reduce((t, v) => t + widths(v) + 5, 0), bad = wrong?.(w, i); return <g key={i}><Box x={x} y={y} w={widths(w)} h={36} edge={bad ? INK : EDGE} size={16}>{w}</Box>{bad && <No x={x + widths(w) / 2} y={y + 48} r={5} />}</g>; }); };
  if (step === 0) return <><Grid values={flat} wide={chirp.length} x={36} y={24} s={328 / chirp.length} sy={196 / chirp[0].length} /><T x={200} y={244}>{say(lang, "time to the right, pitch upwards", "waktu ke kanan, nada ke atas")}</T><Say y={278}>{say(lang, "the sound as a picture", "bunyi sebagai gambar")}</Say></>;
  if (step === 3) return (
    <>
      <Grid values={flat} wide={chirp.length} x={24} y={24} s={150 / chirp.length} sy={90 / chirp[0].length} /><T x={99} y={136}>{say(lang, "the sound", "bunyinya")}</T><Box x={250} y={44} w={126} h={56} fill={A} ink="#fff">{say(lang, "next piece", "berikutnya")}</Box><Arrow from={[180, 72]} to={[244, 72]} />
      {row([...h.said.slice(0, -1), "?"], 176)}<Arrow from={[200, 168]} to={[284, 106]} /><T x={200} y={236}>{say(lang, "already written", "sudah ditulis")}</T><Say y={274}>{say(lang, "one piece at a time", "sepotong demi sepotong")}</Say>
    </>
  );
  if (step === 4) return <>{h.quiet.map((w, i) => <g key={i}>{row(w, 74 + i * 48)}</g>)}<path d="M40 36H360" stroke={SOFT} strokeWidth="4" strokeLinecap="round" /><T x={200} y={24}>{say(lang, "silence", "sunyi")}</T><Say y={266}>{say(lang, "nobody spoke, yet it writes", "tidak ada yang bicara, tapi ia menulis")}</Say></>;
  const got = step === 1 ? h.alone : h.knows;
  return (
    <>
      <T x={200} y={30}>{say(lang, "somebody says", "seseorang berkata")}</T>{row(h.said, 42)}<T x={200} y={122}>{say(lang, "it writes", "ia menulis")}</T>{row(got, 134, (w, i) => w !== h.said[i])}
      <rect x="60" y="212" width="280" height="16" rx="4" fill="#fff" stroke={EDGE} strokeWidth="1.5" /><rect x="60" y="212" width={280 * h.score[step - 1]} height="16" rx="4" fill={A} /><T x={352} y={226} anchor="start" bold fill={INK} size={16}>{pc(h.score[step - 1], lang)}</T><Say y={268}>{step === 1 ? say(lang, "with the ears alone", "hanya dengan telinga") : say(lang, "ears, and knowing the language", "telinga, dan paham bahasanya")}</Say>
    </>
  );
}

const pictures: Pictures = { resnet: Whispered, efficientnet: Kitchen, vit: Tiles, swin: Yards, yolo: Cats, unet: Leaf, whisper: Station };
export default function Lookers({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
