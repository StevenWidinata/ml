"use client";

import { fixed } from "@/lib/i18n";
import { hdbscan } from "@/lib/sim/cluster";
import { badRounds, cartRounds, fencesFor, groupsAfter, hamlets, height, hillsAfter, homeGap, homes, inReach, joins, leftShare, lives, LONELY, LONG, loose, mangoes, mapGaps, MIDDLE, mixed, mixedGroups, neighboursOf, net, newChild, newFriends, newPlace, oddness, park, pupils, REACH, realGaps, seats, sheep, STRAY, STRINGS, tied, usualFences, VILLAGER, walk, yard, yardGroups } from "@/lib/sim/see-groups";
import { A, B, Cross, Dot, EDGE, HAIR, INK, say, SOFT, T, useGlide, type Pictures, type Props } from "./kit";

const C = "#a87b00";
const Say = ({ children, y = 288 }: { children: string; y?: number }) => <T x={200} y={y} bold fill={INK} size={18}>{children}</T>;
/** One row: a colour and a shape for each group, a small ring for a loner. */
const Mark = ({ x, y, g, r = 6 }: { x: number; y: number; g: number; r?: number }) => (g < 0 ? <circle cx={x} cy={y} r={r * 0.75} fill="#fff" stroke={SOFT} strokeWidth="2" /> : g === 0 ? <Dot x={x} y={y} r={r} /> : g === 1 ? <Cross x={x} y={y} r={r * 0.85} /> : <path d={`M${x} ${y - r * 1.15}l${r * 1.1} ${r * 1.95}h${-2.2 * r}Z`} fill={C} stroke="#fff" strokeWidth="1" />);

const start = cartRounds[0].centres;
function Carts({ step, lang }: Props) {
  const now = step === 4 ? badRounds.at(-1)! : cartRounds[Math.min(Math.max(step - 1, 0), cartRounds.length - 1)], x = (v: number) => 20 + v * 3.6, y = (v: number) => 268 - v * 2.72;
  const at = useGlide((step === 0 ? start : now.centres).flat());
  return (
    <>
      <rect x="6" y="6" width="388" height="258" rx="12" fill="#eef2e2" />
      {step > 0 && park.map((p, i) => <path key={i} d={`M${x(p[0])} ${y(p[1])}L${x(now.centres[now.labels[i]][0])} ${y(now.centres[now.labels[i]][1])}`} stroke={EDGE} strokeWidth="1.5" />)}
      {park.map((p, i) => (step === 0 ? <circle key={i} cx={x(p[0])} cy={y(p[1])} r="6" fill={SOFT} /> : <Mark key={i} x={x(p[0])} y={y(p[1])} g={now.labels[i]} />))}
      {[A, B, C].map((fill, k) => <g key={k} transform={`translate(${x(at[k * 2])} ${y(at[k * 2 + 1])}) scale(0.78)`}><path d="M0-6V-26" stroke={INK} strokeWidth="2.5" /><path d="M-18-22Q0-44 18-22Z" fill={fill} stroke="#fff" strokeWidth="1.5" /><rect x="-15" y="-8" width="30" height="17" rx="4" fill={fill} stroke="#fff" strokeWidth="2" /><circle cx="-8" cy="11" r="4.5" fill={INK} /><circle cx="8" cy="11" r="4.5" fill={INK} /></g>)}
      <Say y={290}>{step === 0 ? say(lang, "three carts, anywhere", "tiga gerobak, di mana saja") : step === 4 ? say(lang, `stuck: ${fixed(walk(now), 0, lang)} m to walk`, `macet: jalan ${fixed(walk(now), 0, lang)} m`) : say(lang, `${fixed(walk(now), 0, lang)} m to walk`, `jalan ${fixed(walk(now), 0, lang)} m`)}</Say>
    </>
  );
}

const names = "ABCDEFGH", order = [2, 0, 1, 3, 4, 5, 6, 7];
const bridges = (() => {
  const at: Record<number, [number, number]> = Object.fromEntries(order.map((v, i) => [v, [64 + i * 42, 0]]));
  return joins.map((j) => { const [xa, ha] = at[j.a], [xb, hb] = at[j.b]; at[j.id] = [(xa + xb) / 2, j.km]; return { xa, ha, xb, hb, km: j.km }; });
})();
function Joins({ step, lang }: Props) {
  if (step >= 3) {
    const y = (km: number) => 226 - km * 2.9, cut = (joins[4].km + joins[5].km) / 2, side = (x: number) => (x < 170 ? A : x < 255 ? B : C);
    return (
      <>
        {[0, 20, 40, 60].map((v) => <g key={v}><path d={`M46 ${y(v)}H388`} stroke={v ? HAIR : SOFT} strokeWidth={v ? 1.5 : 2} /><T x={40} y={y(v) + 5} anchor="end">{v}</T></g>)}<T x={14} y={18} anchor="start">km</T>
        {bridges.map((b, i) => <path key={i} d={`M${b.xa} ${y(b.ha)}V${y(b.km)}H${b.xb}V${y(b.hb)}`} fill="none" stroke={step === 4 && i < 5 ? side((b.xa + b.xb) / 2) : INK} strokeWidth="3.5" strokeLinejoin="round" opacity={step === 4 && i >= 5 ? 0.35 : 1} />)}
        {order.map((v, i) => <T key={v} x={64 + i * 42} y={248} bold fill={step === 4 ? side(64 + i * 42) : INK} size={18}>{names[v]}</T>)}
        {step === 4 && <><path d={`M46 ${y(cut)}H388`} stroke={INK} strokeWidth="2.5" strokeDasharray="8 6" /><T x={388} y={y(cut) - 8} anchor="end" bold fill={INK} size={17}>{say(lang, "cut", "potong")}</T></>}
        <Say>{step === 3 ? say(lang, "higher bridge = farther apart", "jembatan tinggi = lebih jauh") : say(lang, "cut at the big jump: 3 groups", "potong di lompatan: 3 kelompok")}</Say>
      </>
    );
  }
  const done = [0, 3, 5][step], group = groupsAfter(done), x = (v: number) => 14 + v * 3.7, y = (v: number) => 268 - v * 2.8, tone = (i: number) => (group.filter((g) => g === group[i]).length < 2 ? null : hamlets[i][1] > 60 ? C : hamlets[i][0] > 50 ? B : A);
  return (
    <>
      {joins.slice(0, done).map((j, i) => { let near = { d: Infinity, a: 0, b: 0 }; const from = j.a < 8 ? [j.a] : joins.find((k) => k.id === j.a)!.of, to = j.b < 8 ? [j.b] : joins.find((k) => k.id === j.b)!.of; from.forEach((a) => to.forEach((b) => { const d = Math.hypot(hamlets[a][0] - hamlets[b][0], hamlets[a][1] - hamlets[b][1]); if (d < near.d) near = { d, a, b }; })); return <path key={i} d={`M${x(hamlets[near.a][0])} ${y(hamlets[near.a][1])}L${x(hamlets[near.b][0])} ${y(hamlets[near.b][1])}`} stroke={tone(near.a) ?? INK} strokeWidth="14" strokeLinecap="round" opacity="0.45" />; })}
      {hamlets.map((h, i) => <g key={i} transform={`translate(${x(h[0])} ${y(h[1])})`}><path d="M-13 12V-3L0-15 13-3V12Z" fill={tone(i) ?? "#fff"} stroke={tone(i) ? "#fff" : INK} strokeWidth="2" strokeLinejoin="round" /><T x={0} y={8} bold fill={tone(i) ? "#fff" : INK}>{names[i]}</T></g>)}
      <Say>{say(lang, `${8 - done} groups`, `${8 - done} kelompok`)}</Say>
    </>
  );
}

const grown = [0, 1, 2, 3, 4, 5, 6, 7], reached = yardGroups(REACH), stretched = yardGroups(LONG);
function Hands({ step, lang }: Props) {
  const x = (v: number) => 62 + v * 2.7, y = (v: number) => 268 - v * 2.7, who = 7, reach = step === 4 ? LONG : REACH;
  const label = (i: number) => (step === 0 ? -2 : step === 1 ? (i === who ? 0 : -2) : step === 2 ? (grown.includes(i) ? 0 : -2) : (step === 3 ? reached : stretched)[i]);
  return (
    <>
      <defs><clipPath id="yard"><rect x="0" y="0" width="400" height="268" /></clipPath></defs>
      {step > 0 && step !== 3 && <circle clipPath="url(#yard)" cx={x(yard[who][0])} cy={y(yard[who][1])} r={reach * 2.7} fill={HAIR} opacity="0.6" stroke={INK} strokeWidth="2.5" strokeDasharray="7 5" />}
      {step > 0 && step < 4 && yard.flatMap((p, i) => inReach(i, REACH).filter((j) => (step === 1 ? i === who : i < j && (step === 3 ? reached[i] >= 0 && reached[j] >= 0 : grown.includes(i) && grown.includes(j)))).map((j) => <path key={`${i}-${j}`} d={`M${x(p[0])} ${y(p[1])}L${x(yard[j][0])} ${y(yard[j][1])}`} stroke={EDGE} strokeWidth="3" />))}
      {yard.map((p, i) => (label(i) === -2 ? <circle key={i} cx={x(p[0])} cy={y(p[1])} r="6" fill={SOFT} /> : <Mark key={i} x={x(p[0])} y={y(p[1])} g={label(i)} r={7} />))}
      <Say>{[say(lang, "how many groups?", "ada berapa kelompok?"), say(lang, `${inReach(who, REACH).length} others in reach`, `${inReach(who, REACH).length} anak lain terjangkau`), say(lang, "hand in hand along the line", "bergandengan sepanjang barisan"), say(lang, "2 groups, 3 loners", "2 kelompok, 3 sendirian"), say(lang, "arms too long: 1 group", "lengan terlalu panjang: 1 kelompok")][step]}</Say>
    </>
  );
}

const lasting = hdbscan(mixed, 5), byPlace = (labels: number[]) => { const names = new Map<number, number>(); [0, 9, 18].forEach((from, k) => { for (let i = from; i < (k === 2 ? mixed.length : from + 9); i++) if (labels[i] >= 0 && !names.has(labels[i])) names.set(labels[i], k); }); return labels.map((v) => (v < 0 ? -1 : names.get(v)!)); };
function Lives({ step, lang }: Props) {
  if (step === 3) {
    const x = (v: number) => 122 + v * 6.1, rows: [string, string, number][] = [[say(lang, "tight 1", "rapat 1"), A, 0], [say(lang, "tight 2", "rapat 2"), B, 1], [say(lang, "loose", "renggang"), C, 2], [say(lang, "1 + 2", "1 + 2"), EDGE, 3]];
    return (
      <>
        {[0, 10, 20, 30, 40].map((v) => <g key={v}><path d={`M${x(v)} 20V222`} stroke={HAIR} strokeWidth="1.5" /><T x={x(v)} y={242}>{v}</T></g>)}
        {rows.map(([name, color, k], i) => <g key={k}><rect x={x(lives[k].from)} y={30 + i * 48} width={x(lives[k].to) - x(lives[k].from)} height="28" rx="6" fill={color} /><T x={112} y={50 + i * 48} anchor="end" bold fill={INK} size={17}>{name}</T></g>)}
        <T x={256} y={262}>{say(lang, "reach", "jangkauan")}</T><Say>{say(lang, "how long each group lives", "berapa lama tiap kelompok hidup")}</Say>
      </>
    );
  }
  const labels = step === 0 ? null : step === 4 ? byPlace(lasting) : byPlace(mixedGroups(step === 1 ? 5 : 22)), x = (v: number) => 12 + v * 3.8, y = (v: number) => 266 - v * 2.7, reach = step === 1 ? 5 : 22;
  return (
    <>
      {(step === 1 || step === 2) && <g><ellipse cx={step === 1 ? 40 : 100} cy={step === 1 ? 40 : 76} rx={reach * 3.8} ry={reach * 2.7} fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="6 5" /><T x={step === 1 ? 68 : 100} y={step === 1 ? 46 : 82} anchor={step === 1 ? "start" : "middle"} bold fill={INK} size={16}>{say(lang, `reach ${reach}`, `jangkauan ${reach}`)}</T></g>}
      {mixed.map((p, i) => (labels ? <Mark key={i} x={x(p[0])} y={y(p[1])} g={labels[i]} /> : <circle key={i} cx={x(p[0])} cy={y(p[1])} r="6" fill={SOFT} />))}
      <Say>{[say(lang, "two tight, one loose", "dua rapat, satu renggang"), say(lang, "the loose group is lost", "kelompok renggang hilang"), "", "", say(lang, "all three found", "ketiganya ketemu")][step] || say(lang, "two groups became one", "dua kelompok jadi satu")}</Say>
    </>
  );
}

const spots = Array.from({ length: 101 }, (_, i) => i * 0.2);
function Mangoes({ step, lang }: Props) {
  const hills = hillsAfter([0, 0, 0, 5, 40][step]), flat = useGlide(hills.flatMap((h) => [h.share, h.at, h.wide])), x = (v: number) => 14 + v * 18.6, now = [0, 1].map((k) => ({ share: flat[k * 3], at: flat[k * 3 + 1], wide: flat[k * 3 + 2] }));
  const path = (k: number) => `M${x(0)} 200${spots.map((s) => `L${x(s).toFixed(1)} ${(200 - height(now[k], s) * 620).toFixed(1)}`).join("")}V200Z`, asked = step === 2 ? 9 : step === 4 ? 6 : -1;
  return (
    <>
      {step > 0 && <><path d={path(0)} fill={A} opacity="0.24" /><path d={path(1)} fill={B} opacity="0.24" /></>}
      <path d="M8 200H392" stroke={SOFT} strokeWidth="2" />{[0, 5, 10, 15, 20].map((v) => <T key={v} x={v === 20 ? 392 : x(v)} y={252} anchor={v === 20 ? "end" : "middle"}>{v === 20 ? "20 m" : v}</T>)}
      {mangoes.map((m, i) => { const left = leftShare(hills, m), r = 7.5; return <g key={i}>{step < 2 ? <circle cx={x(m)} cy="218" r={r} fill={step ? "#fff" : "#d99a3c"} stroke={SOFT} strokeWidth="1.5" /> : <><circle cx={x(m)} cy="218" r={r} fill={B} /><clipPath id={`m${i}`}><rect x={x(m) - r} y="210" width={r * 2 * left} height="16" /></clipPath><circle cx={x(m)} cy="218" r={r} fill={A} clipPath={`url(#m${i})`} /></>}{i === asked && <><circle cx={x(m)} cy="218" r="12" fill="none" stroke={INK} strokeWidth="3" /><path d={`M${x(m)} 204V${step === 4 ? 66 : 84}`} stroke={INK} strokeWidth="2" strokeDasharray="4 4" /><T x={x(m) + (step === 4 ? 8 : 0)} y={step === 4 ? 60 : 50} anchor={step === 4 ? "start" : "middle"} bold fill={A} size={18}>{say(lang, `left ${fixed(left * 100, 0, lang)}%`, `kiri ${fixed(left * 100, 0, lang)}%`)}</T><T x={x(m) + (step === 4 ? 8 : 0)} y={step === 4 ? 82 : 72} anchor={step === 4 ? "start" : "middle"} bold fill={B} size={18}>{say(lang, `right ${fixed(100 - left * 100, 0, lang)}%`, `kanan ${fixed(100 - left * 100, 0, lang)}%`)}</T></>}</g>; })}
      <Say>{[say(lang, "mangoes along the path", "mangga di sepanjang jalan"), say(lang, "a guess: two equal trees", "tebakan: dua pohon sama"), say(lang, "every mango is shared out", "tiap mangga dibagi"), say(lang, "the hills move and change", "bukitnya bergeser dan berubah"), say(lang, "one narrow, one wide", "satu sempit, satu lebar")][step]}</Say>
    </>
  );
}

const plans = [0, 30, 400].map((r) => seats(r)), gaps = mapGaps(plans[2]);
const spread = (map: [number, number][]) => { const low = [0, 1].map((d) => Math.min(...map.map((p) => p[d]))), high = [0, 1].map((d) => Math.max(...map.map((p) => p[d]))), k = 218 / Math.max(high[0] - low[0], high[1] - low[1]); return map.map((p) => [200 + (p[0] - (low[0] + high[0]) / 2) * k * 1.25, 134 - (p[1] - (low[1] + high[1]) / 2) * k] as [number, number]); };
const drawn = [plans[0], plans[1], plans[2], plans[2], plans[2].map((p) => [p[1], -p[0]] as [number, number])].map(spread);
const centre = (map: [number, number][], g: number) => [0, 1].map((d) => map.filter((_, i) => pupils[i].group === g).reduce((s, p) => s + p[d], 0) / 7);
function Seats({ step, lang }: Props) {
  const flat = useGlide(drawn[step].flat()), m = [0, 1, 2].map((g) => centre(drawn[2], g));
  return (
    <>
      <rect x="6" y="6" width="388" height="258" rx="12" fill="none" stroke={HAIR} strokeWidth="2" />
      {step === 3 && [1, 2].map((g) => { const mx = (m[0][0] + m[g][0]) / 2, my = (m[0][1] + m[g][1]) / 2; return <g key={g}><path d={`M${m[0][0]} ${m[0][1]}L${m[g][0]} ${m[g][1]}`} stroke={INK} strokeWidth="2.5" strokeDasharray="7 5" /><rect x={mx - 58} y={my - 24} width="116" height="46" rx="8" fill="#fff" stroke={EDGE} strokeWidth="1.5" /><T x={mx} y={my - 5}>{say(lang, `map ${fixed(gaps[g - 1], 0, lang)}`, `peta ${fixed(gaps[g - 1], 0, lang)}`)}</T><T x={mx} y={my + 15} bold fill={INK} size={17}>{say(lang, `real ${fixed(realGaps[g - 1], 0, lang)}`, `asli ${fixed(realGaps[g - 1], 0, lang)}`)}</T></g>; })}
      {pupils.map((p, i) => <Mark key={i} x={flat[i * 2]} y={flat[i * 2 + 1]} g={p.group} r={7} />)}
      <Say y={290}>{[say(lang, "everybody sits anywhere", "semua duduk di mana saja"), say(lang, "after 30 small moves", "setelah 30 geseran kecil"), say(lang, "friends sit together", "teman duduk bersama"), say(lang, "the gaps are not real", "jaraknya tidak nyata"), say(lang, "turned, and just as good", "diputar, sama bagusnya")][step]}</Say>
    </>
  );
}

const full = net(STRINGS), thin = net(1), child = newPlace(full.map);
function Strings({ step, lang }: Props) {
  const x = (v: number) => 200 + v * 172, y = (v: number) => 134 - v * 116, map = step < 2 ? loose : step === 4 ? thin.map : full.map, flat = useGlide(map.flat()), links = step === 0 ? [] : step === 4 ? thin.links : full.links;
  const at = (i: number) => [x(flat[i * 2]), y(flat[i * 2 + 1])];
  return (
    <>
      {links.map(([a, b]) => <path key={`${a}-${b}`} d={`M${at(a).join(" ")}L${at(b).join(" ")}`} stroke={EDGE} strokeWidth="2.5" />)}
      {step === 3 && newFriends.map((j) => <path key={j} d={`M${x(child[0])} ${y(child[1])}L${at(j).join(" ")}`} stroke={INK} strokeWidth="3" />)}
      {tied.map((r, i) => <Mark key={i} x={at(i)[0]} y={at(i)[1]} g={r.group} r={8} />)}
      {step === 3 && <><circle cx={x(child[0])} cy={y(child[1])} r="15" fill="#fff" stroke={INK} strokeWidth="3" /><Mark x={x(child[0])} y={y(child[1])} g={newChild.group} r={7} /><T x={x(child[0])} y={y(child[1]) + 54} bold fill={INK} size={17}>{say(lang, "new", "baru")}</T></>}
      <Say>{[say(lang, "a muddle of 18 children", "18 anak campur aduk"), say(lang, `${STRINGS} strings for each child`, `${STRINGS} tali tiap anak`), say(lang, "pull, and the map opens", "tarik, dan petanya terbuka"), say(lang, "a new child finds the right place", "anak baru menemukan tempatnya"), say(lang, `1 string each: ${thin.pieces} pieces`, `1 tali tiap anak: ${thin.pieces} potongan`)][step]}</Say>
    </>
  );
}

const Sheep = ({ x, y, on }: { x: number; y: number; on?: boolean }) => <g transform={`translate(${x} ${y})`}>{on && <circle r="17" fill="none" stroke={INK} strokeWidth="3" />}<path d="M-4 5v6M4 5v6" stroke={INK} strokeWidth="2.5" /><ellipse rx="10" ry="7.5" fill="#fff" stroke={INK} strokeWidth="2" /><circle cx="9" cy="-3" r="4.5" fill={INK} /></g>;
const farFences = fencesFor(STRAY, 35), midFences = fencesFor(MIDDLE, 35), farUsual = usualFences(STRAY), midUsual = usualFences(MIDDLE);
function Fences({ step, lang }: Props) {
  if (step === 4) return (
    <>
      {([[say(lang, "far sheep", "domba jauh"), farUsual, A], [say(lang, "sheep in the flock", "domba di kawanan"), midUsual, B]] as const).map(([name, v, color], i) => <g key={i}><T x={24} y={64 + i * 96} anchor="start" bold fill={INK} size={18}>{name}</T><rect x="24" y={76 + i * 96} width={v * 58} height="34" rx="6" fill={color} /><T x={34 + v * 58} y={100 + i * 96} anchor="start" bold fill={INK} size={20}>{fixed(v, 1, lang)}</T></g>)}
      <Say>{say(lang, "fences needed, over 200 games", "pagar dari 200 permainan")}</Say>
    </>
  );
  const x = (v: number) => 8 + v * 3.84, y = (v: number) => 264 - v * 2.56, list = step === 0 ? [] : step === 3 ? midFences : farFences.slice(0, step), who = step === 3 ? MIDDLE : STRAY;
  let pen = [0, 0, 100, 100];
  list.forEach((f) => { const d = f.up ? 0 : 1, below = sheep[who][d] <= f.at; pen = pen.map((v, k) => (k === d && !below ? f.at : k === d + 2 && below ? f.at : v)); });
  return (
    <>
      <rect x={x(0)} y={y(100)} width="384" height="256" rx="6" fill="#dfe8ca" />
      {step > 0 && <rect x={x(pen[0])} y={y(pen[3])} width={(pen[2] - pen[0]) * 3.84} height={(pen[3] - pen[1]) * 2.56} fill="#fff" opacity="0.75" />}
      {list.map((f, i) => <path key={i} d={f.up ? `M${x(f.at)} ${y(f.box[1])}V${y(f.box[3])}` : `M${x(f.box[0])} ${y(f.at)}H${x(f.box[2])}`} stroke="#7a5a3c" strokeWidth="5" />)}
      {sheep.map((s, i) => <Sheep key={i} x={x(s[0])} y={y(s[1])} on={step > 0 && i === who} />)}
      <Say y={290}>{step === 0 ? say(lang, "which one is odd?", "mana yang aneh?") : step === 3 ? say(lang, `alone after ${midFences.length} fences`, `sendirian setelah ${midFences.length} pagar`) : step === 1 ? say(lang, "1 fence, still company", "1 pagar, masih ada teman") : say(lang, `alone after ${farFences.length} fences`, `sendirian setelah ${farFences.length} pagar`)}</Say>
    </>
  );
}

/** How near the neighbours of a house are to their own neighbours. */
const among = (i: number) => neighboursOf(i).reduce((s, j) => s + homeGap(j), 0) / 4;
function Homes({ step, lang }: Props) {
  const x = (v: number) => 4 + v * 3.1, y = (v: number) => 292 - v * 2.35, asked = [[], [LONELY], [VILLAGER], [LONELY, VILLAGER], [LONELY, VILLAGER]][step];
  const lines = asked.flatMap((i) => neighboursOf(i).map((j) => [i, j]));
  return (
    <>
      {lines.map(([i, j]) => <path key={`${i}-${j}`} d={`M${x(homes[i][0])} ${y(homes[i][1])}L${x(homes[j][0])} ${y(homes[j][1])}`} stroke={i === LONELY ? A : B} strokeWidth="3" strokeDasharray={step === 3 ? "4 5" : "none"} opacity={step === 4 ? 0.35 : 1} />)}
      {homes.map((h, i) => { const on = asked.includes(i), tone = i === LONELY ? A : B; return <g key={i} transform={`translate(${x(h[0])} ${y(h[1])}) scale(${on ? 1.35 : 1})`}><path d="M-8 8V-2L0-10 8-2V8Z" fill={on ? tone : "#fff"} stroke={on ? "#fff" : INK} strokeWidth="1.8" strokeLinejoin="round" /></g>; })}
      {(step === 1 || step === 2) && <T x={196} y={step === 1 ? 222 : 50} anchor={step === 1 ? "start" : "end"} bold fill={step === 1 ? A : B} size={20}>{`${fixed(homeGap(asked[0]), 0, lang)} m`}</T>}
      {step === 3 && <><T x={98} y={164} anchor="start" bold fill={A} size={20}>{`${fixed(among(LONELY), 0, lang)} m`}</T><T x={196} y={50} anchor="end" bold fill={B} size={20}>{`${fixed(among(VILLAGER), 0, lang)} m`}</T></>}
      {step === 4 && [[LONELY, A, 0, 34], [VILLAGER, B, 0, -20]].map(([i, color, dx, dy]) => <T key={i} x={x(homes[+i][0]) + +dx} y={y(homes[+i][1]) + +dy} bold fill={String(color)} size={24}>{fixed(oddness[+i], 1, lang)}</T>)}
      <T x={28} y={190} anchor="start" size={16}>{say(lang, "town", "kota")}</T><T x={388} y={228} anchor="end" size={16}>{say(lang, "village", "desa")}</T>
      <Say>{[say(lang, "which house is odd?", "rumah mana yang aneh?"), say(lang, "average to 4 neighbours", "rata-rata ke 4 tetangga"), say(lang, "just as far as the other", "sama jauhnya"), say(lang, "how near are their neighbours?", "seberapa dekat tetangga mereka?"), say(lang, "1 is normal, 2.3 is odd", "1 itu normal, 2,3 itu aneh")][step]}</Say>
    </>
  );
}

const pictures: Pictures = { "k-means": Carts, hierarchical: Joins, dbscan: Hands, hdbscan: Lives, gmm: Mangoes, tsne: Seats, umap: Strings, "isolation-forest": Fences, lof: Homes };
export default function Groups({ slug, ...props }: Props & { slug: string }) {
  const Picture = pictures[slug];
  return <Picture {...props} />;
}
