import type { Localized } from "@/lib/i18n";

/** One idea per scroll. A label is fixed to a place in the 3D picture, in the units of components/story/shapes.ts. */
type Slide = { title: Localized; body: Localized; labels: { text: Localized; at: [number, number, number] }[] };
const l = (en: string, id: string): Localized => ({ en, id });

export const story: Slide[] = [
  {
    title: l("Every dot is one row of data", "Tiap titik adalah satu baris data"),
    body: l("A row can be one house, one patient or one song. The red ones are broken: a number is missing or impossible. Scroll to see what winners do with them.", "Satu baris bisa berarti satu rumah, satu pasien, atau satu lagu. Yang merah rusak: angkanya hilang atau mustahil. Gulir untuk melihat apa yang dilakukan para juara."),
    labels: [{ text: l("one row", "satu baris"), at: [0.9, 1.0, 0] }, { text: l("broken rows", "baris rusak"), at: [0.5, -2.05, 0] }],
  },
  {
    title: l("First, clean up", "Pertama, bersihkan"),
    body: l("Fix or remove the broken rows. Then give every column the same scale. In our wine test, that second step raised one model from 70 to 96 right out of 100.", "Perbaiki atau buang baris yang rusak. Lalu samakan skala semua kolom. Dalam uji wine kami, langkah kedua itu menaikkan satu model dari 70 ke 96 benar dari 100."),
    labels: [{ text: l("clean, and all on one scale", "bersih, dan semua satu skala"), at: [0, 2.15, 0] }],
  },
  {
    title: l("Hide some rows for an exam", "Sembunyikan sebagian baris untuk ujian"),
    body: l("Cut the rows into five piles. The model learns from four and takes an exam on the fifth. Then another pile becomes the exam. Trust this score most.", "Bagi baris menjadi lima tumpukan. Model belajar dari empat dan diuji dengan yang kelima. Lalu tumpukan lain menjadi ujian. Skor inilah yang paling bisa dipercaya."),
    labels: [{ text: l("to learn from", "untuk belajar"), at: [-0.98, 1.45, 0] }, { text: l("the exam", "ujian"), at: [1.96, 2.25, 0] }],
  },
  {
    title: l("Let a model draw the line", "Biarkan model menarik batasnya"),
    body: l("A model looks for the border between two kinds of rows. Start with a simple one. Its score is the one that every later idea must beat.", "Model mencari batas di antara dua jenis baris. Mulailah dengan yang sederhana. Skornya harus dikalahkan oleh setiap ide berikutnya."),
    labels: [{ text: l("one kind", "satu jenis"), at: [0, 2.45, 0] }, { text: l("the other kind", "jenis lainnya"), at: [0, -2.45, 0] }],
  },
  {
    title: l("Ask one question at a time", "Ajukan satu pertanyaan per kali"),
    body: l("A tree sorts rows with yes or no questions. Hundreds of small trees, each fixing the mistakes of the ones before, are very strong on tables.", "Pohon memilah baris dengan pertanyaan ya atau tidak. Ratusan pohon kecil, masing-masing memperbaiki kesalahan sebelumnya, sangat kuat untuk tabel."),
    labels: [{ text: l("the first question", "pertanyaan pertama"), at: [0, -2.15, 0] }, { text: l("the guesses", "tebakannya"), at: [0, 1.85, 0] }],
  },
  {
    title: l("Climb in small steps", "Naik dengan langkah kecil"),
    body: l("Change one thing. Test it several times. Keep it only if the gain is bigger than luck. The map teaches you this, one area after another.", "Ubah satu hal. Uji beberapa kali. Simpan hanya kalau kenaikannya lebih besar dari keberuntungan. Peta mengajarkannya, satu area demi satu area."),
    labels: [{ text: l("first place", "juara 1"), at: [0, 2.15, 0] }],
  },
];
