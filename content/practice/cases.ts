import type { Lang, Localized } from "@/lib/i18n";
import type { MetricName } from "@/lib/score";
import scripts from "@/research/cases/scripts.json";
import solutions from "@/research/cases/solutions.json";

export type Case = {
  slug: string;
  name: Localized;
  story: Localized;
  task: Localized;
  metric: MetricName;
  metricNote: Localized;
  id: string;
  target: string;
  /** When there is no train and test file. */
  files?: string[];
  /** What the local score is, when it is not a score on held-out rows. */
  local?: Localized;
  /** How to split, and why. */
  split: Localized;
  columns: Record<string, Localized>;
  look: { title: Localized; text: Localized; action: Localized }[];
  /** Same order as the recorded results in research/cases/solutions.json. */
  steps: { key: string; title: Localized; text: Localized }[];
  start: Localized[];
  similar: string[];
  lessons: string[];
};

export const dataFiles = (c: Case) => [...(c.files ?? ["train.csv", "test.csv"]), "sample_submission.csv"];
type Step = { key: string; cv: number | null; public: number; private: number };
export const recorded = solutions as Record<string, Step[]>;
export const scriptScores = scripts as Record<string, Record<"baseline" | "solution", { public: number; private: number }>>;
const l = (en: string, id: string): Localized => ({ en, id });
const at = (slug: string, key: string, board: "cv" | "public" | "private", lang: Lang = "en") => {
  const value = recorded[slug].find((s) => s.key === key)![board]!.toFixed(3);
  return lang === "id" ? value.replace(".", ",") : value;
};
const both = (en: (v: typeof at) => string, id: (v: typeof at) => string): Localized => l(en(at), id((a, b, c) => at(a, b, c, "id")));

export const cases: Case[] = [
  {
    slug: "churn",
    name: l("Customer churn", "Pelanggan yang berhenti"),
    story: l("A streaming service wants to call customers before they cancel. You get 6,000 past customers and must rank 3,000 new ones by risk.", "Sebuah layanan streaming ingin menghubungi pelanggan sebelum mereka berhenti. Kamu mendapat 6.000 pelanggan lama dan harus mengurutkan 3.000 pelanggan baru menurut risikonya."),
    task: l("Predict the probability that churned is 1", "Prediksi peluang churned bernilai 1"),
    metric: "auc",
    metricNote: l("Only the order of your predictions counts. 0.5 is guessing, 1 is a perfect order.", "Hanya urutan prediksimu yang dihitung. 0,5 berarti menebak, 1 berarti urutan sempurna."),
    id: "id", target: "churned",
    split: l("Stratified 5-fold. Every row is a different customer and the test rows were picked at random, so random folds copy the real test.", "Stratified 5-fold. Tiap baris adalah pelanggan berbeda dan baris uji dipilih acak, jadi fold acak meniru ujian sebenarnya."),
    columns: {
      tenure_months: l("Months as a customer", "Lama berlangganan dalam bulan"), plan: l("Type of plan", "Jenis paket"), payment: l("How they pay", "Cara membayar"), city: l("City code, 45 values", "Kode kota, 45 nilai"), monthly_fee: l("Monthly price", "Harga per bulan"),
      support_calls: l("Calls to support", "Telepon ke layanan bantuan"), days_since_login: l("Days since the last login", "Hari sejak login terakhir"), discount_pct: l("Current discount in percent", "Diskon saat ini dalam persen"), hours_watched: l("Hours watched last month", "Jam menonton bulan lalu"), age: l("Age, sometimes missing", "Usia, kadang kosong"),
    },
    look: [
      { title: l("Train and test look alike", "Train dan test mirip"), text: l("A model asked to tell training rows from test rows scores 0.51 AUC, close to a coin flip.", "Model yang diminta membedakan baris latih dan baris uji mendapat AUC 0,51, hampir seperti melempar koin."), action: l("Trust your own folds more than the public score, which uses only about 900 rows.", "Percayai fold-mu sendiri lebih dari skor publik, yang hanya memakai sekitar 900 baris.") },
      { title: l("Support calls matter for new customers", "Telepon bantuan penting untuk pelanggan baru"), text: l("Calls raise the risk, but long-standing customers call and stay.", "Telepon menaikkan risiko, tapi pelanggan lama tetap bertahan walau menelepon."), action: l("Build a column that counts calls only while the customer is new.", "Buat kolom yang menghitung telepon hanya selama pelanggan masih baru.") },
    ],
    steps: [
      { key: "constant", title: l("One number for everyone", "Satu angka untuk semua"), text: l("Proves the file format works and shows the floor.", "Membuktikan format file benar dan menunjukkan batas bawah.") },
      { key: "linear", title: l("Logistic regression", "Regresi logistik"), text: l("Fill gaps with the median, mark them, scale, one-hot the text columns.", "Isi sel kosong dengan median, beri tanda, samakan skala, one-hot kolom teks.") },
      { key: "lightgbm", title: l("LightGBM on the same columns", "LightGBM di kolom yang sama"), text: both((v) => `Barely ahead in your folds, ${v("churn", "lightgbm", "cv")} against ${v("churn", "linear", "cv")}. The signal is mostly straight lines, so trees gain little.`, (v) => `Nyaris tidak lebih baik di fold, ${v("churn", "lightgbm", "cv")} dibanding ${v("churn", "linear", "cv")}. Polanya sebagian besar garis lurus, jadi pohon tidak banyak menambah.`) },
      { key: "features", title: l("Three new columns", "Tiga kolom baru"), text: l("Calls while new, price per hour watched, and a large discount after ten months. The linear model gains more from these than from any new model.", "Telepon saat masih baru, harga per jam menonton, dan diskon besar setelah sepuluh bulan. Model linear naik lebih banyak dari ini daripada dari model baru mana pun.") },
      { key: "catboost", title: l("CatBoost with the new columns", "CatBoost dengan kolom baru"), text: l("Weaker than the linear model here, but it makes different mistakes.", "Di sini lebih lemah dari model linear, tapi kesalahannya berbeda.") },
      { key: "blend", title: l("Average the ranks of both", "Rata-ratakan peringkat keduanya"), text: l("The gain is tiny and the private score did not improve. Say so in your notes and keep the simpler model as your safe submission.", "Kenaikannya sangat kecil dan skor privat tidak membaik. Catat itu dan simpan model yang lebih sederhana sebagai submission aman.") },
    ],
    start: [l("Fit a logistic regression first. On small tables with simple patterns it can win.", "Mulai dari regresi logistik. Di tabel kecil dengan pola sederhana ia bisa menang."), l("Look for effects that exist only in one group, and build a column for each.", "Cari pengaruh yang hanya ada di satu kelompok, lalu buat kolom untuk masing-masing."), l("Blend a linear model with a boosted one, and check that the gain is larger than the spread between folds.", "Campur model linear dengan boosting, dan pastikan kenaikannya lebih besar dari sebaran antar fold.")],
    similar: ["118", "245", "678"], lessons: ["logistic-regression", "catboost", "blending"],
  },
  {
    slug: "prices",
    name: l("House prices", "Harga rumah"),
    story: l("An agency wants a fair price for each listing. Agents typed the numbers by hand, so a few of them are wrong.", "Sebuah agen properti ingin harga wajar untuk tiap iklan. Agen mengetik angkanya sendiri, jadi beberapa salah."),
    task: l("Predict price", "Prediksi price"),
    metric: "rmsle",
    metricNote: l("The error of the logs, so being 10% off costs the same on a cheap and an expensive house. Lower is better.", "Kesalahan pada log, jadi meleset 10% sama mahalnya untuk rumah murah dan mahal. Makin rendah makin baik."),
    id: "id", target: "price",
    split: l("Shuffled 5-fold. Years and districts are mixed in both files, so nothing is hidden from you at test time.", "5-fold yang diacak. Tahun dan distrik tercampur di kedua file, jadi tidak ada yang disembunyikan saat ujian."),
    columns: {
      area_m2: l("Floor area, typed by hand", "Luas lantai, diketik manual"), rooms: l("Number of rooms", "Jumlah ruangan"), building_age: l("Age of the building in years", "Usia bangunan dalam tahun"), condition: l("Condition, from poor to excellent", "Kondisi, dari poor sampai excellent"), district: l("District code, 32 values", "Kode distrik, 32 nilai"), km_to_centre: l("Distance to the centre", "Jarak ke pusat kota"),
      garage: l("1 when there is a garage", "1 kalau ada garasi"), floor: l("Floor number", "Lantai ke berapa"), year_sold: l("Year of the sale", "Tahun terjual"), energy_score: l("Energy score, a quarter missing", "Skor energi, seperempatnya kosong"),
    },
    look: [
      { title: l("The price has a long tail", "Harga punya ekor panjang"), text: l("Most houses are cheap and a few are very expensive. After a log the shape is close to a bell.", "Sebagian besar rumah murah dan beberapa sangat mahal. Setelah di-log bentuknya mirip lonceng."), action: l("Train on log1p(price) and undo it with expm1. This is also exactly what the metric measures.", "Latih pada log1p(price) lalu kembalikan dengan expm1. Itu juga persis yang diukur metriknya.") },
      { title: l("Some areas are impossible", "Beberapa luas tidak masuk akal"), text: l("The largest area is 2,027 square metres. About 1% of homes have more than 100 square metres per room.", "Luas terbesar 2.027 meter persegi. Sekitar 1% rumah punya lebih dari 100 meter persegi per ruangan."), action: l("Compare two columns that should agree. Here area divided by rooms exposes an extra zero.", "Bandingkan dua kolom yang seharusnya sejalan. Di sini luas dibagi jumlah ruangan membongkar angka nol yang berlebih.") },
    ],
    steps: [
      { key: "constant", title: l("The median price", "Harga median"), text: l("The floor every model must beat.", "Batas bawah yang harus dikalahkan semua model.") },
      { key: "linear", title: l("Ridge on the raw price", "Ridge pada harga mentah"), text: both((v) => `Worse than the median, ${v("prices", "linear", "cv")}. A straight line predicts some prices near or below zero, and the log punishes that hard.`, (v) => `Lebih buruk dari median, ${v("prices", "linear", "cv")}. Garis lurus memprediksi beberapa harga mendekati atau di bawah nol, dan log menghukumnya berat.`) },
      { key: "log-target", title: l("Train on the log of the price", "Latih pada log harga"), text: l("One line of code and the largest gain in this case.", "Satu baris kode dan kenaikan terbesar di kasus ini.") },
      { key: "fix-area", title: l("Repair the extra zeros, add log area", "Perbaiki nol berlebih, tambah log luas"), text: both((v) => `The error falls from ${v("prices", "log-target", "cv")} to ${v("prices", "fix-area", "cv")}. One percent of bad rows was bending the whole line.`, (v) => `Kesalahan turun dari ${v("prices", "log-target", "cv")} ke ${v("prices", "fix-area", "cv")}. Satu persen baris rusak membengkokkan seluruh garis.`) },
      { key: "lightgbm", title: l("LightGBM on the cleaned data", "LightGBM di data bersih"), text: l("Slightly better, and it needs no help with curves.", "Sedikit lebih baik, dan tidak butuh bantuan untuk pola melengkung.") },
      { key: "blend", title: l("Ridge, LightGBM and CatBoost together", "Ridge, LightGBM, dan CatBoost bersama"), text: l("35% ridge and the rest shared by the boosted models. All three scores improve together, which makes this gain believable.", "35% ridge dan sisanya dibagi dua model boosting. Ketiga skor membaik bersamaan, jadi kenaikan ini bisa dipercaya.") },
    ],
    start: [l("Draw the target. If it has a long tail and the metric uses logs or percentages, train on the log.", "Gambar targetnya. Kalau ekornya panjang dan metriknya memakai log atau persen, latih pada log."), l("Hunt for impossible values by dividing columns that belong together.", "Cari nilai mustahil dengan membagi kolom yang saling terkait."), l("Fix a mistake only when you can say how it happened. Otherwise leave it and let the trees cope.", "Perbaiki kesalahan hanya kalau kamu bisa menjelaskan asalnya. Kalau tidak, biarkan dan serahkan ke model pohon.")],
    similar: ["624", "527", "229"], lessons: ["linear-regression", "ridge", "lightgbm"],
  },
  {
    slug: "loan",
    name: l("Loan default", "Gagal bayar pinjaman"),
    story: l("A lender wants to know who will not pay back, at the moment they apply. One column in the file could not have existed at that moment.", "Pemberi pinjaman ingin tahu siapa yang tidak akan membayar, pada saat mereka mengajukan. Satu kolom di file ini tidak mungkin sudah ada pada saat itu."),
    task: l("Predict the probability that defaulted is 1", "Prediksi peluang defaulted bernilai 1"),
    metric: "auc",
    metricNote: l("Only the order of your predictions counts. If you score above 0.95 locally, be suspicious before you are happy.", "Hanya urutan prediksimu yang dihitung. Kalau skor lokalmu di atas 0,95, curigai dulu sebelum senang."),
    id: "id", target: "defaulted",
    split: l("Stratified 5-fold works, but it cannot see the leak, because the leak is in every fold. Compare train with test as well.", "Stratified 5-fold cocok, tapi tidak bisa melihat kebocoran, karena kebocorannya ada di semua fold. Bandingkan juga train dengan test."),
    columns: {
      income: l("Monthly income, often missing", "Penghasilan bulanan, sering kosong"), loan_amount: l("Amount borrowed", "Jumlah pinjaman"), term_months: l("Months to repay", "Lama cicilan dalam bulan"), credit_score: l("Credit score", "Skor kredit"), card_utilisation: l("Share of the card limit in use", "Porsi limit kartu yang terpakai"), late_payments_2y: l("Late payments in two years", "Pembayaran telat dalam dua tahun"),
      years_employed: l("Years in the current job", "Lama bekerja dalam tahun"), job_type: l("Type of job", "Jenis pekerjaan"), collection_calls: l("Calls from the collections team", "Telepon dari tim penagihan"),
    },
    look: [
      { title: l("One column gives train and test away", "Satu kolom membedakan train dan test"), text: l("A model can tell training rows from test rows with 0.64 AUC, and it leans on collection_calls. In train 30% of people were called, in test 12%.", "Model bisa membedakan baris latih dan uji dengan AUC 0,64, dan ia bersandar pada collection_calls. Di train 30% orang ditelepon, di test 12%."), action: l("Ask when each column was written down. People are called because they defaulted, so drop it.", "Tanyakan kapan tiap kolom dicatat. Orang ditelepon karena gagal bayar, jadi buang kolom itu.") },
      { title: l("A missing income is information", "Penghasilan kosong adalah informasi"), text: l("People who left income empty defaulted 40% of the time, the others 19%.", "Orang yang mengosongkan penghasilan gagal bayar 40%, yang lain 19%."), action: l("Never delete these rows. Add a column that says the value was missing.", "Jangan hapus baris ini. Tambah kolom yang menandai bahwa nilainya kosong.") },
    ],
    steps: [
      { key: "constant", title: l("One number for everyone", "Satu angka untuk semua"), text: l("The floor.", "Batas bawah.") },
      { key: "leaky", title: l("LightGBM on every column", "LightGBM di semua kolom"), text: both((v) => `Your folds say ${v("loan", "leaky", "cv")} and the leaderboard says ${v("loan", "leaky", "public")}. That gap is the lesson of this case.`, (v) => `Fold-mu bilang ${v("loan", "leaky", "cv")} dan leaderboard bilang ${v("loan", "leaky", "public")}. Jarak itulah pelajaran kasus ini.`) },
      { key: "no-leak", title: l("Drop collection_calls", "Buang collection_calls"), text: both((v) => `The local score falls to ${v("loan", "no-leak", "cv")} and the private score rises to ${v("loan", "no-leak", "private")}. Now the two agree.`, (v) => `Skor lokal turun ke ${v("loan", "no-leak", "cv")} dan skor privat naik ke ${v("loan", "no-leak", "private")}. Sekarang keduanya sejalan.`) },
      { key: "features", title: l("Payment compared with income", "Cicilan dibanding penghasilan"), text: l("Monthly payment, its share of income and the number of empty cells. A small local gain that did not reach the private score.", "Cicilan bulanan, porsinya dari penghasilan, dan jumlah sel kosong. Naik sedikit di lokal tapi tidak sampai ke skor privat.") },
      { key: "blend", title: l("LightGBM, CatBoost and logistic regression", "LightGBM, CatBoost, dan regresi logistik"), text: l("Averaging ranks adds a little on all three scores.", "Merata-ratakan peringkat menambah sedikit di ketiga skor.") },
    ],
    start: [l("Before modelling, train a model to tell train from test and read which column it uses.", "Sebelum membuat model, latih model untuk membedakan train dan test, lalu lihat kolom yang dipakainya."), l("For each strong column, ask if you would know it on the day of the prediction.", "Untuk tiap kolom yang kuat, tanyakan apakah kamu sudah tahu nilainya pada hari prediksi."), l("Build ratios: payment to income, debt to limit. The Home Credit winner gained most from credit ratios.", "Buat rasio: cicilan terhadap penghasilan, utang terhadap limit. Juara Home Credit naik paling banyak dari rasio kredit.")],
    similar: ["280", "608", "627"], lessons: ["decision-tree", "lightgbm", "random-forest"],
  },
  {
    slug: "fraud",
    name: l("Card fraud", "Penipuan kartu"),
    story: l("Out of a thousand payments, about nine are fraud. You train on six weeks and are tested on the weeks after.", "Dari seribu pembayaran, sekitar sembilan adalah penipuan. Kamu berlatih di enam minggu dan diuji di minggu-minggu sesudahnya."),
    task: l("Predict the probability that is_fraud is 1", "Prediksi peluang is_fraud bernilai 1"),
    metric: "ap",
    metricNote: l("Average precision rewards putting real fraud at the top of the list. Guessing scores about 0.009, not 0.5.", "Average precision memberi nilai kalau penipuan asli ada di puncak daftar. Menebak mendapat sekitar 0,009, bukan 0,5."),
    id: "id", target: "is_fraud",
    split: l("Split by time. Train on the past and score the weeks after, several times. Random folds would mix future payments into the past.", "Bagi menurut waktu. Latih di masa lalu dan nilai minggu sesudahnya, beberapa kali. Fold acak akan mencampur pembayaran masa depan ke masa lalu."),
    columns: { minute: l("Minutes since the start", "Menit sejak awal"), card: l("Card code", "Kode kartu"), category: l("Type of shop", "Jenis toko"), amount: l("Amount paid", "Jumlah bayar"), country: l("Country code", "Kode negara") },
    look: [
      { title: l("Test starts where train ends", "Test mulai di akhir train"), text: l("The minute column separates the two files perfectly. That is a split in time, not an error.", "Kolom minute memisahkan kedua file dengan sempurna. Itu pembagian waktu, bukan kesalahan."), action: l("Never use minute as a feature. Use it to order the rows and build your folds.", "Jangan pakai minute sebagai fitur. Pakai untuk mengurutkan baris dan membuat fold.") },
      { title: l("One payment says almost nothing", "Satu pembayaran hampir tidak berarti"), text: l("Amount, shop and country barely separate fraud from normal. What stands out is a burst of payments on one card.", "Jumlah, toko, dan negara hampir tidak membedakan penipuan. Yang menonjol adalah rentetan pembayaran di satu kartu."), action: l("Describe each payment by its card's past: minutes since the last one, payments in the last hour, amount against its average.", "Gambarkan tiap pembayaran lewat riwayat kartunya: menit sejak yang terakhir, jumlah dalam satu jam, nilai dibanding rata-ratanya.") },
    ],
    steps: [
      { key: "constant", title: l("One number for everyone", "Satu angka untuk semua"), text: l("Average precision equals the share of fraud.", "Average precision sama dengan porsi penipuan.") },
      { key: "linear", title: l("Logistic regression on each payment", "Regresi logistik per pembayaran"), text: l("Seven times better than guessing and still useless in practice.", "Tujuh kali lebih baik dari menebak dan tetap tidak berguna.") },
      { key: "lightgbm", title: l("LightGBM on the same columns", "LightGBM di kolom yang sama"), text: l("No better in your folds. The model is not the problem, the columns are.", "Tidak lebih baik di fold. Masalahnya bukan model, tapi kolomnya.") },
      { key: "card-history", title: l("Add the history of the card", "Tambah riwayat kartu"), text: both((v) => `From ${v("fraud", "lightgbm", "cv")} to ${v("fraud", "card-history", "cv")} with the same model. The IEEE fraud winner found the same thing: look at the client, not the payment.`, (v) => `Dari ${v("fraud", "lightgbm", "cv")} ke ${v("fraud", "card-history", "cv")} dengan model yang sama. Juara IEEE fraud menemukan hal serupa: lihat nasabahnya, bukan pembayarannya.`) },
      { key: "full-data", title: l("Train on all weeks, average five seeds", "Latih di semua minggu, rata-ratakan lima seed"), text: l("The last weeks look most like the test, so do not leave them out of the final model. It has no local score, because no rows are left to check it on.", "Minggu terakhir paling mirip dengan test, jadi jangan tinggalkan dari model akhir. Tidak ada skor lokal, karena tidak ada baris tersisa untuk mengujinya.") },
    ],
    start: [l("Check the share of positives and the metric. With average precision, small groups at the top decide everything.", "Periksa porsi kelas positif dan metriknya. Dengan average precision, kelompok kecil di puncak menentukan segalanya."), l("Find the thing that repeats, a card, a user or a device, and build its history.", "Cari sesuatu yang berulang, kartu, pengguna, atau perangkat, lalu buat riwayatnya."), l("Use only the past in every feature, or your local score will lie.", "Pakai hanya masa lalu di tiap fitur, atau skor lokalmu akan berbohong.")],
    similar: ["343", "267"], lessons: ["lightgbm", "gradient-boosting", "bagging"],
  },
  {
    slug: "segments",
    name: l("Customer segments", "Segmen pelanggan"),
    story: l("A supermarket chain wants to group 3,000 customers so it can talk to each group differently. Nobody has labelled them. The site knows the true groups and will score yours.", "Sebuah jaringan supermarket ingin mengelompokkan 3.000 pelanggan agar bisa menyapa tiap kelompok dengan cara berbeda. Tidak ada yang memberi label. Situs ini tahu kelompok aslinya dan akan menilai kelompokmu."),
    task: l("Give every customer a segment number", "Beri tiap pelanggan nomor segmen"),
    metric: "ari",
    metricNote: l("Counts pairs of customers you put together or apart correctly. 1 is perfect, 0 is random. The numbers you give the groups do not matter.", "Menghitung pasangan pelanggan yang dengan benar kamu satukan atau pisahkan. 1 berarti sempurna, 0 berarti acak. Nomor kelompoknya tidak berpengaruh."),
    id: "customer", target: "segment", files: ["customers.csv"], local: l("Stability", "Kestabilan"),
    split: l("There is nothing to hold out. Fit on two random halves instead and check that both put the customers in the same groups.", "Tidak ada label untuk disisihkan. Sebagai gantinya, latih di dua paruh acak dan periksa apakah keduanya membuat kelompok yang sama."),
    columns: {
      visits_per_month: l("Visits per month", "Kunjungan per bulan"), average_basket: l("Average spend per visit", "Rata-rata belanja per kunjungan"), promo_share: l("Share bought on promotion", "Porsi belanja saat promo"), night_share: l("Share of visits after nine in the evening", "Porsi kunjungan setelah jam sembilan malam"),
      days_since_visit: l("Days since the last visit", "Hari sejak kunjungan terakhir"), fresh_share: l("Share of fresh food", "Porsi makanan segar"), postcode: l("Postcode", "Kode pos"), app_version: l("Version of the app", "Versi aplikasi"),
    },
    look: [
      { title: l("Two columns are codes, not amounts", "Dua kolom adalah kode, bukan jumlah"), text: l("Postcode runs from 1010 to 9997 and every other column stays below 300. Distance would be almost entirely postcode.", "Kode pos berjalan dari 1010 sampai 9997, sedangkan kolom lain di bawah 300. Jaraknya akan hampir seluruhnya ditentukan kode pos."), action: l("Drop codes before you cluster, and scale everything that stays.", "Buang kode sebelum clustering, lalu samakan skala kolom yang tersisa.") },
      { title: l("Three columns have a long tail", "Tiga kolom punya ekor panjang"), text: l("Half the baskets are below 23 and the largest is 291. One big spender is far from everyone.", "Separuh belanjaan di bawah 23 dan yang terbesar 291. Satu pembelanja besar jadi jauh dari semua orang."), action: l("Take the log of visits, basket and days, so that twice as much counts the same everywhere.", "Ambil log dari kunjungan, belanja, dan hari, supaya dua kali lipat berarti sama di mana pun.") },
    ],
    steps: [
      { key: "raw", title: l("K-means on the raw file", "K-means di file mentah"), text: both((v) => `The two halves agree well, ${v("segments", "raw", "cv")}, and the result is worthless, ${v("segments", "raw", "private")}. It cut the postcodes into five ranges. Stable does not mean meaningful.`, (v) => `Kedua paruh sangat sejalan, ${v("segments", "raw", "cv")}, tapi hasilnya tidak berguna, ${v("segments", "raw", "private")}. Ia hanya memotong kode pos menjadi lima rentang. Stabil belum tentu bermakna.`) },
      { key: "scaled", title: l("Scale every column", "Samakan skala semua kolom"), text: l("One line, and almost all of the way there.", "Satu baris kode, dan hampir selesai.") },
      { key: "no-codes", title: l("Drop postcode and app version", "Buang kode pos dan versi aplikasi"), text: l("Nearly no change here, because two noisy columns out of eight are easy to outvote. With twenty of them it would hurt.", "Hampir tidak berubah, karena dua kolom noise dari delapan mudah dikalahkan. Dengan dua puluh kolom seperti itu, hasilnya akan rusak.") },
      { key: "logs", title: l("Take logs of the long tails", "Ambil log dari kolom berekor panjang"), text: both((v) => `The groups become round, which is the shape k-means looks for. ${v("segments", "no-codes", "private")} becomes ${v("segments", "logs", "private")}.`, (v) => `Kelompoknya menjadi bulat, bentuk yang dicari k-means. ${v("segments", "no-codes", "private")} menjadi ${v("segments", "logs", "private")}.`) },
      { key: "mixture", title: l("Gaussian mixture", "Gaussian mixture"), text: l("Groups may now differ in size and shape, and every customer gets a probability. A small gain on both parts.", "Sekarang ukuran dan bentuk kelompok boleh berbeda, dan tiap pelanggan mendapat peluang. Kenaikan kecil di kedua bagian.") },
    ],
    start: [l("Decide which columns should count as distance. This matters more than the algorithm.", "Tentukan kolom mana yang pantas dihitung sebagai jarak. Ini lebih penting dari algoritmanya."), l("Choose the number of groups with several signs. Here BIC and silhouette pointed at five and four, and stability allowed both.", "Pilih jumlah kelompok dengan beberapa petunjuk. Di sini BIC menunjuk lima, silhouette menunjuk empat, dan kestabilan membolehkan keduanya."), l("Describe every group in one plain sentence. If you cannot, you probably have too many.", "Gambarkan tiap kelompok dalam satu kalimat biasa. Kalau tidak bisa, mungkin kelompoknya terlalu banyak.")],
    similar: ["503", "149", "611"], lessons: ["k-means", "gmm", "hierarchical"],
  },
];

export const findCase = (slug: string) => cases.find((c) => c.slug === slug);

export type RealData = { slug: string; name: Localized; about: Localized; source: { title: string; url: string }; target: Localized };
/** Real tables that ship with scikit-learn. The site shows summaries of them. */
export const realData: RealData[] = [
  { slug: "cancer", name: l("Breast cancer", "Kanker payudara"), about: l("569 tumours measured from images of cells. The classes are easy to separate, so use it to test code, not to compare models.", "569 tumor yang diukur dari gambar sel. Kelasnya mudah dipisahkan, jadi pakai untuk menguji kode, bukan membandingkan model."), target: l("1 means malignant", "1 berarti ganas"), source: { title: "UCI: Breast Cancer Wisconsin (Diagnostic)", url: "https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic" } },
  { slug: "wine", name: l("Wine", "Anggur"), about: l("178 wines from three growers, described by chemistry. Columns have very different scales, which breaks KNN and SVM until you scale them.", "178 anggur dari tiga petani, digambarkan lewat kimianya. Skala kolomnya sangat berbeda, sehingga KNN dan SVM gagal sebelum disamakan."), target: l("Grower 0, 1 or 2", "Petani 0, 1, atau 2"), source: { title: "UCI: Wine", url: "https://archive.ics.uci.edu/dataset/109/wine" } },
  { slug: "diabetes", name: l("Diabetes progression", "Perkembangan diabetes"), about: l("442 patients and how far the disease moved in a year. Small and noisy, so simple models win.", "442 pasien dan seberapa jauh penyakitnya berkembang dalam setahun. Kecil dan penuh noise, jadi model sederhana menang."), target: l("Progression score after one year", "Skor perkembangan setelah satu tahun"), source: { title: "scikit-learn: diabetes dataset", url: "https://scikit-learn.org/stable/datasets/toy_dataset.html#diabetes-dataset" } },
];
