import type { Localized } from "@/lib/i18n";
import type { CurveKind, Truth } from "@/lib/sim/curves";
import type { Shape } from "@/lib/sim/knn";
import type { Kind, Params } from "@/lib/sim/models";

export const l = (en: string, id: string): Localized => ({ en, id });
type Choice = { key: string; label: Localized; options: { value: number; label: Localized }[] };
type Base = { label: Localized; values: number[]; start: number; tries: Localized[] };
export type MapLab = Base & { type: "map"; kind: Kind; key: string; fixed?: Params; choices?: Choice[]; shape?: Shape; noise?: number };
export type CurveLab = Base & { type: "curve"; kind: CurveKind; truth?: Truth; noise?: number; mix?: boolean };
export type Lab = MapLab | CurveLab;

const n = (value: number) => ({ value, label: l(String(value), String(value)) });
const trees = l("Trees", "Pohon"), depth = l("Depth of each tree", "Kedalaman tiap pohon"), rate = l("Learning rate", "Learning rate");
const minLeaf: Choice = { key: "minLeaf", label: l("Smallest leaf", "Daun terkecil"), options: [1, 5, 10].map(n) };
const deep: Choice = { key: "depth", label: depth, options: [2, 5, 30].map(n) };
const rates: Choice = { key: "rate", label: rate, options: [0.05, 0.1, 0.3, 1].map(n) };

export const labs: Record<string, Lab> = {
  "linear-regression": { type: "curve", kind: "linear", label: l("Highest power of x", "Pangkat tertinggi x"), values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], start: 1, tries: [
    l("Set the pattern to Straight line. Does a higher power still help?", "Atur pola ke Garis lurus. Apakah pangkat lebih tinggi tetap membantu?"),
    l("On the wave, find the power where cross-validation stops improving.", "Pada gelombang, cari pangkat saat cross-validation berhenti membaik."),
    l("Set the power to 10 and draw new points a few times. How much does the curve jump?", "Atur pangkat ke 10 dan ambil titik baru beberapa kali. Seberapa jauh kurvanya melompat?")] },
  ridge: { type: "curve", kind: "ridge", label: l("Penalty (alpha)", "Penalti (alpha)"), values: [0.0001, 0.001, 0.01, 0.1, 1, 10, 100, 1000], start: 0.0001, tries: [
    l("Raise alpha from the smallest value. What happens to the wiggles first, and to the wave later?", "Naikkan alpha dari nilai terkecil. Apa yang terjadi pada lekukan kecil dulu, lalu pada gelombangnya?"),
    l("Look at the weights at alpha 1000. Are any of them exactly zero?", "Lihat bobot pada alpha 1000. Adakah yang tepat nol?")] },
  lasso: { type: "curve", kind: "lasso", label: l("Penalty (alpha)", "Penalti (alpha)"), values: [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3], start: 0.003, tries: [
    l("Raise alpha and count the bars that vanish. Which powers survive longest?", "Naikkan alpha dan hitung batang yang hilang. Pangkat mana yang bertahan paling lama?"),
    l("At 0.3, why is the curve a flat line?", "Pada 0,3, mengapa kurvanya datar?")] },
  "elastic-net": { type: "curve", kind: "elastic-net", mix: true, label: l("Penalty (alpha)", "Penalti (alpha)"), values: [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3], start: 0.01, tries: [
    l("Switch the mix from mostly ridge to mostly lasso. How many weights reach zero?", "Ubah campuran dari dominan ridge ke dominan lasso. Berapa bobot menjadi nol?"),
    l("Draw new points at each mix. In which one do the same bars keep surviving?", "Ambil titik baru di tiap campuran. Di mana batang yang sama terus bertahan?")] },
  gam: { type: "curve", kind: "gam", label: l("Smoothness penalty", "Penalti kehalusan"), values: [0.0001, 0.001, 0.01, 0.1, 1, 10, 100, 1000], start: 0.01, tries: [
    l("Choose the bend. Can a smooth curve make a sharp corner?", "Pilih tekukan. Bisakah kurva halus membuat sudut tajam?"),
    l("Raise the penalty to the end. Which simpler model do you get?", "Naikkan penalti sampai habis. Model sederhana apa yang muncul?")] },
  "gaussian-process": { type: "curve", kind: "gaussian-process", label: l("Length scale", "Skala panjang"), values: [0.03, 0.05, 0.1, 0.2, 0.3, 0.5, 1, 2], start: 0.3, tries: [
    l("Find the places where the band is widest. How many points are there?", "Cari tempat pita paling lebar. Ada berapa titik di sana?"),
    l("Set the length scale to 0.03. What does the curve do between points?", "Atur skala panjang ke 0,03. Apa yang dilakukan kurva di antara titik?")] },
  "logistic-regression": { type: "map", kind: "logistic", key: "C", label: l("C (small means a stronger penalty)", "C (kecil berarti penalti lebih kuat)"), values: [0.001, 0.01, 0.1, 1, 10, 100, 1000], start: 1, choices: [{ key: "degree", label: l("Columns given to it", "Kolom yang diberikan"), options: [{ value: 1, label: l("The two columns", "Dua kolom asli") }, { value: 2, label: l("Plus squares", "Ditambah kuadrat") }, { value: 4, label: l("Up to power 4", "Sampai pangkat 4") }] }], tries: [
    l("Choose the rings with the two plain columns. Can any C fix it?", "Pilih cincin dengan dua kolom asli. Adakah C yang bisa memperbaikinya?"),
    l("Add the squares. Why is that enough for rings?", "Tambah kuadrat. Mengapa itu cukup untuk cincin?")] },
  "naive-bayes": { type: "map", kind: "naive-bayes", key: "none", label: l("Nothing to tune", "Tidak ada setelan"), values: [], start: 0, tries: [
    l("Compare the two groups with the moons. Which one fits the assumption?", "Bandingkan dua kelompok dengan bulan sabit. Mana yang cocok dengan asumsinya?"),
    l("On the rings, why does it work although no straight line could?", "Pada cincin, mengapa berhasil padahal garis lurus tidak bisa?")] },
  svm: { type: "map", kind: "svm", key: "gamma", label: l("gamma (reach of each row)", "gamma (jangkauan tiap baris)"), values: [0.1, 0.3, 1, 3, 10, 30, 100, 300], start: 3, choices: [{ key: "C", label: l("C (cost of a mistake)", "C (biaya kesalahan)"), options: [0.1, 1, 10, 100].map(n) }], fixed: { C: 1 }, tries: [
    l("Push gamma to 300. What do the islands around single rows tell you?", "Naikkan gamma ke 300. Apa arti pulau di sekitar baris tunggal?"),
    l("Keep gamma at 3 and raise C. Does the border get simpler or rougher?", "Tahan gamma di 3 dan naikkan C. Apakah batasnya lebih sederhana atau lebih kasar?")] },
  "lda-qda": { type: "map", kind: "lda", key: "none", label: l("Nothing to tune", "Tidak ada setelan"), values: [], start: 0, shape: "blobs", choices: [{ key: "own", label: l("Model", "Model"), options: [{ value: 0, label: l("LDA, one shared shape", "LDA, satu bentuk bersama") }, { value: 1, label: l("QDA, a shape per class", "QDA, satu bentuk per kelas") }] }], tries: [
    l("Switch between LDA and QDA on the rings. Which border can bend?", "Ganti antara LDA dan QDA pada cincin. Batas mana yang bisa melengkung?"),
    l("On two groups they nearly agree. Which would you trust with 20 rows?", "Pada dua kelompok keduanya hampir sama. Mana yang kamu percaya dengan 20 baris?")] },
  "decision-tree": { type: "map", kind: "tree", key: "depth", label: l("Depth", "Kedalaman"), values: [1, 2, 3, 4, 5, 6, 8, 10, 14], start: 3, choices: [minLeaf], tries: [
    l("Set the depth to 14. Training accuracy hits 100%. Should you be happy?", "Atur kedalaman ke 14. Akurasi latih 100%. Haruskah kamu senang?"),
    l("Why are all the borders horizontal or vertical?", "Mengapa semua batasnya mendatar atau tegak?")] },
  bagging: { type: "map", kind: "bagging", key: "trees", label: trees, values: [1, 2, 5, 10, 20, 40, 80], start: 1, choices: [deep], fixed: { depth: 30 }, tries: [
    l("Go from 1 to 40 trees. What happens to the thin strips?", "Naikkan dari 1 ke 40 pohon. Apa yang terjadi pada garis-garis tipis?"),
    l("Set the depth to 2. Do many simple trees fix each other here?", "Atur kedalaman ke 2. Apakah banyak pohon sederhana saling memperbaiki di sini?")] },
  "random-forest": { type: "map", kind: "random-forest", key: "minLeaf", label: l("Smallest leaf", "Daun terkecil"), values: [1, 2, 3, 5, 8, 12, 20, 30], start: 1, choices: [{ key: "trees", label: trees, options: [1, 10, 60].map(n) }], fixed: { trees: 60 }, noise: 0.3, tries: [
    l("The noise is high here. Which leaf size gives the best cross-validation?", "Noise di sini tinggi. Ukuran daun mana yang memberi cross-validation terbaik?"),
    l("Drop to 1 tree. How far do training and cross-validation move apart?", "Turunkan ke 1 pohon. Seberapa jauh jarak skor latih dan cross-validation?")] },
  "extra-trees": { type: "map", kind: "extra-trees", key: "trees", label: trees, values: [1, 2, 5, 10, 20, 40, 80], start: 5, choices: [minLeaf], tries: [
    l("Compare 5 and 80 trees. Which one has smoother borders, and why?", "Bandingkan 5 dan 80 pohon. Mana yang batasnya lebih halus, dan mengapa?"),
    l("Open the bagging lesson next to this one. How do the borders differ?", "Buka materi bagging di sebelahnya. Apa beda batasnya?")] },
  adaboost: { type: "map", kind: "adaboost", key: "trees", label: l("Rounds", "Putaran"), values: [1, 2, 5, 10, 20, 50, 100, 200], start: 5, choices: [{ key: "depth", label: depth, options: [1, 2, 3].map(n) }], fixed: { depth: 1 }, tries: [
    l("Start with 1 round and add more. Where does each new cut land?", "Mulai dari 1 putaran lalu tambah. Di mana tiap potongan baru jatuh?"),
    l("Raise the noise to 0.40 and go to 200 rounds. What does it chase?", "Naikkan noise ke 0,40 dan pakai 200 putaran. Apa yang dikejarnya?")] },
  "gradient-boosting": { type: "map", kind: "boosting", key: "trees", label: trees, values: [1, 3, 10, 25, 50, 100, 200, 400], start: 10, choices: [rates, { key: "depth", label: depth, options: [1, 2, 3, 5].map(n) }], fixed: { rate: 0.1, depth: 2 }, tries: [
    l("Set the learning rate to 1. After how many trees does cross-validation turn down?", "Atur learning rate ke 1. Setelah berapa pohon cross-validation mulai turun?"),
    l("Now use 0.05. How many trees does it need to reach the same score?", "Sekarang pakai 0,05. Berapa pohon yang dibutuhkan untuk skor yang sama?")] },
  xgboost: { type: "map", kind: "boosting", key: "depth", label: l("max_depth", "max_depth"), values: [1, 2, 3, 4, 6, 8, 10], start: 3, choices: [rates, minLeaf], fixed: { trees: 50, rate: 0.1 }, tries: [
    l("Find the depth where cross-validation is best. Is it lower than the default of 6?", "Cari kedalaman dengan cross-validation terbaik. Apakah lebih kecil dari default 6?"),
    l("At depth 10, raise the smallest leaf to 10. How much of the damage does it undo?", "Pada kedalaman 10, naikkan daun terkecil ke 10. Seberapa banyak kerusakan yang pulih?")] },
  lightgbm: { type: "map", kind: "boosting", key: "leaves", label: l("num_leaves", "num_leaves"), values: [2, 3, 4, 6, 8, 12, 16, 31], start: 4, choices: [minLeaf, rates], fixed: { trees: 50, rate: 0.1 }, tries: [
    l("Set num_leaves to 31, the default. Is it too much for 160 rows?", "Atur num_leaves ke 31, nilai default. Apakah terlalu banyak untuk 160 baris?"),
    l("Which control rescues it best: fewer leaves or bigger leaves?", "Kontrol mana yang paling menolong: daun lebih sedikit atau lebih besar?")] },
  voting: { type: "map", kind: "vote", key: "soft", label: l("0 counts votes, 1 averages probabilities", "0 menghitung suara, 1 merata-ratakan peluang"), values: [0, 1], start: 0, tries: [
    l("Switch between 0 and 1. Which map has shades, and which has only steps?", "Ganti antara 0 dan 1. Peta mana yang punya gradasi, dan mana yang hanya bertingkat?"),
    l("Draw new rows several times. Does one of them win every time?", "Ambil baris baru beberapa kali. Apakah salah satunya selalu menang?")] },
  blending: { type: "map", kind: "blend", key: "weight", label: l("Weight of the logistic model (the rest is the SVM)", "Bobot model logistik (sisanya SVM)"), values: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], start: 0.3, tries: [
    l("Is the best weight at an end or in the middle? Draw new rows and check again.", "Apakah bobot terbaik di ujung atau di tengah? Ambil baris baru dan periksa lagi."),
    l("Choose two groups. Why does the weight hardly matter there?", "Pilih dua kelompok. Mengapa bobotnya hampir tidak berpengaruh di sana?")] },
  "hill-climbing": { type: "map", kind: "climb", key: "steps", label: l("Models added so far", "Model yang sudah ditambahkan"), values: [1, 2, 3, 4, 5, 6, 8, 10], start: 1, tries: [
    l("Step from 1 to 10. After which step does the map stop changing?", "Naikkan dari 1 ke 10. Setelah langkah ke berapa petanya berhenti berubah?"),
    l("Draw new rows. Does it pick the same first model?", "Ambil baris baru. Apakah model pertama yang dipilih sama?")] },
  stacking: { type: "map", kind: "stack", key: "C", label: l("C of the model on top", "C model di atas"), values: [0.001, 0.01, 0.1, 1, 10, 100], start: 0.1, tries: [
    l("Compare C at 0.001 and 100. Which one trusts the models less?", "Bandingkan C 0,001 dan 100. Mana yang kurang percaya pada modelnya?"),
    l("Compare the best score here with the blending lesson. Is the extra work worth it?", "Bandingkan skor terbaik di sini dengan materi blending. Apakah kerja tambahannya sepadan?")] },
};
