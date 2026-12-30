import type { Localized } from "@/lib/i18n";

const w = (en: string, id: string, meanEn: string, meanId: string): { word: Localized; meaning: Localized } => ({ word: { en, id }, meaning: { en: meanEn, id: meanId } });

/** One line each, in everyday words. */
export const glossary = {
  model: w("model", "model", "A set of steps that turns what you know into a guess.", "Serangkaian langkah yang mengubah hal yang kamu tahu menjadi tebakan."),
  row: w("row", "baris", "One example, such as one day or one house.", "Satu contoh, misalnya satu hari atau satu rumah."),
  column: w("column", "kolom", "One thing you know about every example, such as its temperature.", "Satu hal yang kamu tahu tentang setiap contoh, misalnya suhunya."),
  weight: w("weight", "bobot", "How much one column counts in the guess.", "Seberapa besar pengaruh satu kolom pada tebakan."),
  penalty: w("penalty", "penalti", "A price the model pays for using big weights.", "Harga yang dibayar model kalau memakai bobot besar."),
  hidden: w("hidden rows", "baris tersembunyi", "Rows the model did not see while learning. They show if it really understands.", "Baris yang tidak dilihat model saat belajar. Dari sini kelihatan apakah ia benar-benar paham."),
  class: w("class", "kelas", "One of the possible answers, such as goal or miss.", "Salah satu jawaban yang mungkin, misalnya gol atau meleset."),
  chance: w("chance", "peluang", "How likely something is, from 0% (never) to 100% (always).", "Seberapa mungkin sesuatu terjadi, dari 0% (tidak pernah) sampai 100% (selalu)."),
  noise: w("noise", "noise", "Random ups and downs that follow no rule.", "Naik turun acak yang tidak mengikuti aturan apa pun."),
  scale: w("scale", "skala", "The size of the numbers in a column. Metres and millimetres are different scales.", "Ukuran angka di sebuah kolom. Meter dan milimeter adalah skala yang berbeda."),
  fold: w("fold", "fold", "One of the equal piles you cut your rows into. Each pile is the exam once.", "Salah satu tumpukan yang sama besar dari barismu. Tiap tumpukan menjadi ujian satu kali."),
  leak: w("leak", "kebocoran", "Information the model has while learning, but will not have on the real day.", "Informasi yang dimiliki model saat belajar, tapi tidak ada saat dipakai sungguhan."),
  score: w("score", "skor", "One number that says how good the guesses are.", "Satu angka yang menunjukkan seberapa bagus tebakannya."),
  board: w("leaderboard", "papan peringkat", "The list of teams, ordered by score. During a contest it uses only a part of the exam.", "Daftar tim menurut skor. Selama kompetisi, papan ini hanya memakai sebagian ujian."),
  setting: w("setting", "setelan", "A choice you make before the model learns, such as how many neighbours it asks.", "Pilihan yang kamu buat sebelum model belajar, misalnya berapa tetangga yang ditanya."),
  tree: w("tree", "pohon", "A list of yes or no questions, one after the other, that ends in a guess.", "Daftar pertanyaan ya atau tidak, satu demi satu, yang berakhir dengan tebakan."),
  leaf: w("leaf", "daun", "The end of a tree: a box of rows that all get the same guess.", "Ujung sebuah pohon: kotak berisi baris yang semuanya mendapat tebakan sama."),
  round: w("round", "putaran", "One turn of learning, in which one more small helper is added.", "Satu giliran belajar, yaitu saat satu penolong kecil ditambahkan."),
  group: w("group", "kelompok", "Rows that are close to each other. Nobody gave them a name before.", "Baris yang saling berdekatan. Sebelumnya tidak ada yang memberi mereka nama."),
  neighbour: w("neighbour", "tetangga", "A row whose numbers are very close to yours.", "Baris yang angkanya sangat dekat dengan milikmu."),
  part: w("building block", "bagian penyusun", "A simple shape or list that is added up with others to rebuild a row.", "Bentuk atau daftar sederhana yang dijumlahkan dengan yang lain untuk membangun ulang sebuah baris."),
  code: w("code", "kode", "A few numbers that stand for something much bigger.", "Beberapa angka yang mewakili sesuatu yang jauh lebih besar."),
  k: w("k", "k", "The number of neighbours you ask.", "Jumlah tetangga yang kamu tanya."),
};
export type Term = keyof typeof glossary;
