import { decimal, type Localized } from "@/lib/i18n";
import type { ClusterKind, Scene } from "@/lib/sim/cluster";
import type { CurveKind, Truth } from "@/lib/sim/curves";
import type { Shape } from "@/lib/sim/knn";
import type { Kind, Params } from "@/lib/sim/models";
import type { Method } from "@/lib/sim/signals";

export const l = (en: string, id: string): Localized => ({ en, id });
type Choice = { key: string; label: Localized; options: { value: number; label: Localized }[] };
type Base = { label: Localized; values: number[]; start: number; tries: Localized[] };
export type MapLab = Base & { type: "map"; kind: Kind; key: string; fixed?: Params; choices?: Choice[]; shape?: Shape; noise?: number };
export type CurveLab = Base & { type: "curve"; kind: CurveKind; truth?: Truth; noise?: number; mix?: boolean };
export type ClusterLab = Base & { type: "cluster"; kind: ClusterKind; scene: Scene };
export type PictureLab = { type: "picture"; method: "pca" | "svd" | "nmf" | "autoencoder" | "tsne"; tries: Localized[] };
export type TextLab = { type: "mini" | "robot" | "web" | "order" | "words" | "mask" | "filter" | "boxes" | "factors" | "rank" | "flow" | "maze" | "missing" | "outlier" | "copies" | "ruler" | "encoding" | "target" | "people" | "clock" | "luck" | "alarm" | "digit" | "sound" | "folds" | "strangers" | "time" | "tries" | "files" | "leak" | "board" | "cleaning" | "slang" | "cut"; tries: Localized[] };
export type ForecastLab = { type: "forecast"; method: Method; label: Localized; values: number[]; start: number; tries: Localized[] };
export type Lab = MapLab | CurveLab | ClusterLab | PictureLab | TextLab | ForecastLab;

const n = (value: number) => ({ value, label: l(String(value), decimal(value, "id")) });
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
  resnet: { type: "mini", tries: [
    l("Add layers without short cuts. From how many on does it stop learning?", "Tambah lapisan tanpa jalan pintas. Mulai berapa ia berhenti belajar?"),
    l("Do short cuts help a network with only 2 layers?", "Apakah jalan pintas membantu jaringan dengan 2 lapisan saja?")] },
  efficientnet: { type: "mini", tries: [
    l("Double the channels, both ways. How much do the weights grow?", "Gandakan channelnya, dengan kedua cara. Seberapa banyak bobotnya bertambah?"),
    l("With the work split, which part costs more: looking around or mixing?", "Kalau dibagi, bagian mana yang lebih mahal: melihat sekitar atau mencampur?")] },
  vit: { type: "mini", tries: [
    l("Give both readers 8 pictures. Why is one already good?", "Beri kedua pembaca 8 gambar. Mengapa yang satu sudah bagus?"),
    l("Does the gap close with 2,048 pictures?", "Apakah jaraknya tertutup dengan 2.048 gambar?")] },
  swin: { type: "mini", tries: [
    l("Use 2 by 2 windows. How many layers until all know it, and at what price?", "Pakai jendela 2 kali 2. Berapa lapisan sampai semua tahu, dan berapa harganya?"),
    l("Never shift the windows. How far does the news get?", "Jangan pernah geser jendelanya. Sejauh mana kabarnya sampai?")] },
  unet: { type: "mini", tries: [
    l("Without bridges: which shrinking gives the best overlap, and why not the most?", "Tanpa jembatan: pengecilan mana yang tumpang tindihnya terbaik, dan mengapa bukan yang terbesar?"),
    l("Shrink 16 times without bridges. Where did the leaf go?", "Perkecil 16 kali tanpa jembatan. Ke mana daunnya?")] },
  whisper: { type: "mini", tries: [
    l("Let nobody speak. What does it write with its knowledge of language?", "Buat tidak ada yang bicara. Apa yang ditulisnya dengan pengetahuan bahasanya?"),
    l("Turn the noise up. When does even language stop helping?", "Naikkan noise-nya. Kapan pengetahuan bahasa pun tidak menolong lagi?")] },
  rnn: { type: "mini", tries: [
    l("Without a gate: after how many words does it only guess?", "Tanpa gate: setelah berapa kata ia hanya menebak?"),
    l("With a gate, how much of the clue is left after 20 words? Why is that enough?", "Dengan gate, berapa sisa petunjuk setelah 20 kata? Mengapa itu cukup?")] },
  roberta: { type: "mini", tries: [
    l("Compare both ways at 10 and at 3,000 sentences. Where do new gaps help the most?", "Bandingkan kedua cara di 10 dan 3.000 kalimat. Di mana lubang baru paling membantu?"),
    l("Look at the wrong answers. Would they make sense in the sentence?", "Lihat jawaban yang salah. Apakah masuk akal di kalimatnya?")] },
  deberta: { type: "mini", tries: [
    l("Give the bag 320 sentences. Does more data repair it?", "Beri tasnya 320 kalimat. Apakah lebih banyak data memperbaikinya?"),
    l("With places, how few sentences are enough?", "Dengan letak, seberapa sedikit kalimat sudah cukup?")] },
  modernbert: { type: "mini", tries: [
    l("Shorten the text to 512. Does the bigger room still help?", "Pendekkan teksnya ke 512. Apakah tempat yang lebih besar masih membantu?"),
    l("Go from 4,096 to 8,192. How many times more looks, with and without looking nearby?", "Naikkan dari 4.096 ke 8.192. Berapa kali lebih banyak lirikan, dengan dan tanpa melihat yang dekat?")] },
  "sentence-embeddings": { type: "mini", tries: [
    l("Ask about lunch with both ways. What do the shared words lead to?", "Tanyakan makan siang dengan kedua cara. Ke mana kata yang sama membawa?"),
    l("Let it read only 5 sentences. Does the meaning still work?", "Biarkan ia membaca 5 kalimat saja. Apakah artinya masih jalan?")] },
  llm: { type: "mini", tries: [
    l("At how many strips does the thin way need more numbers than the whole table?", "Di berapa lajur cara tipis ini butuh lebih banyak angka daripada seluruh tabel?"),
    l("Draw a new change. Are three strips enough again?", "Ambil perubahan baru. Apakah tiga lajur cukup lagi?")] },
  embeddings: { type: "mini", tries: [
    l("Stop after 20 rounds. Which towns have started to move together?", "Berhenti setelah 20 putaran. Kota mana yang mulai berkumpul?"),
    l("Draw new rows. Does each kind always end up in the same corner?", "Ambil baris baru. Apakah tiap jenis selalu berakhir di sudut yang sama?")] },
  tabm: { type: "mini", tries: [
    l("Compare 1 and 16 members on five draws. How often does the group win, and by how much?", "Bandingkan 1 dan 16 anggota di lima undian. Seberapa sering kelompoknya menang, dan seberapa besar?"),
    l("How many weights would 16 separate networks need?", "Berapa bobot yang dibutuhkan 16 jaringan terpisah?")] },
  "ft-transformer": { type: "mini", tries: [
    l("Add columns until the score falls. How many pairs does it look at by then?", "Tambah kolom sampai skornya turun. Berapa pasangan yang dilihatnya saat itu?"),
    l("Give it 640 rows instead. Does the score come back?", "Beri 640 baris. Apakah skornya kembali?")] },
  tabpfn: { type: "mini", tries: [
    l("Give it only 2 rows. Which places stay undecided?", "Beri hanya 2 baris. Tempat mana yang tetap ragu?"),
    l("Let it see only 3 made-up tables. Why does it fail even with 32 rows?", "Biarkan ia melihat 3 tabel buatan saja. Kenapa ia gagal meski ada 32 baris?")] },
  tabnet: { type: "mini", tries: [
    l("Make it less picky. How many columns does it open at the first look?", "Buat ia kurang pemilih. Berapa kolom yang dibuka di lirikan pertama?"),
    l("Allow 6 looks. Does the score still rise?", "Izinkan 6 lirikan. Apakah skornya masih naik?")] },
  "word-vectors": { type: "mini", tries: [
    l("Read 20 sentences. Which words has it hardly met yet?", "Baca 20 kalimat. Kata mana yang hampir belum ditemuinya?"),
    l("Read 320. Does it also know that a train is not a taxi?", "Baca 320. Apakah ia juga tahu bahwa kereta bukan taksi?")] },
  autogluon: { type: "robot", tries: [
    l("Give it 5 seconds, then 60. How much better does the mix get?", "Beri 5 detik, lalu 60. Seberapa banyak campurannya membaik?"),
    l("Leave the leaky column in. Which number warns you, and when do you get to see it?", "Biarkan kolom bocornya. Angka mana yang memperingatkanmu, dan kapan kamu melihatnya?")] },
  umap: { type: "web", tries: [
    l("Go to 1 string, then to 30. Which map shows small clumps, and which the big picture?", "Pergi ke 1 tali, lalu ke 30. Peta mana yang menampilkan gumpalan kecil, dan mana gambaran besarnya?"),
    l("Hang in the new rows. Do they land beside their own kind?", "Gantungkan baris baru. Apakah mereka mendarat di dekat jenisnya sendiri?")] },
  catboost: { type: "order", tries: [
    l("Go to 1 row per shop and count everybody. What does the training score say about a coin?", "Pindah ke 1 baris per toko dan hitung semuanya. Apa kata skor latih tentang sebuah koin?"),
    l("With 25 rows per shop the two ways come close. Why?", "Dengan 25 baris per toko kedua cara berdekatan. Mengapa?")] },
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
  "k-means": { type: "cluster", kind: "k-means", scene: "blobs", label: l("Number of groups (k)", "Jumlah kelompok (k)"), values: [2, 3, 4, 5, 6, 7, 8], start: 3, tries: [
    l("Step through the rounds, then try new random starts. Do they all end in the same place?", "Jalankan putaran demi putaran, lalu coba awal acak baru. Apakah semuanya berakhir di tempat yang sama?"),
    l("Raise k to 8. The total distance falls. Is the answer better?", "Naikkan k ke 8. Total jaraknya turun. Apakah jawabannya lebih baik?"),
    l("Choose the stretched groups. Why can k-means not follow them?", "Pilih kelompok memanjang. Mengapa k-means tidak bisa mengikutinya?")] },
  hierarchical: { type: "cluster", kind: "hierarchical", scene: "blobs", label: l("Stop at this many groups", "Berhenti di jumlah kelompok ini"), values: [2, 3, 4, 5, 6, 8, 12], start: 3, tries: [
    l("Use Nearest pair on the moons with strays. What do the strays do to it?", "Pakai Pasangan terdekat pada bulan sabit dengan titik nyasar. Apa akibat titik nyasar?"),
    l("Compare all four rules on the stretched groups.", "Bandingkan keempat aturan pada kelompok memanjang.")] },
  dbscan: { type: "cluster", kind: "dbscan", scene: "moons", label: l("Reach (eps)", "Jangkauan (eps)"), values: [0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3], start: 0.06, tries: [
    l("Find the reach where both moons come out whole. What happens just above it?", "Cari jangkauan saat kedua bulan utuh. Apa yang terjadi sedikit di atasnya?"),
    l("Choose different densities. Can one reach suit the tight and the loose group?", "Pilih kepadatan berbeda. Bisakah satu jangkauan cocok untuk kelompok rapat dan longgar?")] },
  hdbscan: { type: "cluster", kind: "hdbscan", scene: "densities", label: l("Smallest group", "Kelompok terkecil"), values: [3, 5, 8, 12, 16, 20, 30, 40], start: 12, tries: [
    l("Lower the smallest group to 3. Where do the extra groups come from?", "Turunkan kelompok terkecil ke 3. Dari mana kelompok tambahannya?"),
    l("Compare the number of points left out with DBSCAN on the same points.", "Bandingkan jumlah titik yang ditinggalkan dengan DBSCAN di titik yang sama.")] },
  gmm: { type: "cluster", kind: "gmm", scene: "stretched", label: l("Number of groups", "Jumlah kelompok"), values: [1, 2, 3, 4, 5, 6], start: 3, tries: [
    l("Switch the shape to only circles. Which rows change group?", "Ganti bentuknya ke lingkaran saja. Baris mana yang pindah kelompok?"),
    l("Use six groups on three clouds. How many points is it unsure about now?", "Pakai enam kelompok pada tiga awan. Berapa titik yang kini diragukannya?")] },
  "isolation-forest": { type: "cluster", kind: "isolation-forest", scene: "odd", label: l("Trees", "Pohon"), values: [1, 5, 10, 25, 50, 100, 200], start: 5, tries: [
    l("The ringed points sit next to a tight group. Does the forest find them odd?", "Titik yang dilingkari ada di dekat kelompok rapat. Apakah forest menganggapnya aneh?"),
    l("Switch to the moons. Why is it easier there?", "Ganti ke bulan sabit. Mengapa di sana lebih mudah?")] },
  lof: { type: "cluster", kind: "lof", scene: "odd", label: l("Neighbours", "Tetangga"), values: [3, 5, 8, 12, 20, 35, 60], start: 5, tries: [
    l("There are eight strays. What happens when the neighbours are fewer than that?", "Ada delapan titik nyasar. Apa yang terjadi kalau tetangganya lebih sedikit dari itu?"),
    l("Compare its score here with the isolation forest.", "Bandingkan skornya di sini dengan isolation forest.")] },
  pca: { type: "picture", method: "pca", tries: [l("How many numbers until you can read all four digits?", "Berapa angka sampai keempat digit terbaca?"), l("Look at the first building block. Which digits would use a lot of it?", "Lihat bagian penyusun pertama. Digit mana yang banyak memakainya?")] },
  svd: { type: "picture", method: "svd", tries: [l("Compare the first building block with PCA. SVD does not remove the average first, so what does it show?", "Bandingkan bagian pertama dengan PCA. SVD tidak membuang rata-rata dulu, jadi apa yang ditunjukkannya?"), l("By 16 numbers both methods have the same error. Why?", "Pada 16 angka, kedua metode punya kesalahan yang sama. Mengapa?")] },
  nmf: { type: "picture", method: "nmf", tries: [l("Is there any teal in the building blocks? Why not?", "Adakah warna toska di bagian penyusunnya? Mengapa tidak?"), l("Compare the error with PCA at 32 numbers. What did you pay for readable parts?", "Bandingkan kesalahannya dengan PCA pada 32 angka. Apa harga dari bagian yang mudah dibaca?")] },
  autoencoder: { type: "picture", method: "autoencoder", tries: [l("Compare the error at 2 numbers with PCA. Where does the advantage come from?", "Bandingkan kesalahannya pada 2 angka dengan PCA. Dari mana keunggulannya?"), l("At 32 numbers PCA has caught up. When is the network not worth it?", "Pada 32 angka PCA sudah menyusul. Kapan jaringannya tidak sepadan?")] },
  tsne: { type: "picture", method: "tsne", tries: [l("Set perplexity to 2. Would you believe those small groups?", "Atur perplexity ke 2. Apakah kamu percaya kelompok kecil itu?"), l("Compare the gaps between groups at 30 and 120. Do the distances mean anything?", "Bandingkan jarak antar kelompok pada 30 dan 120. Apakah jaraknya berarti?")] },
  mlp: { type: "map", kind: "mlp", key: "epochs", label: l("Epochs", "Epoch"), values: [5, 10, 20, 40, 80, 150, 300, 600], start: 40, fixed: { width: 16, rate: 0.01, decay: 0 }, noise: 0.34, choices: [{ key: "width", label: l("Units per layer", "Unit per lapisan"), options: [4, 16, 32].map(n) }, { key: "rate", label: rate, options: [0.001, 0.01, 0.1].map(n) }, { key: "decay", label: l("Weight decay", "Weight decay"), options: [0, 0.3, 2].map(n) }], tries: [
    l("Drag the epochs to 600. Where does cross-validation turn down while training keeps rising?", "Geser epoch ke 600. Di mana cross-validation mulai turun saat skor latih terus naik?"),
    l("Set the learning rate to 0.001. Is the network worse, or only not finished?", "Atur learning rate ke 0,001. Apakah jaringannya lebih buruk, atau hanya belum selesai?"),
    l("Raise the weight decay. What happens to the border?", "Naikkan weight decay. Apa yang terjadi pada batasnya?")] },
  tfidf: { type: "words", tries: [
    l("Look for \"the\" and \"horrible\". Both appear once. Why is one bar longer?", "Cari \"the\" dan \"horrible\". Keduanya muncul sekali. Mengapa salah satu batangnya lebih panjang?"),
    l("Misspell battery as batery. What happens to the similarity with words, and with three-letter pieces?", "Salah ketik battery menjadi batery. Apa yang terjadi pada kemiripan dengan kata, dan dengan potongan tiga huruf?"),
    l("Swap great and horrible. Does the model see any difference?", "Tukar great dan horrible. Apakah model melihat bedanya?")] },
  bert: { type: "mask", tries: [
    l("Hide \"not\". How did it know a negation belongs there?", "Sembunyikan \"not\". Dari mana ia tahu ada negasi di sana?"),
    l("Hide \"comfortable\" after \"is not\". Are the guesses positive or negative words?", "Sembunyikan \"comfortable\" setelah \"is not\". Tebakannya kata positif atau negatif?"),
    l("Which words does it never get wrong? What do those teach it about sentiment?", "Kata mana yang tidak pernah salah ditebak? Apa yang diajarkannya tentang sentimen?")] },
  cnn: { type: "filter", tries: [
    l("Use Upright edges on the square, then on the cross. Which sides light up?", "Pakai Tepi tegak pada persegi, lalu pada silang. Sisi mana yang menyala?"),
    l("Set all nine numbers to 0 except the middle. What does the filter do?", "Atur kesembilan angka ke 0 kecuali yang tengah. Apa yang dilakukan filternya?"),
    l("Look at the small picture. What is lost, and what survives the halving?", "Lihat gambar kecilnya. Apa yang hilang, dan apa yang bertahan setelah diperkecil?")] },
  yolo: { type: "boxes", tries: [
    l("Lower the overlap until each object has one box. How low can you go before the two close ones become one?", "Turunkan tumpang tindih sampai tiap objek punya satu kotak. Seberapa rendah sebelum dua objek yang berdekatan menjadi satu?"),
    l("Raise the confidence to 0.95. What is worse for your metric: a missed object or an extra box?", "Naikkan keyakinan ke 0,95. Mana yang lebih buruk untuk metrikmu: objek terlewat atau kotak berlebih?")] },
  "exponential-smoothing": { type: "forecast", method: "smoothing", label: l("alpha (how fast it forgets)", "alpha (seberapa cepat lupa)"), values: [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9], start: 0.3, tries: [
    l("Raise the noise to 8. Does the best alpha go up or down?", "Naikkan noise ke 8. Apakah alpha terbaik naik atau turun?"),
    l("Let the trend turn. Which alpha notices it in time?", "Buat trennya berbalik. Alpha mana yang menyadarinya tepat waktu?"),
    l("The forecast stays level while sales climb. What is this simple version missing?", "Ramalannya datar padahal penjualan naik. Apa yang kurang dari versi sederhana ini?")] },
  arima: { type: "forecast", method: "arima", label: l("Past days it uses (p)", "Hari lampau yang dipakai (p)"), values: [1, 2, 3, 5, 7, 8, 14, 21], start: 1, tries: [
    l("With p = 1 the forecast flattens out. At which p does the weekly pattern appear?", "Dengan p = 1 ramalannya mendatar. Pada p berapa pola mingguannya muncul?"),
    l("Go from 7 to 21 with noise at 8. Do more past days still help?", "Naikkan dari 7 ke 21 dengan noise 8. Apakah lebih banyak hari lampau tetap membantu?")] },
  prophet: { type: "forecast", method: "prophet", label: l("Places where the trend may bend", "Tempat tren boleh menekuk"), values: [0, 1, 2, 4, 8, 16], start: 0, tries: [
    l("Let the trend turn. How many bends does it need to see it?", "Buat trennya berbalik. Berapa tekukan yang dibutuhkan untuk melihatnya?"),
    l("Set 16 bends and draw new rows. How far can the end of the forecast swing?", "Pakai 16 tekukan dan ambil baris baru. Seberapa jauh ujung ramalannya bisa berayun?")] },
  "lag-features": { type: "forecast", method: "lags", label: l("Shortest lag, in days", "Lag terpendek, dalam hari"), values: [1, 2, 3, 7, 14, 21, 28], start: 1, tries: [
    l("Below 28 the model has to feed on its own forecasts. Compare 1 and 28 on several draws.", "Di bawah 28 model harus memakan ramalannya sendiri. Bandingkan 1 dan 28 di beberapa undian."),
    l("Let the trend turn. Why do all lags struggle now?", "Buat trennya berbalik. Mengapa semua lag kesulitan sekarang?")] },
  "matrix-factorisation": { type: "factors", tries: [
    l("Go from 1 number to 2. Which error falls, and why two?", "Naikkan dari 1 angka ke 2. Kesalahan mana yang turun, dan mengapa dua?"),
    l("Use 6 numbers and 400 passes. The error it sees is near zero. What about the hidden ratings?", "Pakai 6 angka dan 400 putaran. Kesalahan yang dilihatnya hampir nol. Bagaimana dengan nilai tersembunyi?")] },
  ranking: { type: "rank", tries: [
    l("Move item I from place 9 to place 6. Which scores change?", "Pindahkan barang I dari posisi 9 ke 6. Skor mana yang berubah?"),
    l("Which single move raises MAP the most?", "Satu gerakan mana yang paling menaikkan MAP?"),
    l("Put all three on top in any order. Does their order among themselves matter?", "Taruh ketiganya di atas dengan urutan apa pun. Apakah urutan di antara mereka berpengaruh?")] },
  "graph-networks": { type: "flow", tries: [
    l("Move the rounds up one by one. How many until most papers are reached?", "Naikkan putaran satu per satu. Berapa sampai sebagian besar makalah terjangkau?"),
    l("Lower the known papers to 3%. What suffers first?", "Turunkan makalah yang diketahui ke 3%. Apa yang memburuk lebih dulu?")] },
  "reinforcement-learning": { type: "maze", tries: [
    l("Set random moves to 0%. Does it still find the goal?", "Atur gerakan acak ke 0%. Apakah tujuannya tetap ditemukan?"),
    l("Raise random moves to 60%. The best path is good, so why are the points per game poor?", "Naikkan gerakan acak ke 60%. Jalur terbaiknya bagus, jadi mengapa poin per permainan buruk?"),
    l("How many games before the path is short? Compare that with the 1 example a labelled row gives.", "Berapa permainan sampai jalurnya pendek? Bandingkan dengan 1 contoh dari satu baris berlabel.")] },
  "missing-values": { type: "missing", tries: [
    l("Set the second slider to 0%. Does marking the gap still help?", "Atur slider kedua ke 0%. Apakah menandai celah masih membantu?"),
    l("Raise it to 90% and compare the median with and without the mark.", "Naikkan ke 90% dan bandingkan median dengan dan tanpa tanda."),
    l("Fill with zero. Why does that work better here than you would think?", "Isi dengan nol. Mengapa hasilnya lebih baik dari dugaanmu?")] },
  outliers: { type: "outlier", tries: [
    l("Go from 0 wrong cells to 1. How far does the line turn?", "Naikkan dari 0 sel salah ke 1. Seberapa jauh garisnya berputar?"),
    l("With 3 wrong cells, compare capping with dividing by ten.", "Dengan 3 sel salah, bandingkan membatasi dengan membagi sepuluh."),
    l("Is every wrong cell above the fence? Look at the count.", "Apakah semua sel salah di atas pagar? Lihat jumlahnya.")] },
  duplicates: { type: "copies", tries: [
    l("Set the copies to 0. Do the three lines meet?", "Atur salinan ke 0. Apakah ketiga garis bertemu?"),
    l("Move to 50. Which line rises although the model gets no better?", "Pindah ke 50. Garis mana yang naik walau modelnya tidak membaik?")] },
  scaling: { type: "ruler", tries: [
    l("With raw numbers, how much do the late payments count?", "Dengan angka mentah, seberapa besar bobot telat bayar?"),
    l("Choose lowest to highest, then add the rich customer. What happens to income?", "Pilih terendah ke tertinggi, lalu tambah pelanggan kaya. Apa yang terjadi pada penghasilan?"),
    l("Which ruler hardly notices the rich customer?", "Penggaris mana yang hampir tidak terpengaruh pelanggan kaya?")] },
  encoding: { type: "encoding", tries: [
    l("Look at Lombok in every encoding. Which one crashes on test day?", "Lihat Lombok di tiap encoding. Mana yang gagal di hari test?"),
    l("What would happen with counts if two cities had 420 customers?", "Apa yang terjadi pada jumlah kemunculan kalau dua kota punya 420 pelanggan?")] },
  "target-encoding": { type: "target", tries: [
    l("Start at 3 rows per shop. How large is the gap between the lines?", "Mulai dari 3 baris per toko. Seberapa besar jarak antar garis?"),
    l("Raise smoothing to 40. Does the gap close?", "Naikkan smoothing ke 40. Apakah jaraknya hilang?"),
    l("Now tick the box. Which of the two repairs is stronger?", "Sekarang centang kotaknya. Perbaikan mana yang lebih kuat?")] },
  "group-statistics": { type: "people", tries: [
    l("Find a calm patient whose rate is above a trembling one.", "Cari pasien tenang yang detaknya di atas pasien yang tremor."),
    l("Tick the box and watch the two colours separate.", "Centang kotaknya dan lihat kedua warna memisah."),
    l("Set the difference to 0. Is the step still worth it?", "Atur perbedaannya ke 0. Apakah langkah ini masih berguna?")] },
  dates: { type: "clock", tries: [
    l("Why can one number only give a straight line?", "Mengapa satu angka hanya bisa memberi garis lurus?"),
    l("One circle closes the gap at midnight. What does it still miss?", "Satu lingkaran menutup celah tengah malam. Apa yang masih terlewat?"),
    l("Compare three circles with 24 columns. Which would you choose with little data?", "Bandingkan tiga lingkaran dengan 24 kolom. Mana yang kamu pilih kalau datanya sedikit?")] },
  "feature-selection": { type: "luck", tries: [
    l("Go to 1,000 columns. How good does pure noise look?", "Pindah ke 1.000 kolom. Seberapa bagus noise murni terlihat?"),
    l("Why does the second line stay near 0.5?", "Mengapa garis kedua tetap di sekitar 0,5?")] },
  "class-imbalance": { type: "alarm", tries: [
    l("At 0.50 and weight 1, how many frauds are missed?", "Pada 0,50 dan bobot 1, berapa penipuan yang terlewat?"),
    l("Find the threshold with the best F1. Is it 0.50?", "Cari ambang dengan F1 terbaik. Apakah 0,50?"),
    l("Set the weight to 49. Average precision stays the same. What breaks instead?", "Atur bobot ke 49. Average precision tetap sama. Lalu apa yang rusak?")] },
  augmentation: { type: "digit", tries: [
    l("Move the 3 by one pixel, then by three. When does the label stop being right?", "Geser angka 3 satu piksel, lalu tiga. Kapan labelnya tidak benar lagi?"),
    l("Mirror 0, 8 and 3. For which digits is a mirror safe?", "Cerminkan 0, 8, dan 3. Untuk angka mana cermin itu aman?"),
    l("Turn the 6 upside down. What did you just make?", "Putar angka 6 terbalik. Apa yang baru saja kamu buat?")] },
  spectrograms: { type: "sound", tries: [
    l("Two tones: which window is the first to show two lines?", "Dua nada: jendela mana yang pertama menampilkan dua garis?"),
    l("Two clicks: which window still keeps them apart?", "Dua klik: jendela mana yang masih memisahkannya?"),
    l("Take the log with noise at 8. Is the call easier or harder to see?", "Ambil log dengan noise 8. Apakah suaranya lebih mudah atau lebih sulit dilihat?")] },
  "k-fold": { type: "folds", tries: [
    l("Set 10 folds. How much of the data trains each model now?", "Atur 10 fold. Seberapa besar data yang melatih tiap model sekarang?"),
    l("With 50 rows, compare the spread of the teal and the purple dots.", "Dengan 50 baris, bandingkan sebaran titik toska dan ungu."),
    l("Move to 300 rows. Which row of dots shrinks most?", "Pindah ke 300 baris. Deretan titik mana yang paling menyempit?")] },
  "group-folds": { type: "strangers", tries: [
    l("Set recognisable to 0. Why do the lines come close?", "Atur mudah dikenali ke 0. Mengapa garisnya berdekatan?"),
    l("Move to 4. Which split agrees with the new patients?", "Pindah ke 4. Pembagian mana yang cocok dengan pasien baru?"),
    l("Switch the picture of the folds. How many patients does each fold share with training?", "Ganti gambar fold-nya. Berapa pasien yang ada di fold sekaligus di data latih?")] },
  "time-splits": { type: "time", tries: [
    l("With random days, find a purple day. How far away is its nearest teal day?", "Dengan hari acak, cari hari ungu. Seberapa jauh hari toska terdekatnya?"),
    l("Set the wandering to 0. Which test is wrong now?", "Atur pergeseran ke 0. Ujian mana yang salah sekarang?"),
    l("At 6 per day, compare all three errors.", "Pada 6 per hari, bandingkan ketiga kesalahannya.")] },
  "nested-validation": { type: "tries", tries: [
    l("Go from 10 to 300 settings. What improves, the model or its score?", "Naikkan dari 10 ke 300 setelan. Apa yang membaik, modelnya atau skornya?"),
    l("How many trainings would a nested check need at 300?", "Berapa latihan yang dibutuhkan pemeriksaan bersarang pada 300?")] },
  "adversarial-validation": { type: "files", tries: [
    l("How far must the file move before the AUC passes 0.7?", "Seberapa jauh filenya harus bergeser sampai AUC melewati 0,7?"),
    l("Turn on the weights at 1.0. Do the purple bars follow the teal ones?", "Nyalakan bobot pada 1,0. Apakah batang ungu mengikuti yang toska?"),
    l("At 2.0, which test customers can no weight bring back?", "Pada 2,0, pelanggan test mana yang tidak bisa digantikan bobot apa pun?")] },
  leakage: { type: "leak", tries: [
    l("Switch on one mistake at a time. Which one hardly matters?", "Nyalakan satu kesalahan per kali. Mana yang hampir tidak berpengaruh?"),
    l("Which one lifts the promise and lowers the real score as well?", "Mana yang menaikkan janji sekaligus menurunkan skor sebenarnya?"),
    l("Turn all four on. Would you have noticed from the local score alone?", "Nyalakan keempatnya. Apakah kamu akan menyadarinya hanya dari skor lokal?")] },
  leaderboard: { type: "board", tries: [
    l("At 100 rows, run five competitions. Where does the public leader end?", "Pada 100 baris, jalankan lima kompetisi. Di mana pemimpin publik berakhir?"),
    l("How many rows until most of the top ten stays?", "Berapa baris sampai sebagian besar sepuluh besar bertahan?")] },
  "text-cleanup": { type: "cleaning", tries: [
    l("Turn the steps off one by one. Which one changes the most words?", "Matikan langkahnya satu per satu. Mana yang mengubah paling banyak kata?"),
    l("Remove the stop words. Does the sentence still say the same thing?", "Buang stop words. Apakah kalimatnya masih berarti sama?")] },
  "typos-and-slang": { type: "slang", tries: [
    l("Type a city or a brand with one wrong letter. Is it repaired or broken?", "Ketik nama kota atau merek dengan satu huruf salah. Diperbaiki atau dirusak?"),
    l("Write a word the way your friends do. Is it on the list?", "Tulis kata seperti temanmu menulisnya. Apakah ada di daftar?")] },
  truncation: { type: "cut", tries: [
    l("Keep the start only. Is the verdict still there?", "Simpan awalnya saja. Apakah kesimpulannya masih ada?"),
    l("Keep both ends and move the share. When do you lose the first complaint?", "Simpan kedua ujung dan geser porsinya. Kapan keluhan pertama hilang?"),
    l("Use windows. How many times does the model have to run?", "Pakai jendela. Berapa kali modelnya harus dijalankan?")] },
};
