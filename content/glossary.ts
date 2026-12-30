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
  k: w("k", "k", "The number of neighbours you ask.", "Jumlah tetangga yang kamu tanya."),
};
export type Term = keyof typeof glossary;
