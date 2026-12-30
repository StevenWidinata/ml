import type { Localized } from "@/lib/i18n";
import { l } from "@/content/practice/shared";

export type Check = { text: Localized; href?: string; winner?: string };
/** `from` and `to` are shares of the time left, used by the date planner. Progress is stored by position, so only append items. */
export type Stage = { slug: string; title: Localized; goal: Localized; from: number; to: number; items: Check[] };

export const stages: Stage[] = [
  { slug: "before", title: l("Before you join", "Sebelum ikut"), goal: l("Know what you are getting into. This takes an hour.", "Pahami apa yang kamu hadapi. Ini butuh satu jam."), from: 0, to: 0, items: [
    { text: l("Read the rules: outside data, team size, submissions per day, internet and run time", "Baca aturannya: data luar, ukuran tim, submission per hari, internet, dan batas waktu run") },
    { text: l("Write the metric in your own words and find its best constant answer", "Tulis metriknya dengan kata-katamu dan cari jawaban konstan terbaiknya"), href: "/playbook/metrics" },
    { text: l("Check how the public and private rows were divided, if the host says so", "Periksa cara baris publik dan privat dibagi, kalau penyelenggara menyebutkannya"), href: "/learn/leaderboard" },
    { text: l("Read the first-place write-ups of two similar competitions", "Baca tulisan juara pertama dari dua kompetisi serupa"), href: "/winners" },
  ] },
  { slug: "first-day", title: l("First day", "Hari pertama"), goal: l("One valid submission, however simple.", "Satu submission yang valid, sesederhana apa pun."), from: 0, to: 0.02, items: [
    { text: l("Open the raw rows and read fifty of them", "Buka baris mentah dan baca lima puluh di antaranya") },
    { text: l("Write one sentence on how the test rows differ from the training rows", "Tulis satu kalimat tentang beda baris test dan baris latih"), href: "/learn/adversarial-validation" },
    { text: l("Fix your folds, save them to a file and never change them without a reason", "Tetapkan fold, simpan ke file, dan jangan ubah tanpa alasan"), href: "/learn/k-fold", winner: "721" },
    { text: l("Submit the constant answer, then a linear model", "Kirim jawaban konstan, lalu model linear"), href: "/playbook/notebooks" },
    { text: l("Start the log: idea, local score, public score, kept or dropped", "Mulai catatan: ide, skor lokal, skor publik, disimpan atau dibuang") },
  ] },
  { slug: "first-week", title: l("Early days", "Hari-hari awal"), goal: l("A local score you believe.", "Skor lokal yang kamu percaya."), from: 0.02, to: 0.2, items: [
    { text: l("Run the baseline with five seeds and write down the spread", "Jalankan baseline dengan lima seed dan catat sebarannya"), href: "/learn/bagging", winner: "562" },
    { text: l("Make five submissions and check that local and public scores move together", "Kirim lima submission dan periksa apakah skor lokal dan publik bergerak bersama"), href: "/learn/leaderboard" },
    { text: l("Look for leaks: duplicates, ids that carry order, columns filled in afterwards", "Cari kebocoran: baris kembar, id yang membawa urutan, kolom yang diisi belakangan"), href: "/learn/leakage" },
    { text: l("Look closely at how the labels were made and whether they changed over time", "Perhatikan bagaimana label dibuat dan apakah berubah seiring waktu"), winner: "615" },
    { text: l("Train three kinds of model with little tuning: linear, boosted trees, neural network", "Latih tiga jenis model dengan sedikit tuning: linear, boosting, jaringan saraf"), href: "/playbook" },
  ] },
  { slug: "middle", title: l("The long middle", "Bagian tengah yang panjang"), goal: l("Many small, honest experiments.", "Banyak eksperimen kecil yang jujur."), from: 0.2, to: 0.7, items: [
    { text: l("Change one thing per run, and keep it only if it beats the seed spread", "Ubah satu hal per run, dan simpan hanya kalau mengalahkan sebaran seed"), href: "/lab", winner: "623" },
    { text: l("Read the fifty rows you get most wrong, every week", "Baca lima puluh baris yang paling salah, tiap minggu"), winner: "567" },
    { text: l("Build features from what you learned about the subject, not only from pairs of columns", "Buat fitur dari pemahaman tentang bidangnya, bukan hanya dari pasangan kolom"), href: "/learn/group-statistics" },
    { text: l("Save out-of-fold and test predictions of every run under one name", "Simpan prediksi out-of-fold dan test dari tiap run dengan satu nama"), href: "/learn/blending" },
    { text: l("Try one other way to ask the question, such as a difference or a ratio", "Coba satu cara lain mengajukan pertanyaan, misalnya selisih atau rasio"), winner: "551" },
    { text: l("Look for more to learn from: outside data, generated rows, pseudo-labels", "Cari bahan belajar tambahan: data luar, baris buatan, pseudo-label"), winner: "704" },
    { text: l("Check the forum weekly for data errors and rule changes", "Periksa forum tiap minggu untuk kesalahan data dan perubahan aturan") },
  ] },
  { slug: "late", title: l("Before the end", "Menjelang akhir"), goal: l("Turn what you have into one strong blend.", "Ubah yang kamu punya menjadi satu blend yang kuat."), from: 0.7, to: 0.92, items: [
    { text: l("Stop adding features and tune the two or three best models", "Berhenti menambah fitur dan tuning dua atau tiga model terbaik"), href: "/learn/nested-validation" },
    { text: l("Blend with hill climbing or a ridge on out-of-fold predictions", "Blend dengan hill climbing atau ridge pada prediksi out-of-fold"), href: "/lab/ensembling", winner: "678" },
    { text: l("Check that the blend gains on most folds, not on one", "Periksa apakah blend naik di sebagian besar fold, bukan di satu"), href: "/lab/ensembling" },
    { text: l("Tune thresholds and other last steps for the metric on out-of-fold predictions only", "Atur ambang dan langkah akhir lain untuk metrik hanya di prediksi out-of-fold"), href: "/playbook/metrics", winner: "639" },
    { text: l("Rerun the whole pipeline from raw files in a clean notebook", "Jalankan ulang seluruh alur dari file mentah di notebook bersih") },
  ] },
  { slug: "final", title: l("Final days", "Hari-hari terakhir"), goal: l("No new ideas. Choose well.", "Tidak ada ide baru. Pilih dengan baik."), from: 0.92, to: 1, items: [
    { text: l("Retrain on all rows with several seeds, using the tree or epoch count your folds chose", "Latih ulang di semua baris dengan beberapa seed, memakai jumlah pohon atau epoch pilihan fold-mu"), href: "/lab" },
    { text: l("Check the file: row count, ids, no empty values, sensible range", "Periksa file: jumlah baris, id, tidak ada nilai kosong, rentang masuk akal") },
    { text: l("Pick final one: the best local score", "Pilih submission akhir pertama: skor lokal terbaik"), href: "/learn/leaderboard", winner: "709" },
    { text: l("Pick final two: a safer or clearly different blend, not a near copy", "Pilih submission akhir kedua: blend yang lebih aman atau jelas berbeda, bukan salinan"), href: "/learn/leaderboard" },
    { text: l("Select both files on the site yourself. Some sites otherwise take your best public ones", "Pilih kedua file itu sendiri di situs. Kalau tidak, sebagian situs memakai yang skor publiknya terbaik") },
    { text: l("Finish hours before the deadline, since notebooks fail and queues grow", "Selesai beberapa jam sebelum tenggat, karena notebook bisa gagal dan antrean memanjang") },
  ] },
  { slug: "after", title: l("Afterwards", "Sesudahnya"), goal: l("This is where the next result comes from.", "Dari sinilah hasil berikutnya datang."), from: 1, to: 1, items: [
    { text: l("Compare your public and private place, and explain the difference in one sentence", "Bandingkan peringkat publik dan privatmu, lalu jelaskan bedanya dalam satu kalimat") },
    { text: l("Read the top five write-ups and list what you did not try", "Baca lima tulisan teratas dan catat apa yang tidak kamu coba"), href: "/winners" },
    { text: l("Submit late to test the best missed idea on your own pipeline", "Kirim late submission untuk menguji ide terbaik yang terlewat di alurmu sendiri") },
    { text: l("Save your notebook as a template for the next one", "Simpan notebook-mu sebagai template untuk berikutnya"), href: "/playbook/notebooks" },
  ] },
];
