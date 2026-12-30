"use client";

import { fixed } from "@/lib/i18n";
import { sentences, sorted, wordGroups, wordMap } from "@/lib/sim/word-map";
import { MiniFrame, type Mini, type MiniProps } from "../mini-lab";
import { Bars } from "../word-labs";

const READ = [5, 10, 20, 40, 80, 160, 320];
const vectors: Mini = {
  intro: { en: "It reads made-up sentences and counts which words stand together. Nobody tells it what a cat is. Counted live.", id: "Ia membaca kalimat buatan dan menghitung kata mana yang muncul bersama. Tidak ada yang memberi tahu apa itu kucing. Dihitung langsung." },
  controls: (lang) => [{ key: "word", label: { en: "Word", id: "Kata" }, options: wordGroups(lang).flat().map((w) => [w, { en: w, id: w }]), start: wordGroups(lang)[0][0] }, { key: "read", label: { en: "Sentences it has read", id: "Kalimat yang sudah dibaca" }, values: READ, start: 10 }],
  redraw: true,
  run: (v, lang, seed) => {
    const list = sentences(lang, v.read as number, seed), map = wordMap(list, lang), word = v.word as string, near = map.closest(word), home = wordGroups(lang).find((g) => g.includes(word))!, right = near.slice(0, 3).filter((c) => c.alike > 0 && home.includes(c.word)).length, en = lang === "en";
    return {
      picture: <div aria-live="polite"><p className="font-medium">{en ? `Closest to "${word}"` : `Paling dekat dengan "${word}"`}</p><Bars rows={near.slice(0, 6).map((c) => ({ name: c.word, value: c.alike, shown: fixed(c.alike, 2, lang) }))} /><p className="mt-5 text-sm text-soft">{en ? "Some of the sentences" : "Sebagian kalimatnya"}</p><ul className="mt-1 space-y-1 text-sm leading-6 text-soft">{[...new Set(list)].slice(0, 5).map((s) => <li key={s}>{s}</li>)}</ul></div>,
      rows: [[en ? "Same kind among the three closest" : "Sejenis di antara tiga terdekat", `${right} / 3`], [en ? "The same, over all twelve words" : "Sama, untuk kedua belas kata", `${fixed(sorted(map, lang) * 100, 0, lang)}%`]], facts: { right },
    };
  },
};
export default function Words({ lab, lang }: MiniProps) { return <MiniFrame mini={vectors} lab={lab} lang={lang} />; }
