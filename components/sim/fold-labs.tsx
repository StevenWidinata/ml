"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { fixed, type Lang } from "@/lib/i18n";
import { leaks, manyTries, nearDays, shakeUp, spread, strangers, twoFiles, wander, type Leak } from "@/lib/sim/prep";
import { Facts } from "./image-labs";
import { LabFrame, ONE, Pick, Slider, ZERO } from "./lab-ui";
import { Key, Plot } from "./plot";
import { Gap, grid, SAND, say, Switch, type LabProps } from "./prep-labs";

const quiet = "btn-soft self-end", REST = "var(--color-tint)";
type Cell = "train" | "test" | "off";
/** One strip per fold. Purple is graded, teal is learned from, dark is left out. */
function Folds({ rows, lang, legend = true, gap }: { rows: Cell[][]; lang: Lang; legend?: boolean; gap?: (i: number) => boolean }) {
  const t = say(lang);
  return (
    <>
      <div className="space-y-1.5" role="img" aria-label={t(`${rows.length} folds. Each strip shows which rows are graded.`, `${rows.length} fold. Tiap strip menunjukkan baris mana yang dinilai.`)}>
        {rows.map((r, f) => <div key={f} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-2 text-sm text-muted"><span>Fold {f + 1}</span><span className="flex h-6">{r.map((c, i) => <span key={i} className={`flex-1 ${gap?.(i) ? "ml-1" : "ml-px"} rounded-[1px]`} style={{ background: c === "test" ? ONE : c === "train" ? ZERO : REST }} />)}</span></div>)}
      </div>
      {legend && <Key items={[[ONE, t("Graded", "Dinilai")], [ZERO, t("Trained on", "Dipakai latihan")], ...(rows.some((r) => r.includes("off")) ? [["#d8cbb0", t("Not used", "Tidak dipakai")] as [string, string]] : [])]} />}
    </>
  );
}
const mix = (i: number, folds: number) => ((i * 7919 + 13) % 101) % folds;

export function FoldLab({ lab, lang }: LabProps) {
  const t = say(lang), [folds, setFolds] = useState(5), [rows, setRows] = useState(100), [seed, setSeed] = useState(1);
  const drawnRows = useDeferredValue(rows), drawnSeed = useDeferredValue(seed), r = useMemo(() => spread(drawnRows, drawnSeed), [drawnRows, drawnSeed]);
  const off = (j: number) => r.reduce((s, d) => s + Math.abs(d[j] - d[2]), 0) / r.length, low = Math.min(0.4, ...r.flat()), points = (n: number) => `${fixed(n * 100, 1, lang)}`;
  return (
    <LabFrame lang={lang} intro={t("Above: who is graded when. Below: 24 small training sets were drawn. Each dot is the accuracy one of them reports.", "Atas: siapa yang dinilai dan kapan. Bawah: 24 data latih kecil diundi. Tiap titik adalah akurasi yang dilaporkan salah satunya.")} tries={lab.tries} now={{ facts: { folds, rows: drawnRows, five: off(1) } }}
      picture={<><Folds lang={lang} rows={Array.from({ length: folds }, (_, f) => Array.from({ length: 40 }, (_, i) => (i % folds === f ? "test" : "train")))} />
        <div className="mt-6"><Plot height={190} alt={t("Accuracy of 24 draws by one split, five folds and new rows", "Akurasi 24 undian menurut satu pembagian, lima fold, dan baris baru")} x={[Math.floor(low * 10) / 10, 1]} y={[2.6, -0.6]} xTicks={[0.4, 0.6, 0.8, 1].map((v) => [v, `${v * 100}%`])} yTicks={[[0, t("One split", "Satu bagian")], [1, t("5 folds", "5 fold")], [2, t("New rows", "Baris baru")]]} dots={r.flatMap((d, i) => d.map((v, j) => ({ x: v, y: j + (((i * 7) % 11) / 10 - 0.5) * 0.5, color: [ZERO, ONE, SAND][j] })))} /></div></>}
      controls={<><div className={grid}>
        <Slider id="lab-folds" label={t("Folds in the picture", "Fold di gambar")} shown={String(folds)} min={2} max={10} value={folds} onChange={setFolds} />
        <Slider id="lab-rows" label={t("Training rows", "Baris latih")} shown={String(rows)} min={50} max={300} step={50} value={rows} onChange={setRows} />
        <button type="button" onClick={() => setSeed(seed + 1)} className={`${quiet} col-span-2`}>{t("Draw 24 new training sets", "Undi 24 data latih baru")}</button>
      </div><Facts rows={[[t("One split is off by, in points", "Satu bagian meleset, dalam poin"), points(off(0))], [t("Five folds are off by", "Lima fold meleset"), points(off(1))], [t("Trainings per setting", "Latihan per setelan"), String(folds)]]} /></>} />
  );
}

const DIFFER = [0, 0.5, 1, 2, 4];
export function StrangerLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(3), [whole, setWhole] = useState(false);
  return (
    <LabFrame lang={lang} intro={t("24 patients with 8 recordings each. The model has to work on patients it has never met. Scores are live, averaged over 14 draws.", "24 pasien dengan 8 rekaman. Model harus bekerja pada pasien yang belum pernah ditemui. Skornya langsung, dirata-ratakan dari 14 undian.")} tries={lab.tries} now={{ facts: { differ: DIFFER[at], whole } }}
      picture={<Gap lang={lang} values={DIFFER} at={at} run={strangers} xLabel={t("How recognisable a patient is", "Seberapa mudah pasien dikenali")} yLabel="AUC" names={[t("Random folds", "Fold acak"), t("Whole patients in a fold", "Pasien utuh di satu fold"), t("New patients", "Pasien baru")]} />}
      controls={<><div className={grid}><Slider id="lab-differ" label={t("How recognisable a patient is", "Seberapa mudah pasien dikenali")} shown={String(DIFFER[at])} min={0} max={DIFFER.length - 1} value={at} onChange={setAt} />
        <div className="col-span-2 grid"><Pick label={t("Show the folds", "Tampilkan fold")} value={+whole} options={[{ value: 0, label: t("Random rows", "Baris acak") }, { value: 1, label: t("Whole patients", "Pasien utuh") }]} onChange={(v) => setWhole(v === 1)} /></div></div>
        <div className="mt-6"><p className="mb-2 text-sm text-soft">{t("Five patients, eight recordings each", "Lima pasien, masing-masing delapan rekaman")}</p><Folds lang={lang} gap={(i) => i > 0 && i % 8 === 0} rows={Array.from({ length: 5 }, (_, f) => Array.from({ length: 40 }, (_, i) => ((whole ? Math.floor(i / 8) : mix(i, 5)) === f ? "test" : "train")))} /></div></>} />
  );
}

const WANDER = [0, 1, 2, 3, 4, 6];
export function TimeLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(2), [how, setHow] = useState<"random" | "past">("random");
  const v = useMemo(() => wander(WANDER[at], 3), [at]);
  const graded = (i: number) => i < 112 && (how === "random" ? mix(i, 5) === 0 : i >= 84), low = Math.min(...v), high = Math.max(...v);
  return (
    <LabFrame lang={lang} intro={t("112 days are known, 28 are hidden. The model predicts a day from the nearest days it knows. Choose how you test it.", "112 hari diketahui, 28 tersembunyi. Model memprediksi sebuah hari dari hari terdekat yang diketahuinya. Pilih cara mengujinya.")} tries={lab.tries} now={{ facts: { wander: WANDER[at], how } }}
      picture={<><Plot alt={t("Sales per day, graded days in purple", "Penjualan per hari, hari yang dinilai berwarna ungu")} height={220} x={[0, 140]} y={[low - 2, high + 2]} xTicks={[[1, "1"], [84, "84"], [112, "112"], [139, "140"]]} yTicks={[[Math.round(low), String(Math.round(low))], [Math.round(high), String(Math.round(high))]]} xLabel={t("Day", "Hari")} lines={[{ points: [[112, low - 2], [112, high + 2]], color: SAND, dashed: true }]} dots={v.map((y, i) => ({ x: i, y, color: i >= 112 ? SAND : graded(i) ? ONE : ZERO, hollow: i >= 112, size: 3.5 }))} />
        <Key items={[[ONE, t("Graded", "Dinilai")], [ZERO, t("Known", "Diketahui")], [SAND, t("Hidden month", "Bulan tersembunyi"), "ring"]]} /></>}
      controls={<><div className={grid}><Slider id="lab-wander" label={t("How fast the level wanders", "Seberapa cepat levelnya bergeser")} shown={t(`${WANDER[at]} per day`, `${WANDER[at]} per hari`)} min={0} max={WANDER.length - 1} value={at} onChange={setAt} />
        <div className="col-span-2 grid"><Pick label={t("Your test", "Ujianmu")} value={how} options={[{ value: "random", label: t("Random days", "Hari acak") }, { value: "past", label: t("The last 28 known days", "28 hari terakhir yang diketahui") }]} onChange={setHow} /></div></div>
        <div className="mt-6"><Gap lang={lang} values={WANDER} at={at} run={nearDays} format={(x) => fixed(x, 1, lang)} xLabel={t("How fast the level wanders", "Seberapa cepat levelnya bergeser")} yLabel={t("Typical error", "Kesalahan umum")} names={[t("Random days", "Hari acak"), t("Last known month", "Bulan terakhir yang diketahui"), t("Hidden month", "Bulan tersembunyi")]} /></div></>} />
  );
}

const TRIES = [1, 3, 10, 30, 100, 300];
export function TriesLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(2), [inner, setInner] = useState(3);
  return (
    <LabFrame lang={lang} intro={t("Random settings of a simple model, all judged on the same 100 rows. The best one is kept and then meets new rows. Averaged over 60 competitions.", "Setelan acak dari model sederhana, semuanya dinilai di 100 baris yang sama. Yang terbaik disimpan lalu bertemu baris baru. Rata-rata dari 60 kompetisi.")} tries={lab.tries} now={{ facts: { tries: TRIES[at] } }}
      picture={<Gap lang={lang} values={TRIES} at={at} run={manyTries} format={(v) => `${fixed(v * 100, 1, lang)}%`} xLabel={t("Settings tried", "Setelan yang dicoba")} yLabel={t("Accuracy", "Akurasi")} names={[t("Best local score", "Skor lokal terbaik"), t("That model on new rows", "Model itu di baris baru")]} />}
      controls={<><div className={grid}><Slider id="lab-tries" label={t("Settings tried", "Setelan yang dicoba")} shown={String(TRIES[at])} min={0} max={TRIES.length - 1} value={at} onChange={setAt} /><Slider id="lab-inner" label={t("Inner folds of a nested check", "Fold dalam untuk pemeriksaan bersarang")} shown={String(inner)} min={2} max={5} value={inner} onChange={setInner} /></div>
        <div className="mt-6"><p className="mb-2 text-sm text-soft">{t("One outer fold of a nested check: purple grades the search, the inner folds only choose", "Satu fold luar: ungu menilai pencarian, fold dalam hanya memilih")}</p><div className="space-y-1.5" aria-hidden="true">{Array.from({ length: inner }, (_, f) => <div key={f} className="flex h-6">{Array.from({ length: 40 }, (_, i) => <span key={i} className="ml-px flex-1 rounded-[1px]" style={{ background: i >= 32 ? ONE : i % inner === f ? SAND : ZERO }} />)}</div>)}</div><Key items={[[ONE, t("Grades", "Menilai")], [SAND, t("Chooses", "Memilih")], [ZERO, t("Trains", "Melatih")]]} /></div>
        <Facts rows={[[t("Trainings with 5 outer folds", "Latihan dengan 5 fold luar"), (5 * inner * TRIES[at]).toLocaleString(lang)]]} /></>} />
  );
}

export function FilesLab({ lab, lang }: LabProps) {
  const t = say(lang), [shift, setShift] = useState(5), [weigh, setWeigh] = useState(false);
  const moved = useDeferredValue(shift), r = useMemo(() => twoFiles(moved / 10), [moved]);
  const mine = weigh ? r.weighted : r.train, top = Math.max(...r.train, ...r.test, ...r.weighted);
  return (
    <LabFrame lang={lang} intro={t("One column in two files. A model tries to tell from this value which file a row came from.", "Satu kolom di dua file. Sebuah model mencoba menebak dari nilainya, dari file mana baris itu berasal.")} tries={lab.tries} now={{ facts: { auc: r.auc, weigh } }}
      picture={<><div className="flex h-56 items-end gap-1 border-b border-hair" role="img" aria-label={t("Values in train and test", "Nilai di train dan test")}>{mine.map((v, i) => <span key={i} className="flex h-full flex-1 items-end gap-px"><span className="flex-1 rounded-t-[2px] bg-group-a" style={{ height: `${(v / top) * 100}%` }} /><span className="flex-1 rounded-t-[2px] bg-group-b" style={{ height: `${(r.test[i] / top) * 100}%` }} /></span>)}</div><Key items={[[ONE, weigh ? t("Train, weighted", "Train, berbobot") : "Train"], [ZERO, "Test"]]} /></>}
      controls={<><div className={grid}><Slider id="lab-shift" label={t("How far the test file moved", "Seberapa jauh file test bergeser")} shown={fixed(shift / 10, 1, lang)} min={0} max={20} value={shift} onChange={setShift} /><Switch label={t("Count test-like training rows more", "Hitung baris latih yang mirip test lebih besar")} on={weigh} onChange={setWeigh} /></div>
        <Facts rows={[[t("Train or test, AUC", "Train atau test, AUC"), fixed(r.auc, 2, lang)], [t("Bars that differ, before and now", "Batang yang berbeda, sebelum dan kini"), [r.train, mine].map((b) => `${Math.round(b.reduce((s, v, i) => s + Math.abs(v - r.test[i]), 0) * 50)}%`).join(" / ")]]} /><p className="mt-5 leading-7 text-soft" aria-live="polite">{r.auc < 0.6 ? t("Close to guessing. Random folds are fine.", "Hampir seperti menebak. Fold acak aman.") : r.auc < 0.75 ? t("A visible shift. Look at the column before you trust it.", "Pergeseran yang terlihat. Periksa kolomnya sebelum dipercaya.") : t("The files hold different people. Weight your local score, or find out what changed.", "Kedua file berisi orang yang berbeda. Beri bobot pada skor lokalmu, atau cari tahu apa yang berubah.")}</p></>} />
  );
}

export function LeakLab({ lab, lang }: LabProps) {
  const t = say(lang), [on, setOn] = useState<Leak[]>(["copies"]);
  const [say1, real] = useMemo(() => leaks(on), [on]);
  const names: [Leak, string][] = [["scaler", t("Scale with all rows before splitting", "Scaling dengan semua baris sebelum membagi")], ["choice", t("Pick the best 4 of 200 noise columns on all rows", "Pilih 4 terbaik dari 200 kolom noise di semua baris")], ["copies", t("Half the rows were pasted twice", "Separuh baris ditempel dua kali")], ["future", t("Keep a column that is filled in afterwards", "Simpan kolom yang diisi belakangan")]];
  const bar = (name: string, v: number, color: string) => <div><p className="flex justify-between gap-4"><span className="text-soft">{name}</span><span className="text-xl font-medium tabular-nums">{fixed(v, 2, lang)}</span></p><div className="mt-2 h-5 rounded-r-[4px] bg-well"><span className="block h-full rounded-r-[4px] transition-transform duration-200" style={{ background: color, transformOrigin: "left", transform: `scaleX(${Math.max(0, (v - 0.5) / 0.5)})` }} /></div></div>;
  return (
    <LabFrame lang={lang} intro={t("100 training rows, two useful columns. Switch the mistakes on and off. Both scores are trained live and averaged over 12 draws.", "100 baris latih, dua kolom berguna. Nyalakan dan matikan kesalahannya. Kedua skor dilatih langsung dan dirata-ratakan dari 12 undian.")} tries={lab.tries} now={{ facts: { on: on.join() } }}
      picture={<div className="space-y-8" aria-live="polite">{bar(t("What your folds promise", "Janji fold-mu"), say1, ONE)}{bar(t("What new rows give", "Hasil di baris baru"), real, ZERO)}<p className="text-sm text-muted">{t("AUC. The bars start at 0.5, which is guessing.", "AUC. Batangnya mulai dari 0,5, yaitu menebak.")}</p><p className="text-lg leading-8">{say1 - real > 0.04 ? t(`You would be fooled by ${fixed(say1 - real, 2, lang)}.`, `Kamu akan tertipu sebesar ${fixed(say1 - real, 2, lang)}.`) : t("The promise holds, apart from luck.", "Janjinya terpenuhi, di luar keberuntungan.")}</p></div>}
      controls={<fieldset><legend className="mb-2 text-sm text-soft">{t("Mistakes", "Kesalahan")}</legend><div className="grid grid-cols-2">{names.map(([k, name]) => <Switch key={k} label={name} on={on.includes(k)} onChange={(v) => setOn(v ? [...on, k] : on.filter((x) => x !== k))} />)}</div></fieldset>} />
  );
}

const PUBLIC = [100, 300, 1000, 3000, 10000, 30000];
export function BoardLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(1), [seed, setSeed] = useState(1);
  const r = useMemo(() => shakeUp(PUBLIC[at], seed), [at, seed]);
  return (
    <LabFrame lang={lang} intro={t("60 teams of nearly equal skill. Left is the public board, right the private one with 20,000 rows. Purple lines are the public top ten.", "60 tim dengan kemampuan hampir sama. Kiri papan publik, kanan papan privat dengan 20.000 baris. Garis ungu adalah sepuluh besar publik.")} tries={lab.tries} now={{ facts: { move: r.move } }}
      picture={<Plot height={360} alt={t("Places on the public and private board", "Peringkat di papan publik dan privat")} x={[0, 1]} y={[61, 0]} xTicks={[[0.03, t("Public", "Publik")], [0.96, t("Private", "Privat")]]} yTicks={[1, 10, 20, 30, 40, 50, 60].map((v) => [v, String(v)])} lines={[...r.public.keys()].sort((a, b) => r.public[b] - r.public[a]).map((i) => ({ points: [[0.02, r.public[i]], [0.98, r.private[i]]], color: r.public[i] <= 10 ? ONE : "rgb(163 149 128 / 0.22)" }))} dots={[]} />}
      controls={<><div className={grid}><Slider id="lab-public" label={t("Rows behind the public score", "Baris di balik skor publik")} shown={PUBLIC[at].toLocaleString(lang)} min={0} max={PUBLIC.length - 1} value={at} onChange={setAt} /><button type="button" onClick={() => setSeed(seed + 1)} className={`${quiet} col-span-2`}>{t("Run another competition", "Jalankan kompetisi lain")}</button></div>
        <Facts rows={[[t("The public leader finishes at place", "Pemimpin publik berakhir di peringkat"), String(r.leader)], [t("Public top ten still in the top ten", "Sepuluh besar publik yang bertahan"), String(r.stay)], [t("Typical move, in places", "Pergeseran umum, dalam peringkat"), String(r.move)]]} /></>} />
  );
}
