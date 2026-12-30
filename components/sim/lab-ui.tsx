"use client";

import type { ReactNode } from "react";
import { MissionCard, type Now } from "@/components/lesson/mission";
import type { Lang, Localized } from "@/lib/i18n";

export const ONE = "#5b1f57";
export const ZERO = "#0f9488";
export const selectClass = "control mt-1 h-12 w-full px-3";

export const labText = {
  en: {
    title: "Try it", map: "160 made-up rows with two columns. The colour shows what the model would predict everywhere.", curve: "40 made-up points. The line is what the model learned.",
    shape: "Pattern", moons: "Moons", rings: "Rings", blobs: "Two groups", wave: "Wave", line: "Straight line", bend: "Sharp bend", noise: "Noise", shuffle: "Draw new rows",
    train: "On its own training rows", cv: "5-fold cross-validation", accuracy: "Accuracy", error: "Typical error", chart: "The same data, every setting", computing: "Working out the scores",
    best: (v: string, s: string) => `Best here by cross-validation: ${v} (${s})`, tryTitle: "Predict first, then test", classes: ["Class teal", "Class purple"], truth: "Points", fit: "What it learned", band: "90% range for a new point",
    weights: "Size of each weight, from x to x to the power of 10", zero: (n: number) => `${n} of 10 are exactly zero`, mix: "Mix", mixes: ["Mostly ridge", "Half and half", "Mostly lasso"], alt: "Prediction map for two columns", rowsLabel: "Look at the rows",
  },
  id: {
    title: "Coba", map: "160 baris buatan dengan dua kolom. Warnanya menunjukkan prediksi model di setiap tempat.", curve: "40 titik buatan. Garisnya adalah hasil belajar model.",
    shape: "Pola", moons: "Bulan sabit", rings: "Cincin", blobs: "Dua kelompok", wave: "Gelombang", line: "Garis lurus", bend: "Tekukan tajam", noise: "Noise", shuffle: "Ambil baris baru",
    train: "Di baris latihnya sendiri", cv: "Cross-validation 5 fold", accuracy: "Akurasi", error: "Kesalahan umum", chart: "Data yang sama, semua setelan", computing: "Menghitung skor",
    best: (v: string, s: string) => `Terbaik di sini menurut cross-validation: ${v} (${s})`, tryTitle: "Tebak dulu, lalu uji", classes: ["Kelas toska", "Kelas ungu"], truth: "Titik", fit: "Hasil belajar", band: "Rentang 90% untuk titik baru",
    weights: "Besar tiap bobot, dari x sampai x pangkat 10", zero: (n: number) => `${n} dari 10 tepat nol`, mix: "Campuran", mixes: ["Dominan ridge", "Setengah-setengah", "Dominan lasso"], alt: "Peta prediksi untuk dua kolom", rowsLabel: "Lihat barisnya",
  },
};

export function Slider({ id, label, shown, min, max, step = 1, value, onChange }: { id: string; label: string; shown: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void }) {
  return (
    <div className="col-span-2">
      <div className="flex justify-between gap-4"><label htmlFor={id}>{label}</label><output htmlFor={id} className="text-base font-medium tabular-nums text-ink">{shown}</output></div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={shown} onChange={(e) => onChange(+e.target.value)} className="h-8 w-full cursor-pointer accent-change" />
    </div>
  );
}
export function Pick<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="flex flex-col justify-end">{label}
      <select value={value} onChange={(e) => onChange(options[e.target.selectedIndex].value)} className={selectClass}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
export function LabFrame({ lang, intro, tries, picture, controls, now = {} }: { lang: Lang; intro: string; tries: Localized[]; picture: ReactNode; controls: ReactNode; /** For the mission, in lessons that have one. */ now?: Now }) {
  const t = labText[lang];
  return (
    <section aria-labelledby="lab" className="rounded-2xl bg-card p-5 md:p-8">
      <h2 id="lab" className="text-2xl font-medium">{t.title}</h2>
      <p className="mt-2 max-w-[65ch] leading-7 text-soft">{intro}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="min-w-0">{picture}</div>
        <div className="min-w-0"><MissionCard now={now} lang={lang} />{controls}</div>
      </div>
      <h3 className="mt-8 font-medium">{t.tryTitle}</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5 leading-7 text-soft marker:text-muted">
        {tries.map((line) => <li key={line.en}>{line[lang]}</li>)}
      </ol>
    </section>
  );
}
