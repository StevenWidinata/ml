import { knn } from "./knn";
import { linearLessons } from "./linear";
import { neuralLessons } from "./neural";
import { preprocessingLessons } from "./preprocessing";
import { sequenceLessons } from "./sequence";
import { textLessons } from "./text";
import { treeLessons } from "./trees";
import type { Lesson } from "./types";
import { unlabelledLessons } from "./unlabelled";
import { validationLessons } from "./validation";
import { visionLessons } from "./vision";

export const lessons: Lesson[] = [knn, ...linearLessons, ...treeLessons, ...unlabelledLessons, ...neuralLessons, ...textLessons, ...visionLessons, ...sequenceLessons, ...preprocessingLessons, ...validationLessons];
export const findLesson = (slug: string) => lessons.find((lesson) => lesson.slug === slug);

/** The full list from the plan. Entries without a lesson are shown as not written yet. */
export const library: { en: string; id: string; items: string[] }[] = [
  { en: "Linear and classic", id: "Linear dan klasik", items: ["K-nearest neighbours", "Linear regression", "Ridge", "Lasso", "Elastic net", "Logistic regression", "Naive Bayes", "SVM", "LDA and QDA", "Gaussian process", "GAM"] },
  { en: "Trees and ensembles", id: "Pohon dan ensemble", items: ["Decision tree", "Bagging", "Random forest", "Extra trees", "AdaBoost", "Gradient boosting", "XGBoost", "LightGBM", "CatBoost", "Voting", "Blending", "Hill climbing", "Stacking"] },
  { en: "Without labels", id: "Tanpa label", items: ["K-means", "Hierarchical", "DBSCAN", "HDBSCAN", "Gaussian mixture", "PCA", "SVD", "NMF", "t-SNE", "UMAP", "Isolation forest", "LOF", "Autoencoder"] },
  { en: "Neural networks for tables", id: "Jaringan saraf untuk tabel", items: ["MLP", "Embeddings", "TabNet", "FT-Transformer", "TabM", "TabPFN", "AutoGluon"] },
  { en: "Text", id: "Teks", items: ["TF-IDF", "Word vectors", "RNN, LSTM and GRU", "BERT", "RoBERTa", "DeBERTa", "ModernBERT", "Sentence embeddings", "LLMs with LoRA"] },
  { en: "Images, audio, time and more", id: "Gambar, audio, waktu, dan lainnya", items: ["CNN", "ResNet", "EfficientNet", "ViT and DINOv2", "Swin", "YOLO", "U-Net", "Whisper", "ARIMA", "Exponential smoothing", "Prophet", "Lag features", "Matrix factorisation", "Ranking", "Graph networks", "Reinforcement learning"] },
  { en: "Preprocessing", id: "Preprocessing", items: ["Missing values", "Outliers", "Duplicates and bad rows", "Scaling", "Encoding categories", "Target encoding", "Group statistics", "Dates", "Feature selection", "Class imbalance", "Text cleanup", "Typos and slang", "Head and tail truncation", "Augmentation", "Spectrograms"] },
  { en: "Validation", id: "Validasi", items: ["K-fold", "Group folds", "Time splits", "Nested validation", "Adversarial validation", "Leakage", "Public and private leaderboard"] },
];
