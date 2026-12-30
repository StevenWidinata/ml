import { LineChart } from "@/components/charts/line-chart";
import { RangeDots } from "@/components/charts/range-dots";
import { fixed, text, type Lang } from "@/lib/i18n";
import results from "@/research/knn/results.json";

const { scaling, noise, blend, versions } = results;
const pct = (v: number, lang: Lang = "en") => `${fixed(v * 100, 1, lang)}%`;
const [wine, cancer] = scaling;
const last = noise[noise.length - 1];
const loss = (data: number, model: number, lang: Lang = "en") => fixed(blend[data].models[model].logLoss.mean, 3, lang);

const copy = {
  en: {
    title: "Three experiments, run on real data",
    intro: `These are recorded results, not live. Every comparison uses the same folds for each option. The bar shows the worst to best repeat. Data: the wine, breast cancer and digits sets that ship with scikit-learn ${versions["scikit-learn"]}.`,
    a: "1. Does scaling matter?",
    aText: `Yes. On wine, accuracy went from ${pct(wine.raw.mean)} to ${pct(wine.scaled.mean)}. Scaling won in ${wine.scaledWins} of ${wine.repeats} repeats on both datasets.`,
    aDo: "Scale first. Tune k later.",
    raw: "Raw columns", scaled: "Scaled", wine: "Wine", "breast cancer": "Breast cancer", digits: "Handwritten digits",
    aAxis: "Accuracy, 5-fold, 20 repeats",
    b: "2. What do useless columns do?",
    bText: `We added columns of pure random noise to wine. With 200 of them KNN fell to ${pct(last.knn.mean)}, while a random forest stayed at ${pct(last.forest.mean)}. Trees can ignore a column. Distance cannot.`,
    bDo: "Give KNN a short list of columns, and choose that list inside each fold.",
    bAxis: "Noise columns added", acc: "Accuracy", forest: "Random forest",
    c: "3. Can a weaker model improve a stronger one?",
    cText: `KNN alone had a worse log loss than LightGBM on both datasets. A plain average of the two beat LightGBM alone in every one of ${blend[0].repeats} repeats, on both: ${loss(0, 0)} to ${loss(0, 2)} on breast cancer, ${loss(1, 0)} to ${loss(1, 2)} on digits.`,
    cDo: "Judge a model by what it adds to the blend, not by its own score.",
    cNote: "Part of this gain comes from averaging softening LightGBM's overconfident answers. These are small datasets with an untuned LightGBM, so test it on your own folds.",
    cAxis: "Log loss, lower is better", average: "Average of both",
    do: "What to do:", code: "Rerun it with research/knn/experiments.py in the repo.",
  },
  id: {
    title: "Tiga eksperimen di data nyata",
    intro: `Ini hasil rekaman, bukan langsung. Setiap perbandingan memakai fold yang sama untuk tiap pilihan. Batang menunjukkan pengulangan terburuk sampai terbaik. Data: wine, breast cancer, dan digits bawaan scikit-learn ${versions["scikit-learn"]}.`,
    a: "1. Apakah scaling berpengaruh?",
    aText: `Ya. Pada wine, akurasi naik dari ${pct(wine.raw.mean, "id")} ke ${pct(wine.scaled.mean, "id")}. Scaling menang di ${wine.scaledWins} dari ${wine.repeats} pengulangan pada kedua dataset.`,
    aDo: "Scale dulu. Atur k belakangan.",
    raw: "Kolom mentah", scaled: "Di-scale", wine: "Wine", "breast cancer": "Breast cancer", digits: "Angka tulisan tangan",
    aAxis: "Akurasi, 5 fold, 20 pengulangan",
    b: "2. Apa akibat kolom yang tidak berguna?",
    bText: `Kami menambahkan kolom berisi noise acak ke wine. Dengan 200 kolom, KNN turun ke ${pct(last.knn.mean, "id")}, sedangkan random forest tetap ${pct(last.forest.mean, "id")}. Pohon bisa mengabaikan kolom. Jarak tidak bisa.`,
    bDo: "Beri KNN daftar kolom yang pendek, dan pilih daftarnya di dalam tiap fold.",
    bAxis: "Kolom noise yang ditambahkan", acc: "Akurasi", forest: "Random forest",
    c: "3. Bisakah model lemah memperbaiki model kuat?",
    cText: `KNN sendirian punya log loss lebih buruk daripada LightGBM di kedua dataset. Rata-rata sederhana keduanya mengalahkan LightGBM di semua ${blend[0].repeats} pengulangan, di keduanya: ${loss(0, 0, "id")} ke ${loss(0, 2, "id")} pada breast cancer, ${loss(1, 0, "id")} ke ${loss(1, 2, "id")} pada digits.`,
    cDo: "Nilai sebuah model dari tambahannya ke blend, bukan dari skornya sendiri.",
    cNote: "Sebagian kenaikan ini datang karena rata-rata melunakkan jawaban LightGBM yang terlalu yakin. Datasetnya kecil dan LightGBM-nya tidak di-tuning, jadi uji di fold-mu sendiri.",
    cAxis: "Log loss, makin rendah makin baik", average: "Rata-rata keduanya",
    do: "Yang harus dilakukan:", code: "Jalankan ulang dengan research/knn/experiments.py di repo.",
  },
};

function Experiment({ title, body, action, label, note, children }: { title: string; body: string; action: string; label: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-6 border-t border-hair py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
      <div>
        <h3 className="text-xl font-medium leading-7">{title}</h3>
        <p className="mt-3 max-w-[58ch] leading-7 text-soft">{body}</p>
        <p className="mt-4 max-w-[58ch] leading-7"><span className="text-muted">{label}</span> {action}</p>
        {note && <p className="mt-4 max-w-[58ch] text-sm leading-6 text-muted">{note}</p>}
      </div>
      <div className="min-w-0 rounded-2xl bg-card p-5 md:p-6">{children}</div>
    </div>
  );
}

export function KnnExperiments({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const names = t as unknown as Record<string, string>;
  const model: Record<string, string> = { Average: t.average };
  const numbers = (head: string[], rows: string[][]) => (
    <details className="mt-3 text-sm">
      <summary className="min-h-12 cursor-pointer py-3 font-medium text-press underline-offset-4 hover:underline">{text[lang].showTable}</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left tabular-nums text-soft">
          <thead className="text-muted"><tr>{head.map((h) => (h ? <th key={h} className="py-1 pr-4 font-normal">{h}</th> : <td key={h} />))}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.join()} className="border-t border-hair">{r.map((c, i) => <td key={i} className="py-1 pr-4">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
  return (
    <section aria-labelledby="experiments">
      <h2 id="experiments" className="text-3xl font-medium">{t.title}</h2>
      <p className="mb-8 mt-3 max-w-[70ch] leading-7 text-soft">{t.intro}</p>
      <Experiment title={t.a} body={t.aText} action={t.aDo} label={t.do}>
        <RangeDots
 lang={lang}
          groups={[wine, cancer].map((d) => ({ title: names[d.data], rows: [{ label: t.raw, ...d.raw }, { label: t.scaled, ...d.scaled, strong: true }] }))}
          range={[0.6, 1]} ticks={[0.6, 0.7, 0.8, 0.9, 1]} format="percent" axis={t.aAxis}
        />
        {numbers(["", "min", "mean", "max"], [wine, cancer].flatMap((d) => (["raw", "scaled"] as const).map((key) => [`${names[d.data]}, ${t[key]}`, pct(d[key].min, lang), pct(d[key].mean, lang), pct(d[key].max, lang)])))}
      </Experiment>
      <Experiment title={t.b} body={t.bText} action={t.bDo} label={t.do}>
        <LineChart
 lang={lang}
          x={noise.map((n) => n.extra)} even
          series={[{ name: "KNN", color: "#5b1f57", values: noise.map((n) => n.knn.mean) }, { name: t.forest, color: "#0f9488", values: noise.map((n) => n.forest.mean), dashed: true }]}
          xLabel={t.bAxis} yLabel={t.acc} range={[0.6, 1]} ticks={[0.6, 0.7, 0.8, 0.9, 1]}
        />
        {numbers([t.bAxis, "KNN", t.forest], noise.map((n) => [String(n.extra), pct(n.knn.mean, lang), pct(n.forest.mean, lang)]))}
      </Experiment>
      <Experiment title={t.c} body={t.cText} action={t.cDo} label={t.do} note={t.cNote}>
        <RangeDots
 lang={lang}
          groups={blend.map((d) => ({ title: names[d.data], rows: d.models.map((m) => ({ label: model[m.name] ?? m.name, ...m.logLoss, strong: m.name === "Average" })) }))}
          range={[0, 0.35]} ticks={[0, 0.1, 0.2, 0.3]} format="decimal" axis={t.cAxis}
        />
        {numbers(["", "log loss", t.acc], blend.flatMap((d) => d.models.map((m) => [`${names[d.data]}, ${model[m.name] ?? m.name}`, fixed(m.logLoss.mean, 3, lang), pct(m.accuracy.mean, lang)])))}
      </Experiment>
      <p className="text-sm text-muted">{t.code}</p>
    </section>
  );
}
