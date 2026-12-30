import type { Localized } from "@/lib/i18n";
import { l } from "@/content/practice/shared";

export type Data = "table" | "text" | "image" | "audio" | "time" | "graph" | "shop" | "groups";
export type Goal = "number" | "yesno" | "classes" | "regions" | "write" | "any";
export type Rows = "tiny" | "small" | "large" | "huge";
export type Hidden = "same" | "people" | "future";
export type Answers = { data: Data; goal: Goal; rows: Rows; gpu: boolean; hidden: Hidden };
export type Model = { slug: string; why: Localized };
export type Plan = { first: Model; main: Model; partner: Model; split: Model; careful: Localized[]; practice: string; notebook: string | null; kind: "tabular" | "text" | "image" | "audio" | "time" | "other" };

/** Which goals make sense for which data. The first one is the default. */
export const goalsFor: Record<Data, Goal[]> = {
  table: ["yesno", "number", "classes"], text: ["yesno", "classes", "number", "write"], image: ["classes", "yesno", "number", "regions"], audio: ["classes", "yesno"],
  time: ["number", "yesno"], graph: ["classes", "yesno"], shop: ["any"], groups: ["any"],
};
export const labels = {
  data: { table: l("A table", "Tabel"), text: l("Text", "Teks"), image: l("Images", "Gambar"), audio: l("Sound", "Suara"), time: l("A series over time", "Deret waktu"), graph: l("A network of links", "Jaringan tautan"), shop: l("Who buys or likes what", "Siapa membeli atau menyukai apa"), groups: l("Rows without labels", "Baris tanpa label") },
  goal: { yesno: l("Yes or no", "Ya atau tidak"), number: l("A number", "Angka"), classes: l("One of several classes", "Satu dari beberapa kelas"), regions: l("Boxes or outlines in the picture", "Kotak atau garis tepi di gambar"), write: l("New text or an answer", "Teks baru atau jawaban"), any: l("Set by the data", "Ditentukan datanya") },
  rows: { tiny: l("Under 1,000", "Di bawah 1.000"), small: l("1,000 to 50,000", "1.000 sampai 50.000"), large: l("50,000 to 1 million", "50.000 sampai 1 juta"), huge: l("More than 1 million", "Lebih dari 1 juta") },
  hidden: { same: l("More of the same rows", "Baris lain yang sejenis"), people: l("New people, places or products", "Orang, tempat, atau produk baru"), future: l("A later period", "Periode berikutnya") },
} satisfies { data: Record<Data, Localized>; goal: Record<Goal, Localized>; rows: Record<Rows, Localized>; hidden: Record<Hidden, Localized> };

const m = (slug: string, en: string, id: string): Model => ({ slug, why: l(en, id) });

export function choose({ data, goal, rows, gpu, hidden }: Answers): Plan {
  const number = goal === "number", tiny = rows === "tiny", big = rows === "large" || rows === "huge", careful: Localized[] = [];
  const split = hidden === "future" || data === "time" ? m("time-splits", "Train on the past and test on the period after it, as the hidden rows do.", "Latih di masa lalu dan uji di periode sesudahnya, seperti baris tersembunyi.")
    : hidden === "people" ? m("group-folds", "Keep every row of one person, place or product in the same fold.", "Simpan semua baris satu orang, tempat, atau produk di fold yang sama.")
    : m("k-fold", tiny ? "Five folds, repeated with several seeds. With few rows one round of folds says little." : number ? "Five folds. Cut the target into bins first, so every fold holds cheap and dear rows." : "Five stratified folds, so every fold has the same share of each class.", tiny ? "Lima fold, diulang dengan beberapa seed. Dengan sedikit baris, satu putaran fold tidak banyak bicara." : number ? "Lima fold. Bagi target menjadi beberapa rentang dulu, supaya tiap fold punya nilai rendah dan tinggi." : "Lima fold stratified, supaya porsi kelas di tiap fold sama.");
  if (tiny) careful.push(l("With this few rows most gains are luck. Compare every change over many seeds.", "Dengan baris sesedikit ini, sebagian besar kenaikan adalah keberuntungan. Bandingkan tiap perubahan di banyak seed."));
  if (rows === "huge") careful.push(l("Work on a 10% sample until the pipeline is right, then run it once on everything.", "Bekerja di sampel 10% sampai alurnya benar, lalu jalankan sekali di semua data."));
  const line = number ? m("ridge", "Trains in seconds and shows whether the target needs a log.", "Terlatih dalam hitungan detik dan menunjukkan apakah target perlu di-log.") : m("logistic-regression", "Trains in seconds and gives the score every other model has to beat.", "Terlatih dalam hitungan detik dan memberi skor yang harus dikalahkan model lain.");
  switch (data) {
    case "table": {
      const main = tiny ? m("catboost", "Holds up well on few rows and takes categories as they are.", "Tahan di data kecil dan menerima kategori apa adanya.") : m("lightgbm", "The fastest of the three big boosters, so you can test more ideas a day.", "Tercepat dari tiga boosting besar, jadi lebih banyak ide bisa diuji tiap hari.");
      const partner = tiny ? (gpu ? m("tabpfn", "Made for small tables, and its mistakes differ from those of trees.", "Dibuat untuk tabel kecil, dan salahnya berbeda dari pohon.") : m("gaussian-process", "Smooth where trees are jagged, and it works on few rows.", "Mulus di tempat pohon bergerigi, dan jalan di sedikit baris.")) : gpu ? m("tabm", "A neural network for tables. It errs in other places than trees, which a blend can use.", "Jaringan saraf untuk tabel. Salahnya di tempat lain dari pohon, dan itu berguna untuk blend.") : m("catboost", "A second booster that treats categories differently.", "Boosting kedua yang memperlakukan kategori dengan cara lain.");
      careful.push(l("Do not tune before you have built features. A new column usually gives more than a new setting.", "Jangan tuning sebelum membuat fitur. Kolom baru biasanya memberi lebih banyak daripada setelan baru."));
      return { first: line, main, partner, split, careful, practice: hidden === "people" ? "tremor" : hidden === "future" ? "fraud" : number ? "prices" : "churn", notebook: "tabular", kind: "tabular" };
    }
    case "text": {
      if (goal === "write") {
        careful.push(l("Check the rules on time limits and internet access before you pick a model size.", "Periksa aturan batas waktu dan akses internet sebelum memilih ukuran model."));
        return { first: m("tfidf", "Find the most similar training example and copy its answer. It is a floor you can build in an hour.", "Cari contoh latih yang paling mirip dan salin jawabannya. Ini batas bawah yang bisa dibuat dalam satu jam."), main: m("llm", "Only a language model can write free text.", "Hanya model bahasa yang bisa menulis teks bebas."), partner: m("sentence-embeddings", "Finds good examples to put in the prompt.", "Mencari contoh bagus untuk dimasukkan ke prompt."), split, careful, practice: "reviews", notebook: null, kind: "text" };
      }
      if (!gpu) careful.push(l("Without a GPU, use the free ones on Kaggle or Colab for the transformer.", "Tanpa GPU, pakai yang gratis di Kaggle atau Colab untuk transformer."));
      careful.push(l("Clean lightly for transformers. Lowercasing and stop words help word counts, not DeBERTa.", "Bersihkan secukupnya untuk transformer. Huruf kecil dan stop word membantu hitungan kata, bukan DeBERTa."));
      return { first: m("tfidf", "Word pairs with a linear model. On short reviews this is hard to beat.", "Pasangan kata dengan model linear. Di ulasan pendek ini sulit dikalahkan."), main: gpu ? m("deberta", "The encoder that shows up most in winning text solutions here.", "Encoder yang paling sering muncul di solusi juara teks di sini.") : m("sentence-embeddings", "A pretrained model reads the text once. A small model learns on top, on your processor.", "Model pretrained membaca teks sekali. Model kecil belajar di atasnya, di prosesormu."), partner: gpu ? m("llm", "A fine-tuned language model. Most winners since 2023 used one.", "Model bahasa yang di-fine-tune. Sebagian besar juara sejak 2023 memakainya.") : m("naive-bayes", "Weak alone, but it is quick and errs differently.", "Lemah sendirian, tetapi cepat dan salahnya berbeda."), split, careful, practice: "reviews", notebook: gpu ? "transformer" : "text", kind: "text" };
    }
    case "image": {
      if (!gpu) careful.push(l("Shrink the pictures and keep the pretrained layers frozen, or borrow a free GPU on Kaggle.", "Kecilkan gambar dan bekukan lapisan pretrained, atau pinjam GPU gratis di Kaggle."));
      careful.push(l("Only flip or rotate if the label survives it. A mirrored 'left lung' is wrong.", "Balik atau putar hanya kalau labelnya tetap benar. 'Paru kiri' yang dicerminkan jadi salah."));
      if (goal === "regions") return { first: m("yolo", "Gives usable boxes on the first day.", "Memberi kotak yang bisa dipakai di hari pertama."), main: m("unet", "The usual choice for outlines. Swap its first half for a pretrained network.", "Pilihan umum untuk garis tepi. Ganti paruh pertamanya dengan jaringan pretrained."), partner: m("vit", "A transformer backbone sees the picture in another way.", "Backbone transformer melihat gambar dengan cara lain."), split, careful, practice: "images", notebook: null, kind: "image" };
      return { first: m("resnet", "Pretrained, small and well understood. Good for finding bugs.", "Pretrained, kecil, dan dipahami dengan baik. Cocok untuk mencari bug."), main: gpu ? m("efficientnet", "More accuracy for the same time. Raise the image size step by step.", "Akurasi lebih tinggi untuk waktu yang sama. Naikkan ukuran gambar bertahap.") : m("cnn", "A small network of your own trains on a processor when the pictures are small.", "Jaringan kecil buatan sendiri bisa dilatih di prosesor kalau gambarnya kecil."), partner: m("vit", "Its mistakes differ from those of a CNN.", "Salahnya berbeda dari CNN."), split, careful, practice: "images", notebook: "images", kind: "image" };
    }
    case "audio":
      careful.push(l("Test recordings are often noisier than training ones. Listen to ten of each before you model.", "Rekaman test sering lebih bising dari rekaman latih. Dengarkan masing-masing sepuluh sebelum membuat model."));
      return { first: m("spectrograms", "Turn the sound into a picture. Every later step depends on this one.", "Ubah suara menjadi gambar. Semua langkah berikutnya bergantung pada ini."), main: m("efficientnet", "A picture network on spectrograms. This is what most sound winners here did.", "Jaringan gambar di atas spektrogram. Ini yang dilakukan sebagian besar juara suara di sini."), partner: m("whisper", "Pretrained on speech, so it helps most when people talk.", "Dilatih pada ucapan, jadi paling membantu kalau isinya orang bicara."), split, careful, practice: "sounds", notebook: "images", kind: "audio" };
    case "time":
      careful.push(l("Every lag must be older than the forecast is long. Predicting 28 days ahead forbids a 7-day lag.", "Tiap lag harus lebih tua dari panjang ramalan. Meramal 28 hari ke depan melarang lag 7 hari."));
      return { first: m("exponential-smoothing", "Compare it with 'the same day last week'. Many models lose to that.", "Bandingkan dengan 'hari yang sama minggu lalu'. Banyak model kalah dari itu."), main: m("lag-features", "Turn the past into columns and give them to a booster.", "Ubah masa lalu menjadi kolom dan berikan ke boosting."), partner: gpu && big ? m("rnn", "Reads the raw series, so it sees patterns your columns miss.", "Membaca deret mentah, jadi melihat pola yang terlewat oleh kolommu.") : m("ridge", "Follows a trend beyond the range seen in training. Trees cannot.", "Mengikuti tren di luar rentang data latih. Pohon tidak bisa."), split, careful, practice: number ? "sales" : "fraud", notebook: "forecast", kind: "time" };
    case "graph":
      careful.push(l("Check how the hidden nodes connect to the known ones. That decides whether copying neighbours can work.", "Periksa bagaimana simpul tersembunyi terhubung ke yang dikenal. Itu menentukan apakah menyalin tetangga bisa berhasil."));
      return { first: line, main: m("graph-networks", "Learns from a node and its neighbours together.", "Belajar dari simpul dan tetangganya sekaligus."), partner: m("lightgbm", "Add counts and averages over the neighbours as columns.", "Tambahkan jumlah dan rata-rata tetangga sebagai kolom."), split, careful, practice: "network", notebook: null, kind: "other" };
    case "shop":
      careful.push(l("Measure two things apart: is the right item among your candidates, and is it high in the list?", "Ukur dua hal terpisah: apakah barang yang benar ada di kandidatmu, dan apakah posisinya tinggi?"));
      return { first: m("matrix-factorisation", "Compare it with last week's best sellers. That simple list is a strong opponent.", "Bandingkan dengan terlaris minggu lalu. Daftar sederhana itu lawan yang kuat."), main: m("ranking", "Collect candidates in simple ways, then let a booster sort them.", "Kumpulkan kandidat dengan cara sederhana, lalu biarkan boosting mengurutkannya."), partner: m("word-vectors", "Treat a customer's purchases as a sentence, and find items that appear in the same company.", "Anggap belanjaan pelanggan sebagai kalimat, lalu cari barang yang sering muncul bersama."), split: hidden === "same" ? m("time-splits", "Hide the last weeks of purchases, since the test is about the next ones.", "Sembunyikan minggu-minggu terakhir, karena yang diuji adalah pembelian berikutnya.") : split, careful, practice: "shop", notebook: null, kind: "other" };
    case "groups":
      careful.push(l("There is no score to climb. Check that two halves of the data lead to the same groups.", "Tidak ada skor untuk dinaikkan. Periksa apakah dua paruh data menghasilkan kelompok yang sama."));
      return { first: m("k-means", "Scale the columns, then try several numbers of groups.", "Samakan skala kolom, lalu coba beberapa jumlah kelompok."), main: m("gmm", "Allows stretched groups and gives a probability for each.", "Mengizinkan kelompok lonjong dan memberi peluang untuk masing-masing."), partner: m("hdbscan", "Finds odd shapes and leaves outliers out.", "Menemukan bentuk aneh dan menyisihkan pencilan."), split, careful, practice: "segments", notebook: null, kind: "other" };
  }
}
