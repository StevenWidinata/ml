"use client";

import { useMemo } from "react";
import { fixed } from "@/lib/i18n";
import { afterPrice, afterRidge, around, bent, catness, fruit, friends, glasses, hill, jugs, kidMiddle, kids, likes, longest, onLine, own, petBorder, pets, plantGuess, plantMean, plants, poured, rebuilt, road, shadow, shared, snacks, STRAY, sunCurve, tableMiss, things, trustThree, usual, villages, waterCurve, widest, pairs } from "@/lib/sim/see-shapes";
import { A, B, Cross, Dot, EDGE, HAIR, INK, No, say, SOFT, T, Tick, useGlide, type Pictures, type Props } from "./kit";

const Say = ({ children, y = 288 }: { children: string; y?: number }) => <T x={200} y={y} bold fill={INK} size={18}>{children}</T>;
const pct = (v: number) => `${(v * 100).toFixed(0)}%`;
const signed = (v: number, digits: number, lang: Props["lang"]) => (Math.abs(v) < 0.5 / 10 ** digits ? "0" : `${v < 0 ? "−" : "+"}${fixed(Math.abs(v), digits, lang)}`);

function Backpack({ step, lang }: Props) {
  const price = step === 4 ? 5 : 1, now = things.map((t) => (step < 2 ? t.use : step === 3 ? afterRidge(t.use, 1) : afterPrice(t.use, price))), tall = useGlide([...now, step === 1 ? 1 : 0]);
  return (
    <>
      {things.map((t, i) => {
        const x = 46 + i * 77, out = now[i] === 0;
        return <g key={t.name.en}><rect x={x - 25} y={236 - t.use * 32} width="50" height={t.use * 32} rx="6" fill="none" stroke={step > 1 ? EDGE : "none"} strokeWidth="1.5" strokeDasharray="4 4" /><rect x={x - 25} y={236 - tall[i] * 32} width="50" height={tall[i] * 32} rx="6" fill={B} />
          <T x={x} y={Math.min(step === 1 ? 194 : 999, 228 - t.use * 32)} bold fill={INK} size={17}>{fixed(now[i], now[i] % 1 && step === 3 ? 2 : now[i] % 1 ? 1 : 0, lang)}</T><T x={x} y={257} fill={out ? SOFT : INK} size={15}>{t.name[lang]}</T></g>;
      })}
      <path d="M12 236H388" stroke={SOFT} strokeWidth="2" />
      <g opacity={tall[5]}><path d="M12 204H388" stroke={A} strokeWidth="3.5" strokeDasharray="8 5" /><T x={386} y={164} anchor="end" bold fill={A} size={17}>{say(lang, "price 1", "harga 1")}</T></g>
      <Say>{step === 0 ? say(lang, "how useful each item is", "seberapa berguna tiap barang") : step === 1 ? say(lang, "each item costs the same", "tiap barang harganya sama") : step === 2 ? say(lang, "lasso: two stay at home", "lasso: dua tinggal di rumah") : step === 3 ? say(lang, "ridge: everything comes, but smaller", "ridge: semua ikut, tapi lebih kecil") : say(lang, "price 5: only water is left", "harga 5: tinggal air minum")}</Say>
    </>
  );
}

const Face = ({ x, y, shut, mouth }: { x: number; y: number; shut?: boolean; mouth: string }) => <g><circle cx={x} cy={y} r="22" fill="#fff" stroke={INK} strokeWidth="2.5" />{shut ? <path d={`M${x - 11} ${y - 4}h7M${x + 4} ${y - 4}h7`} stroke={INK} strokeWidth="2.5" strokeLinecap="round" /> : <><circle cx={x - 7} cy={y - 4} r="2.5" fill={INK} /><circle cx={x + 7} cy={y - 4} r="2.5" fill={INK} /></>}<path d={`M${x - 7} ${y + 8}${mouth}`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" /></g>;
const trusted = [[0, 0, 0], trustThree(0, 0.1), trustThree(0.12, 0), trustThree(0.12, 0, true), trustThree(0.2, 0.3)];
function Whisper({ step, lang }: Props) {
  const w = trusted[step], tall = useGlide(w), xs = [92, 172, 312];
  return (
    <>
      {xs.map((x, i) => <g key={x} opacity={step && w[i] === 0 ? 0.35 : 1}><Face x={x} y={44} shut={i === 2} mouth={i === 2 ? "q7 7 14 0q-7-8-14 0" : "q7 6 14 0"} /><T x={x} y={88} bold fill={INK} size={18}>{["Ana", "Budi", "Caca"][i]}</T></g>)}
      <path d="M120 34q12-10 24 0M122 46q10-6 20 0" fill="none" stroke={A} strokeWidth="2.5" strokeLinecap="round" />
      {step === 0 ? <><T x={132} y={140} size={16}>{say(lang, "nearly the same", "hampir sama")}</T><T x={132} y={160} size={16}>{say(lang, "guess", "tebakannya")}</T><T x={312} y={140} size={16}>{say(lang, "eyes shut,", "mata tertutup,")}</T><T x={312} y={160} size={16}>{say(lang, "any number", "angka asal")}</T></>
        : <>{xs.map((x, i) => <g key={x}><rect x={x - 26} y={250 - tall[i] * 118} width="52" height={tall[i] * 118} rx="6" fill={A} /><T x={x} y={241 - tall[i] * 118} bold fill={INK} size={19}>{fixed(w[i], w[i] ? 2 : 0, lang)}</T></g>)}<path d="M40 250H364" stroke={SOFT} strokeWidth="2" /></>}
      <Say>{[say(lang, "who do you listen to?", "siapa yang kamu dengar?"), say(lang, "ridge: shares, but keeps Caca", "ridge: membagi, tapi Caca ikut"), say(lang, "lasso: only Ana is left", "lasso: tinggal Ana"), say(lang, "other jars: only Budi is left", "stoples lain: tinggal Budi"), say(lang, "elastic net: the pair stays", "elastic net: pasangannya tetap")][step]}</Say>
    </>
  );
}

const cells = Array.from({ length: 34 * 24 }, (_, i) => [i % 34, Math.floor(i / 34)]);
function Road({ step, lang }: Props) {
  const border = useMemo(() => { const f = bent(); return cells.map(([a, b]) => f((a + 0.5) / 34 * 1.42 - 0.21, (b + 0.5) / 24)); }, []);
  const x = (v: number) => 60 + v * 2.8, y = (v: number) => 262 - v * 2.6;
  const line = (r: ReturnType<typeof road>, at: number) => { const cx = r.nx * at, cy = r.ny * at; return `M${x(cx - r.ny * 150)} ${y(cy + r.nx * 150)}L${x(cx + r.ny * 150)} ${y(cy - r.nx * 150)}`; };
  if (step === 4) return (
    <>
      <g shapeRendering="crispEdges" opacity="0.16">{cells.map(([a, b], i) => <rect key={i} x={a * 11.77} y={b * 11} width="12.2" height="11.4" fill={border[i] > 0.5 ? A : B} />)}</g>
      {around.map((p, i) => { const px = ((p.x + 0.21) / 1.42) * 400, py = p.y * 264; return p.label ? <Dot key={i} x={px} y={py} r={7} /> : <Cross key={i} x={px} y={py} r={6} />; })}
      <Say>{say(lang, "a road that closes into a ring", "jalan yang menutup jadi cincin")}</Say>
    </>
  );
  const others = [0, 0.95].map(road);
  return (
    <>
      <defs><clipPath id="land"><rect x="0" y="0" width="400" height="266" /></clipPath></defs>
      <g clipPath="url(#land)">
        {step >= 2 && <><path d={line(widest, (widest.low + widest.high) / 2)} stroke={HAIR} strokeWidth={widest.wide * 2.7} /><path d={line(widest, (widest.low + widest.high) / 2)} stroke={INK} strokeWidth="3.5" strokeDasharray="12 8" /></>}
        {step === 1 && [...others, widest].map((r, i) => <path key={i} d={line(r, i === 2 ? r.low + 5 : (r.low + r.high) / 2)} stroke={INK} strokeWidth="3" />)}
      </g>
      {villages.map((v, i) => { const edge = step === 3 && widest.edge.includes(i); return <g key={i} opacity={step === 3 && !edge ? 0.3 : 1}>{edge && <circle cx={x(v.x)} cy={y(v.y)} r="15" fill="none" stroke={INK} strokeWidth="3" />}{v.team ? <Dot x={x(v.x)} y={y(v.y)} r={8} /> : <Cross x={x(v.x)} y={y(v.y)} r={7} />}</g>; })}
      <Say>{[say(lang, "two villages", "dua desa"), say(lang, "three paths, all possible", "tiga jalan, semuanya bisa"), say(lang, "the widest road", "jalan terlebar"), say(lang, `${widest.edge.length} houses hold the road`, `${widest.edge.length} rumah menahan jalannya`)][step]}</Say>
    </>
  );
}

const kilos = Array.from({ length: 141 }, (_, i) => i * 0.22);
function Pets({ step, lang }: Props) {
  const each = step >= 3, x = (v: number) => 20 + v * 12, high = 300, tallness = each ? 1 : 2.6;
  const curves = useGlide([...kilos.map((k) => tallness * hill(k, usual.cat, each ? own.cat : shared)), ...kilos.map((k) => tallness * hill(k, usual.dog, each ? own.dog : shared)), petBorder(each)]), at = curves[curves.length - 1];
  const path = (from: number) => `M${x(0)} 206` + kilos.map((k, i) => `L${x(k).toFixed(1)} ${(206 - curves[from + i] * high).toFixed(1)}`).join("") + `L${x(kilos[140])} 206Z`;
  return (
    <>
      {step >= 2 && <><path d={path(0)} fill={A} opacity="0.2" /><path d={path(141)} fill={B} opacity="0.24" /><path d={`M${x(at)} 26V206`} stroke={INK} strokeWidth="3.5" /><T x={x(at) + 8} y={38} anchor="start" bold fill={INK} size={17}>{`${fixed(petBorder(each), 1, lang)} kg`}</T></>}
      {step === 1 && ([["cat", A], ["dog", B]] as const).map(([k, color], i) => { const to = Math.min(30, usual[k] + own[k]); return <g key={k}><path d={`M${x(usual[k] - own[k])} ${150 - i * 60}H${x(to)}`} stroke={color} strokeWidth="9" strokeLinecap="round" opacity="0.4" /><circle cx={x(usual[k])} cy={150 - i * 60} r="8" fill={color} /><T x={x(usual[k])} y={132 - i * 60} bold fill={INK} size={18}>{`${fixed(usual[k], 1, lang)} kg`}</T></g>; })}
      <path d="M14 206H388" stroke={SOFT} strokeWidth="2" />{[0, 5, 10, 15, 20, 25, 30].map((v) => <T key={v} x={x(v)} y={262}>{v}</T>)}
      {pets.cat.map((v, i) => <Dot key={i} x={x(v)} y={i % 2 ? 220 : 232} r={5.5} />)}{pets.dog.map((v, i) => <Cross key={i} x={x(v)} y={v === 5 ? 243 : 226} r={5} />)}
      {step !== 1 && <><path d={`M${x(STRAY)} 206l-9-15h18Z`} fill={INK} />{step === 0 && <T x={x(STRAY)} y={182} bold fill={INK} size={18}>?</T>}{step === 4 && <T x={x(STRAY) + 14} y={186} anchor="start" bold fill={INK} size={20}>{say(lang, "a dog", "anjing")}</T>}</>}
      {step === 0 && <><Dot x={210} y={70} r={8} /><T x={226} y={76} anchor="start" bold fill={INK} size={17}>{say(lang, "cat", "kucing")}</T><Cross x={210} y={104} r={7} /><T x={226} y={110} anchor="start" bold fill={INK} size={17}>{say(lang, "dog", "anjing")}</T></>}
      <Say>{step === 0 ? say(lang, "weights in kg", "berat dalam kg") : step === 1 ? say(lang, "a middle and a spread", "nilai tengah dan sebaran") : step === 2 ? say(lang, "same spread: 7.5 kg is a cat", "sebaran sama: 7,5 kg itu kucing") : step === 3 ? say(lang, "own spread: the border moves", "sebaran sendiri: batasnya pindah") : say(lang, `7.5 kg: ${pct(1 - catness(STRAY, true))} dog`, `7,5 kg: ${pct(1 - catness(STRAY, true))} anjing`)}</Say>
    </>
  );
}

function Plants({ step, lang }: Props) {
  const small = step === 1 || step === 2, curve = step === 1 ? waterCurve : sunCurve, shape = useGlide(step === 2 ? sunCurve : waterCurve);
  if (small) return (
    <>
      {[4, 0, -4].map((v) => <g key={v}><path d={`M62 ${130 - v * 22}H380`} stroke={v ? HAIR : SOFT} strokeWidth={v ? 1.5 : 2} /><T x={54} y={135 - v * 22} anchor="end">{v ? signed(v, 0, lang) : 0}</T></g>)}
      <path d={shape.map((v, i) => `${i ? "L" : "M"}${92 + i * 64} ${130 - v * 22}`).join("")} fill="none" stroke={A} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      {shape.map((v, i) => <g key={i}><circle cx={92 + i * 64} cy={130 - v * 22} r="8" fill={A} stroke="#fff" strokeWidth="2" /><T x={92 + i * 64} y={curve[i] < 0 ? 156 - v * 22 : 114 - v * 22} bold fill={INK} size={17}>{signed(curve[i], 0, lang)}</T></g>)}
      <T x={92} y={264}>{step === 1 ? say(lang, "little water", "sedikit air") : say(lang, "shade", "teduh")}</T><T x={340} y={264}>{step === 1 ? say(lang, "a lot of water", "banyak air") : say(lang, "full sun", "terik")}</T>
      <Say>{step === 1 ? say(lang, "the water curve, in cm", "kurva air, dalam cm") : say(lang, "the sun curve, in cm", "kurva matahari, dalam cm")}</Say>
    </>
  );
  if (step === 3) return (
    <>
      {[[say(lang, "usual", "biasanya"), plantMean], [say(lang, "water", "air"), waterCurve[2]], [say(lang, "sun", "matahari"), sunCurve[3]]].reduce<{ list: [string, number, number][]; at: number }>((s, [name, v]) => ({ list: [...s.list, [name as string, v as number, s.at]], at: s.at + (v as number) }), { list: [], at: 0 }).list.map(([name, v, from], i) => <g key={name}><rect x={40 + i * 84} y={232 - (from + v) * 13} width="62" height={v * 13} rx="6" fill={i ? A : B} /><T x={71 + i * 84} y={222 - (from + v) * 13} bold fill={INK} size={18}>{i ? signed(v, 1, lang) : fixed(v, 1, lang)}</T><T x={71 + i * 84} y={254} size={16}>{name}</T></g>)}
      <rect x="300" y={232 - plants[2][3] * 13} width="62" height={plants[2][3] * 13} rx="6" fill="none" stroke={INK} strokeWidth="3" /><T x={331} y={222 - plants[2][3] * 13} bold fill={INK} size={18}>{plants[2][3]}</T><T x={331} y={254} size={16}>{say(lang, "real", "asli")}</T><path d="M24 232H376" stroke={SOFT} strokeWidth="2" />
      <Say>{say(lang, `guess ${fixed(plantGuess(2, 3), 1, lang)} cm, real ${plants[2][3]} cm`, `tebakan ${fixed(plantGuess(2, 3), 1, lang)} cm, asli ${plants[2][3]} cm`)}</Say>
    </>
  );
  return (
    <>
      {plants.flatMap((r, w) => r.map((v, s) => { const g = plantGuess(w, s); return <g key={`${w}${s}`}><rect x={96 + s * 52} y={196 - w * 44} width="48" height="40" rx="6" fill={B} opacity={0.08 + (v / 16) * 0.5} /><T x={120 + s * 52} y={(step === 4 ? 214 : 222) - w * 44} bold fill={INK} size={18}>{v}</T>{step === 4 && <T x={120 + s * 52} y={231 - w * 44} fill={INK}>{fixed(g, 1, lang)}</T>}</g>; }))}
      <T x={86} y={40} anchor="end">{say(lang, "a lot", "banyak")}</T><T x={86} y={128} anchor="end" bold fill={INK} size={16}>{say(lang, "water", "air")}</T><T x={86} y={222} anchor="end">{say(lang, "little", "sedikit")}</T><T x={120} y={258}>{say(lang, "shade", "teduh")}</T><T x={224} y={258} bold fill={INK} size={16}>{say(lang, "sun", "matahari")}</T><T x={330} y={258}>{say(lang, "full", "terik")}</T>
      <Say>{step === 0 ? say(lang, "growth of 25 plants in cm", "pertumbuhan 25 tanaman, cm") : say(lang, "above: real, below: the guess", "atas: asli, bawah: tebakan")}</Say>
    </>
  );
}

function Shadow({ step, lang }: Props) {
  const flat = 2.36, turn = step === 1 ? flat : longest, [angle, fold, line] = useGlide([turn, step === 0 ? 0 : 1, step === 0 ? 0 : 1]);
  const x = (v: number) => 200 + (v - kidMiddle.x) * 5, y = (v: number) => 134 - (v - kidMiddle.y) * 5, c = Math.cos(angle), s = Math.sin(angle);
  if (step === 3) return (
    <>
      <path d="M24 120H376" stroke={INK} strokeWidth="3" />{kids.map((k, i) => <circle key={i} cx={200 + onLine(k, longest) * 6.6} cy="120" r="9" fill={A} stroke="#fff" strokeWidth="2" />)}
      <T x={34} y={156} bold fill={INK} size={17}>{say(lang, "small", "kecil")}</T><T x={366} y={156} bold fill={INK} size={17}>{say(lang, "big", "besar")}</T>
      <T x={200 + onLine(kids[0], longest) * 6.6} y={98} bold fill={INK} size={17}>{signed(onLine(kids[0], longest), 0, lang)}</T><T x={200 + onLine(kids[11], longest) * 6.6} y={98} bold fill={INK} size={17}>{signed(onLine(kids[11], longest), 0, lang)}</T><T x={200} y={98} bold fill={INK} size={17}>0</T><path d="M200 108v24" stroke={INK} strokeWidth="2.5" />
      <Say>{say(lang, "one number per child", "satu angka per anak")}</Say>
    </>
  );
  return (
    <>
      <path d="M40 252H388M40 252V14" stroke={SOFT} strokeWidth="2" fill="none" /><T x={388} y={244} anchor="end">{say(lang, "height", "tinggi badan")}</T><T x={46} y={24} anchor="start">{say(lang, "arm span", "rentang tangan")}</T>
      <path d={`M${200 - c * 150} ${134 + s * 150}L${200 + c * 150} ${134 - s * 150}`} stroke={INK} strokeWidth="3" opacity={line} />
      {kids.map((k, i) => { const t = (k.x - kidMiddle.x) * c + (k.y - kidMiddle.y) * s, sx = 200 + t * c * 5, sy = 134 - t * s * 5; return <g key={i}><path d={`M${x(k.x)} ${y(k.y)}L${sx} ${sy}`} stroke={SOFT} strokeWidth="2" opacity={fold} /><circle cx={x(k.x)} cy={y(k.y)} r="7" fill={step === 4 ? "#fff" : B} stroke={step === 4 ? B : "#fff"} strokeWidth="2" /><circle cx={sx} cy={sy} r="6" fill={A} stroke="#fff" strokeWidth="1" opacity={fold} /></g>; })}
      <Say>{step === 0 ? say(lang, "two columns, nearly the same", "dua kolom, hampir sama") : step === 4 ? say(lang, "rebuilt from one number", "dibangun ulang dari satu angka") : say(lang, `shadows keep ${pct(shadow(turn))}`, `bayangan menyimpan ${pct(shadow(turn))}`)}</Say>
    </>
  );
}

function Snacks({ step, lang }: Props) {
  if (step === 2) return (
    <>
      {([[friends, pairs[1].friend, 104], [snacks.map((s) => s[lang]), pairs[1].snack, 296]] as const).map(([names, values, cx]) => names.map((n, i) => { const v = values[i], y = 58 + i * 38; return <g key={n}><T x={cx} y={y - 8}>{n}</T><path d={`M${cx} ${y + 2}H${cx + v * 24}`} stroke={v > 0 ? A : B} strokeWidth="12" /><path d={`M${cx} ${y - 5}v14`} stroke={INK} strokeWidth="2" /></g>; }))}
      <T x={104} y={26} bold fill={INK} size={17}>{say(lang, "Friends", "Teman")}</T><T x={296} y={26} bold fill={INK} size={17}>{say(lang, "Snacks", "Camilan")}</T><T x={40} y={250} anchor="start" bold fill={B} size={16}>{say(lang, "← salty", "← asin")}</T><T x={360} y={250} anchor="end" bold fill={A} size={16}>{say(lang, "sweet →", "manis →")}</T>
      <Say>{say(lang, "second pair: sweet or salty", "pasangan kedua: manis atau asin")}</Say>
    </>
  );
  if (step === 4) return (
    <>
      <rect x="40" y="56" width="130" height="130" rx="6" fill={B} opacity="0.4" /><T x={105} y={128} bold fill={INK} size={20}>{(1000000).toLocaleString(lang)}</T><T x={105} y={212}>{`${(1000).toLocaleString(lang)} × ${(1000).toLocaleString(lang)}`}</T><T x={204} y={128} bold fill={INK} size={26}>→</T>
      {[0, 1].map((k) => <g key={k}><rect x={240 + k * 16} y="56" width="10" height="130" rx="3" fill={A} /><rect x="288" y={56 + k * 16} width="100" height="10" rx="3" fill={A} /></g>)}<T x={338} y={128} bold fill={INK} size={20}>{(4000).toLocaleString(lang)}</T><T x={314} y={212}>{say(lang, "two pairs of lists", "dua pasang daftar")}</T>
      <Say>{say(lang, "big tables save the most", "tabel besar paling hemat")}</Say>
    </>
  );
  const count = step === 1 ? 1 : 2, table = step === 0 ? likes : rebuilt(count);
  return (
    <>
      {snacks.map((s, j) => <T key={s.en} x={104 + j * 62} y={26} bold fill={INK} size={15}>{s[lang]}</T>)}
      {table.map((r, i) => <g key={i}><T x={66} y={64 + i * 52} anchor="end" bold fill={INK} size={17}>{friends[i]}</T>{r.map((v, j) => <g key={j}><rect x={76 + j * 62} y={36 + i * 52} width="56" height="46" rx="6" fill={A} opacity={Math.max(0.04, Math.min(1, v / 10) * 0.55)} /><T x={104 + j * 62} y={65 + i * 52} bold fill={INK} size={18}>{step === 0 ? v : fixed(v, 0, lang)}</T></g>)}</g>)}
      <Say>{step === 0 ? say(lang, "20 ratings, 0 to 10", "20 nilai, 0 sampai 10") : say(lang, `${count} ${count === 1 ? "pair" : "pairs"} of lists, off by ${fixed(tableMiss(count), 1, lang)}`, `${count} pasang daftar, meleset ${fixed(tableMiss(count), 1, lang)}`)}</Say>
    </>
  );
}

const JUICE = ["#e0b43a", "#d98a35", "#4f7d4a", "#9cc08a"];
function Juice({ step, lang }: Props) {
  const glass = (cx: number, base: number, spoons: number[], unit: number, w: number) => { let y = base; return <g>{spoons.map((v, j) => { const h = Math.max(0, v) * unit; y -= h; return h > 0.4 ? <rect key={j} x={cx - w / 2} y={y} width={w} height={h} fill={JUICE[j]} stroke="#fff" strokeWidth="1" /> : null; })}<path d={`M${cx - w / 2 - 3} ${base - 10 * unit - 8}V${base + 3}H${cx + w / 2 + 3}V${base - 10 * unit - 8}`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /></g>; };
  const key = <>{fruit.map((f, j) => <g key={f.en}><rect x={12 + j * 98} y="246" width="14" height="14" rx="3" fill={JUICE[j]} /><T x={31 + j * 98} y={259} anchor="start">{f[lang]}</T></g>)}</>;
  const jug = (cx: number, base: number, k: number, unit = 12) => <g>{glass(cx, base, jugs.mix[k], unit, 62)}<path d={`M${cx + 34} ${base - 86}q24 4 22 32t-22 26`} fill="none" stroke={INK} strokeWidth="2.5" /></g>;
  return (
    <>
      {step === 0 && glasses.map((g, i) => <g key={i}>{glass(48 + i * 76, 216, g, 16, 44)}</g>)}
      {step === 1 && <>{jug(116, 190, 0)}{jug(272, 190, 1)}<T x={116} y={222} bold fill={INK} size={17}>{say(lang, "Jug 1", "Teko 1")}</T><T x={272} y={222} bold fill={INK} size={17}>{say(lang, "Jug 2", "Teko 2")}</T></>}
      {step === 2 && glasses.map((_, i) => <g key={i}>{glass(48 + i * 76, 178, poured[i], 14, 44)}<T x={48 + i * 76} y={204} bold fill={INK} size={16}>{pct(Math.min(1, jugs.share[i][0]))}</T><T x={48 + i * 76} y={226} bold fill={JUICE[2]} size={16}>{pct(Math.min(1, jugs.share[i][1]))}</T></g>)}
      {step === 3 && <>{glass(112, 190, glasses[2], 12, 56)}<path d="M112 14v32m-9-9 9 9 9-9" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><T x={132} y={34} anchor="start" bold fill={INK} size={17}>{say(lang, "pour in", "tuang")}</T><Tick x={112} y={218} r={9} />{glass(290, 190, glasses[2], 12, 56)}<path d="M290 46V14m-9 9 9-9 9 9" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><T x={310} y={34} anchor="start" bold fill={INK} size={17}>{say(lang, "take out", "ambil")}</T><No x={290} y={218} r={8} /></>}
      {step === 4 && <>{jug(116, 176, 0, 11)}{jug(272, 176, 1, 11)}<T x={116} y={210} bold fill={INK} size={20}>{say(lang, "fruit", "buah")}</T><T x={272} y={210} bold fill={INK} size={20}>{say(lang, "vegetables", "sayur")}</T></>}
      {key}
      <Say y={290}>{[say(lang, "five smoothies", "lima smoothie"), say(lang, "two jugs explain them all", "dua teko menjelaskan semuanya"), say(lang, "above: jug 1, below: jug 2", "atas: teko 1, bawah: teko 2"), say(lang, "only adding is allowed", "hanya boleh menambah"), say(lang, "parts you can name", "bagian yang bisa diberi nama")][step]}</Say>
    </>
  );
}

const House = ({ x, w, r }: { x: number; w: number; r: number }) => <g fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round"><rect x={x - w / 2} y="122" width={w} height="62" /><path d={`M${x - w / 2 - 9} 122 ${x} ${122 - r} ${x + w / 2 + 9} 122Z`} /><rect x={x - 9} y="150" width="18" height="34" fill={INK} /></g>;
const Fish = ({ x }: { x: number }) => <g fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d={`M${x - 44} 138q38-46 74 0-36 46-74 0ZM${x + 28} 138l22-20v40Z`} /><circle cx={x - 24} cy="132" r="3.5" fill={INK} /></g>;
function Door({ step, lang }: Props) {
  const wide = step === 3 ? [48, 62] : [78, 34], [w, r] = useGlide(wide);
  return (
    <>
      <T x={84} y={30} bold fill={INK} size={18}>Dina</T><T x={316} y={30} bold fill={INK} size={18}>Raka</T>
      <rect x="22" y="44" width="124" height="160" rx="10" fill="#fff" stroke={EDGE} strokeWidth="1.5" /><rect x="254" y="44" width="124" height="160" rx="10" fill="#fff" stroke={EDGE} strokeWidth="1.5" />
      {step === 4 ? <Fish x={82} /> : <House x={84} w={w} r={r} />}
      {step === 0 && <T x={316} y={134} bold size={40}>?</T>}{step === 1 && <path d="M280 170q10-60 30-30t24-30 20 60" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />}{step === 2 && <House x={316} w={78} r={34} />}{step === 3 && <House x={316} w={52} r={58} />}{step === 4 && <House x={316} w={70} r={42} />}
      <path d="M190 40v56M210 40v56M190 152v54M210 152v54" stroke={INK} strokeWidth="4" />
      {step > 0 && <><path d="M154 124h22M222 124h20m-7-7 7 7-7 7" fill="none" stroke={A} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><T x={200} y={120} bold fill={A} size={20}>{["", "?", "8", "5", "7"][step]}</T><T x={200} y={143} bold fill={A} size={20}>{["", "?", "3", "6", "4"][step]}</T></>}
      {step >= 2 && step < 4 && <T x={200} y={234} size={16}>{say(lang, `width ${step === 2 ? 8 : 5}, roof ${step === 2 ? 3 : 6}`, `lebar ${step === 2 ? 8 : 5}, atap ${step === 2 ? 3 : 6}`)}</T>}
      <Say y={276}>{[say(lang, "how do you pass this on?", "bagaimana menyampaikannya?"), say(lang, "only two numbers may pass", "hanya dua angka boleh lewat"), say(lang, "after a lot of practice", "setelah banyak latihan"), say(lang, "a new house, nearly right", "rumah baru, hampir tepat"), say(lang, "a fish comes back as a house", "ikan kembali sebagai rumah")][step]}</Say>
    </>
  );
}

const pictures: Pictures = { lasso: Backpack, "elastic-net": Whisper, svm: Road, "lda-qda": Pets, gam: Plants, pca: Shadow, svd: Snacks, nmf: Juice, autoencoder: Door };
export default function Shapes({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
