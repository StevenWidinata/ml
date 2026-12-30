import { glossary, type Term } from "@/content/glossary";
import type { Localized } from "@/lib/i18n";

type Entry = { word: Localized; meaning: Localized; /** A lesson, or a page of this site, that shows it. */ read?: string };
const w = (en: string, id: string, meanEn: string, meanId: string, read?: string): Entry => ({ word: { en, id }, meaning: { en: meanEn, id: meanId }, read });
/** A word that can also be tapped inside a lesson. */
const g = (term: Term, read?: string): Entry => ({ ...glossary[term], read });

/** The word list, by subject. */
export const wordGroups: { title: Localized; entries: Entry[] }[] = [
  {
    title: { en: "Data", id: "Data" },
    entries: [
      g("row"), g("column"), g("scale", "scaling"), g("noise"), g("group", "k-means"),
      w("dataset", "dataset", "All the rows and columns you work with, usually as a table in a file.", "Semua baris dan kolom yang kamu pakai, biasanya berupa tabel di dalam file.", "/practice/data/wine"),
      w("CSV", "CSV", "A simple file for tables. Each line is a row, and commas separate the columns.", "File sederhana untuk tabel. Tiap barisnya adalah satu baris data, dan koma memisahkan kolomnya.", "/practice/your-data"),
      w("target", "target", "The column you want to guess, such as the price of a house.", "Kolom yang ingin kamu tebak, misalnya harga rumah."),
      w("feature", "fitur", "A column the model may use to make its guess. You can also build new ones.", "Kolom yang boleh dipakai model untuk menebak. Kamu juga bisa membuat yang baru.", "group-statistics"),
      w("missing value", "nilai kosong", "An empty place in the table. Sometimes the gap itself tells you something.", "Tempat kosong di tabel. Kadang kekosongan itu sendiri memberi petunjuk.", "missing-values"),
      w("outlier", "pencilan", "A value far away from all the others. It can be a mistake or a rare truth.", "Nilai yang jauh dari semua yang lain. Bisa jadi kesalahan, bisa jadi kenyataan yang langka.", "outliers"),
      w("duplicate", "baris kembar", "The same row written more than once.", "Baris yang sama dan tertulis lebih dari sekali.", "duplicates"),
      w("category", "kategori", "A value that is a name, not a number, such as a city or a colour.", "Nilai berupa nama, bukan angka, misalnya kota atau warna.", "encoding"),
      w("imbalance", "tidak seimbang", "One answer is much rarer than the other, such as fraud among normal payments.", "Satu jawaban jauh lebih jarang dari yang lain, misalnya penipuan di antara pembayaran biasa.", "class-imbalance"),
    ],
  },
  {
    title: { en: "Learning", id: "Belajar" },
    entries: [
      g("model"), g("weight", "linear-regression"), g("penalty", "ridge"), g("setting", "/lab"), g("round", "gradient-boosting"), g("k", "knn"), g("neighbour", "knn"),
      w("training", "pelatihan", "The time in which a model learns from rows with known answers.", "Masa saat model belajar dari baris yang jawabannya sudah diketahui."),
      w("prediction", "prediksi", "The guess of a model for a row it has not seen.", "Tebakan model untuk baris yang belum pernah dilihatnya."),
      w("baseline", "baseline", "A simple first model. Every later idea must beat its score.", "Model pertama yang sederhana. Setiap ide berikutnya harus mengalahkan skornya."),
      w("overfitting", "overfitting", "Learning the examples by heart, luck included, so that new rows go wrong.", "Menghafal contoh, termasuk kebetulannya, sehingga baris baru salah ditebak.", "decision-tree"),
      w("tuning", "tuning", "Trying different settings and keeping the ones that work best on hidden rows.", "Mencoba berbagai setelan dan menyimpan yang terbaik di baris tersembunyi.", "/lab"),
      w("seed", "seed", "A number that decides the random choices. The same seed gives the same result again.", "Angka yang menentukan pilihan acak. Seed yang sama memberi hasil yang sama lagi.", "/lab"),
      w("epoch", "epoch", "One pass of a network through all its training rows.", "Satu kali jaringan melewati semua baris latihnya.", "mlp"),
      w("loss", "loss", "How wrong the model is while it learns. Training tries to make it small.", "Seberapa salah model saat belajar. Pelatihan berusaha membuatnya kecil.", "logistic-regression"),
      w("pretrained", "pretrained", "Already trained on a lot of other data, so it needs less of yours.", "Sudah dilatih dengan banyak data lain, jadi butuh lebih sedikit datamu.", "bert"),
      w("fine-tuning", "fine-tuning", "Training a ready-made model a little more, on your own rows.", "Melatih model yang sudah jadi sedikit lagi, dengan barismu sendiri.", "bert"),
    ],
  },
  {
    title: { en: "Tests and scores", id: "Ujian dan skor" },
    entries: [
      g("hidden", "k-fold"), g("fold", "k-fold"), g("leak", "leakage"), g("score", "/playbook/metrics"), g("class"), g("chance", "logistic-regression"),
      w("metric", "metrik", "The rule that turns guesses into a score. Each contest chooses its own.", "Aturan yang mengubah tebakan menjadi skor. Tiap kompetisi memilih sendiri.", "/playbook/metrics"),
      w("validation", "validasi", "Testing a model on rows you kept aside, before the real exam.", "Menguji model dengan baris yang kamu sisihkan, sebelum ujian sebenarnya.", "k-fold"),
      w("cross-validation", "cross-validation", "Repeating that test with a different pile kept aside each time.", "Mengulang ujian itu dengan tumpukan berbeda yang disisihkan setiap kali.", "k-fold"),
      w("accuracy", "akurasi", "The share of guesses that are right.", "Bagian tebakan yang benar.", "/playbook/metrics#accuracy"),
      w("average miss", "selisih rata-rata", "How far the guesses are from the truth on average. Its short name is MAE.", "Seberapa jauh tebakan dari kenyataan, secara rata-rata. Singkatannya MAE.", "/playbook/metrics#mae"),
      w("RMSE", "RMSE", "Like the average miss, but big misses count much more.", "Seperti selisih rata-rata, tetapi selisih besar dihitung jauh lebih berat.", "/playbook/metrics#rmse"),
      w("AUC", "AUC", "How often a yes row gets a higher score than a no row. Half means pure guessing.", "Seberapa sering baris ya mendapat skor lebih tinggi daripada baris tidak. Setengah berarti asal tebak.", "/playbook/metrics#auc"),
    ],
  },
  {
    title: { en: "Kinds of models", id: "Jenis model" },
    entries: [
      g("tree", "decision-tree"), g("leaf", "decision-tree"), g("part", "pca"), g("code", "autoencoder"),
      w("forest", "hutan", "Many trees that each guess, and then vote.", "Banyak pohon yang masing-masing menebak, lalu memberi suara.", "random-forest"),
      w("boosting", "boosting", "Adding small trees one by one, each fixing the mistakes that are left.", "Menambah pohon kecil satu per satu, masing-masing memperbaiki kesalahan yang tersisa.", "gradient-boosting"),
      w("neural network", "jaringan saraf", "Layers of small units that add up numbers and pass them on.", "Lapisan berisi unit kecil yang menjumlahkan angka dan meneruskannya.", "mlp"),
      w("hidden layer", "lapisan tersembunyi", "The units between the question and the answer.", "Unit di antara pertanyaan dan jawaban.", "mlp"),
      w("embedding", "embedding", "A short list of numbers for a word, a picture or a name. Similar things get similar lists.", "Daftar angka pendek untuk kata, gambar, atau nama. Hal yang mirip mendapat daftar yang mirip.", "embeddings"),
      w("token", "token", "A piece of text, often a word or a part of a word, that a language model reads.", "Potongan teks, sering berupa kata atau bagian kata, yang dibaca model bahasa.", "truncation"),
      w("transformer", "transformer", "A network in which every piece can look at every other piece.", "Jaringan yang tiap potongannya bisa melihat semua potongan lain.", "bert"),
      w("LLM", "LLM", "A very large language model. It learned to guess the next piece of text.", "Model bahasa yang sangat besar. Ia belajar menebak potongan teks berikutnya.", "llm"),
      w("ensemble", "ensemble", "Several models that answer together. It helps most when their mistakes differ.", "Beberapa model yang menjawab bersama. Paling membantu kalau kesalahannya berbeda.", "voting"),
      w("stacking", "stacking", "A second model learns how to mix the guesses of the first ones.", "Model kedua belajar mencampur tebakan model-model pertama.", "stacking"),
      w("out-of-fold", "out-of-fold", "Guesses for rows that the model did not learn from. You need them for fair mixing.", "Tebakan untuk baris yang tidak dipelajari model. Dibutuhkan supaya campurannya adil.", "blending"),
    ],
  },
  {
    title: { en: "Competitions", id: "Kompetisi" },
    entries: [
      g("board", "leaderboard"),
      w("Kaggle", "Kaggle", "A website with data science contests. Winners often explain there how they won.", "Situs web berisi kompetisi data science. Para juara sering menjelaskan caranya di sana.", "/winners"),
      w("training file", "file latih", "The rows with answers. Your model learns from them.", "Baris yang ada jawabannya. Modelmu belajar darinya.", "/practice"),
      w("test file", "file uji", "The rows without answers. You send your guesses for them.", "Baris tanpa jawaban. Kamu mengirim tebakanmu untuknya.", "/practice"),
      w("submission", "submission", "The file with your guesses that you send to a contest.", "File berisi tebakanmu yang kamu kirim ke kompetisi.", "/practice"),
      w("public score", "skor publik", "Your score on a part of the test file. Everybody sees it during the contest.", "Skormu pada sebagian file uji. Semua orang melihatnya selama kompetisi.", "leaderboard"),
      w("private score", "skor privat", "Your score on the rest of the test file. It decides the winner at the end.", "Skormu pada sisa file uji. Skor ini menentukan juaranya di akhir.", "leaderboard"),
      w("notebook", "notebook", "A page with code, results and notes together. You run it step by step.", "Halaman berisi kode, hasil, dan catatan sekaligus. Kamu menjalankannya langkah demi langkah.", "/playbook/notebooks"),
    ],
  },
];
