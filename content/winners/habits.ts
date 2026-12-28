import type { Localized } from "@/lib/i18n";

/** Codes used in research/winners/notes.tsv. */
export const practices: Record<string, Localized> = {
  diverse: { en: "Blended different models", id: "Mencampur model berbeda" },
  cv: { en: "Relied on careful validation", id: "Mengandalkan validasi teliti" },
  features: { en: "Built strong features", id: "Membuat fitur kuat" },
  extra: { en: "Added outside data", id: "Menambah data luar" },
  data: { en: "Decoded how the data works", id: "Mengungkap cara kerja data" },
  reframe: { en: "Changed the question", id: "Mengubah pertanyaannya" },
  post: { en: "Adjusted predictions to the metric", id: "Menyesuaikan prediksi ke metrik" },
  aug: { en: "Altered copies of the data", id: "Salinan data yang diubah" },
  synth: { en: "Generated training data", id: "Membuat data latih" },
  seeds: { en: "Repeated runs with new seeds", id: "Mengulang dengan seed baru" },
  pseudo: { en: "Learned from own predictions", id: "Belajar dari prediksi sendiri" },
  aux: { en: "Trained on extra targets", id: "Berlatih dengan target tambahan" },
  single: { en: "Won with one model", id: "Menang dengan satu model" },
  distill: { en: "Large model taught a small one", id: "Model besar mengajari model kecil" },
};

type Habit = { slug: string; codes: string[]; title: Localized; why: Localized; next: Localized; examples: string[] };

export const habits: Habit[] = [
  {
    slug: "copy-the-test",
    codes: ["cv"],
    title: { en: "Make your local score behave like the hidden one", id: "Buat skor lokalmu mirip skor tersembunyi" },
    why: { en: "Several of these winners fell on the public board and stayed calm, because their own folds told them more.", id: "Beberapa juara ini turun di papan publik dan tetap tenang, karena fold mereka sendiri memberi tahu lebih banyak." },
    next: { en: "Before any model, write down how the test rows differ from the training rows. Split the same way: by time, by person or at random.", id: "Sebelum membuat model, tulis bedanya baris uji dan baris latih. Bagi dengan cara yang sama: menurut waktu, menurut orang, atau acak." },
    examples: ["539", "390", "682"],
  },
  {
    slug: "measure-luck",
    codes: ["seeds"],
    title: { en: "Measure luck before you believe a gain", id: "Ukur keberuntungan sebelum percaya kenaikan" },
    why: { en: "One run can go up by chance. These winners repeated runs with new seeds, to measure that luck or to average it away.", id: "Satu kali latihan bisa naik karena kebetulan. Para juara ini mengulang latihan dengan seed baru, untuk mengukur atau meratakan faktor kebetulan itu." },
    next: { en: "Run your baseline with five seeds. Accept a new idea only if it beats the baseline by more than that spread.", id: "Jalankan baseline dengan lima seed. Terima ide baru hanya jika kenaikannya melebihi sebaran itu." },
    examples: ["623", "562", "673"],
  },
  {
    slug: "decode-the-data",
    codes: ["data"],
    title: { en: "Find out how the data was made", id: "Cari tahu bagaimana data dibuat" },
    why: { en: "These winners noticed something in the data that is easy to miss, such as duplicates, hidden groups or shifted labels.", id: "Para juara ini melihat sesuatu di data yang mudah terlewat, seperti baris kembar, kelompok tersembunyi, atau label yang bergeser." },
    next: { en: "Look for duplicates, hidden groups, shifted labels and columns that know too much. Read the rows your model gets most wrong.", id: "Cari baris kembar, kelompok tersembunyi, label bergeser, dan kolom yang tahu terlalu banyak. Baca baris yang paling salah ditebak modelmu." },
    examples: ["343", "567", "615"],
  },
  {
    slug: "change-the-question",
    codes: ["reframe"],
    title: { en: "Change the question before the model", id: "Ubah pertanyaannya sebelum modelnya" },
    why: { en: "They predicted something easier or closer to the metric, then converted it into the answer.", id: "Mereka memprediksi sesuatu yang lebih mudah atau lebih dekat ke metrik, lalu mengubahnya menjadi jawaban." },
    next: { en: "List three other targets you could predict: a probability for each value, a difference, or a first guess that a second model corrects.", id: "Tulis tiga target lain yang bisa diprediksi: probabilitas tiap nilai, selisih, atau tebakan awal yang dikoreksi model kedua." },
    examples: ["551", "416", "478"],
  },
  {
    slug: "different-mistakes",
    codes: ["diverse"],
    title: { en: "Blend models that make different mistakes", id: "Campur model yang salahnya berbeda" },
    why: { en: "This is the most common theme, but the top 20 do it too. A weaker model still earned a place when its errors were different.", id: "Ini tema paling umum, tetapi 20 besar juga melakukannya. Model yang lebih lemah tetap berguna jika kesalahannya berbeda." },
    next: { en: "Save out-of-fold predictions from every run. Mix one tree model with one neural network before you tune either.", id: "Simpan prediksi out-of-fold dari setiap latihan. Campur satu model pohon dengan satu jaringan saraf sebelum menyetel keduanya." },
    examples: ["250", "606", "651"],
  },
  {
    slug: "more-data",
    codes: ["extra", "synth", "pseudo"],
    title: { en: "Get more to learn from", id: "Cari lebih banyak bahan belajar" },
    why: { en: "Outside data, generated data or their own predictions on unlabelled rows gave the same models more to learn.", id: "Data luar, data buatan, atau prediksi sendiri pada baris tanpa label memberi model yang sama lebih banyak bahan belajar." },
    next: { en: "Check the rules on outside data on day one. Keep generated rows out of your validation folds.", id: "Periksa aturan data luar di hari pertama. Jangan masukkan baris buatan ke fold validasi." },
    examples: ["504", "704", "647"],
  },
];

/** Display names for the automatic tags in research/winners/tags.py. */
export const tools: Record<string, string> = {
  lightgbm: "LightGBM", xgboost: "XGBoost", catboost: "CatBoost", "random-forest": "Random forest", linear: "Linear models", knn: "KNN", svm: "SVM", mlp: "MLP",
  rnn: "LSTM / GRU", cnn: "CNN", "vision-transformer": "Vision transformer", detector: "Object detector", unet: "U-Net", "bert-family": "BERT family", deberta: "DeBERTa", llm: "LLM",
  "tabular-dl": "TabM / RealMLP / TabPFN", automl: "AutoML", "trust-cv": "Trusting local CV", "group-folds": "Group folds", "time-split": "Time split", "adversarial-validation": "Adversarial validation",
  leak: "Leakage", seeds: "Several seeds", "full-data": "Retraining on all data", stacking: "Stacking", blend: "Ensembling", "hill-climbing": "Hill climbing", "pseudo-label": "Pseudo-labels",
  distillation: "Distillation", "external-data": "External data", "synthetic-data": "Synthetic data", augmentation: "Augmentation", tta: "Test-time augmentation", "post-processing": "Post-processing",
  "feature-engineering": "Feature engineering", "feature-selection": "Feature selection", "target-encoding": "Target encoding", "error-analysis": "Error analysis",
  "custom-or-auxiliary-loss": "Custom or auxiliary loss", "ema-swa": "Weight averaging", relabel: "Label cleaning",
};
