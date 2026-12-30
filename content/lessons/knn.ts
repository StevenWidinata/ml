import type { Lesson } from "./types";

export const knn: Lesson = {
  slug: "knn",
  name: "K-nearest neighbours",
  checked: "2026-12-29",
  headline: {
    en: "To label a new row, ask the rows most like it",
    id: "Untuk memberi label baris baru, tanya baris yang paling mirip",
  },
  idea: [
    {
      en: "KNN learns nothing in advance. It keeps the training rows, measures the distance from the new row to every one of them, takes the k closest and lets them vote.",
      id: "KNN tidak belajar apa pun di awal. Ia menyimpan baris latih, mengukur jarak dari baris baru ke semuanya, mengambil k yang terdekat, lalu membiarkan mereka memilih.",
    },
    {
      en: "So the whole model is one question: what does “close” mean in your data? That is decided by scaling, by which columns you keep and by the distance formula, so check those before you tune k.",
      id: "Jadi seluruh modelnya adalah satu pertanyaan: apa arti “dekat” di datamu? Itu ditentukan oleh skala, kolom yang kamu simpan, dan rumus jarak, jadi periksa semuanya sebelum mengatur k.",
    },
  ],
  verdict: {
    roles: ["ensemble", "features"],
    text: {
      en: "Rarely the winning model by itself. It earns its place because its mistakes differ from the mistakes of trees and neural networks.",
      id: "Jarang menang sendirian. Ia berguna karena kesalahannya berbeda dari kesalahan pohon dan jaringan saraf.",
    },
    evidence: [
      {
        source: "otto",
        text: {
          en: "Otto Product Classification, 2nd place: Alexander Guschin used KNN predictions as inputs for a second-level model, because they differ from those of trees and neural nets.",
          id: "Otto Product Classification, juara 2: Alexander Guschin memakai prediksi KNN sebagai masukan model tingkat dua, karena berbeda dari prediksi pohon dan jaringan saraf.",
        },
      },
      {
        source: "mlcontests",
        text: {
          en: "Equity in post-HCT Survival Predictions (2025), winning solution: an ensemble that included KNN next to boosted trees, TabM and graph neural networks.",
          id: "Equity in post-HCT Survival Predictions (2025), solusi pemenang: ensemble yang memuat KNN bersama boosted trees, TabM, dan graph neural network.",
        },
      },
    ],
  },
  useWhen: [
    { en: "You need one more, different model for a blend or a stack", id: "Kamu butuh satu model lagi yang berbeda untuk blend atau stack" },
    { en: "You have a few informative numeric columns on one scale", id: "Kamu punya sedikit kolom numerik yang informatif dengan skala sama" },
    { en: "You have embeddings of text or images and want “find the most similar”", id: "Kamu punya embedding teks atau gambar dan ingin “cari yang paling mirip”" },
    { en: "You want a five-minute baseline with almost nothing to tune", id: "Kamu ingin baseline lima menit yang hampir tanpa tuning" },
  ],
  avoidWhen: [
    { en: "Many columns are noise: distance counts every column equally", id: "Banyak kolom berisi noise: jarak menghitung semua kolom sama rata" },
    { en: "Most columns are categories with no natural distance", id: "Sebagian besar kolom adalah kategori tanpa jarak alami" },
    { en: "The table is huge and prediction must be fast: the work happens at prediction time", id: "Tabelnya sangat besar dan prediksi harus cepat: semua kerja terjadi saat prediksi" },
  ],
  settings: [
    { name: "n_neighbors", start: "5, 15, 50", effect: { en: "Small k follows noise. Large k smooths until small groups vanish. Search on a log scale.", id: "k kecil mengikuti noise. k besar menghaluskan sampai kelompok kecil hilang. Cari dengan skala log." } },
    { name: "weights", start: '"distance"', effect: { en: "Closer rows get a bigger vote. Helps when density is uneven. Training accuracy becomes a useless 100%.", id: "Baris lebih dekat punya suara lebih besar. Membantu saat kepadatan tidak merata. Akurasi latih jadi 100% dan tidak berarti." } },
    { name: "metric", start: '"euclidean"', effect: { en: "Try manhattan for tables, cosine for embeddings.", id: "Coba manhattan untuk tabel, cosine untuk embedding." } },
    { name: "StandardScaler", start: "always first", effect: { en: "Not a KNN setting, but it added 26 points of accuracy on wine in experiment 1.", id: "Bukan setelan KNN, tetapi menambah 26 poin akurasi pada wine di eksperimen 1." } },
  ],
  mistakes: [
    {
      wrong: { en: "Fitting the scaler on all rows before splitting", id: "Melatih scaler di semua baris sebelum pembagian" },
      fix: { en: "Put scaler and KNN in one pipeline, so each fold fits its own scaler.", id: "Gabungkan scaler dan KNN dalam satu pipeline, agar tiap fold melatih scaler-nya sendiri." },
    },
    {
      wrong: { en: "Choosing k by training accuracy", id: "Memilih k dari akurasi latih" },
      fix: { en: "At k = 1 every training row is its own neighbour, so it always looks perfect. Use cross-validation.", id: "Pada k = 1 tiap baris latih adalah tetangganya sendiri, jadi selalu tampak sempurna. Pakai cross-validation." },
    },
    {
      wrong: { en: "Feeding a stack KNN predictions made on rows it was trained on", id: "Memberi stack prediksi KNN dari baris yang dipakai melatihnya" },
      fix: { en: "Use out-of-fold predictions. Otherwise the target leaks into your features.", id: "Pakai prediksi out-of-fold. Kalau tidak, target bocor ke fiturmu." },
    },
  ],
  code: {
    title: { en: "Test whether KNN improves your blend", id: "Uji apakah KNN memperbaiki blend-mu" },
    text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.datasets import load_digits
from sklearn.metrics import log_loss
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)
folds = StratifiedKFold(5, shuffle=True, random_state=0)  # same folds for both models

knn = make_pipeline(StandardScaler(), KNeighborsClassifier(5, weights="distance"))
gbm = LGBMClassifier(n_estimators=150, learning_rate=0.07, num_leaves=15, verbose=-1)

p_knn = cross_val_predict(knn, X, y, cv=folds, method="predict_proba")
p_gbm = cross_val_predict(gbm, X, y, cv=folds, method="predict_proba")

for w in (0.0, 0.1, 0.3, 0.5, 1.0):
    print(f"KNN weight {w:.1f}  log loss {log_loss(y, w * p_knn + (1 - w) * p_gbm):.4f}")
`,
    result: {
      en: "Weight 0.0 is LightGBM alone. If a middle weight beats it on your folds, keep KNN in the blend.",
      id: "Bobot 0.0 berarti hanya LightGBM. Kalau bobot di tengah mengalahkannya di fold-mu, pertahankan KNN dalam blend.",
    },
  },
  quiz: [
    {
      question: { en: "Your columns are age (18 to 80) and income (0 to 90,000). You run KNN without scaling. What happens?", id: "Kolommu umur (18 sampai 80) dan pendapatan (0 sampai 90.000). KNN dijalankan tanpa scaling. Apa yang terjadi?" },
      options: [
        { en: "Both columns count equally", id: "Kedua kolom dihitung sama" },
        { en: "Income decides almost every neighbour", id: "Pendapatan menentukan hampir semua tetangga" },
        { en: "Age decides almost every neighbour", id: "Umur menentukan hampir semua tetangga" },
      ],
      answer: 1,
      why: { en: "A gap of 1,000 in income outweighs the widest possible gap in age, so age is ignored.", id: "Selisih pendapatan 1.000 mengalahkan selisih umur terbesar sekalipun, jadi umur diabaikan." },
    },
    {
      question: { en: "KNN alone scores worse than your LightGBM. Should you delete it?", id: "KNN sendirian lebih buruk daripada LightGBM-mu. Haruskah dihapus?" },
      options: [
        { en: "Yes, a weaker model can only hurt", id: "Ya, model yang lebih lemah pasti merugikan" },
        { en: "Not before testing a blend on the same folds", id: "Jangan sebelum menguji blend di fold yang sama" },
        { en: "No, always give it half the weight", id: "Tidak, selalu beri setengah bobot" },
      ],
      answer: 1,
      why: { en: "In experiment 3 the weaker KNN improved the average in every repeat. Only a test on your folds tells you if that holds for your data.", id: "Di eksperimen 3, KNN yang lebih lemah memperbaiki rata-rata di setiap pengulangan. Hanya uji di fold-mu yang menunjukkan apakah itu berlaku untuk datamu." },
    },
    {
      question: { en: "Training accuracy is 100% and cross-validation says 81%. Which setting is the likely cause?", id: "Akurasi latih 100% dan cross-validation 81%. Setelan mana penyebab yang paling mungkin?" },
      options: [
        { en: "k is 1, or weights is distance", id: "k bernilai 1, atau weights bernilai distance" },
        { en: "k is too large", id: "k terlalu besar" },
        { en: "The data was scaled", id: "Data sudah di-scale" },
      ],
      answer: 0,
      why: { en: "In both cases a training row finds itself at distance zero and copies its own label.", id: "Pada keduanya, baris latih menemukan dirinya sendiri di jarak nol dan menyalin labelnya sendiri." },
    },
  ],
  sources: {
    sklearn: { title: "scikit-learn: Nearest neighbors", url: "https://scikit-learn.org/stable/modules/neighbors.html" },
    otto: { title: "Kaggle blog, Otto Product Classification: 2nd place interview with Alexander Guschin (archived)", url: "https://web.archive.org/web/20191216075005/http://blog.kaggle.com:80/2015/06/09/otto-product-classification-winners-interview-2nd-place-alexander-guschin/" },
    mlcontests: { title: "ML Contests: State of machine learning competitions 2025", url: "https://mlcontests.com/state-of-machine-learning-competitions-2025" },
  },
};
