import type { ReactNode } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { RangeDots } from "@/components/charts/range-dots";
import type { Lesson } from "@/content/lessons/types";
import { decimal, fixed, text, type Lang, type Localized } from "@/lib/i18n";
import { scale } from "@/lib/scale";
import bench from "@/research/lessons/bench.json";
import neural from "@/research/lessons/neural.json";
import prep from "@/research/lessons/prep.json";
import signals from "@/research/lessons/signals.json";
import sweeps from "@/research/lessons/sweeps.json";
import unsupervised from "@/research/lessons/unsupervised.json";

type Range = { mean: number; min: number; max: number };
type Sweep = { data: string; metric: string } & ({ type: "lines"; x: number[]; xLabel: string; series: Record<string, number[]> } | { type: "dots"; rows: Record<string, Range> });
const all = { ...sweeps, ...unsupervised, ...neural, ...signals, ...prep } as unknown as Record<string, Sweep>;
const COLORS = ["#5b1f57", "#0f9488", "#6e7b91", "#a87b00"];

const names: Record<string, Localized> = {
  cv: { en: "Cross-validation", id: "Cross-validation" }, train: { en: "Its own training rows", id: "Baris latihnya sendiri" },
  raw: { en: "Raw columns", id: "Kolom mentah" }, fixed: { en: "Typing mistakes fixed", id: "Salah ketik diperbaiki" }, log: { en: "Fixed, log of area", id: "Diperbaiki, log luas" },
  linear: { en: "Linear regression", id: "Regresi linear" }, ridge: { en: "Ridge", id: "Ridge" }, lasso: { en: "Lasso", id: "Lasso" }, elastic: { en: "Elastic net", id: "Elastic net" }, "elastic-net": { en: "Elastic net", id: "Elastic net" },
  logistic: { en: "Logistic regression", id: "Regresi logistik" }, "naive-bayes": { en: "Naive Bayes", id: "Naive Bayes" }, svm: { en: "SVM", id: "SVM" }, lda: { en: "LDA", id: "LDA" }, qda: { en: "QDA", id: "QDA" }, "qda-shrunk": { en: "QDA, reg_param 0.2", id: "QDA, reg_param 0,2" },
  gp: { en: "Gaussian process", id: "Gaussian process" }, gam: { en: "GAM", id: "GAM" }, knn: { en: "KNN", id: "KNN" }, mlp: { en: "MLP", id: "MLP" }, tree: { en: "Decision tree", id: "Decision tree" }, bagging: { en: "Bagging", id: "Bagging" }, "random-forest": { en: "Random forest", id: "Random forest" }, "extra-trees": { en: "Extra trees", id: "Extra trees" }, adaboost: { en: "AdaBoost", id: "AdaBoost" },
  "gradient-boosting": { en: "Gradient boosting", id: "Gradient boosting" }, xgboost: { en: "XGBoost", id: "XGBoost" }, lightgbm: { en: "LightGBM", id: "LightGBM" }, catboost: { en: "CatBoost", id: "CatBoost" },
  hard: { en: "Counting votes", id: "Menghitung suara" }, soft: { en: "Average probability", id: "Rata-rata peluang" }, seen: { en: "Rows it climbed on", id: "Baris pendakian" }, new: { en: "New rows", id: "Baris baru" },
  best: { en: "Best single model", id: "Model tunggal terbaik" }, average: { en: "Plain average", id: "Rata-rata biasa" }, stack: { en: "Stack, out-of-fold", id: "Stack, out-of-fold" }, leaky: { en: "Stack, leaked", id: "Stack, bocor" },
  native: { en: "CatBoost's own encoding", id: "Encoding CatBoost sendiri" }, numbers: { en: "Codes as numbers", id: "Kode sebagai angka" }, onehot: { en: "One-hot", id: "One-hot" }, dropped: { en: "City removed", id: "Kota dibuang" },
  "with-clusters": { en: "Plus distances to the centres", id: "Ditambah jarak ke pusat" }, "k-means": { en: "K-means", id: "K-means" }, "ward-linkage": { en: "Ward linkage", id: "Ward linkage" }, "average-linkage": { en: "Average linkage", id: "Average linkage" }, "complete-linkage": { en: "Complete linkage", id: "Complete linkage" }, "single-linkage": { en: "Single linkage", id: "Single linkage" },
  dbscan: { en: "DBSCAN", id: "DBSCAN" }, hdbscan: { en: "HDBSCAN", id: "HDBSCAN" }, "gmm-full": { en: "Mixture, any ellipse", id: "Mixture, elips bebas" }, "gmm-round": { en: "Mixture, only circles", id: "Mixture, hanya lingkaran" }, pca: { en: "PCA", id: "PCA" }, svd: { en: "SVD", id: "SVD" }, nmf: { en: "NMF", id: "NMF" }, "t-sne": { en: "t-SNE", id: "t-SNE" }, dae: { en: "Denoising autoencoder", id: "Denoising autoencoder" },
  "isolation-forest": { en: "Isolation forest", id: "Isolation forest" }, lof: { en: "LOF", id: "LOF" }, "svd-trees": { en: "Trees on SVD columns", id: "Pohon di kolom SVD" }, "words-trees": { en: "Trees on all words", id: "Pohon di semua kata" }, "words-linear": { en: "Linear model on all words", id: "Model linear di semua kata" },
  standard: { en: "Standardised", id: "Distandardisasi" }, quantile: { en: "Bell shape by rank", id: "Bentuk lonceng menurut peringkat" }, embedding: { en: "Embedding", id: "Embedding" }, "ft-transformer": { en: "FT-Transformer, small", id: "FT-Transformer, kecil" }, tabm: { en: "TabM, small", id: "TabM, kecil" },
  curves: { en: "Separate curves", id: "Kurva terpisah" }, interaction: { en: "Two columns act together", id: "Dua kolom bekerja bersama" },
  tfidf: { en: "TF-IDF", id: "TF-IDF" }, words: { en: "Whole words", id: "Kata utuh" }, characters: { en: "Pieces of words", id: "Potongan kata" }, vectors: { en: "Average of word vectors", id: "Rata-rata vektor kata" }, "one-word": { en: "Single words", id: "Kata tunggal" }, "word-pairs": { en: "Words and pairs", id: "Kata dan pasangan" }, gru: { en: "GRU, both directions", id: "GRU, dua arah" }, "from-zero": { en: "Transformer from zero", id: "Transformer dari nol" }, pretrained: { en: "Transformer that read the reviews", id: "Transformer yang membaca ulasannya" }, head: { en: "The start", id: "Bagian awal" }, tail: { en: "The end", id: "Bagian akhir" }, ends: { en: "Start and end", id: "Awal dan akhir" }, middle: { en: "The middle", id: "Bagian tengah" }, cnn: { en: "CNN", id: "CNN" }, plain: { en: "Without skips", id: "Tanpa lompatan" }, skip: { en: "With skips", id: "Dengan lompatan" }, "normal-small": { en: "Normal filters, narrow", id: "Filter biasa, sempit" }, separable: { en: "Split filters, wide", id: "Filter terpisah, lebar" }, "normal-large": { en: "Normal filters, wide", id: "Filter biasa, lebar" }, vit: { en: "Vision transformer", id: "Vision transformer" }, "no-skips": { en: "Without skips", id: "Tanpa lompatan" }, unet: { en: "U-Net", id: "U-Net" }, "last-week": { en: "Copy of the last week", id: "Salinan minggu terakhir" }, smoothing: { en: "Exponential smoothing", id: "Exponential smoothing" }, autoregression: { en: "Autoregression", id: "Autoregresi" }, "trend-season": { en: "Trend and season curve", id: "Kurva tren dan musim" }, "lag-boosting": { en: "LightGBM on lags", id: "LightGBM di lag" }, promised: { en: "Lag 1, as checked", id: "Lag 1, saat diperiksa" }, delivered: { en: "Lag 1, as it really runs", id: "Lag 1, saat dijalankan" }, safe: { en: "Lag 28 and older", id: "Lag 28 ke atas" }, factors: { en: "Matrix factorisation", id: "Faktorisasi matriks" }, popular: { en: "Best sellers for all", id: "Terlaris untuk semua" }, reachable: { en: "True purchases in the list", id: "Pembelian asli di daftar" }, ranker: { en: "MAP@10 after ranking", id: "MAP@10 setelah diurutkan" }, gcn: { en: "Graph network", id: "Jaringan graf" },
  "column-out": { en: "Column removed", id: "Kolom dibuang" }, median: { en: "Filled with the median", id: "Diisi median" }, "knn-fill": { en: "Filled by similar rows", id: "Diisi dari baris mirip" }, "median-mark": { en: "Median and a mark", id: "Median dan tanda" }, "as-empty": { en: "Left empty", id: "Dibiarkan kosong" }, clipped: { en: "Capped at the fence", id: "Dibatasi di pagar" }, repaired: { en: "Repaired", id: "Diperbaiki" }, "whole-groups": { en: "Copies kept together", id: "Salinan disatukan" }, counts: { en: "How often it occurs", id: "Seberapa sering muncul" }, target: { en: "Average target", id: "Rata-rata target" }, "fold-score": { en: "Local score", id: "Skor lokal" }, "new-score": { en: "New rows", id: "Baris baru" }, "safe-encoding": { en: "New rows, encoded out-of-fold", id: "Baris baru, encoding out-of-fold" }, outside: { en: "Chosen on all rows", id: "Dipilih di semua baris" }, inside: { en: "Chosen inside each fold", id: "Dipilih di dalam tiap fold" }, untouched: { en: "Untouched", id: "Apa adanya" }, weights: { en: "Class weights", id: "Bobot kelas" }, "fewer-negatives": { en: "Fewer negatives", id: "Negatif dikurangi" }, smote: { en: "SMOTE", id: "SMOTE" }, "no-tags": { en: "Tags removed", id: "Tag dibuang" }, "no-links": { en: "Links removed", id: "Tautan dibuang" }, lowercase: { en: "Lowercase", id: "Huruf kecil" }, "no-stop-words": { en: "Stop words removed", id: "Stop words dibuang" }, "first-three": { en: "First three steps", id: "Tiga langkah pertama" }, corrected: { en: "Words, spelling repaired", id: "Kata, ejaan diperbaiki" }, windows: { en: "Average of windows", id: "Rata-rata jendela" }, "no-copies": { en: "No copies", id: "Tanpa salinan" }, shifts: { en: "Moved by a pixel", id: "Digeser satu piksel" }, mirrors: { en: "Mirrored", id: "Dicerminkan" }, mixup: { en: "Mixup", id: "Mixup" }, loudness: { en: "Loudness", id: "Kerasnya suara" }, "log-loudness": { en: "Log of loudness", id: "Log kerasnya suara" }, "log-no-hum": { en: "Log, hum removed", id: "Log, dengung dibuang" }, "raw-readings": { en: "Raw readings", id: "Bacaan mentah" }, "plus-usual": { en: "Plus the patient's usual value", id: "Ditambah nilai biasa pasien" }, "plus-change": { en: "Plus the change from it", id: "Ditambah perubahannya" }, "only-change": { en: "Only the change", id: "Hanya perubahannya" }, "no-date": { en: "No date", id: "Tanpa tanggal" }, "day-number": { en: "Day number", id: "Nomor hari" }, "weekday-number": { en: "Plus weekday as a number", id: "Ditambah hari sebagai angka" }, "weekday-onehot": { en: "Plus weekday, one-hot", id: "Ditambah hari, one-hot" }, "plus-waves": { en: "Plus waves for the year", id: "Ditambah gelombang tahunan" }, "one-split": { en: "One 20% split", id: "Satu bagian 20%" }, "five-folds": { en: "Five folds", id: "Lima fold" }, "five-by-five": { en: "Five folds, five times", id: "Lima fold, lima kali" }, "random-folds": { en: "Random folds", id: "Fold acak" }, "whole-patients": { en: "Whole patients in a fold", id: "Pasien utuh di satu fold" }, "new-patients": { en: "New patients", id: "Pasien baru" }, "past-exams": { en: "Three past months", id: "Tiga bulan lampau" }, "hidden-month": { en: "Hidden month", id: "Bulan tersembunyi" }, "best-score": { en: "Best local score", id: "Skor lokal terbaik" }, "nested-score": { en: "Nested score", id: "Skor bersarang" }, weighted: { en: "Folds, weighted", id: "Fold, berbobot" }, "hidden-score": { en: "Real test rows", id: "Baris test sebenarnya" }, "leak-scaler": { en: "Scaler fitted on all rows", id: "Scaler dilatih di semua baris" }, "leak-choice": { en: "Columns chosen on all rows", id: "Kolom dipilih di semua baris" }, "leak-copies": { en: "Copied rows", id: "Baris tersalin" }, "leak-future": { en: "Column from the future", id: "Kolom dari masa depan" }, "public-best": { en: "Best public score", id: "Skor publik terbaik" }, "private-by-public": { en: "Private, chosen by public", id: "Privat, dipilih menurut publik" }, "private-by-cv": { en: "Private, chosen locally", id: "Privat, dipilih menurut lokal" },
};
const axes: Record<string, Localized> = {
  "training rows": { en: "Training rows", id: "Baris latih" }, "noise columns": { en: "Noise columns added", id: "Kolom noise yang ditambahkan" }, "wrong labels": { en: "Share of wrong labels", id: "Porsi label salah" }, trees: { en: "Trees", id: "Pohon" },
  weight: { en: "Weight of the partner (the rest is CatBoost)", id: "Bobot pasangan (sisanya CatBoost)" }, clusters: { en: "Centres", id: "Pusat" }, eps: { en: "Reach (eps)", id: "Jangkauan (eps)" }, components: { en: "Components kept", id: "Komponen yang disimpan" }, perplexity: { en: "Perplexity", id: "Perplexity" }, "share of odd rows": { en: "Share of odd rows", id: "Porsi baris aneh" }, members: { en: "Members", id: "Anggota" }, "models added": { en: "Models added", id: "Model yang ditambahkan" },
  misspelled: { en: "Words with a typo, out of 100", id: "Kata yang salah ketik, dari 100" }, labels: { en: "Labelled reviews", id: "Ulasan berlabel" }, pieces: { en: "Pieces of text kept", id: "Potongan teks yang disimpan" }, pictures: { en: "Training pictures", id: "Gambar latih" }, layers: { en: "Layers", id: "Lapisan" }, weeks: { en: "Weeks ahead", id: "Minggu ke depan" }, alpha: { en: "alpha", id: "alpha" }, factors: { en: "Factors", id: "Faktor" }, candidates: { en: "Candidates per customer", id: "Kandidat per pelanggan" },
  "typing mistakes": { en: "Typing mistakes per 100 rows", id: "Salah ketik per 100 baris" }, "copied rows": { en: "Copied rows, out of 100", id: "Baris tersalin, dari 100" }, "rows per value": { en: "Rows per value", id: "Baris per nilai" }, "words kept": { en: "Words kept", id: "Kata yang disimpan" }, window: { en: "Window, in values", id: "Jendela, dalam nilai" }, "settings tried": { en: "Settings tried", id: "Setelan yang dicoba" }, "train or test": { en: "Train or test, AUC", id: "Train atau test, AUC" }, submissions: { en: "Submissions", id: "Submission" }, wander: { en: "Drift of the level per day, in %", id: "Pergeseran level per hari, dalam %" },
};
const datasets: Record<string, Localized> = {
  cancer: { en: "Breast cancer (real, 569 rows)", id: "Kanker payudara (nyata, 569 baris)" }, churn: { en: "Churn (made up, 3,000 rows)", id: "Churn (buatan, 3.000 baris)" }, loan: { en: "Loan default (made up, 3,000 rows)", id: "Gagal bayar (buatan, 3.000 baris)" },
  digits: { en: "Handwritten digits (real, 1,797 pictures)", id: "Angka tulisan tangan (nyata, 1.797 gambar)" }, "noisy-digits": { en: "Handwritten digits with added blur", id: "Angka tulisan tangan yang dibuat buram" }, wine: { en: "Wine (real, 178 bottles)", id: "Anggur (nyata, 178 botol)" }, documents: { en: "Documents (made up from known topics)", id: "Dokumen (buatan dari topik yang diketahui)" },
  moons: { en: "Two moons with strays (made up)", id: "Dua bulan sabit dengan titik nyasar (buatan)" }, stretched: { en: "Stretched groups (made up)", id: "Kelompok memanjang (buatan)" }, densities: { en: "Groups of different density (made up)", id: "Kelompok dengan kepadatan berbeda (buatan)" }, "odd-cells": { en: "Benign cells with malignant ones mixed in (real)", id: "Sel jinak yang dicampur sel ganas (nyata)" },
  diabetes: { en: "Diabetes (real, 442 rows)", id: "Diabetes (nyata, 442 baris)" }, prices: { en: "House prices (made up, 3,000 rows)", id: "Harga rumah (buatan, 3.000 baris)" }, friedman: { en: "Friedman test function (made up)", id: "Fungsi uji Friedman (buatan)" },
  reviews: { en: "Reviews case (made up)", id: "Kasus ulasan (buatan)" }, "long-reviews": { en: "Long reviews of the case (made up), 4 epochs of a small transformer", id: "Ulasan panjang di kasus itu (buatan), 4 epoch transformer kecil" }, shapes: { en: "Shapes case (made up), scored on 1,500 new pictures", id: "Kasus bentuk (buatan), dinilai di 1.500 gambar baru" }, "blobs-masks": { en: "Ellipses under noise (made up), 1,200 pictures", id: "Elips di balik noise (buatan), 1.200 gambar" }, sales: { en: "Store sales case (made up), four hidden months", id: "Kasus penjualan toko (buatan), empat bulan tersembunyi" }, shop: { en: "Shop case (made up), hidden fortnights", id: "Kasus toko (buatan), dua minggu tersembunyi" }, network: { en: "Citation case (made up)", id: "Kasus kutipan (buatan)" },
  "made-groups": { en: "Groups with a known effect (made up)", id: "Kelompok dengan pengaruh yang diketahui (buatan)" }, coin: { en: "Noise and a coin flip (made up)", id: "Noise dan lemparan koin (buatan)" }, rare: { en: "A rare class, 2% (made up)", id: "Kelas langka, 2% (buatan)" }, "long-only": { en: "Long reviews of the case (made up)", id: "Ulasan panjang di kasus itu (buatan)" }, tremor: { en: "Tremor case (made up)", id: "Kasus tremor (buatan)" }, "small-loan": { en: "150 loans of the case (made up), scored on 2,000 others", id: "150 pinjaman di kasus itu (buatan), dinilai di 2.000 lainnya" }, "shifted-churn": { en: "Churn case with a shifted test set (made up)", id: "Kasus churn dengan test set yang bergeser (buatan)" }, loan600: { en: "600 loans of the case (made up)", id: "600 pinjaman di kasus itu (buatan)" }, "churn-board": { en: "200 models on the churn case (made up)", id: "200 model di kasus churn (buatan)" }, sounds: { en: "Sound case (made up)", id: "Kasus suara (buatan)" }, wandering: { en: "Twelve shops with a drifting level (made up)", id: "Dua belas toko dengan level yang bergeser (buatan)" },
};
const copy = {
  en: { title: "Measured, not claimed", intro: "Recorded results from cross-validation or from rows the model never saw, repeated with different seeds where luck matters. They are not live.", do: "What to do:", benchTitle: (n: string) => `${n} against the others`, bench: "Every model on the same folds with one fixed setting each, not tuned. The order would change with tuning and with other data.", higher: "AUC, higher is better", lower: "Error (RMSE), lower is better", lowerLog: "RMSE of the log, lower is better", place: (p: number, n: number) => `Place ${p} of ${n}`, code: "Rerun with the scripts in research/lessons in the repo.", all: "All models" },
  id: { title: "Diukur, bukan diklaim", intro: "Hasil rekaman dari cross-validation atau dari baris yang tidak pernah dilihat model, diulang dengan seed berbeda kalau keberuntungan berpengaruh. Ini bukan hasil langsung.", do: "Yang harus dilakukan:", benchTitle: (n: string) => `${n} dibanding yang lain`, bench: "Semua model di fold yang sama dengan satu setelan tetap, tanpa tuning. Urutannya akan berubah dengan tuning dan data lain.", higher: "AUC, makin tinggi makin baik", lower: "Kesalahan (RMSE), makin rendah makin baik", lowerLog: "RMSE dari log, makin rendah makin baik", place: (p: number, n: number) => `Peringkat ${p} dari ${n}`, code: "Jalankan ulang dengan skrip di research/lessons di repo.", all: "Semua model" },
};

export function Numbers({ lang, head, rows }: { lang: Lang; head: string[]; rows: string[][] }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="min-h-12 cursor-pointer py-3 font-medium text-press underline-offset-4 hover:underline">{text[lang].showTable}</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left tabular-nums text-soft">
          <thead className="text-muted"><tr>{head.map((h, i) => (h ? <th key={i} className="py-1 pr-4 font-normal">{h}</th> : <td key={i} />))}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.join()} className="border-t border-hair">{r.map((c, i) => <td key={i} className="py-1 pr-4">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
const label = (key: string, lang: Lang) => names[key]?.[lang] ?? key.replace("=", " ");
const upward: Record<string, Localized> = {
  "Average precision": { en: "Average precision, higher is better", id: "Average precision, makin tinggi makin baik" }, "Macro F1": { en: "Macro F1, higher is better", id: "Macro F1, makin tinggi makin baik" }, ARI: { en: "ARI, 1 is a perfect match", id: "ARI, 1 berarti cocok sempurna" }, Overlap: { en: "Overlap divided by union, higher is better", id: "Irisan dibagi gabungan, makin tinggi makin baik" }, "MAP@10": { en: "MAP@10, higher is better", id: "MAP@10, makin tinggi makin baik" }, "Share or MAP@10": { en: "Both are better when higher", id: "Keduanya makin tinggi makin baik" }, Accuracy: { en: "Accuracy, higher is better", id: "Akurasi, makin tinggi makin baik" }, Trustworthiness: { en: "Trustworthiness, higher is better", id: "Trustworthiness, makin tinggi makin baik" }, Match: { en: "Correlation with the true topics, higher is better", id: "Korelasi dengan topik asli, makin tinggi makin baik" },
};
const downward: Record<string, Localized> = {
  "Log loss": { en: "Log loss, lower is better", id: "Log loss, makin rendah makin baik" }, "Distance in AUC": { en: "Distance from the real AUC, lower is better", id: "Jarak dari AUC sebenarnya, makin rendah makin baik" },
};
const better = (metric: string, lang: Lang) => (upward[metric] ? upward[metric][lang] : downward[metric] ? downward[metric][lang] : metric === "AUC" ? copy[lang].higher : metric.includes("log") ? copy[lang].lowerLog : copy[lang].lower);

function Chart({ sweep, only, lang }: { sweep: Sweep; only?: string[]; lang: Lang }) {
  const show = (v: number) => (v >= 10 ? fixed(v, 1, lang) : fixed(v, 3, lang));
  const foot = <p className="mt-3 text-sm text-muted">{datasets[sweep.data]?.[lang] ?? names[sweep.data]?.[lang]}. {better(sweep.metric, lang)}</p>;
  if (sweep.type === "lines") {
    // The honest score comes first, so it has the same colour as in the simulators.
    const series = Object.entries(sweep.series).filter(([k]) => !only || only.includes(k)).sort(([a], [b]) => +(a === "train") - +(b === "train"));
    // One exploding model should not hide the others, so very bad errors are cut off at the top of the chart.
    const values = series.flatMap(([, v]) => v), low = Math.min(...values);
    const cap = sweep.metric === "AUC" || upward[sweep.metric] ? Infinity : low * 3.2;
    const { range, ticks } = scale(values.map((v) => Math.min(v, cap)));
    const axis = axes[sweep.xLabel]?.[lang] ?? sweep.xLabel;
    return (
      <>
        <LineChart lang={lang} x={sweep.x} even percent={false} range={range} ticks={ticks} xLabel={axis} yLabel={better(sweep.metric, lang)} series={series.map(([key, v], i) => ({ name: label(key, lang), color: COLORS[i], values: v.map((n) => Math.min(n, range[1])), dashed: i > 0 }))} />
        {foot}
        <Numbers lang={lang} head={[axis, ...series.map(([k]) => label(k, lang))]} rows={sweep.x.map((x, i) => [decimal(x, lang), ...series.map(([, v]) => show(v[i]))])} />
      </>
    );
  }
  const groups = new Map<string, { label: string; mean: number; min: number; max: number }[]>();
  for (const [key, r] of Object.entries(sweep.rows)) {
    const [group, name] = key.includes("|") ? key.split("|") : ["", key];
    groups.set(group, [...(groups.get(group) ?? []), { label: label(name, lang), ...r }]);
  }
  const rows = [...groups.values()].flat(), { range, ticks } = scale(rows.flatMap((r) => [r.min, r.max]));
  return (
    <>
      <RangeDots lang={lang} groups={[...groups].map(([g, list]) => ({ title: g && label(g, lang), rows: list }))} range={range} ticks={ticks} format="decimal" axis="" />
      {foot}
      <Numbers lang={lang} head={["", "min", "mean", "max"]} rows={rows.map((r) => [r.label, show(r.min), show(r.mean), show(r.max)])} />
    </>
  );
}

type Scores = Record<string, Record<string, Range>>;
const scores = bench as Scores;
const keyOf: Record<string, string> = { "linear-regression": "linear", "logistic-regression": "logistic", "decision-tree": "tree", "lda-qda": "lda" };

function Block({ title, body, action, label: tag, children }: { title: string; body: string; action?: string; label?: string; children: ReactNode }) {
  return (
    <div className="grid gap-6 border-t border-hair py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
      <div>
        <h3 className="text-xl font-medium leading-7">{title}</h3>
        <p className="mt-3 max-w-[58ch] leading-7 text-soft">{body}</p>
        {action && <p className="mt-4 max-w-[58ch] leading-7"><span className="text-muted">{tag}</span> {action}</p>}
      </div>
      <div className="min-w-0 rounded-2xl bg-card p-5 md:p-6">{children}</div>
    </div>
  );
}

export function Results({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const t = copy[lang];
  const mine = keyOf[lesson.slug] ?? lesson.slug;
  const sets = Object.entries(scores).filter(([, models]) => models[mine]);
  if (!lesson.result) return null;
  return (
    <section aria-labelledby="experiments">
      <h2 id="experiments" className="text-3xl font-medium">{t.title}</h2>
      <p className="mb-8 mt-3 max-w-[70ch] leading-7 text-soft">{t.intro}</p>
      <Block title={lesson.result.title[lang]} body={lesson.result.text[lang]} action={lesson.result.action[lang]} label={t.do}>
        <Chart sweep={all[lesson.result.key]} only={lesson.result.only} lang={lang} />
      </Block>
      {sets.length > 0 && (
        <Block title={t.benchTitle(lesson.name)} body={t.bench}>
          <div className="space-y-6">
            {sets.map(([set, models]) => {
              const auc = set in { cancer: 1, churn: 1, loan: 1 };
              const order = Object.entries(models).sort(([, a], [, b]) => (auc ? b.mean - a.mean : a.mean - b.mean));
              const values = order.map(([, r]) => r.mean), lo = Math.min(...values), hi = Math.max(...values);
              const place = order.findIndex(([k]) => k === mine) + 1;
              const digits = set === "diabetes" ? 1 : 3;
              return (
                <div key={set}>
                  <p className="flex flex-wrap justify-between gap-x-4 text-sm"><span className="text-soft">{datasets[set][lang]}</span><span className="tabular-nums text-ink">{t.place(place, order.length)}</span></p>
                  <div className="relative mt-3 h-4" aria-hidden="true">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-hair" />
                    {[...order].sort(([a], [b]) => +(a === mine) - +(b === mine)).map(([k, r]) => {
                      const at = (r.mean - lo) / (hi - lo);
                      return <span key={k} title={`${label(k, lang)} ${fixed(r.mean, digits, lang)}`} className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${k === mine ? "size-4 bg-group-a" : "size-2.5 bg-[#8a8595]"}`} style={{ left: `${(auc ? at : 1 - at) * 100}%` }} />;
                    })}
                  </div>
                  <p className="mt-1 flex justify-between text-sm tabular-nums text-muted"><span>{fixed(auc ? lo : hi, digits, lang)}</span><span className="font-semibold text-ink">{fixed(models[mine].mean, digits, lang)}</span><span>{fixed(auc ? hi : lo, digits, lang)} {label(order[0][0], lang)}</span></p>
                  <p className="sr-only">{better(auc ? "AUC" : set === "prices" ? "log" : "", lang)}</p>
                </div>
              );
            })}
          </div>
          <Numbers lang={lang} head={[t.all, ...sets.map(([s]) => datasets[s][lang].split(" (")[0])]} rows={[...new Set(sets.flatMap(([, m]) => Object.keys(m)))].map((k) => [label(k, lang), ...sets.map(([s, m]) => (m[k] ? fixed(m[k].mean, s === "diabetes" ? 1 : 3, lang) : "–"))])} />
        </Block>
      )}
      <p className="text-sm text-muted">{t.code}</p>
    </section>
  );
}
