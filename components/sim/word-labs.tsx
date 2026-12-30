"use client";

import { useMemo, useState } from "react";
import type { TextLab } from "@/content/lessons/labs";
import { fixed, type Lang } from "@/lib/i18n";
import { cosine, tfidf } from "@/lib/sim/signals";
import guesses from "@/research/lab/guesses.json";
import { LabFrame, ONE, Pick } from "./lab-ui";

const OTHERS = ["The battery is great and the screen is great", "Battery died after two days, not worth the money", "Layar bagus, baterai cepat habis", "The kettle is loud but the water is hot fast"];
const copy = {
  en: { intro: "Write a review. The bars show the numbers a model would receive for it. Counted live against the four reviews below.", yours: "Your review", by: "Cut the text into", words: "Words", characters: "Three-letter pieces", weight: "Largest weights", in: (n: number) => `in ${n} of 5 reviews`, times: (n: number) => (n > 1 ? `${n} times, ` : ""), alike: "How alike each review is to yours", empty: "Write at least one word.", mask: (n: string) => `A small transformer that read 7,000 made-up shop reviews with words hidden. It now guesses ${n} of the hidden pieces. Recorded results.`, sentence: "Sentence", hide: "Choose a word to hide", guess: "What it would write there", real: "the real word" },
  id: { intro: "Tulis sebuah ulasan. Batangnya menunjukkan angka yang diterima model. Dihitung langsung terhadap empat ulasan di bawah.", yours: "Ulasanmu", by: "Potong teks menjadi", words: "Kata", characters: "Potongan tiga huruf", weight: "Bobot terbesar", in: (n: number) => `di ${n} dari 5 ulasan`, times: (n: number) => (n > 1 ? `${n} kali, ` : ""), alike: "Kemiripan tiap ulasan dengan ulasanmu", empty: "Tulis minimal satu kata.", mask: (n: string) => `Transformer kecil yang membaca 7.000 ulasan toko buatan dengan kata disembunyikan. Sekarang ia menebak benar ${n} potongan tersembunyi. Hasil rekaman.`, sentence: "Kalimat", hide: "Pilih kata yang disembunyikan", guess: "Yang akan ditulisnya di sana", real: "kata aslinya" },
};
export function Bars({ rows }: { rows: { name: string; note?: string; value: number; shown: string }[] }) {
  const top = Math.max(...rows.map((r) => r.value), 1e-9);
  return (
    <dl className="mt-3 grid grid-cols-[minmax(5rem,auto)_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 text-sm">
      {rows.map((r) => (
        <div key={r.name} className="contents">
          <dt className="max-w-44"><span className="whitespace-pre font-mono">{r.name}</span>{r.note && <span className="block text-xs text-muted">{r.note}</span>}</dt>
          <dd aria-hidden="true"><span className="block h-4 rounded-r-[4px]" style={{ width: `${(Math.max(0, r.value) / top) * 100}%`, background: ONE }} /></dd>
          <dd className="text-right tabular-nums">{r.shown}</dd>
        </div>
      ))}
    </dl>
  );
}

export function WordsLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [review, setReview] = useState("The battery is great but the packaging is horrible");
  const [by, setBy] = useState<"words" | "characters">("words");
  const table = useMemo(() => tfidf([review, ...OTHERS], by), [review, by]);
  const visible = (p: string) => p.replaceAll(" ", "␣");
  return (
    <LabFrame lang={lang} intro={t.intro} tries={lab.tries}
      picture={<div className="text-sm text-soft">
        <label className="block">{t.yours}<textarea value={review} maxLength={300} rows={3} onChange={(e) => setReview(e.target.value)} className="mt-1 w-full rounded-lg border border-hair bg-field p-3 text-base leading-6 text-paper" /></label>
        <div className="mt-4 grid"><Pick label={t.by} value={by} options={[{ value: "words", label: t.words }, { value: "characters", label: t.characters }]} onChange={setBy} /></div>
        <p className="mt-6 font-medium text-paper">{t.alike}</p>
        <Bars rows={OTHERS.map((name, i) => { const v = cosine(table[0], table[i + 1]); return { name: String(i + 1), value: v, shown: fixed(v, 2, lang) }; })} />
        <ol className="mt-3 list-decimal space-y-1 pl-5 leading-6 text-muted">{OTHERS.map((o) => <li key={o}>{o}</li>)}</ol>
      </div>}
      controls={<div aria-live="polite"><p className="font-medium">{t.weight}</p>{table[0].length ? <Bars rows={table[0].slice(0, 10).map((p) => ({ name: visible(p.piece), note: t.times(p.count) + t.in(p.docs), value: p.weight, shown: fixed(p.weight, 2, lang) }))} /> : <p className="mt-3 text-sm text-muted">{t.empty}</p>}</div>}
    />
  );
}

export function MaskLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [text, setText] = useState(0);
  const [at, setAt] = useState(3);
  const { words, guesses: all } = guesses.texts[text];
  return (
    <LabFrame lang={lang} intro={t.mask(`${Math.round(guesses.hits * 100)}%`)} tries={lab.tries}
      picture={<div className="text-sm text-soft">
        <div className="grid"><Pick label={t.sentence} value={text} options={guesses.texts.map((s, i) => ({ value: i, label: s.words.join(" ") }))} onChange={(v) => { setText(v); setAt(3); }} /></div>
        <p className="mb-2 mt-6">{t.hide}</p>
        <div className="flex flex-wrap gap-1.5">
          {words.map((w, i) => <button key={i} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={`h-11 min-w-11 cursor-pointer rounded-lg px-3 text-base transition-colors ${at === i ? "bg-lamp text-room" : "bg-field text-paper hover:bg-surface"}`}>{w}</button>)}
        </div>
      </div>}
      controls={<div aria-live="polite">
        <p className="font-medium">{t.guess}</p>
        <Bars rows={all[at].map(([name, p]) => ({ name: String(name), note: name === words[at] ? t.real : undefined, value: +p, shown: `${fixed(+p * 100, +p < 0.1 ? 1 : 0, lang)}%` }))} />
      </div>}
    />
  );
}
