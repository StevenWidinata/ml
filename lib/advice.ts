import { decimal, type Localized } from "./i18n";

export type Column = {
  name: string; type: string; missing: number[]; unique: number; empty: number | null;
  bins: string[]; train: number[]; test: number[]; target: (number | null)[]; range?: number[]; new?: number;
};

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** How far apart the two files are: the share of rows that would have to move. */
export const drift = (c: Column) => c.train.reduce((sum, v, i) => sum + Math.abs(v - c.test[i]), 0) / 2;

/** What a column's charts tell you to do next. `average` is the mean of the target, or null when the target is a name with more than two values. */
export function advice(c: Column, average: number | null, split: boolean): Localized[] {
  const out: Localized[] = [];
  const known = average === null ? [] : c.target.map((v, i) => ({ v, w: c.train[i], i })).filter((p): p is { v: number; w: number; i: number } => p.v !== null);
  const moved = drift(c);
  if (split && moved > 0.1) out.push({ en: `Train and test disagree on ${pct(moved)} of the rows. Find out why before you use this column.`, id: `Train dan test berbeda di ${pct(moved)} baris. Cari alasannya sebelum memakai kolom ini.` });
  if (c.missing[0] > 0) {
    if (average === null) out.push({ en: `${pct(c.missing[0])} is empty. Add a column that says it was empty, and test if that helps.`, id: `${pct(c.missing[0])} kosong. Tambah kolom yang menandai kekosongannya, lalu uji apakah itu membantu.` });
    const tells = average !== null && c.empty !== null && Math.abs(c.empty / average - 1) > 0.25;
    if (average !== null) out.push(tells
      ? { en: `${pct(c.missing[0])} is empty, and those rows have a clearly different target. Add a column that says it was empty.`, id: `${pct(c.missing[0])} kosong, dan target baris itu jelas berbeda. Tambah kolom yang menandai kekosongannya.` }
      : { en: `${pct(c.missing[0])} is empty, with an ordinary target. The median is enough for linear models, and boosted trees accept the gaps as they are.`, id: `${pct(c.missing[0])} kosong, dengan target yang biasa saja. Median cukup untuk model linear, dan boosting menerima sel kosong apa adanya.` });
  }
  // Codes that never come back in the test file belong to people, shops or documents.
  if (c.type === "category" && split && (c.new ?? 0) > 0.9) {
    out.push({ en: `${pct(c.new!)} of the test rows have a value that never occurs in train, so these are groups. Keep each group whole in one fold, and do not feed the code itself. Compare a row with the rest of its group instead.`, id: `${pct(c.new!)} baris test punya nilai yang tidak pernah muncul di train, jadi ini adalah kelompok. Jaga tiap kelompok utuh di satu fold, dan jangan masukkan kodenya langsung. Bandingkan sebuah baris dengan sisa kelompoknya.` });
    return out;
  }
  if (c.type === "category") {
    if (c.unique > 1000) out.push({ en: `${c.unique} different codes. Do not feed the code itself. Use it to group rows and build a history.`, id: `${c.unique} kode berbeda. Jangan masukkan kodenya langsung. Pakai untuk mengelompokkan baris dan membuat riwayat.` });
    else if (c.unique > 20) out.push({ en: `${c.unique} values, some of them rare. One-hot with a minimum count, or let CatBoost encode it.`, id: `${c.unique} nilai, sebagian jarang. One-hot dengan jumlah minimum, atau biarkan CatBoost yang meng-encode.` });
    else out.push({ en: "Few values, so one-hot is fine.", id: "Nilainya sedikit, jadi one-hot sudah cukup." });
  }
  if (c.range && c.range[2] > 12 * Math.max(c.range[1], 1e-9) && c.range[1] > 0) out.push({ en: `The largest value, ${c.range[2]}, is far above the middle, ${c.range[1]}. Look at those rows. If they are real, a log helps linear models.`, id: `Nilai terbesar, ${decimal(c.range[2], "id")}, jauh di atas nilai tengah, ${decimal(c.range[1], "id")}. Periksa baris itu. Kalau memang nyata, log membantu model linear.` });
  if (average === null) out.push({ en: "The target has more than two names, so an average of it would mean nothing. Look at this column once for each name.", id: "Target punya lebih dari dua nama, jadi rata-ratanya tidak berarti. Lihat kolom ini sekali untuk tiap nama." });
  if (average !== null && known.length > 2) {
    const total = known.reduce((s, p) => s + p.w, 0), mean = known.reduce((s, p) => s + p.w * p.v, 0) / total;
    const spread = Math.sqrt(known.reduce((s, p) => s + p.w * (p.v - mean) ** 2, 0) / total) / Math.abs(average);
    if (spread < 0.08) out.push({ en: "The target hardly changes along this column. It may still help together with another one.", id: "Target hampir tidak berubah sepanjang kolom ini. Ia mungkin tetap membantu bersama kolom lain." });
    else if (c.type === "number") {
      // Weighted straight-line fit over the bins: does a line explain the movement?
      const mi = known.reduce((s, p) => s + p.w * p.i, 0) / total;
      const cov = known.reduce((s, p) => s + p.w * (p.i - mi) * (p.v - mean), 0), vi = known.reduce((s, p) => s + p.w * (p.i - mi) ** 2, 0), vv = known.reduce((s, p) => s + p.w * (p.v - mean) ** 2, 0);
      out.push((cov * cov) / (vi * vv) > 0.8
        ? { en: "The target moves steadily in one direction, so a linear model can use this column as it is.", id: "Target bergerak tetap ke satu arah, jadi model linear bisa memakai kolom ini apa adanya." }
        : { en: "The target bends or jumps. Trees handle that. For a linear model, cut the column into ranges.", id: "Target melengkung atau melompat. Model pohon bisa menanganinya. Untuk model linear, potong kolom ini menjadi rentang." });
    } else out.push({ en: "The target differs between the values, so keep this column.", id: "Target berbeda antar nilai, jadi simpan kolom ini." });
  }
  return out;
}

/** Advice for a table without a target, where the only question is how a column behaves as a distance. */
export function spreadAdvice(c: Column): Localized[] {
  if (!c.range) return [c.unique > 50
    ? { en: `${c.unique} different values. As a distance this says nothing. Leave it out, or replace it by how often each value occurs.`, id: `${c.unique} nilai berbeda. Sebagai jarak, ini tidak berarti. Jangan dipakai, atau ganti dengan seberapa sering tiap nilai muncul.` }
    : { en: "Names, not amounts. One-hot them, and scale them down if they should not dominate the distances.", id: "Nama, bukan jumlah. One-hot, dan kecilkan skalanya kalau tidak boleh mendominasi jarak." }];
  const [lo, mid, hi] = c.range;
  const flat = Math.max(...c.train) < 2 / c.bins.length && c.unique > 100;
  if (flat) return [{ en: "Spread evenly with no peak. That is typical of a code or an id. Its distances mean nothing, so leave it out.", id: "Tersebar rata tanpa puncak. Itu ciri kode atau id. Jaraknya tidak berarti, jadi jangan dipakai." }];
  if (c.unique <= 12) return [{ en: `Only ${c.unique} different values. Ask if the step from one to the next is a real amount. If it is just a name, leave it out.`, id: `Hanya ${c.unique} nilai berbeda. Tanyakan apakah langkah antar nilai memang jumlah nyata. Kalau hanya nama, jangan dipakai.` }];
  const out: Localized[] = [];
  if (lo >= 0 && hi > 4 * mid && hi > 1) out.push({ en: `The largest value, ${hi}, is far above the middle, ${mid}. Take the log before scaling.`, id: `Nilai terbesar, ${decimal(hi, "id")}, jauh di atas nilai tengah, ${decimal(mid, "id")}. Ambil log sebelum menyamakan skala.` });
  out.push({ en: "Scale it, so that it counts as much as the other columns.", id: "Samakan skalanya, supaya bobotnya sama dengan kolom lain." });
  return out;
}
