"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CopyCode } from "@/components/lesson/parts";
import { Pick } from "@/components/sim/lab-ui";
import { fixed, type Lang } from "@/lib/i18n";
import { describeAll, guessTarget, parse, readGoal, review, script, spearman, toColumn, type Advice, type Goal, type Info, type Starter, type Table, type Warning } from "@/lib/table";
import { Explorer, type Profile } from "./explorer";

const BYTES = 60_000_000, ROWS = 50_000, COLUMNS = 80;
type File1 = { name: string; table: Table; cols: Info[]; cut: boolean };
type Data = { train: File1; test?: File1 };
const pct = (v: number, lang: Lang) => `${fixed(v * 100, v < 0.1 ? 1 : 0, lang)}%`, list = (v: string[]) => (v.length > 5 ? `${v.slice(0, 5).join(", ")} +${v.length - 5}` : v.join(", "));
const copy = {
  en: {
    train: "Training file", test: "Test file, if there is one", testNote: "With it, the site can prove which split is right.", example: "Try it with the tremor case", reading: "Reading the file", target: "What do you want to predict?", none: "Nothing, only explore", rows: (r: number, c: number) => `${r.toLocaleString("en")} rows, ${c} columns`, cut: `Only the first ${ROWS.toLocaleString("en")} rows were read, to keep the page fast.`, wide: `Charts cover the first ${COLUMNS} columns.`,
    split: "How to split it", why: "Read why", check: "Check this first", clear: "No warnings. The columns look plausible, but only you know what they mean.", models: "Start with", explore: "Look at the data", code: "A script to start from", codeNote: "Save it next to your file and run it. It uses the split above and leaves out the columns named in the warnings.", problems: { big: "This file is larger than 60 MB. Save a part of it, for example 50,000 random rows, and open that.", empty: "No table was found in this file. The first line must hold the column names.", read: "This file could not be read. Save it as CSV in UTF-8 and try again." }, small: "With this target there are too few filled rows to say anything. Choose another column.",
  },
  id: {
    train: "File latih", test: "File test, kalau ada", testNote: "Dengan file ini, situs bisa membuktikan pembagian mana yang benar.", example: "Coba dengan kasus tremor", reading: "Membaca file", target: "Apa yang ingin kamu prediksi?", none: "Tidak ada, hanya menjelajah", rows: (r: number, c: number) => `${r.toLocaleString("id")} baris, ${c} kolom`, cut: `Hanya ${ROWS.toLocaleString("id")} baris pertama yang dibaca, supaya halaman tetap cepat.`, wide: `Grafik mencakup ${COLUMNS} kolom pertama.`,
    split: "Cara membaginya", why: "Baca alasannya", check: "Periksa ini dulu", clear: "Tidak ada peringatan. Kolomnya tampak wajar, tapi hanya kamu yang tahu artinya.", models: "Mulai dengan", explore: "Lihat datanya", code: "Skrip untuk memulai", codeNote: "Simpan di samping filemu dan jalankan. Skrip ini memakai pembagian di atas dan membuang kolom yang disebut di peringatan.", problems: { big: "File ini lebih besar dari 60 MB. Simpan sebagian, misalnya 50.000 baris acak, lalu buka itu.", empty: "Tidak ada tabel di file ini. Baris pertama harus berisi nama kolom.", read: "File ini tidak bisa dibaca. Simpan sebagai CSV dalam UTF-8 dan coba lagi." }, small: "Dengan target ini terlalu sedikit baris yang terisi untuk disimpulkan. Pilih kolom lain.",
  },
};
function splitText(s: Advice, lang: Lang): { title: string; text: string; lesson: string } {
  const t = (en: string, id: string) => (lang === "en" ? en : id);
  switch (s.code) {
    case "time": return { lesson: "time-splits", title: t(`By time, along ${s.column}`, `Menurut waktu, mengikuti ${s.column}`), text: s.sure ? t(`The test file starts where ${s.column} ends in train. Train on the past, validate on the last part, and make that part as long as the test period.`, `File test mulai di akhir ${s.column} pada train. Latih di masa lalu, validasi di bagian terakhir, dan buat bagian itu sepanjang periode test.`) : t(`There is a date in ${s.column}. If the rows you must predict come later, train on the past and validate on the last part. Add the test file and this page can check it.`, `Ada tanggal di ${s.column}. Kalau baris yang harus diprediksi datang belakangan, latih di masa lalu dan validasi di bagian terakhir. Tambahkan file test supaya halaman ini bisa memeriksanya.`) };
    case "group": return { lesson: "group-folds", title: t(`Keep each ${s.column} in one fold`, `Jaga tiap ${s.column} di satu fold`), text: s.sure ? t(`Almost no value of ${s.column} in the test file occurs in train. Keep all rows of one ${s.column} in the same fold, about ${Math.round(s.size)} rows each.`, `Hampir tidak ada nilai ${s.column} di file test yang muncul di train. Jaga semua baris satu ${s.column} di fold yang sama, sekitar ${Math.round(s.size)} baris masing-masing.`) : t(`Each ${s.column} has about ${Math.round(s.size)} rows. If you must predict for new ones, keep each group in one fold. Add the test file and this page can check it.`, `Tiap ${s.column} punya sekitar ${Math.round(s.size)} baris. Kalau kamu harus memprediksi yang baru, jaga tiap kelompok di satu fold. Tambahkan file test supaya halaman ini bisa memeriksanya.`) };
    case "stratified": return { lesson: "k-fold", title: t("5 folds, stratified", "5 fold, berstrata"), text: t("Nothing points to time or groups. Shuffle, and give each fold the same share of every class.", "Tidak ada tanda waktu atau kelompok. Acak, dan beri tiap fold porsi kelas yang sama.") };
    case "plain": return { lesson: "k-fold", title: t("5 folds, shuffled", "5 fold, diacak"), text: t("Nothing points to time or groups, so ordinary folds are fine.", "Tidak ada tanda waktu atau kelompok, jadi fold biasa sudah tepat.") };
    case "few-rows": return { lesson: "k-fold", title: t("5 folds, repeated 5 times", "5 fold, diulang 5 kali"), text: t(`With ${s.rows} rows one split is mostly luck. Repeat with other seeds and compare the averages.`, `Dengan ${s.rows} baris, satu pembagian sebagian besar adalah keberuntungan. Ulangi dengan seed lain dan bandingkan rata-ratanya.`) };
    case "none": return { lesson: "k-means", title: t("Nothing to split", "Tidak ada yang dibagi"), text: t("Without a target there is no score. Fit on two random halves and check that both find the same groups.", "Tanpa target tidak ada skor. Latih di dua paruh acak dan periksa apakah keduanya menemukan kelompok yang sama.") };
  }
}
function warningText(w: Warning, lang: Lang): string {
  const t = (en: string, id: string) => (lang === "en" ? en : id);
  switch (w.code) {
    case "leak": return t(`${w.column} alone nearly gives the answer away (${fixed(w.strength, 3, lang)}). Ask when its value is written down. If that is after the event, drop it.`, `${w.column} sendirian hampir membocorkan jawabannya (${fixed(w.strength, 3, lang)}). Tanyakan kapan nilainya dicatat. Kalau setelah kejadian, buang.`);
    case "only-train": return t(`Not in the test file: ${list(w.columns)}. You cannot use what you will not have.`, `Tidak ada di file test: ${list(w.columns)}. Kamu tidak bisa memakai yang tidak akan kamu punya.`);
    case "constant": return t(`One value everywhere: ${list(w.columns)}. Drop.`, `Satu nilai di mana-mana: ${list(w.columns)}. Buang.`);
    case "copies": return t(`${w.count} rows repeat an earlier row. Keep copies in the same fold, or your score is too good.`, `${w.count} baris mengulang baris sebelumnya. Jaga salinan di fold yang sama, atau skormu terlalu bagus.`);
    case "rare": return t(`The smaller class is only ${pct(w.share, lang)} of the rows. Accuracy will look great and mean nothing. Score with average precision or AUC.`, `Kelas yang lebih kecil hanya ${pct(w.share, lang)} baris. Akurasi akan terlihat bagus tanpa arti. Nilai dengan average precision atau AUC.`);
    case "odd-rows": return t(`${w.count} rows have too many or too few cells. Look for a stray separator or an open quote.`, `${w.count} baris punya terlalu banyak atau terlalu sedikit sel. Cari pemisah nyasar atau tanda kutip yang terbuka.`);
    case "id": return t(`A different value in every row: ${list(w.columns)}. Leave out of the model.`, `Nilai berbeda di tiap baris: ${list(w.columns)}. Jangan masukkan ke model.`);
    case "odd-empty": return t(`Empty cells are written as ${w.tokens.map((x) => `"${x}"`).join(", ")}. Name these in read_csv, or a number column turns into text.`, `Sel kosong ditulis sebagai ${w.tokens.map((x) => `"${x}"`).join(", ")}. Sebutkan di read_csv, atau kolom angka berubah menjadi teks.`);
    case "spelling": return t(`${w.column} spells one value in several ways: ${w.values.map((x) => `"${x}"`).join(", ")}.`, `${w.column} menulis satu nilai dengan beberapa cara: ${w.values.map((x) => `"${x}"`).join(", ")}.`);
    case "no-label": return t(`${w.count} rows have no target. Leave them out of training.`, `${w.count} baris tidak punya target. Jangan ikutkan ke latihan.`);
    case "shared-rows": return t(`${w.count} test rows are exact copies of training rows. Check if the rules allow using that.`, `${w.count} baris test adalah salinan persis baris latih. Periksa apakah aturannya membolehkan memakainya.`);
  }
}
const starters: Record<Starter, { name: string; slug: string; en: string; id: string }> = {
  linear: { name: "Linear", slug: "ridge", en: "The floor to beat, and a good partner in a blend.", id: "Batas yang harus dikalahkan, dan pasangan blend yang baik." },
  boosting: { name: "LightGBM", slug: "lightgbm", en: "The usual workhorse for tables.", id: "Andalan biasa untuk tabel." },
  catboost: { name: "CatBoost", slug: "catboost", en: "You have a category with many values. It encodes them safely by itself.", id: "Kamu punya kategori dengan banyak nilai. Ia meng-encode-nya sendiri dengan aman." },
  tfidf: { name: "TF-IDF", slug: "tfidf", en: "A column holds real sentences. Start with word counts and a linear model.", id: "Ada kolom berisi kalimat. Mulai dari hitungan kata dan model linear." },
  small: { name: "TabPFN", slug: "tabpfn", en: "Made for small tables like this one.", id: "Dibuat untuk tabel kecil seperti ini." },
  clusters: { name: "K-means", slug: "k-means", en: "Groups the rows without a target. Scale the columns first.", id: "Mengelompokkan baris tanpa target. Samakan skala kolomnya dulu." },
};

function histogram(v: number[], count = 24) {
  const s = [...v].sort((a, b) => a - b), lo = s[Math.floor(s.length * 0.005)], hi = s[Math.ceil(s.length * 0.995) - 1], out = new Array<number>(count).fill(0);
  for (const x of s) out[Math.max(0, Math.min(count - 1, Math.floor(((x - lo) / (hi - lo || 1)) * count)))]++;
  return { bars: out, ends: [lo, hi] };
}
function profileOf({ train, test }: Data, goal: Goal, ids: string[]): Profile {
  const other = new Map(test?.cols.map((c) => [c.name, c])), shown = train.cols.filter((c) => c.name !== goal.name && c.unique > 0 && !ids.includes(c.name)).slice(0, COLUMNS), y = goal.y.filter((v): v is number => v !== null), total = goal.classes.reduce((s, c) => s + c[1], 0);
  const raw = goal.type === "number" ? histogram(y) : null, log = raw && Math.min(...raw.ends) >= 0 && y.every((v) => v >= 0) ? histogram(y.map((v) => Math.log1p(v))) : null;
  // A sample is enough for the rank correlations.
  const step = Math.ceil(train.table.rows.length / 3000), thin = (v: (number | string | null)[]) => v.filter((_, i) => i % step === 0) as (number | null)[], numbers = shown.filter((c) => c.kind === "number" && c.unique > 1).slice(0, 14).map((c) => ({ name: c.name, v: thin(c.values) }));
  return {
    rows: [train.table.rows.length, test?.table.rows.length ?? 0], columns: shown.map((c) => toColumn(c, goal, other.get(c.name))),
    target: goal.type === "none" ? { kind: "none" } : raw ? { kind: "number", raw: raw.bars, rawRange: raw.ends, log: (log ?? raw).bars, logRange: (log ?? raw).ends } : { kind: "classes", names: goal.classes.map((c) => c[0]), share: goal.classes.map((c) => c[1] / total) },
    correlation: { names: numbers.map((c) => c.name), values: numbers.map((a) => numbers.map((b) => (a === b ? 1 : spearman(a.v, b.v)))) },
  };
}

function Report({ data, lang }: { data: Data; lang: Lang }) {
  const t = copy[lang], [target, setTarget] = useState(() => guessTarget(data.train.cols, data.test?.cols));
  const goal = useMemo(() => readGoal(data.train.cols.find((c) => c.name === target)), [data, target]);
  const report = useMemo(() => review(data.train.cols, goal, data.train.table, data.test), [data, goal]);
  const profile = useMemo(() => profileOf(data, goal, report.ids), [data, goal, report]);
  const split = splitText(report.split, lang), code = script(data.train.name, data.train.table, data.train.cols, goal, report), filled = goal.type === "none" ? Infinity : goal.type === "number" ? goal.y.filter((v) => v !== null).length : goal.classes.reduce((s, c) => s + c[1], 0);
  const link = "underline underline-offset-4 hover:text-paper", ok = filled >= 10 && (goal.type === "none" || goal.type === "number" || goal.classes.length > 1) && profile.columns.length > 0;
  return (
    <div className="mt-10">
      <p className="flex flex-wrap gap-x-6 text-sm tabular-nums text-muted">{[data.train, data.test].filter((f) => f !== undefined).map((f) => <span key={f === data.test ? "test" : "train"} className="flex max-w-full gap-2"><span className="min-w-0 max-w-72 truncate text-soft">{f.name}</span><span className="shrink-0">{t.rows(f.table.rows.length, f.cols.length)}</span></span>)}{data.train.cut && <span className="w-full">{t.cut}</span>}</p>
      <div className="mt-5 max-w-sm text-soft"><Pick label={t.target} value={target} options={[{ value: "", label: t.none }, ...data.train.cols.map((c) => ({ value: c.name, label: c.name }))]} onChange={setTarget} /></div>
      {!ok ? <p className="mt-8 text-lg text-soft">{t.small}</p> : <>
        <section aria-live="polite" className="mt-10 grid gap-8 rounded-2xl bg-panel p-6 md:p-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
          <div><h2 className="text-sm text-muted">{t.split}</h2><p className="mt-2 text-3xl font-medium leading-tight [overflow-wrap:anywhere] md:text-4xl">{split.title}</p><p className="mt-4 max-w-[58ch] leading-7 text-soft">{split.text} <Link href={`/learn/${split.lesson}`} className={link}>{t.why}</Link></p></div>
          <div><h2 className="text-sm text-muted">{t.models}</h2><ul className="mt-2 space-y-4">{report.models.map((m) => <li key={m} className="leading-7"><Link href={`/learn/${starters[m].slug}`} className="font-medium text-lamp underline-offset-4 hover:underline">{starters[m].name}</Link><span className="block text-sm leading-6 text-soft">{starters[m][lang]}</span></li>)}</ul></div>
        </section>
        <section className="mt-14"><h2 className="text-3xl font-medium">{t.check}</h2>{report.warnings.length ? <ul className="mt-5">{report.warnings.map((w, i) => <li key={i} className="border-t border-hair py-4 leading-7 [overflow-wrap:anywhere]">{warningText(w, lang)}</li>)}</ul> : <p className="mt-4 text-soft">{t.clear}</p>}</section>
        <section className="mt-16"><h2 className="mb-8 text-3xl font-medium">{t.explore}</h2>{data.train.cols.length > COLUMNS + 1 && <p className="mb-6 text-sm text-muted">{t.wide}</p>}<Explorer key={target} profile={profile} notes={{}} lang={lang} split={data.test !== undefined} /></section>
        {code && <section className="mt-16"><div className="flex flex-wrap items-end justify-between gap-2"><h2 className="text-3xl font-medium">{t.code}</h2><CopyCode code={code} lang={lang} /></div><p className="mt-3 max-w-[62ch] leading-7 text-soft">{t.codeNote}</p><pre tabIndex={0} className="mt-4 max-h-[32rem] overflow-auto rounded-2xl bg-panel p-5 text-sm leading-6 text-soft"><code>{code}</code></pre></section>}
      </>}
    </div>
  );
}

const pause = () => new Promise((done) => setTimeout(done, 30));
export function YourData({ lang }: { lang: Lang }) {
  const t = copy[lang], [data, setData] = useState<{ value: Data; id: number; opened: number } | null>(null), [busy, setBusy] = useState(false), [problem, setProblem] = useState<keyof typeof t.problems | null>(null);
  async function load(name: string, size: number, get: () => Promise<string>): Promise<File1 | null> {
    if (size > BYTES) { setProblem("big"); return null; }
    // Two short pauses, so that the page can draw before the slow parts.
    await pause();
    const table = parse(await get(), ROWS + 1), cut = table.rows.length > ROWS;
    if (cut) table.rows.length = ROWS;
    await pause();
    if (!table.rows.length) { setProblem("empty"); return null; }
    return { name, table, cols: describeAll(table), cut };
  }
  async function run(work: () => Promise<Data | null>) {
    setBusy(true); setProblem(null);
    try { const next = await work(); if (next) setData((d) => ({ value: next, id: (d?.id ?? 0) + 1, opened: (d?.opened ?? 0) + +(d?.value.train !== next.train) })); } catch { setProblem("read"); } finally { setBusy(false); }
  }
  const choose = (part: "train" | "test") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void run(async () => { const f = await load(file.name, file.size, () => file.text()); return !f ? null : part === "train" ? { train: f } : data ? { ...data.value, test: f } : null; });
  };
  const example = () => run(async () => {
    const [train, test] = await Promise.all(["train.csv", "test.csv"].map(async (f) => { const r = await fetch(`/api/practice/tremor/files/${f}`); if (!r.ok) throw new Error(f); return load(f, 0, () => r.text()); }));
    return train && test ? { train, test } : null;
  });
  const input = "mt-2 block w-full cursor-pointer text-sm text-soft file:mr-3 file:h-11 file:cursor-pointer file:rounded-lg file:border-0 file:bg-surface file:px-4 file:font-medium file:text-lamp disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <>
      <div className="grid gap-6 border-y border-hair py-7 md:grid-cols-2 md:gap-10">
        <label className="font-medium">{t.train}<input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={choose("train")} disabled={busy} className={input} /></label>
        <div><label className={data ? "font-medium" : "font-medium text-muted"}>{t.test}<input key={data?.opened ?? 0} type="file" accept=".csv,.tsv,.txt,text/csv" onChange={choose("test")} disabled={!data || busy} aria-describedby="test-note" className={input} /></label><p id="test-note" className="mt-2 text-sm text-muted">{t.testNote}</p></div>
      </div>
      <div className="mt-4 flex min-h-11 flex-wrap items-center gap-4">
        {!data && <button type="button" onClick={example} disabled={busy} className="h-11 cursor-pointer rounded-lg border border-hair px-4 text-sm text-paper transition-colors hover:bg-white/5 disabled:opacity-50">{t.example}</button>}
        <p role="status" className="text-sm text-soft">{busy && t.reading}</p>
        {problem && <p role="alert" className="text-refuse">{t.problems[problem]}</p>}
      </div>
      {data && <Report key={data.id} data={data.value} lang={lang} />}
    </>
  );
}
