"use client";

import { No, Tick, A, B, EDGE, Grid, INK, T } from "@/components/lesson/pictures/kit";
import { fixed, type Lang } from "@/lib/i18n";
import { gaps, longRead, opinions, reader, recall, search, SHELF, slice } from "@/lib/sim/text-nets";
import { MiniFrame, type Mini, type MiniProps } from "../mini-lab";
import { Bars } from "../word-labs";

const frame = "block w-full rounded-lg bg-page", tag = (en: string, id: string) => ({ en, id }), pc = (v: number, lang: Lang) => `${fixed(v * 100, 0, lang)}%`;
const Verdict = ({ ok, lang }: { ok: boolean; lang: Lang }) => <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-medium ${ok ? "text-done" : "text-wrong"}`}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{ok ? <Tick x={7} y={9} r={4} stroke="currentColor" /> : <No x={8} y={8} r={4} stroke="currentColor" />}</svg>{ok ? (lang === "en" ? "right" : "benar") : lang === "en" ? "wrong" : "salah"}</span>;

const rnn: Mini = {
  intro: tag("The clue comes first, then a number of other words. At the end the memory must still know it. Tried 600 times with made-up words. The gate is set by hand here, a real network learns it.", "Petunjuknya datang pertama, lalu sejumlah kata lain. Di akhir, ingatannya harus masih tahu. Dicoba 600 kali dengan kata buatan. Gate di sini diatur tangan, jaringan sungguhan mempelajarinya."),
  controls: [{ key: "gates", label: tag("Give the memory a gate", "Beri ingatannya gate"), start: false }, { key: "distance", label: tag("Words after the clue", "Kata setelah petunjuk"), values: [1, 2, 4, 8, 12, 20], start: 12 }], redraw: true,
  run: (v, lang, seed) => {
    const d = v.distance as number, g = v.gates as boolean, r = recall(d, g, seed), en = lang === "en", w = 360 / (d + 1);
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "How much of the clue is left after each word" : "Sisa petunjuk setelah tiap kata"} className={frame}><T x={20} y={28} anchor="start" bold fill={INK}>{en ? "How much of the clue is left" : "Sisa petunjuknya"}</T><path d="M20 266H380" stroke={EDGE} strokeWidth="2" />{Array.from({ length: d + 1 }, (_, t) => { const h = recall(t, g, 1).left * 210; return <rect key={t} x={20 + t * w + w * 0.12} y={265 - Math.max(2, h)} width={w * 0.76} height={Math.max(2, h)} rx="3" fill={t ? B : A} />; })}<T x={20} y={288} anchor="start">{en ? "the clue" : "petunjuk"}</T><T x={380} y={288} anchor="end">{en ? `${d} words later` : `${d} kata kemudian`}</T></svg>,
      rows: [[en ? "Left at the end" : "Sisa di akhir", pc(r.left, lang)], [en ? "Clue still known" : "Petunjuk masih diketahui", pc(r.score, lang)]], facts: { score: r.score } };
  },
};

const roberta: Mini = {
  intro: tag("A tiny reader practises on made-up sentences and remembers which word stood between which neighbours. Then it fills gaps in 300 new ones. Counted live.", "Pembaca mungil berlatih di kalimat buatan dan mengingat kata apa yang ada di antara tetangga mana. Lalu ia mengisi lubang di 300 kalimat baru. Dihitung langsung."),
  controls: [{ key: "fresh", label: tag("New gaps at every pass", "Lubang baru di tiap putaran"), start: false }, { key: "read", label: tag("Sentences", "Kalimat"), values: [10, 30, 100, 300, 1000, 3000], start: 100 }], redraw: true,
  run: (v, lang, seed) => {
    const r = gaps(lang, v.read as number, v.fresh as boolean, seed), en = lang === "en";
    return { picture: <ul className="space-y-3 text-sm leading-6" aria-live="polite">{r.shown.map((s, i) => <li key={i} className="border-b border-hair pb-3"><span className="text-soft">{s.s.slice(1, s.i).join(" ")} <b className="border-b-2 border-ink px-1 font-medium text-ink">{s.g}</b> {s.s.slice(s.i + 1).join(" ")}</span><span className="mt-0.5 flex items-center gap-3"><Verdict ok={s.g === s.w} lang={lang} />{s.g !== s.w && <span className="text-soft">{en ? `it was "${s.w}"` : `seharusnya "${s.w}"`}</span>}</span></li>)}</ul>,
      rows: [[en ? "Gaps it practised on" : "Lubang untuk berlatih", String(r.lessons)], [en ? "Right on new sentences" : "Benar di kalimat baru", pc(r.score, lang)]], facts: { score: r.score } };
  },
};

const deberta: Mini = {
  intro: tag("Made-up reviews with two opinions. The question is always: does it praise the food? A small model learns from the sentences and judges 500 new ones. Live.", "Ulasan buatan dengan dua pendapat. Pertanyaannya selalu: apakah makanannya dipuji? Model kecil belajar dari kalimatnya dan menilai 500 kalimat baru. Langsung."),
  controls: [{ key: "where", label: tag("Tell it where each word stands", "Beri tahu letak tiap kata"), start: false }, { key: "count", label: tag("Sentences to learn from", "Kalimat untuk belajar"), values: [5, 10, 20, 40, 80, 320], start: 40 }], redraw: true,
  run: (v, lang, seed) => {
    const r = reader(lang, v.count as number, v.where as boolean, seed), en = lang === "en";
    return { picture: <ul className="space-y-3 text-sm leading-6" aria-live="polite">{opinions(lang, 5, seed + 70).map((s, i) => { const yes = r.say(s) >= 0; return <li key={i} className="border-b border-hair pb-3"><span className="text-soft">{s.words.join(" ")}</span><span className="mt-0.5 flex items-center gap-3"><span className="font-medium">{yes ? (en ? "food praised" : "makanan dipuji") : en ? "food not praised" : "makanan tidak dipuji"}</span><Verdict ok={yes === (s.y > 0)} lang={lang} /></span></li>; })}</ul>,
      rows: [[en ? "Right on new sentences" : "Benar di kalimat baru", pc(r.score, lang)]], facts: { score: r.score } };
  },
};

const modernbert: Mini = {
  intro: tag("A long text with one sentence that matters, somewhere. The network has twelve layers. A look is one piece looking at one other piece.", "Teks panjang dengan satu kalimat penting, entah di mana. Jaringannya punya dua belas lapisan. Satu lirikan berarti satu potongan melihat satu potongan lain."),
  controls: [{ key: "words", label: tag("Length of the text", "Panjang teks"), values: [256, 512, 1024, 2048, 4096, 8192], start: 2048 }, { key: "room", label: tag("Room in the network", "Tempat di jaringan"), options: [["512", tag("512 pieces", "512 potongan")], ["8192", tag("8,192 pieces", "8.192 potongan")]], start: "512" }, { key: "near", label: tag("Look mostly nearby", "Lebih sering melihat yang dekat"), start: false }],
  run: (v, lang) => {
    const n = v.words as number, r = longRead(n, +(v.room as string), v.near as boolean), en = lang === "en", per = 256, cells = n / per;
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "Which part of the text is read" : "Bagian teks yang dibaca"} className={frame}>{Array.from({ length: cells }, (_, i) => <rect key={i} x={24 + (i % 8) * 45} y={24 + Math.floor(i / 8) * 54} width="39" height="44" rx="4" fill={(i + 1) * per <= r.read ? A : "#fff"} stroke={(i + 1) * per <= r.read ? A : EDGE} strokeWidth="2" strokeDasharray={(i + 1) * per <= r.read ? undefined : "4 4"} />)}<rect x="24" y="262" width="18" height="18" rx="3" fill={A} /><T x={50} y={277} anchor="start">{en ? "read" : "dibaca"}</T><rect x="180" y="262" width="18" height="18" rx="3" fill="#fff" stroke={EDGE} strokeWidth="2" strokeDasharray="4 4" /><T x={206} y={277} anchor="start">{en ? "cut off" : "terpotong"}</T></svg>,
      rows: [[en ? "Chance to see the sentence" : "Peluang melihat kalimatnya", pc(r.found, lang)], [en ? "Looks, in millions" : "Lirikan, dalam juta", fixed(r.looks / 1e6, 1, lang)]], facts: { found: r.found, looks: r.looks } };
  },
};

const find: Mini = {
  intro: tag("One question, four notes. The meaning is learned from other made-up sentences, by counting which words stand together. Real models do this for whole texts.", "Satu pertanyaan, empat catatan. Artinya dipelajari dari kalimat buatan lain, dengan menghitung kata mana yang muncul bersama. Model sungguhan melakukannya untuk seluruh teks."),
  controls: () => [{ key: "ask", label: tag("Your question", "Pertanyaanmu"), options: [0, 1, 2].map((i) => [String(i), { en: SHELF.en.ask[i], id: SHELF.id.ask[i] }]), start: "0" }, { key: "meaning", label: tag("Search by meaning", "Cari menurut arti"), start: false }, { key: "read", label: tag("Sentences it has read before", "Kalimat yang pernah dibaca"), values: [5, 10, 20, 40, 80, 160, 320], start: 320 }],
  run: (v, lang) => {
    const list = search(lang, +(v.ask as string), v.meaning as boolean, v.read as number), en = lang === "en", right = +(list[0].score > 0 && list[0].i === SHELF[lang].right[+(v.ask as string)]);
    return { picture: <div aria-live="polite"><p className="font-medium">{SHELF[lang].ask[+(v.ask as string)]}</p><Bars rows={list.map((r) => ({ name: r.text, value: Math.max(0, r.score), shown: fixed(r.score, 2, lang) }))} /></div>,
      rows: [[en ? "The right note is on top" : "Catatan yang tepat di atas", right ? (en ? "yes" : "ya") : en ? "no" : "tidak"]], facts: { right } };
  },
};

const llm: Mini = {
  intro: tag("Left: how a small table of weights should change, made up here. Right: what the thin strips can build. Computed as the best possible strips, real training only comes close to that.", "Kiri: bagaimana tabel bobot kecil seharusnya berubah, dibuat di sini. Kanan: yang bisa dibangun lajur tipis. Dihitung sebagai lajur terbaik, latihan sungguhan hanya mendekatinya."),
  controls: [{ key: "strips", label: tag("Strips (rank)", "Lajur (rank)"), values: [0, 1, 2, 3, 4, 6, 8, 12], start: 1 }], redraw: true,
  run: (v, lang, seed) => {
    const s = slice(v.strips as number, seed), en = lang === "en", top = Math.max(...s.change.flat().map(Math.abs));
    return { picture: <svg viewBox="0 0 400 300" role="img" aria-label={en ? "The change that is needed and the change that is learned" : "Perubahan yang dibutuhkan dan yang dipelajari"} className={frame}><Grid values={s.change.flat()} wide={24} x={20} y={62} s={7} signed most={top} /><Grid values={s.made.flat()} wide={24} x={212} y={62} s={7} signed most={top} /><T x={104} y={38} bold fill={INK}>{en ? "needed" : "dibutuhkan"}</T><T x={296} y={38} bold fill={INK}>{en ? "learned" : "dipelajari"}</T><T x={104} y={266}>{en ? `${s.all} numbers` : `${s.all} angka`}</T><T x={296} y={266}>{en ? `${s.weights} numbers` : `${s.weights} angka`}</T></svg>,
      rows: [[en ? "Part of the change learned" : "Bagian perubahan yang dipelajari", pc(s.learned, lang)], [en ? "Weights to train" : "Bobot yang dilatih", `${s.weights} / ${s.all}`]], facts: { learned: s.learned, weights: s.weights } };
  },
};

const minis: Record<string, Mini> = { rnn, roberta, deberta, modernbert, "sentence-embeddings": find, llm };
export default function Readers({ lab, lang, slug }: MiniProps) { return <MiniFrame mini={minis[slug]} lab={lab} lang={lang} />; }
