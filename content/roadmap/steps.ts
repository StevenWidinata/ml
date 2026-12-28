import type { Localized } from "@/lib/i18n";

export type RoadmapStep = { slug: string; title: Localized; learn: Localized; ready: Localized };

export const steps: RoadmapStep[] = [
  {
    slug: "foundations",
    title: { en: "Foundations", id: "Dasar" },
    learn: { en: "Python, pandas, reading a competition page and what a metric is.", id: "Python, pandas, cara membaca halaman kompetisi, dan arti metrik." },
    ready: { en: "load a table, summarise it and explain in one sentence what the competition scores", id: "membuka tabel, meringkasnya, dan menjelaskan dalam satu kalimat apa yang dinilai kompetisi" },
  },
  {
    slug: "first-submission",
    title: { en: "First submission", id: "Submission pertama" },
    learn: { en: "Simple cleaning, a linear or logistic baseline and a valid submission file.", id: "Pembersihan sederhana, baseline linear atau logistik, dan file submission yang valid." },
    ready: { en: "go from raw files to a scored submission without copying a notebook", id: "mengubah file mentah menjadi submission yang dinilai tanpa menyalin notebook" },
  },
  {
    slug: "validation",
    title: { en: "Validation you can trust", id: "Validasi yang bisa dipercaya" },
    learn: { en: "Folds, leakage, and why your own score and the leaderboard disagree.", id: "Fold, kebocoran data, dan alasan skor lokal berbeda dari leaderboard." },
    ready: { en: "pick a split that matches how the test set was made and say why", id: "memilih pembagian data yang sesuai dengan cara test set dibuat dan menjelaskan alasannya" },
  },
  {
    slug: "trees-and-boosting",
    title: { en: "Trees and boosting", id: "Pohon dan boosting" },
    learn: { en: "Decision tree, random forest, then LightGBM, XGBoost and CatBoost.", id: "Decision tree, random forest, lalu LightGBM, XGBoost, dan CatBoost." },
    ready: { en: "beat your linear baseline with a boosted model and early stopping", id: "mengalahkan baseline linear dengan model boosting dan early stopping" },
  },
  {
    slug: "features",
    title: { en: "Preprocessing and features", id: "Preprocessing dan fitur" },
    learn: { en: "Cleaning, encodings and new features, changed one at a time.", id: "Pembersihan, encoding, dan fitur baru, diubah satu per satu." },
    ready: { en: "show which three changes helped and which ones you threw away", id: "menunjukkan tiga perubahan yang membantu dan mana yang kamu buang" },
  },
  {
    slug: "track",
    title: { en: "Choose a track", id: "Pilih jalur" },
    learn: { en: "Tabular, text, images and audio, or time series.", id: "Tabular, teks, gambar dan audio, atau deret waktu." },
    ready: { en: "name the usual first model and usual split for your track", id: "menyebutkan model awal dan pembagian data yang umum di jalurmu" },
  },
  {
    slug: "neural-networks",
    title: { en: "Neural networks", id: "Jaringan saraf" },
    learn: { en: "An MLP first, then the models your track uses, such as transformers for text.", id: "Mulai dari MLP, lalu model yang dipakai jalurmu, misalnya transformer untuk teks." },
    ready: { en: "train one, read its learning curve and stop it at the right epoch", id: "melatihnya, membaca kurva belajarnya, dan berhenti di epoch yang tepat" },
  },
  {
    slug: "tuning",
    title: { en: "Tuning and repeated runs", id: "Tuning dan pengulangan" },
    learn: { en: "Learning rate, epochs, seeds and folds, and telling a real gain from luck.", id: "Learning rate, epoch, seed, dan fold, serta membedakan kenaikan nyata dari keberuntungan." },
    ready: { en: "prove a change helps by comparing it across several seeds", id: "membuktikan sebuah perubahan membantu dengan membandingkannya di beberapa seed" },
  },
  {
    slug: "ensembling",
    title: { en: "Ensembling", id: "Ensembling" },
    learn: { en: "Seed averaging, blending, hill climbing and stacking.", id: "Rata-rata seed, blending, hill climbing, dan stacking." },
    ready: { en: "combine different models and beat the best single one on your folds", id: "menggabungkan model berbeda dan mengalahkan model tunggal terbaik di fold-mu" },
  },
  {
    slug: "full-competition",
    title: { en: "A full competition", id: "Satu kompetisi penuh" },
    learn: { en: "A timed practice run, from the first look at the data to the final submission.", id: "Latihan berbatas waktu, dari pertama melihat data sampai submission akhir." },
    ready: { en: "choose your two final submissions and defend the choice", id: "memilih dua submission akhir dan mempertanggungjawabkan pilihannya" },
  },
];
