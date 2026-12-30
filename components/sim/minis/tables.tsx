"use client";

import { A, B, EDGE, Grid, HAIR, INK, Mark, SOFT, T } from "@/components/lesson/pictures/kit";
import { fixed } from "@/lib/i18n";
import { crowd, hill, OWN, peeks, remember, riddle, rightShare, SHARED, talk, TOWNS, townMap, worlds } from "@/lib/sim/table-nets";
import { MiniFrame, type Mini, type MiniProps } from "../mini-lab";

const frame = "block w-full rounded-lg bg-page", tag = (en: string, id: string) => ({ en, id }), line = (v: number[], x: (i: number) => number, y: (v: number) => number) => v.map((q, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(q).toFixed(1)}`).join("");

const embeddings: Mini = {
  intro: tag("Nine towns, and what each one buys. Every town starts with two random numbers, which are its place on this map. The network moves them to guess the sales better. Live.", "Sembilan kota, dan apa yang dibeli masing-masing. Tiap kota mulai dengan dua angka acak, yaitu tempatnya di peta ini. Jaringannya menggesernya supaya tebakan penjualannya lebih baik. Langsung."),
  controls: [{ key: "rounds", label: tag("Rounds of learning", "Putaran belajar"), values: [0, 5, 10, 20, 40, 80, 160, 320], start: 0 }], redraw: true,
  run: (v, lang, seed) => {
    const m = townMap(v.rounds as number, seed), x = (a: number) => 190 + a * 62, y = (a: number) => 136 - a * 44, en = lang === "en", named: [number, number][] = [];
    const free = (a: number, b: number) => { const ok = named.every(([c, d]) => Math.abs(a - c) > 66 || Math.abs(b - d) > 14); if (ok) named.push([a, b]); return ok; };
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Map of the towns" : "Peta kota"} className={frame}>{m.at.map((e, i) => <g key={i}><Mark x={x(e[0])} y={y(e[1])} g={TOWNS[i][1]} r={8} />{free(x(e[0]), y(e[1])) && <T x={x(e[0]) + 13} y={y(e[1]) + 5} anchor="start" bold fill={INK} size={14}>{TOWNS[i][0]}</T>}</g>)}{(en ? ["by the sea", "mountains", "city"] : ["tepi laut", "gunung", "kota besar"]).map((k, g) => <g key={k}><Mark x={[60, 174, 292][g]} y={282} g={g} r={7} /><T x={[72, 186, 304][g]} y={287} anchor="start">{k}</T></g>)}</svg>,
      rows: [[en ? "Towns whose nearest town is of their kind" : "Kota yang kota terdekatnya sejenis", `${m.right} / 9`], [en ? "Typical error of the sales guess" : "Kesalahan umum tebakan penjualan", fixed(m.miss, 1, lang)]], facts: { right: m.right } };
  },
};

const tabm: Mini = {
  intro: tag("26 noisy points. All members share the big weights and own only a few multipliers. Thin lines are members, the thick one is their average. Trained live.", "26 titik dengan noise. Semua anggota berbagi bobot besar dan hanya punya beberapa pengali sendiri. Garis tipis adalah anggota, garis tebal rata-ratanya. Dilatih langsung."),
  controls: [{ key: "members", label: tag("Members", "Anggota"), values: [1, 2, 4, 8, 16], start: 1 }], redraw: true,
  run: (v, lang, seed) => {
    const k = v.members as number, c = crowd(k, seed + 3), x = (a: number) => 200 + a * 180, y = (a: number) => 150 - a * 70, en = lang === "en", at = (i: number) => x(c.grid[i]);
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Points and the learned curves" : "Titik dan kurva hasil belajar"} className={frame}><path d={line(c.grid.map(hill), at, y)} fill="none" stroke={EDGE} strokeWidth="7" opacity=".45" />{c.lines.map((l, i) => <path key={i} d={line(l, at, y)} fill="none" stroke={B} strokeWidth="1.5" opacity=".6" />)}<path d={line(c.together, at, y)} fill="none" stroke={A} strokeWidth="4" />{c.X.map((a, i) => <circle key={i} cx={x(a).toFixed(1)} cy={y(c.Y[i]).toFixed(1)} r="4.5" fill="#fff" stroke={INK} strokeWidth="1.5" />)}</svg>,
      rows: [[en ? "Error of one member, on average" : "Kesalahan satu anggota, rata-rata", fixed(c.each, 2, lang)], [en ? "Error of the average" : "Kesalahan rata-ratanya", fixed(c.all, 2, lang)], [en ? "Weights in total" : "Jumlah bobot", String(c.weights)], [en ? "As separate networks" : "Sebagai jaringan terpisah", String(k * SHARED)]], facts: { own: OWN } };
  },
};

const ft: Mini = {
  intro: tag("Bath or fridge, and a temperature: good only if the two fit together. All other columns are chatter. A stand-in for attention: every pair of columns gets a weight of its own. Live.", "Bak mandi atau kulkas, dan sebuah suhu: baik hanya kalau keduanya cocok. Kolom lainnya cuma obrolan. Pengganti attention: tiap pasangan kolom mendapat bobot sendiri. Langsung."),
  controls: [{ key: "pairs", label: tag("Let the columns talk in pairs", "Biarkan kolomnya berbicara berpasangan"), start: false }, { key: "columns", label: tag("Columns", "Kolom"), values: [2, 4, 8, 16, 24], start: 4 }, { key: "rows", label: tag("Rows to learn from", "Baris untuk belajar"), values: [40, 80, 160, 320, 640], start: 160 }], redraw: true,
  run: (v, lang, seed) => {
    const n = v.columns as number, t = talk(n, v.pairs as boolean, v.rows as number, seed), en = lang === "en", s = Math.min(24, 260 / n), names = en ? ["temperature", "thing"] : ["suhu", "benda"];
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Which column the temperature listens to" : "Kolom yang didengar suhu"} className={frame}><T x={20} y={28} anchor="start" bold fill={INK} size={16}>{en ? "Whom does the temperature listen to?" : "Suhu mendengarkan siapa?"}</T>{Array.from({ length: n - 1 }, (_, i) => i + 1).map((i) => { const w = v.pairs ? t.heard[i] : 0, h = Math.min(30, s - 1), y = 44 + (i - 1) * Math.min(34, 244 / (n - 1)); return <g key={i}><rect x="110" y={y} width={Math.max(2, w * 260)} height={Math.min(h, 24)} rx="3" fill={i === 1 ? A : B} />{(n < 17 || i === 1) && <T x={102} y={y + Math.min(h, 24) / 2 + 5} anchor="end" size={n > 8 ? 12 : 14}>{i === 1 ? names[1] : `${en ? "column" : "kolom"} ${i + 1}`}</T>}</g>; })}</svg>,
      rows: [[en ? "Right on new rows" : "Benar di baris baru", `${fixed(t.score * 100, 0, lang)}%`], [en ? "Looks from column to column" : "Lirikan antar kolom", v.pairs ? String(t.pairs) : "0"]], facts: { score: t.score } };
  },
};

const tabpfn: Mini = {
  intro: tag("The real rule is hidden. The helper has seen many made-up tables before, keeps the ones that fit your rows, and lets them vote. It never trains on your rows. Live.", "Aturan aslinya tersembunyi. Pembantunya pernah melihat banyak tabel buatan, menyimpan yang cocok dengan barismu, dan membiarkan mereka memilih. Ia tidak pernah berlatih di barismu. Langsung."),
  controls: [{ key: "seen", label: tag("Made-up tables it has seen", "Tabel buatan yang pernah dilihat"), values: [3, 10, 30, 100, 300, 1000, 3000], start: 10 }, { key: "rows", label: tag("Your rows", "Barismu"), values: [2, 4, 8, 16, 32], start: 8 }], redraw: true,
  run: (v, lang, seed) => {
    const r = riddle(v.rows as number, seed + 4), { chance, trust } = remember(worlds(v.seen as number), r.rows), en = lang === "en", N = 24, map = Array.from({ length: N * N }, (_, i) => chance(-1 + ((i % N) + 0.5) / (N / 2), 1 - (Math.floor(i / N) + 0.5) / (N / 2)) - 0.5), top = Math.max(...trust), score = rightShare(chance, r.truth);
    const zero = rightShare((x, y) => r.rows.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a)).label, r.truth);
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "What the helper believes at each place" : "Dugaan pembantu di tiap tempat"} className={frame}><g opacity=".45"><Grid values={map} wide={N} x={62} y={12} s={11.5} signed /></g>{r.rows.map((p, i) => <Mark key={i} x={62 + (p.x + 1) * 138} y={12 + (1 - p.y) * 138} g={p.label ? 0 : 1} r={8} />)}</svg>,
      rows: [[en ? "Tables that fit your rows best" : "Tabel yang paling cocok dengan barismu", String(trust.filter((t) => t > top * 0.99).length)], [en ? "Right on new rows" : "Benar di baris baru", `${fixed(score * 100, 0, lang)}%`], [en ? "Copying the nearest row instead" : "Kalau hanya meniru baris terdekat", `${fixed(zero * 100, 0, lang)}%`]], facts: { score } };
  },
};

const tabnet: Mini = {
  intro: tag("120 made-up rows with eight columns. Three of them carry the answer. At each look a mask opens a few columns, and the next look works on what is still unexplained. Live.", "120 baris buatan dengan delapan kolom. Tiga di antaranya memuat jawabannya. Di tiap lirikan sebuah topeng membuka beberapa kolom, dan lirikan berikutnya mengerjakan sisanya. Langsung."),
  controls: [{ key: "looks", label: tag("Looks", "Lirikan"), values: [1, 2, 3, 4, 5, 6], start: 1 }, { key: "picky", label: tag("How picky the mask is", "Seberapa pemilih topengnya"), values: [0.3, 1, 2, 4, 8], start: 4, show: (v, lang) => fixed(v, v < 1 ? 1 : 0, lang) }], redraw: true,
  run: (v, lang, seed) => {
    const p = peeks(v.looks as number, v.picky as number, seed), en = lang === "en";
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Columns opened at each look" : "Kolom yang dibuka di tiap lirikan"} className={frame}>{Array.from({ length: 8 }, (_, c) => <T key={c} x={122 + c * 35} y={28} bold fill={INK}>{c + 1}</T>)}<T x={12} y={28} anchor="start">{en ? "column" : "kolom"}</T>{p.masks.map((m, s) => <g key={s}><T x={12} y={63 + s * 42} anchor="start" fill={INK}>{en ? `look ${s + 1}` : `lihat ${s + 1}`}</T>{m.map((w, c) => <rect key={c} x={107 + c * 35} y={42 + s * 42} width="31" height="34" rx="5" fill={w > 0 ? A : HAIR} fillOpacity={w > 0 ? 0.25 + w * 0.75 : 1} stroke={w > 0 ? A : SOFT} strokeWidth={w > 0 ? 1.5 : 0.5} />)}</g>)}</svg>,
      rows: [[en ? "Columns opened" : "Kolom yang dibuka", `${p.open} / 8`], [en ? "Explained on new rows" : "Terjelaskan di baris baru", `${fixed(p.score * 100, 0, lang)}%`]], facts: { open: p.open, score: p.score } };
  },
};

const minis: Record<string, Mini> = { embeddings, tabm, "ft-transformer": ft, tabpfn, tabnet };
export default function Tables({ lab, lang, slug }: MiniProps) { return <MiniFrame mini={minis[slug]} lab={lab} lang={lang} />; }
