import type { Localized } from "@/lib/i18n";

export const story: { title: Localized; body: Localized }[] = [
  {
    title: { en: "Learn how data science competitions are won", id: "Pelajari cara memenangkan kompetisi data science" },
    body: {
      en: "Each dot is one row of a dataset. This is how it usually arrives: columns on different scales, and red rows with a missing value or an impossible number. Scroll to work through it.",
      id: "Setiap titik adalah satu baris dataset. Beginilah biasanya data datang: skala kolomnya berbeda, dan baris merah punya nilai kosong atau angka yang mustahil. Gulir untuk mengerjakannya.",
    },
  },
  {
    title: { en: "Repair the rows", id: "Perbaiki barisnya" },
    body: {
      en: "Broken rows are fixed or dropped, and every column moves to one scale. In our own test on wine data, that last step alone took a KNN model from 70% to 96% accuracy.",
      id: "Baris rusak diperbaiki atau dibuang, dan semua kolom disamakan skalanya. Dalam uji kami sendiri pada data wine, langkah terakhir itu saja menaikkan akurasi KNN dari 70% ke 96%.",
    },
  },
  {
    title: { en: "Hide a fifth from yourself", id: "Sisihkan seperlima, jangan diintip" },
    body: {
      en: "Cut the rows into five folds. Train on four, score on the raised one, then rotate. This is the score you trust when the leaderboard says something else.",
      id: "Bagi baris menjadi lima fold. Latih di empat, nilai di yang terangkat, lalu bergiliran. Inilah skor yang kamu percaya saat leaderboard berkata lain.",
    },
  },
  {
    title: { en: "Find the boundary", id: "Temukan batasnya" },
    body: {
      en: "A model is a surface that keeps the two kinds of rows apart. A simple one gives you a score to beat. Everything after this has to earn its place against it.",
      id: "Model adalah permukaan yang memisahkan dua jenis baris. Model sederhana memberi skor yang harus dikalahkan. Semua langkah berikutnya harus terbukti lebih baik.",
    },
  },
  {
    title: { en: "Let trees split the hard cases", id: "Biarkan pohon membelah kasus sulit" },
    body: {
      en: "Each branch asks one question about a row. Boosting adds hundreds of small trees, each fixing what the last ones missed. Boosted trees still lead winning solutions on tables.",
      id: "Tiap cabang mengajukan satu pertanyaan tentang baris. Boosting menambah ratusan pohon kecil, masing-masing memperbaiki kesalahan sebelumnya. Boosted trees masih memimpin solusi pemenang untuk data tabel.",
    },
  },
  {
    title: { en: "Climb one measured step at a time", id: "Naik satu langkah terukur demi satu" },
    body: {
      en: "Change one thing, repeat it with several seeds, keep it only if the gain is bigger than luck. The roadmap teaches that habit in ten steps.",
      id: "Ubah satu hal, ulangi dengan beberapa seed, simpan hanya kalau kenaikannya lebih besar dari keberuntungan. Peta belajar melatih kebiasaan itu dalam sepuluh langkah.",
    },
  },
];
