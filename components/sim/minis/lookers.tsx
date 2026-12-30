"use client";

import { A, B, C, EDGE, Grid, HAIR, INK, No, SOFT, T, Tick } from "@/components/lesson/pictures/kit";
import { fixed, type Lang } from "@/lib/i18n";
import { deep, filterWeights, leaf, listen, outline, seenShapes, spread } from "@/lib/sim/image-nets";
import { hill } from "@/lib/sim/table-nets";
import { MiniFrame, type Mini, type MiniProps } from "../mini-lab";

const frame = "block w-full rounded-lg bg-page", tag = (en: string, id: string) => ({ en, id }), pc = (v: number, lang: Lang) => `${fixed(v * 100, 0, lang)}%`, whole = (v: number, lang: Lang) => v.toLocaleString(lang === "id" ? "id-ID" : "en-US");
const path = (v: number[], x: (i: number) => number, y: (v: number) => number) => v.map((q, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(q).toFixed(1)}`).join("");

const resnet: Mini = {
  intro: tag("A network of narrow layers learns the 24 points. Only the number of layers changes, the training stays the same. The pale line is the truth. Trained live.", "Jaringan dengan lapisan sempit mempelajari 24 titik. Hanya jumlah lapisannya yang berubah, latihannya sama. Garis pucat adalah kebenarannya. Dilatih langsung."),
  controls: [{ key: "layers", label: tag("Layers", "Lapisan"), values: [2, 4, 8, 16, 32], start: 32 }, { key: "skips", label: tag("Short cuts around the layers", "Jalan pintas di tiap lapisan"), start: false }], redraw: true,
  run: (v, lang, seed) => {
    const d = deep(v.layers as number, v.skips as boolean, seed), en = lang === "en", x = (a: number) => 200 + a * 180, y = (a: number) => 150 - a * 70, at = (i: number) => x(d.grid[i]);
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "The points and the learned curve" : "Titik dan kurva hasil belajar"} className={frame}><path d={path(d.grid.map(hill), at, y)} fill="none" stroke={EDGE} strokeWidth="7" opacity=".45" /><path d={path(d.line, at, y)} fill="none" stroke={A} strokeWidth="4" />{d.X.map((a, i) => <circle key={i} cx={x(a).toFixed(1)} cy={y(d.Y[i]).toFixed(1)} r="4.5" fill="#fff" stroke={INK} strokeWidth="1.5" />)}</svg>,
      rows: [[en ? "Error on its own points" : "Kesalahan di titiknya sendiri", fixed(d.off, 2, lang)]], facts: { off: d.off } };
  },
};

const efficient: Mini = {
  intro: tag("Every square stands for 100 weights. Each layer has filters of 3 by 3 places, with as many channels coming in as going out. Counted, not trained.", "Tiap kotak berarti 100 bobot. Tiap lapisan punya filter 3 kali 3 tempat, dengan channel masuk sebanyak channel keluar. Dihitung, bukan dilatih."),
  controls: [{ key: "split", label: tag("Split the work", "Bagi pekerjaannya"), start: false }, { key: "channels", label: tag("Channels", "Channel"), values: [8, 16, 32, 64, 128], start: 32 }, { key: "layers", label: tag("Layers", "Lapisan"), values: [1, 2, 3, 4, 6, 8], start: 2 }],
  run: (v, lang) => {
    const n = v.channels as number, k = v.layers as number, w = filterWeights(n, k, v.split as boolean), look = v.split ? 9 * n * k : w, en = lang === "en", cells = Math.min(1000, Math.round(w / 100)), first = Math.round(look / 100), dots = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => `M${20 + ((from + i) % 40) * 9} ${20 + Math.floor((from + i) / 40) * 9}h7v7h-7Z`).join("");
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "The number of weights as squares" : "Jumlah bobot sebagai kotak"} className={frame}><path d={dots(0, Math.min(first, cells))} fill={A} /><path d={dots(first, cells)} fill={B} />{cells === 1000 && <T x={380} y={258} anchor="end">{en ? "and many more" : "dan masih banyak"}</T>}<rect x="20" y="272" width="12" height="12" fill={A} /><T x={38} y={283} anchor="start">{v.split ? (en ? "look around" : "lihat sekitar") : en ? "look and mix at once" : "lihat dan campur sekaligus"}</T>{v.split && <><rect x="200" y="272" width="12" height="12" fill={B} /><T x={218} y={283} anchor="start">{en ? "mix channels" : "campur channel"}</T></>}</svg>,
      rows: [[en ? "Weights" : "Bobot", whole(w, lang)], [en ? "The normal way would need" : "Cara biasa butuh", whole(filterWeights(n, k, false), lang)]], facts: { weights: w } };
  },
};

const vit: Mini = {
  intro: tag("Small noisy pictures, somewhere in them a cross or a ring. A stand-in for the real thing: both readers compare a new picture with those they have seen. Tested on 200 new pictures. Live.", "Gambar kecil dengan noise, di suatu tempat ada silang atau cincin. Pengganti yang sederhana: kedua pembaca membandingkan gambar baru dengan yang pernah dilihat. Diuji di 200 gambar baru. Langsung."),
  controls: [{ key: "count", label: tag("Pictures it has seen", "Gambar yang pernah dilihat"), values: [2, 8, 32, 128, 512, 2048], start: 32 }, { key: "reader", label: tag("The reader", "Pembacanya"), options: [["place", tag("Learns each place anew", "Belajar tiap tempat dari awal")], ["filter", tag("A filter that slides everywhere", "Filter yang bergeser ke mana saja")]], start: "place" }], redraw: true,
  run: (v, lang, seed) => {
    const r = seenShapes(v.count as number, v.reader === "filter", seed), en = lang === "en";
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Six new pictures and the guesses" : "Enam gambar baru dan tebakannya"} className={frame}>{r.shown.map((s, i) => { const x = 20 + (i % 3) * 126, y = 14 + Math.floor(i / 3) * 142, ok = s.guess === s.kind; return <g key={i}><Grid values={s.px.map((p) => Math.max(0, p - 0.15))} wide={8} x={x} y={y} s={13} most={1} /><T x={x + 20} y={y + 126} anchor="start" bold fill={INK}>{s.guess ? (en ? "ring" : "cincin") : en ? "cross" : "silang"}</T>{ok ? <Tick x={x + 8} y={y + 121} r={5} stroke="#1e7b3a" /> : <No x={x + 8} y={y + 121} r={5} stroke="#bf2436" />}</g>; })}</svg>,
      rows: [[en ? "Right on new pictures" : "Benar di gambar baru", pc(r.score, lang)]], facts: { score: r.score } };
  },
};

const swin: Mini = {
  intro: tag("The news starts in the corner tile. In each layer tiles tell each other everything, but only inside one window. A look is one tile looking at one other.", "Kabarnya mulai di petak sudut. Di tiap lapisan petak saling memberi tahu semuanya, tapi hanya di dalam satu jendela. Satu lirikan berarti satu petak melihat satu petak lain."),
  controls: [{ key: "layers", label: tag("Layers", "Lapisan"), values: [1, 2, 3, 4, 5, 6, 7, 8], start: 1 }, { key: "size", label: tag("Window", "Jendela"), options: [["2", tag("2 by 2 tiles", "2 kali 2 petak")], ["4", tag("4 by 4 tiles", "4 kali 4 petak")], ["8", tag("The whole picture", "Seluruh gambar")]], start: "4" }, { key: "shift", label: tag("Shift the windows every second layer", "Geser jendelanya di tiap lapisan kedua"), start: false }],
  run: (v, lang) => {
    const n = v.layers as number, size = +(v.size as string), s = spread(n, size, v.shift as boolean), en = lang === "en", now = s.steps[n], was = s.steps[n - 1], cuts = [1, 2, 3, 4, 5, 6, 7].filter((k) => s.home(k, n - 1) !== s.home(k - 1, n - 1));
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Tiles that know the news" : "Petak yang tahu kabarnya"} className={frame}>{now.map((k, i) => <rect key={i} x={84 + (i % 8) * 29} y={16 + Math.floor(i / 8) * 29} width="26" height="26" rx="3" fill={was[i] ? A : k ? C : "#fff"} stroke={k ? "none" : HAIR} strokeWidth="1.5" />)}{cuts.map((k) => <path key={k} d={`M${82.5 + k * 29} 10V252M78 ${14.5 + k * 29}H320`} stroke={INK} strokeWidth="2.5" />)}<rect x="60" y="266" width="16" height="16" rx="3" fill={A} /><T x={84} y={280} anchor="start">{en ? "knew it" : "sudah tahu"}</T><rect x="200" y="266" width="16" height="16" rx="3" fill={C} /><T x={224} y={280} anchor="start">{en ? "just heard it" : "baru dengar"}</T></svg>,
      rows: [[en ? "Tiles that know it" : "Petak yang tahu", `${s.reached} / 64`], [en ? "Looks in total" : "Jumlah lirikan", whole(s.looks, lang)]], facts: { reached: s.reached, looks: s.looks } };
  },
};

const unet: Mini = {
  intro: tag("Left: a noisy photo of a leaf with dust. Right: what is marked as leaf. A stand-in with a fixed rule instead of learned weights. Computed live.", "Kiri: foto daun berdebu dengan noise. Kanan: yang ditandai sebagai daun. Pengganti sederhana dengan aturan tetap, bukan bobot hasil belajar. Dihitung langsung."),
  controls: [{ key: "shrink", label: tag("Shrink the picture this many times", "Perkecil gambarnya sekian kali"), values: [1, 2, 4, 8, 16], start: 8 }, { key: "skips", label: tag("Bridges for the fine picture", "Jembatan untuk gambar halus"), start: false }], redraw: true,
  run: (v, lang, seed) => {
    const r = outline(v.shrink as number, v.skips as boolean, seed), en = lang === "en";
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "The photo and the marked leaf" : "Foto dan daun yang ditandai"} className={frame}><T x={103} y={40} bold fill={INK}>{en ? "photo" : "foto"}</T><T x={297} y={40} bold fill={INK}>{en ? "marked" : "ditandai"}</T><Grid values={r.photo.map((p) => Math.max(0, p))} wide={32} x={15} y={56} s={5.5} most={1.1} /><Grid values={r.mark.map((m, i) => (m ? (leaf[i] ? 1 : -1) : leaf[i] ? 0.2 : 0))} wide={32} x={209} y={56} s={5.5} most={1} signed /><rect x="20" y="256" width="14" height="14" fill={A} /><T x={41} y={268} anchor="start">{en ? "right" : "benar"}</T><rect x="130" y="256" width="14" height="14" fill={B} /><T x={151} y={268} anchor="start">{en ? "too much" : "kelebihan"}</T><rect x="262" y="256" width="14" height="14" fill={A} fillOpacity=".17" stroke={SOFT} /><T x={283} y={268} anchor="start">{en ? "missed" : "terlewat"}</T></svg>,
      rows: [[en ? "Overlap with the true leaf" : "Tumpang tindih dengan daun asli", pc(r.overlap, lang)], [en ? "Size of the smallest picture" : "Ukuran gambar terkecil", `${r.side} × ${r.side}`]], facts: { overlap: r.overlap } };
  },
};

const whisper: Mini = {
  intro: tag("A tiny listener. Every word has a made-up sound, and the station adds noise. It learned from 1,500 sentences which words follow each other. Counted live over 60 sentences.", "Pendengar mungil. Tiap kata punya bunyi buatan, dan stasiunnya menambah noise. Dari 1.500 kalimat ia belajar kata mana yang berurutan. Dihitung langsung di 60 kalimat."),
  controls: [{ key: "language", label: tag("Let it use what it knows about language", "Biarkan ia memakai pengetahuan bahasanya"), start: false }, { key: "noise", label: tag("Noise in the station", "Bising di stasiun"), values: [0, 0.3, 0.6, 0.9, 1.2, 1.6], start: 0.9, show: (v, lang) => fixed(v, 1, lang) }, { key: "silent", label: tag("Nobody speaks", "Tidak ada yang bicara"), start: false }], redraw: true,
  run: (v, lang, seed) => {
    const quiet = v.silent as boolean, r = listen(lang, v.noise as number, v.language as boolean, seed, quiet), en = lang === "en";
    return { picture: <div aria-live="polite" className="text-sm leading-6"><p className="font-medium">{en ? "What it writes" : "Yang ditulisnya"}</p><ul className="mt-2 space-y-3">{r.heard.slice(0, 5).map((h, i) => <li key={i} className="border-b border-hair pb-3"><span>{h.map((w, j) => { const bad = quiet || w !== r.said[i][j]; return <span key={j}>{bad ? <span className="font-medium text-wrong underline decoration-2 underline-offset-4">{w}</span> : w} </span>; })}</span><span className="block text-soft">{quiet ? (en ? "said: nothing" : "diucapkan: tidak ada") : `${en ? "said" : "diucapkan"}: ${r.said[i].join(" ")}`}</span></li>)}</ul><p className="mt-3 text-soft">{en ? "Underlined words are wrong." : "Kata bergaris bawah salah."}</p></div>,
      rows: [[en ? "Words right" : "Kata benar", quiet ? "0%" : pc(r.score, lang)]], facts: { score: quiet ? 0 : r.score } };
  },
};

const minis: Record<string, Mini> = { resnet, efficientnet: efficient, vit, swin, unet, whisper };
export default function Lookers({ lab, lang, slug }: MiniProps) { return <MiniFrame mini={minis[slug]} lab={lab} lang={lang} />; }
