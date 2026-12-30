import type { Localized } from "@/lib/i18n";

export type RoadmapStep = {
  slug: string;
  title: Localized;
  learn: Localized;
  ready: Localized;
  /** Small tasks to tick off. Order matters: progress is stored by position, so only append. */
  tasks: Localized[];
  lessons?: string[];
  /** Slugs of practice competitions. */
  cases?: string[];
  /** Links to the experiment lab. */
  lab?: true;
  /** Other pages of this site. */
  pages?: string[];
  evidence?: { text: Localized; title: string; url: string };
};

const ML_CONTESTS = {
  title: "ML Contests 2025",
  url: "https://mlcontests.com/state-of-machine-learning-competitions-2025",
};
const PLAYBOOK = {
  title: "Kaggle Grandmasters Playbook",
  url: "https://developer.nvidia.com/blog/the-kaggle-grandmasters-playbook-7-battle-tested-modeling-techniques-for-tabular-data",
};

export const steps: RoadmapStep[] = [
  {
    slug: "foundations",
    title: { en: "Foundations", id: "Dasar" },
    learn: { en: "Python, pandas, reading a competition page and what a metric is.", id: "Python, pandas, cara membaca halaman kompetisi, dan arti metrik." },
    ready: { en: "load a table, summarise it and explain in one sentence what the competition scores", id: "membuka tabel, meringkasnya, dan menjelaskan dalam satu kalimat apa yang dinilai kompetisi" },
    tasks: [
      { en: "Load train and test, and list every column's type and missing share", id: "Buka train dan test, lalu catat tipe dan porsi kosong tiap kolom" },
      { en: "Draw the target and say if it is balanced or skewed", id: "Gambar target dan sebutkan apakah seimbang atau miring" },
      { en: "Compute the competition metric by hand on five rows", id: "Hitung metrik kompetisi secara manual pada lima baris" },
    ],
  },
  {
    slug: "first-submission",
    title: { en: "First submission", id: "Submission pertama" },
    learn: { en: "Simple cleaning, a linear or logistic baseline and a valid submission file.", id: "Pembersihan sederhana, baseline linear atau logistik, dan file submission yang valid." },
    ready: { en: "go from raw files to a scored submission without copying a notebook", id: "mengubah file mentah menjadi submission yang dinilai tanpa menyalin notebook" },
    tasks: [
      { en: "Submit a constant prediction, to learn the worst sensible score", id: "Kirim prediksi konstan untuk tahu skor terburuk yang masuk akal" },
      { en: "Submit a linear or logistic model", id: "Kirim model linear atau logistik" },
      { en: "Finish the KNN lesson and submit a scaled KNN", id: "Selesaikan materi KNN dan kirim KNN yang sudah di-scale" },
      { en: "Start a log: idea, local score, leaderboard score", id: "Mulai catatan: ide, skor lokal, skor leaderboard" },
    ],
    lessons: ["linear-regression", "logistic-regression", "ridge", "knn", "naive-bayes"],
    cases: ["churn"],
    evidence: {
      text: { en: "The playbook trains a linear, a boosted and a small neural model side by side early on, instead of polishing one.", id: "Playbook melatih model linear, boosting, dan neural kecil berdampingan sejak awal, bukan memoles satu model saja." },
      ...PLAYBOOK,
    },
  },
  {
    slug: "validation",
    title: { en: "Validation you can trust", id: "Validasi yang bisa dipercaya" },
    learn: { en: "Folds, leakage, and why your own score and the leaderboard disagree.", id: "Fold, kebocoran data, dan alasan skor lokal berbeda dari leaderboard." },
    ready: { en: "pick a split that matches how the test set was made and say why", id: "memilih pembagian data yang sesuai dengan cara test set dibuat dan menjelaskan alasannya" },
    tasks: [
      { en: "Write down how the test set differs from train: time, people, places", id: "Tulis beda test set dari train: waktu, orang, tempat" },
      { en: "Build folds that copy that difference", id: "Buat fold yang meniru perbedaan itu" },
      { en: "Train a model to tell train from test. A score far above 0.5 AUC means they differ", id: "Latih model untuk membedakan train dan test. AUC jauh di atas 0,5 berarti keduanya berbeda" },
      { en: "Compare local and leaderboard scores over five submissions", id: "Bandingkan skor lokal dan leaderboard di lima submission" },
    ],
    lessons: ["k-fold", "group-folds", "time-splits", "leakage", "leaderboard", "adversarial-validation", "nested-validation"],
    cases: ["loan", "tremor"],
    evidence: {
      text: { en: "Local validation you can trust is one of the two principles the playbook places before any modelling trick.", id: "Validasi lokal yang bisa dipercaya adalah satu dari dua prinsip yang diletakkan playbook sebelum trik pemodelan apa pun." },
      ...PLAYBOOK,
    },
  },
  {
    slug: "trees-and-boosting",
    title: { en: "Trees and boosting", id: "Pohon dan boosting" },
    learn: { en: "Decision tree, random forest, then LightGBM, XGBoost and CatBoost.", id: "Decision tree, random forest, lalu LightGBM, XGBoost, dan CatBoost." },
    ready: { en: "beat your linear baseline with a boosted model and early stopping", id: "mengalahkan baseline linear dengan model boosting dan early stopping" },
    tasks: [
      { en: "Train LightGBM with early stopping on your folds", id: "Latih LightGBM dengan early stopping di fold-mu" },
      { en: "Train XGBoost and CatBoost on the same folds", id: "Latih XGBoost dan CatBoost di fold yang sama" },
      { en: "Write down which rows each one gets wrong", id: "Catat baris mana yang salah di tiap model" },
    ],
    lessons: ["decision-tree", "random-forest", "extra-trees", "gradient-boosting", "lightgbm", "xgboost", "catboost"],
    cases: ["prices"],
    evidence: {
      text: { en: "Among 2025 winning solutions, 14 used XGBoost, 14 used LightGBM and 8 used CatBoost. Some winners tested all three and saw clear differences.", id: "Di antara solusi pemenang 2025, 14 memakai XGBoost, 14 LightGBM, dan 8 CatBoost. Beberapa pemenang menguji ketiganya dan melihat perbedaan nyata." },
      ...ML_CONTESTS,
    },
  },
  {
    slug: "features",
    title: { en: "Preprocessing and features", id: "Preprocessing dan fitur" },
    learn: { en: "Cleaning, encodings and new features, changed one at a time.", id: "Pembersihan, encoding, dan fitur baru, diubah satu per satu." },
    ready: { en: "show which three changes helped and which ones you threw away", id: "menunjukkan tiga perubahan yang membantu dan mana yang kamu buang" },
    tasks: [
      { en: "Combine pairs of category columns into new ones", id: "Gabungkan pasangan kolom kategori menjadi kolom baru" },
      { en: "Add group averages computed inside each fold", id: "Tambah rata-rata grup yang dihitung di dalam tiap fold" },
      { en: "Keep a feature only if it helps on most folds", id: "Simpan fitur hanya kalau membantu di sebagian besar fold" },
    ],
    lessons: ["missing-values", "encoding", "target-encoding", "group-statistics", "dates", "outliers", "duplicates", "scaling", "feature-selection", "class-imbalance", "lasso", "k-means", "pca", "svd", "lof"],
    cases: ["fraud"],
    evidence: {
      text: { en: "Creating many features, mostly combined categories, is credited for two first places on Kaggle.", id: "Membuat banyak fitur, terutama gabungan kategori, disebut sebagai kunci dua juara pertama di Kaggle." },
      ...PLAYBOOK,
    },
  },
  {
    slug: "track",
    title: { en: "Choose a track", id: "Pilih jalur" },
    learn: { en: "Tabular, text, images and audio, or time series.", id: "Tabular, teks, gambar dan audio, atau deret waktu." },
    ready: { en: "name the usual first model and usual split for your track", id: "menyebutkan model awal dan pembagian data yang umum di jalurmu" },
    tasks: [
      { en: "Read three winning write-ups in your track", id: "Baca tiga tulisan pemenang di jalurmu" },
      { en: "List the model, split and data each one used", id: "Catat model, pembagian data, dan data yang dipakai masing-masing" },
      { en: "Pick one past competition to practise on", id: "Pilih satu kompetisi lama untuk latihan" },
    ],
    lessons: ["tfidf", "cnn", "lag-features", "ranking", "graph-networks"],
    cases: ["reviews", "images", "sounds", "sales", "shop", "network"],
    evidence: {
      text: { en: "In text competitions, almost all 2025 winners used Qwen language models. Only one winning team used BERT-style encoders.", id: "Di kompetisi teks, hampir semua pemenang 2025 memakai model bahasa Qwen. Hanya satu tim pemenang memakai encoder gaya BERT." },
      ...ML_CONTESTS,
    },
  },
  {
    slug: "neural-networks",
    title: { en: "Neural networks", id: "Jaringan saraf" },
    learn: { en: "An MLP first, then the models your track uses, such as transformers for text.", id: "Mulai dari MLP, lalu model yang dipakai jalurmu, misalnya transformer untuk teks." },
    ready: { en: "train one, read its learning curve and stop it at the right epoch", id: "melatihnya, membaca kurva belajarnya, dan berhenti di epoch yang tepat" },
    tasks: [
      { en: "Make a network overfit 32 rows, to prove the code works", id: "Buat jaringan overfit pada 32 baris untuk membuktikan kodenya jalan" },
      { en: "Plot training and validation loss for every epoch", id: "Gambar loss latih dan validasi untuk tiap epoch" },
      { en: "Find the learning rate before anything else", id: "Cari learning rate sebelum setelan lain" },
    ],
    lessons: ["mlp", "embeddings", "tabm", "ft-transformer", "tabpfn", "rnn", "bert", "deberta", "resnet", "vit"],
    lab: true,
    evidence: {
      text: { en: "44 winning solutions in 2025 used PyTorch and one used TensorFlow, so learn PyTorch.", id: "44 solusi pemenang 2025 memakai PyTorch dan satu memakai TensorFlow, jadi pelajari PyTorch." },
      ...ML_CONTESTS,
    },
  },
  {
    slug: "tuning",
    title: { en: "Tuning and repeated runs", id: "Tuning dan pengulangan" },
    learn: { en: "Learning rate, epochs, seeds and folds, and telling a real gain from luck.", id: "Learning rate, epoch, seed, dan fold, serta membedakan kenaikan nyata dari keberuntungan." },
    ready: { en: "prove a change helps by comparing it across several seeds", id: "membuktikan sebuah perubahan membantu dengan membandingkannya di beberapa seed" },
    tasks: [
      { en: "Run one setup with five seeds and write down the spread", id: "Jalankan satu setelan dengan lima seed dan catat sebarannya" },
      { en: "Reject any gain smaller than that spread", id: "Tolak kenaikan yang lebih kecil dari sebaran itu" },
      { en: "Count your runs first: combinations × folds × seeds", id: "Hitung dulu jumlah run: kombinasi × fold × seed" },
      { en: "Retrain on all rows with the epochs or trees your folds chose", id: "Latih ulang di semua baris dengan epoch atau jumlah pohon pilihan fold-mu" },
    ],
    lab: true,
    evidence: {
      text: { en: "Averaging many seeds and retraining on all the data is one of the seven playbook techniques. One cited example averaged 100 XGBoost seeds.", id: "Merata-ratakan banyak seed dan melatih ulang di semua data adalah satu dari tujuh teknik playbook. Salah satu contohnya merata-ratakan 100 seed XGBoost." },
      ...PLAYBOOK,
    },
  },
  {
    slug: "ensembling",
    title: { en: "Ensembling", id: "Ensembling" },
    learn: { en: "Seed averaging, blending, hill climbing and stacking.", id: "Rata-rata seed, blending, hill climbing, dan stacking." },
    ready: { en: "combine different models and beat the best single one on your folds", id: "menggabungkan model berbeda dan mengalahkan model tunggal terbaik di fold-mu" },
    tasks: [
      { en: "Save out-of-fold predictions for every model you train", id: "Simpan prediksi out-of-fold dari semua model" },
      { en: "Average your best model with your most different one", id: "Rata-ratakan model terbaikmu dengan yang paling berbeda" },
      { en: "Add models one by one, keeping only those that raise the fold score", id: "Tambah model satu per satu, simpan hanya yang menaikkan skor fold" },
    ],
    lessons: ["bagging", "blending", "hill-climbing", "stacking", "voting", "autogluon"],
    pages: ["/lab/ensembling", "/playbook/notebooks"],
    evidence: {
      text: { en: "Hill climbing and stacking are both credited with first places in Kaggle Playground competitions.", id: "Hill climbing dan stacking sama-sama disebut dalam solusi juara pertama kompetisi Playground Kaggle." },
      ...PLAYBOOK,
    },
  },
  {
    slug: "full-competition",
    title: { en: "A full competition", id: "Satu kompetisi penuh" },
    learn: { en: "A timed practice run, from the first look at the data to the final submission.", id: "Latihan berbatas waktu, dari pertama melihat data sampai submission akhir." },
    ready: { en: "choose your two final submissions and defend the choice", id: "memilih dua submission akhir dan mempertanggungjawabkan pilihannya" },
    tasks: [
      { en: "Day 1: baseline submitted and folds fixed", id: "Hari 1: baseline terkirim dan fold tetap" },
      { en: "Middle: one change per run, every run in the log", id: "Tengah: satu perubahan per run, semua tercatat" },
      { en: "Final: submit your best local score and your safest blend", id: "Akhir: kirim skor lokal terbaik dan blend teraman" },
      { en: "After: read the winners and write what you missed", id: "Sesudahnya: baca solusi pemenang dan tulis apa yang terlewat" },
      { en: "Finish a two-hour timed run on any practice case", id: "Selesaikan latihan dua jam di kasus latihan mana pun" },
      { en: "Finish a one-week timed run and end in the top quarter", id: "Selesaikan latihan satu minggu dan masuk seperempat teratas" },
      { en: "Join a real competition and follow the checklist from the first day", id: "Ikut kompetisi sungguhan dan jalankan checklist sejak hari pertama" },
    ],
    cases: ["churn", "prices", "loan", "fraud", "segments", "reviews", "sales", "images", "sounds", "shop", "network", "tremor"],
    pages: ["/playbook", "/playbook/checklist"],
    evidence: {
      text: { en: "More than half of the 2025 winning teams were one person, and over half were first-time winners on their platform.", id: "Lebih dari separuh tim pemenang 2025 hanya satu orang, dan lebih dari separuh baru pertama kali menang di platformnya." },
      ...ML_CONTESTS,
    },
  },
];
