"use client";

import { useCallback, useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import raw from "@/content/lessons/digits.json";
import type { TextLab } from "@/content/lessons/labs";
import { fixed, type Lang } from "@/lib/i18n";
import { scale } from "@/lib/scale";
import { alarm, changed, clock, encoded, lookalikes, luckyColumns, missing, people, rulers, spectrogram, typedWrong, copies, wave, type Clock, type Cure, type Fill, type Ruler, type Sound } from "@/lib/sim/prep";
import { Facts, Plane } from "./image-labs";
import { LabFrame, labText, ONE, Pick, Slider, ZERO } from "./lab-ui";
import { Key, Plot } from "./plot";
import { useScores } from "./use-scores";

export type LabProps = { lab: TextLab; lang: Lang };
export const say = (lang: Lang) => (en: string, id: string) => (lang === "en" ? en : id);
export const SAND = "#6e7b91";
export const grid = "grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft";
export function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return <label className="col-span-2 flex min-h-12 cursor-pointer items-center gap-3 text-base text-ink"><input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 cursor-pointer accent-change" />{label}</label>;
}

/** What the local score says against what new rows give, for every position of one slider. `run` must be stable. */
export function Gap({ lang, values, at, run, names, xLabel, yLabel, format = (v) => fixed(v, 2, lang) }: { lang: Lang; values: number[]; at: number; run: (v: number) => number[]; names: string[]; xLabel: string; yLabel: string; format?: (v: number) => string }) {
  const { scores, stale } = useScores(values, run);
  if (!scores) return <p className="flex h-[17.5rem] items-center justify-center text-sm text-muted">{labText[lang].computing}</p>;
  const { range, ticks } = scale(scores.flat());
  return (
    <div className={stale ? "opacity-60 transition-opacity" : "transition-opacity"}>
      <LineChart lang={lang} x={values} even percent={false} range={range} ticks={ticks} marker={values[at]} xLabel={xLabel} yLabel={yLabel} series={names.map((name, i) => ({ name, color: [ONE, ZERO, SAND][i], values: scores.map((s) => s[i]), dashed: i > 0 }))} />
      <Facts rows={names.map((name, i) => [name, format(scores[at][i])])} />
    </div>
  );
}

export function MissingLab({ lab, lang }: LabProps) {
  const t = say(lang), [fill, setFill] = useState<Fill>("median"), [share, setShare] = useState(30), [tells, setTells] = useState(60);
  const r = useMemo(() => missing(share / 100, tells / 100, fill), [share, tells, fill]);
  const spreadOut = (i: number) => (((i * 37) % 23) / 22 - 0.5) * 0.7;
  return (
    <LabFrame lang={lang} intro={t("Will a customer repay a loan? Income helps, but some left it empty. Rings are empty cells, drawn at the value you fill in. The score comes from 2,000 new customers.", "Apakah pelanggan akan melunasi pinjaman? Penghasilan membantu, tapi ada yang mengosongkannya. Cincin adalah sel kosong, digambar di nilai yang kamu isikan. Skornya dari 2.000 pelanggan baru.")} tries={lab.tries} now={{ facts: { fill, share, tells } }}
      picture={<><Plot alt={t("Customers by income and outcome", "Pelanggan menurut penghasilan dan hasil")} x={[-3.4, 3]} y={[-0.6, 1.6]} xTicks={[[-3, t("none", "nol")], [-1.5, t("low", "rendah")], [0, t("middle", "tengah")], [2, t("high", "tinggi")]]} yTicks={[[0, t("Repaid", "Lunas")], [1, t("Default", "Gagal")]]} xLabel={t("Income", "Penghasilan")} dots={r.rows.filter((d) => fill !== "drop" || !d.empty).map((d, i) => ({ x: d.shown + (d.empty ? (((i * 29) % 17) / 16 - 0.5) * 0.5 : 0), y: d.y + spreadOut(i), color: d.y ? ONE : ZERO, hollow: d.empty }))} /><Key items={[[SAND, t("Income was empty", "Penghasilan kosong"), "ring"]]} /></>}
      controls={<><div className={grid}>
        <Slider id="lab-share" label={t("Empty cells", "Sel kosong")} shown={`${share}%`} min={0} max={60} step={5} value={share} onChange={setShare} />
        <Slider id="lab-tells" label={t("How much more often defaulters leave it empty", "Seberapa lebih sering yang gagal bayar mengosongkannya")} shown={`${tells}%`} min={0} max={90} step={10} value={tells} onChange={setTells} />
        <div className="col-span-2 grid"><Pick label={t("What you do", "Yang kamu lakukan")} value={fill} options={[{ value: "drop", label: t("Train without those rows, guess the middle later", "Latih tanpa baris itu, tebak nilai tengah nanti") }, { value: "zero", label: t("Fill with zero", "Isi dengan nol") }, { value: "median", label: t("Fill with the median", "Isi dengan median") }, { value: "mark", label: t("Median, and mark the gap", "Median, dan tandai celahnya") }]} onChange={setFill} /></div>
      </div><Facts rows={[[t("AUC on new customers", "AUC di pelanggan baru"), fixed(r.auc, 3, lang)], [t("Default rate when empty, and when filled", "Tingkat gagal saat kosong, dan saat terisi"), `${Math.round(r.rate[0] * 100)}% / ${Math.round(r.rate[1] * 100)}%`], [t("Rows used for training", "Baris yang dipakai latihan"), String(r.kept)]]} /></>} />
  );
}

export function OutlierLab({ lab, lang }: LabProps) {
  const t = say(lang), [wrong, setWrong] = useState(2), [cure, setCure] = useState<Cure>("raw");
  const r = useMemo(() => typedWrong(wrong, cure), [wrong, cure]);
  return (
    <LabFrame lang={lang} intro={t("Sixty houses. A few areas were typed with one zero too many. The line is what linear regression learns from what you give it.", "Enam puluh rumah. Beberapa luas diketik kelebihan satu nol. Garisnya adalah hasil belajar regresi linear dari data yang kamu berikan.")} tries={lab.tries} now={{ facts: { wrong, cure } }}
      picture={<><Plot alt={t("Area and price with the learned line", "Luas dan harga dengan garis hasil belajar")} x={[0, 600]} y={[0, 200000]} xTicks={[[0, "0"], [200, "200"], [400, "400"], [600, "600+"]]} yTicks={[[0, "0"], [100000, "100k"], [200000, "200k"]]} xLabel={t("Area in m²", "Luas dalam m²")} lines={[{ points: [[30, 27000], [180, 162000]], color: SAND, dashed: true }, { points: [[0, r.at(0)], [600, r.at(600)]], color: ONE }]} dots={r.rows.map((d) => ({ x: d.x, y: d.price, color: d.wrong ? ONE : ZERO, ring: d.wrong }))} /><Key items={[[ONE, t("Typed wrong", "Salah ketik")], [ONE, t("Learned", "Hasil belajar"), "line"], [SAND, t("Truth", "Kenyataan"), "line"]]} /></>}
      controls={<><div className={grid}>
        <Slider id="lab-wrong" label={t("Wrong cells out of 60", "Sel salah dari 60")} shown={String(wrong)} min={0} max={6} value={wrong} onChange={setWrong} />
        <div className="col-span-2 grid"><Pick label={t("What you do with flagged values", "Yang kamu lakukan pada nilai yang ditandai")} value={cure} options={[{ value: "raw", label: t("Nothing", "Tidak ada") }, { value: "capped", label: t("Cap at the fence", "Batasi di pagar") }, { value: "deleted", label: t("Delete the row", "Hapus barisnya") }, { value: "repaired", label: t("Divide by ten", "Bagi sepuluh") }]} onChange={setCure} /></div>
      </div><Facts rows={[[t("Typical error for a normal house", "Kesalahan umum untuk rumah biasa"), Math.round(r.miss).toLocaleString(lang)], [t("Flagged above", "Ditandai di atas"), `${r.flagged}, ${Math.round(r.top)} m²`]]} /></>} />
  );
}

const SHARES = [0, 10, 20, 30, 40, 50], runCopies = (v: number) => copies(v / 100);
export function CopiesLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(3);
  return (
    <LabFrame lang={lang} intro={t("140 rows, some of them pasted twice. A nearest-neighbour model is scored in three ways, live, averaged over 14 draws.", "140 baris, sebagian ditempel dua kali. Model tetangga terdekat dinilai dengan tiga cara, langsung, dirata-ratakan dari 14 undian.")} tries={lab.tries} now={{ facts: { copies: SHARES[at] } }}
      picture={<Gap lang={lang} values={SHARES} at={at} run={runCopies} xLabel={t("Copies per 100 rows", "Salinan per 100 baris")} yLabel="AUC" names={[t("Random folds", "Fold acak"), t("Copies kept in one fold", "Salinan di satu fold"), t("New rows", "Baris baru")]} />}
      controls={<><div className={grid}><Slider id="lab-copies" label={t("Copies per 100 rows", "Salinan per 100 baris")} shown={String(SHARES[at])} min={0} max={SHARES.length - 1} value={at} onChange={setAt} /></div>
        <p className="mt-6 text-sm text-soft">{t("Rows of fold 1 whose twin sits in the training part", "Baris fold 1 yang kembarannya ada di bagian latih")}</p>
        <div className="mt-2 grid grid-cols-10 gap-1" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <span key={i} className="h-6 rounded-[3px]" style={{ background: (i * 17) % 100 < SHARES[at] * 1.05 ? ONE : "var(--color-tint)" }} />)}</div>
        <p className="mt-2 text-sm leading-6 text-muted">{t("For a purple row the model has already seen the answer.", "Untuk baris ungu, model sudah melihat jawabannya.")}</p></>} />
  );
}

export function RulerLab({ lab, lang }: LabProps) {
  const t = say(lang), [ruler, setRuler] = useState<Ruler>("raw"), [rich, setRich] = useState(false);
  const r = useMemo(() => rulers(ruler, rich), [ruler, rich]);
  const near = new Set(r.order);
  return (
    <LabFrame lang={lang} intro={t("KNN looks for the five customers most like the black one, who earns 5,400 and paid late 4 times. The ruler decides who counts as near.", "KNN mencari lima pelanggan yang paling mirip dengan yang hitam, berpenghasilan 5.400 dan telat bayar 4 kali. Penggarisnya menentukan siapa yang dianggap dekat.")} tries={lab.tries} now={{ facts: { ruler, rich } }}
      picture={<><Plot alt={t("Customers by income and late payments, neighbours in purple", "Pelanggan menurut penghasilan dan telat bayar, tetangga berwarna ungu")} x={[1000, 14000]} y={[-0.4, 6.4]} xTicks={[[2000, t("2,000", "2.000")], [6000, t("6,000", "6.000")], [10000, t("10,000", "10.000")], [14000, t("14,000+", "14.000+")]]} yTicks={[0, 2, 4, 6].map((v) => [v, String(v)])} xLabel={t("Income (late payments upwards)", "Penghasilan (telat bayar ke atas)")} dots={r.rows.map(([a, b], i) => ({ x: a, y: b + (i ? (((i * 7) % 5) - 2) * 0.06 : 0), color: i === 0 ? "#2b2a33" : near.has(i) ? ONE : ZERO, ring: i === 0, size: near.has(i) || !i ? 7 : 4.5 }))} /><Key items={[["#2b2a33", t("Asked about", "Yang ditanyakan")], [ONE, t("Its five neighbours", "Lima tetangganya")]]} /></>}
      controls={<><div className={grid}>
        <div className="col-span-2 grid"><Pick label={t("Ruler", "Penggaris")} value={ruler} options={[{ value: "raw", label: t("Raw numbers", "Angka mentah") }, { value: "standard", label: t("Standard: average 0, spread 1", "Standar: rata-rata 0, sebaran 1") }, { value: "minmax", label: t("Lowest to highest: 0 to 1", "Terendah ke tertinggi: 0 sampai 1") }, { value: "rank", label: t("Rank in the queue", "Peringkat dalam antrean") }]} onChange={setRuler} /></div>
        <Switch label={t("Add one customer who earns 400,000", "Tambah satu pelanggan berpenghasilan 400.000")} on={rich} onChange={setRich} />
      </div><Facts rows={[[t("Share of the distance decided by income", "Porsi jarak yang ditentukan penghasilan"), `${fixed(r.income * 100, r.income > 0.99 && r.income < 1 ? 2 : 0, lang)}%`], [t("Late payments of the five neighbours", "Telat bayar lima tetangga"), r.order.map((i) => r.rows[i][1]).join(", ")]]} /></>} />
  );
}

const CITIES = ["Bandung", "Jakarta", "Medan", "Solo", "Ubud"], COUNT = [420, 900, 260, 90, 12], LEFT = [0.18, 0.31, 0.22, 0.4, 0.5];
type Code = "codes" | "onehot" | "counts" | "target";
export function EncodingLab({ lab, lang }: LabProps) {
  const t = say(lang), [how, setHow] = useState<Code>("codes");
  const head = how === "onehot" ? CITIES.map((c) => `is_${c}`) : [{ codes: "city_code", counts: "city_count", target: "city_left", onehot: "" }[how]];
  const cells = (i: number) => (how === "codes" ? [i < 0 ? "?" : String(i)] : how === "counts" ? [i < 0 ? "0" : String(COUNT[i])] : how === "target" ? [i < 0 ? "0.27" : fixed((COUNT[i] * LEFT[i] + 20 * 0.27) / (COUNT[i] + 20), 2, lang)] : CITIES.map((_, j) => String(+(i === j))));
  const notes: Record<Code, string> = {
    codes: t("The model now believes Ubud is four times Jakarta. A tree can cut its way around that, a linear model cannot.", "Model sekarang percaya Ubud empat kali Jakarta. Pohon bisa memotong mengakalinya, model linear tidak bisa."),
    onehot: t("Honest, but one column per city. With 5,000 cities most columns hold a handful of ones.", "Jujur, tapi satu kolom per kota. Dengan 5.000 kota, sebagian besar kolom hanya berisi beberapa angka satu."),
    counts: t("Popular or rare is all that is left. Two cities of the same size become one.", "Yang tersisa hanya populer atau jarang. Dua kota berukuran sama menjadi satu."),
    target: t("One strong column. Ubud has only 12 customers, so its 0.50 was pulled down towards the average of 0.27.", "Satu kolom yang kuat. Ubud hanya punya 12 pelanggan, jadi 0,50-nya ditarik ke arah rata-rata 0,27."),
  };
  return (
    <LabFrame lang={lang} intro={t("Five cities and one that appears only in the test file. This is what the model receives.", "Lima kota dan satu yang hanya muncul di file test. Inilah yang diterima model.")} tries={lab.tries} now={{ facts: { how } }}
      picture={<div className="overflow-x-auto"><table className="w-full text-left text-sm tabular-nums"><thead className="text-muted"><tr><th className="py-2 pr-4 font-normal">city</th>{head.map((h) => <th key={h} className="px-2 py-2 text-right font-mono text-xs font-normal">{h}</th>)}</tr></thead>
        <tbody>{[...CITIES, "Lombok"].map((c, i) => <tr key={c} className="border-t border-hair"><th scope="row" className="py-2.5 pr-4 font-medium">{c}{i === 5 && <span className="block text-xs font-normal text-muted">{t("only in test", "hanya di test")}</span>}</th>{cells(i === 5 ? -1 : i).map((v, j) => <td key={j} className={`px-2 text-right ${v === "0" ? "text-muted" : "font-semibold text-ink"}`}>{v}</td>)}</tr>)}</tbody></table></div>}
      controls={<><div className="grid text-sm text-soft"><Pick label={t("Encoding", "Encoding")} value={how} options={[{ value: "codes", label: t("Codes by alphabet", "Kode menurut abjad") }, { value: "onehot", label: "One-hot" }, { value: "counts", label: t("How often it occurs", "Seberapa sering muncul") }, { value: "target", label: t("Average target, smoothed", "Rata-rata target, dihaluskan") }]} onChange={setHow} /></div>
        <p className="mt-5 leading-7 text-soft" aria-live="polite">{notes[how]}</p>
        <Facts rows={[[t("New columns", "Kolom baru"), String(head.length)], [t("Columns with 5,000 cities", "Kolom untuk 5.000 kota"), how === "onehot" ? (5000).toLocaleString(lang) : "1"], [t("Lombok becomes", "Lombok menjadi"), how === "codes" ? t("an error, or -1", "error, atau -1") : how === "onehot" ? t("all zeros", "nol semua") : how === "counts" ? "0" : t("the average, 0.27", "rata-rata, 0,27")]]} /></>} />
  );
}

const SIZES = [2, 3, 5, 10, 25, 50];
export function TargetLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(1), [smooth, setSmooth] = useState(0), [safe, setSafe] = useState(false);
  const run = useCallback((v: number) => encoded(v, smooth, safe), [smooth, safe]);
  return (
    <LabFrame lang={lang} intro={t("Every shop is replaced by its average answer. The column is scored on its own, on the training rows and on 1,500 new ones, averaged over 24 draws.", "Tiap toko diganti dengan rata-rata jawabannya. Kolomnya dinilai sendirian, di baris latih dan di 1.500 baris baru, dirata-ratakan dari 24 undian.")} tries={lab.tries} now={{ facts: { rows: SIZES[at], smooth, safe } }}
      picture={<Gap lang={lang} values={SIZES} at={at} run={run} xLabel={t("Rows per shop", "Baris per toko")} yLabel="AUC" names={[t("What the training rows say", "Kata baris latih"), t("New rows", "Baris baru")]} />}
      controls={<div className={grid}>
        <Slider id="lab-size" label={t("Rows per shop", "Baris per toko")} shown={String(SIZES[at])} min={0} max={SIZES.length - 1} value={at} onChange={setAt} />
        <Slider id="lab-smooth" label={t("Smoothing: average rows added to each shop", "Smoothing: baris rata-rata yang ditambahkan ke tiap toko")} shown={String(smooth)} min={0} max={40} step={5} value={smooth} onChange={setSmooth} />
        <Switch label={t("Compute each row's average from the other folds", "Hitung rata-rata tiap baris dari fold lain")} on={safe} onChange={setSafe} />
        <p className="col-span-2 leading-6 text-muted">{safe ? t("No row sees its own answer.", "Tidak ada baris yang melihat jawabannya sendiri.") : t(`One part in ${SIZES[at]} of every average is the row's own answer.`, `Satu dari ${SIZES[at]} bagian tiap rata-rata adalah jawaban baris itu sendiri.`)}</p>
      </div>} />
  );
}

export function PeopleLab({ lab, lang }: LabProps) {
  const t = say(lang), [differ, setDiffer] = useState(14), [own, setOwn] = useState(false);
  const r = useMemo(() => people(differ, own), [differ, own]);
  return (
    <LabFrame lang={lang} intro={t("Eight patients, twelve heart rates each. During a tremor the rate goes up by about 9. The black tick is each patient's median.", "Delapan pasien, masing-masing dua belas detak jantung. Saat tremor detaknya naik sekitar 9. Garis hitam adalah median tiap pasien.")} tries={lab.tries} now={{ facts: { differ, own } }}
      picture={<><Plot height={300} alt={t("Heart rate per patient, tremor in purple", "Detak jantung per pasien, tremor berwarna ungu")} x={own ? [-30, 40] : [30, 130]} y={[7.6, -0.6]} xTicks={(own ? [-20, 0, 20, 40] : [40, 70, 100, 130]).map((v) => [v, v > 0 && own ? `+${v}` : String(v)])} yTicks={Array.from({ length: 8 }, (_, i) => [i, `P${i + 1}`])} xLabel={own ? t("Beats above or below the patient's own median", "Detak di atas atau di bawah median pasien sendiri") : t("Beats per minute", "Detak per menit")} lines={r.middle.map((m, i) => ({ points: [[m, i - 0.34], [m, i + 0.34]], color: "#2b2a33" }))} dots={[...r.rows].sort((a, b) => a.event - b.event).map((d) => ({ x: d.value, y: d.who, color: d.event ? ONE : ZERO }))} /><Key items={[[ONE, t("Tremor", "Tremor")], [ZERO, t("Calm", "Tenang")]]} /></>}
      controls={<><div className={grid}><Slider id="lab-differ" label={t("How different the patients are", "Seberapa berbeda pasiennya")} shown={t(`about ${differ} beats`, `sekitar ${differ} detak`)} min={0} max={20} value={differ} onChange={setDiffer} /><Switch label={t("Subtract each patient's own median", "Kurangi dengan median pasien sendiri")} on={own} onChange={setOwn} /></div>
        <Facts rows={[[t("AUC of this one column", "AUC satu kolom ini"), fixed(r.auc, 2, lang)]]} /></>} />
  );
}

export function ClockLab({ lab, lang }: LabProps) {
  const t = say(lang), [how, setHow] = useState<Clock>("number");
  const r = useMemo(() => clock(how), [how]);
  const { range, ticks } = scale([...r.fit, ...r.truth]);
  return (
    <LabFrame lang={lang} intro={t("Bike rides per hour, with a rush in the morning and one in the evening. A linear model gets only the hour, in the form you choose.", "Sewa sepeda per jam, dengan jam sibuk pagi dan sore. Model linear hanya mendapat jamnya, dalam bentuk pilihanmu.")} tries={lab.tries} now={{ facts: { how } }}
      picture={<LineChart lang={lang} x={Array.from({ length: 24 }, (_, i) => i)} percent={false} range={range} ticks={ticks} xLabel={t("Hour", "Jam")} yLabel={t("Rides", "Sewa")} series={[{ name: t("What the model learned", "Hasil belajar model"), color: ONE, values: r.fit }, { name: t("Truth", "Kenyataan"), color: ZERO, values: r.truth, dashed: true }]} />}
      controls={<><div className="grid text-sm text-soft"><Pick label={t("The hour as", "Jam sebagai")} value={how} options={[{ value: "number", label: t("One number, 0 to 23", "Satu angka, 0 sampai 23") }, { value: "circle", label: t("One circle: sine and cosine", "Satu lingkaran: sinus dan kosinus") }, { value: "waves", label: t("Three circles: 24, 12 and 8 hours", "Tiga lingkaran: 24, 12, dan 8 jam") }, { value: "onehot", label: t("One column per hour", "Satu kolom per jam") }]} onChange={setHow} /></div>
        <Facts rows={[[t("Typical error against the truth", "Kesalahan umum dari kenyataan"), fixed(r.miss, 1, lang)], [t("Columns used", "Kolom terpakai"), String(r.columns)], [t("Jump from 23:00 to 0:00", "Lompatan dari 23.00 ke 0.00"), fixed(Math.abs(r.fit[23] - r.fit[0]), 0, lang)]]} /></>} />
  );
}

const COLUMNS = [5, 20, 100, 300, 1000];
export function LuckLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(2);
  return (
    <LabFrame lang={lang} intro={t("80 rows, a target that is a coin flip, and columns of random numbers. The five best columns are kept. Nothing here can predict anything.", "80 baris, target hasil lemparan koin, dan kolom berisi angka acak. Lima kolom terbaik disimpan. Tidak ada yang bisa memprediksi apa pun di sini.")} tries={lab.tries} now={{ facts: { columns: COLUMNS[at] } }}
      picture={<Gap lang={lang} values={COLUMNS} at={at} run={luckyColumns} xLabel={t("Random columns to choose from", "Kolom acak yang bisa dipilih")} yLabel="AUC" names={[t("Chosen on all rows", "Dipilih di semua baris"), t("Chosen inside each fold", "Dipilih di dalam tiap fold")]} />}
      controls={<><div className={grid}><Slider id="lab-columns" label={t("Random columns to choose from", "Kolom acak yang bisa dipilih")} shown={COLUMNS[at].toLocaleString(lang)} min={0} max={COLUMNS.length - 1} value={at} onChange={setAt} /></div><p className="mt-5 leading-7 text-soft">{t("The honest answer is 0.5. The small wobble around it is what 80 rows can do.", "Jawaban jujurnya 0,5. Goyangan kecil di sekitarnya adalah ulah 80 baris.")}</p></>} />
  );
}

const STEPS = [0.01, 0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
export function AlarmLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(8), [weight, setWeight] = useState(1), r = alarm(STEPS[at], weight);
  const box = (n: number, name: string, good: boolean) => <div className="rounded-lg bg-well p-4"><p className={`text-3xl font-medium tabular-nums ${good ? "text-ink" : "text-wrong"}`}>{n}</p><p className="mt-1 text-sm leading-5 text-soft">{name}</p></div>;
  return (
    <LabFrame lang={lang} intro={t("1,000 payments, 20 of them fraud. The model gives each a probability. You choose from where on it raises the alarm.", "1.000 pembayaran, 20 di antaranya penipuan. Model memberi peluang untuk masing-masing. Kamu memilih mulai dari mana alarmnya berbunyi.")} tries={lab.tries} now={{ facts: { weight, caught: r.caught, wrong: r.wrong } }}
      picture={<div className="grid grid-cols-2 gap-3" aria-live="polite">{box(r.caught, t("fraud, caught", "penipuan, tertangkap"), true)}{box(r.missed, t("fraud, missed", "penipuan, terlewat"), r.missed === 0)}{box(r.wrong, t("honest, but blocked", "jujur, tapi diblokir"), r.wrong === 0)}{box(r.quiet, t("honest, left alone", "jujur, dibiarkan"), true)}</div>}
      controls={<><div className={grid}>
        <Slider id="lab-threshold" label={t("Alarm from a probability of", "Alarm mulai dari peluang")} shown={fixed(STEPS[at], 2, lang)} min={0} max={STEPS.length - 1} value={at} onChange={setAt} />
        <div className="col-span-2 grid"><Pick label={t("Class weight of fraud in training", "Bobot kelas penipuan saat latihan")} value={weight} options={[1, 10, 49].map((v) => ({ value: v, label: v === 1 ? t("1, untouched", "1, apa adanya") : v === 49 ? t("49, both classes equal", "49, kedua kelas setara") : String(v) }))} onChange={setWeight} /></div>
      </div><Facts rows={[["F1", fixed(r.f1, 2, lang)], [t("Precision and recall", "Precision dan recall"), `${fixed(r.precision, 2, lang)} / ${fixed(r.recall, 2, lang)}`], [t("Average precision, any threshold", "Average precision, ambang apa pun"), fixed(r.ap, 3, lang)], [t("Mean probability (truth 0.02)", "Rata-rata peluang (aslinya 0,02)"), fixed(r.mean, 2, lang)]]} /></>} />
  );
}

const digits = raw.map((d) => ({ digit: d.digit, pixels: [...d.pixels].map((c) => parseInt(c, 17)) }));
export function DigitLab({ lab, lang }: LabProps) {
  const t = say(lang), [digit, setDigit] = useState(3), [c, setC] = useState({ down: 0, right: 0, mirror: false, turn: false, noise: 0 });
  const first = digits.findIndex((d) => d.digit === digit), start = digits[first].pixels;
  const picture = useMemo(() => changed(start, c), [start, c]);
  const votes = useMemo(() => lookalikes(picture, digits.filter((_, i) => i !== first)), [picture, first]);
  return (
    <LabFrame lang={lang} intro={t("A real handwritten digit from the UCI set. Change it, and see which of 159 other digits it now looks like.", "Angka tulisan tangan asli dari kumpulan UCI. Ubah, dan lihat angka mana dari 159 lainnya yang sekarang mirip dengannya.")} tries={lab.tries} now={{ facts: { digit, looks: votes[0][0] } }}
      picture={<div className="grid grid-cols-2 gap-4 text-sm text-soft"><div><p className="mb-2">{t("Before", "Sebelum")}</p><Plane values={start} side={8} label={t(`The digit ${digit}`, `Angka ${digit}`)} /></div><div><p className="mb-2">{t("After", "Sesudah")}</p><Plane values={picture} side={8} label={t(`The changed digit, looks like ${votes[0][0]}`, `Angka yang diubah, mirip ${votes[0][0]}`)} /></div></div>}
      controls={<><div className={grid}>
        <Pick label={t("Digit", "Angka")} value={digit} options={Array.from({ length: 10 }, (_, i) => ({ value: i, label: String(i) }))} onChange={setDigit} />
        <button type="button" onClick={() => setC({ down: 0, right: 0, mirror: false, turn: false, noise: 0 })} className="btn-soft self-end">{t("Undo changes", "Batalkan perubahan")}</button>
        <Slider id="lab-right" label={t("Move right", "Geser ke kanan")} shown={`${c.right} px`} min={-3} max={3} value={c.right} onChange={(right) => setC({ ...c, right })} />
        <Slider id="lab-down" label={t("Move down", "Geser ke bawah")} shown={`${c.down} px`} min={-3} max={3} value={c.down} onChange={(down) => setC({ ...c, down })} />
        <Slider id="lab-dust" label={t("Noise", "Noise")} shown={String(c.noise)} min={0} max={8} value={c.noise} onChange={(noise) => setC({ ...c, noise })} />
        <Switch label={t("Mirror left and right", "Cerminkan kiri dan kanan")} on={c.mirror} onChange={(mirror) => setC({ ...c, mirror })} />
        <Switch label={t("Turn upside down", "Putar terbalik")} on={c.turn} onChange={(turn) => setC({ ...c, turn })} />
      </div><Facts rows={[[t("Its five nearest look like", "Lima terdekatnya mirip"), votes.map(([d, n]) => `${d} (${n})`).join(", ")], [t("Would the label still be right?", "Apakah labelnya masih benar?"), votes[0][0] === digit ? t("Yes", "Ya") : t("No", "Tidak")]]} /></>} />
  );
}

const WINDOWS = [32, 64, 128, 256, 512];
export function SoundLab({ lab, lang }: LabProps) {
  const t = say(lang), [kind, setKind] = useState<Sound>("tones"), [at, setAt] = useState(1), [noise, setNoise] = useState(2), [log, setLog] = useState(false), n = WINDOWS[at];
  const picture = useMemo(() => {
    const s = spectrogram(wave(kind, noise / 10), n, Math.max(8, n / 8)), wide = s.length, high = Math.round((n / 2) * 0.8), size = 160, out = new Array(size * size), all = s.flatMap((c) => c.slice(0, high)), top = Math.max(...all.slice(0, 1), all.reduce((a, b) => Math.max(a, b), 0));
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) { const v = s[Math.floor((c / size) * wide)][Math.floor(((size - 1 - r) / size) * high)] / top; out[r * size + c] = log ? Math.max(0, 1 + Math.log10(v + 1e-6) / 2.5) : v; }
    return out as number[];
  }, [kind, n, noise, log]);
  return (
    <LabFrame lang={lang} intro={t("One second of made-up sound, drawn live. Time runs right, pitch from 0 to 800 Hz upwards.", "Satu detik suara buatan, digambar langsung. Waktu ke kanan, nada dari 0 sampai 800 Hz ke atas.")} tries={lab.tries} now={{ facts: { kind, window: n } }}
      picture={<Plane values={picture} side={160} label={t(`Spectrogram with a window of ${n} values`, `Spektrogram dengan jendela ${n} nilai`)} />}
      controls={<><div className={grid}>
        <div className="col-span-2 grid"><Pick label={t("Sound", "Suara")} value={kind} options={[{ value: "tones", label: t("Two close tones, 400 and 440 Hz", "Dua nada berdekatan, 400 dan 440 Hz") }, { value: "clicks", label: t("Two clicks, 40 ms apart", "Dua klik, berjarak 40 ms") }, { value: "call", label: t("A rising call", "Suara yang menaik") }]} onChange={setKind} /></div>
        <Slider id="lab-window" label={t("Window", "Jendela")} shown={t(`${n} values, ${n / 2} ms`, `${n} nilai, ${n / 2} ms`)} min={0} max={WINDOWS.length - 1} value={at} onChange={setAt} />
        <Slider id="lab-noise" label={labText[lang].noise} shown={String(noise)} min={0} max={10} value={noise} onChange={setNoise} />
        <Switch label={t("Take the log of the loudness", "Ambil log dari kerasnya suara")} on={log} onChange={setLog} />
      </div><Facts rows={[[t("One row covers", "Satu baris mencakup"), `${fixed(2000 / n, 1, lang)} Hz`], [t("One column mixes", "Satu kolom mencampur"), `${n / 2} ms`]]} /></>} />
  );
}
