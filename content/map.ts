import { lessons } from "@/content/lessons";
import type { Lesson } from "@/content/lessons/types";
import { cases, realData } from "@/content/practice/cases";
import { countFor, easyQuestions } from "@/content/quiz";
import { simple } from "@/content/simple";
import { steps } from "@/content/roadmap/steps";
import { text, type Lang, type Localized } from "@/lib/i18n";
import { lessonId, taskId, type Area, type Stop, type Track } from "@/lib/map";

const l = (en: string, id: string): Localized => ({ en, id });

/** Pages of this site that are stops too. */
const pages: Record<string, { kind: "practice" | "tool"; title: Localized; about: Localized }> = {
  "/practice/data/wine": { kind: "practice", title: l("Your first table", "Tabel pertamamu"), about: l("Seven bottles and one riddle. Find out what a row and a column are, then make your first guess.", "Tujuh botol dan satu teka-teki. Cari tahu apa itu baris dan kolom, lalu buat tebakan pertamamu.") },
  "/playbook/metrics": { kind: "tool", title: l("What a score measures", "Apa yang diukur skor"), about: l("See what each metric rewards, and try it on a few rows.", "Lihat apa yang dihargai tiap metrik, lalu coba di beberapa baris.") },
  "/lab/cleaning": { kind: "tool", title: l("Cleaning desk", "Meja pembersihan"), about: l("Clean a messy text or table, one step at a time.", "Bersihkan teks atau tabel yang berantakan, satu langkah per kali.") },
  "/lab": { kind: "tool", title: l("Experiment lab", "Lab eksperimen"), about: l("Repeat one training run with new seeds, and see how much of a gain is luck.", "Ulangi satu pelatihan dengan seed baru, dan lihat seberapa banyak kenaikan yang hanya keberuntungan.") },
  "/lab/ensembling": { kind: "tool", title: l("Ensembling lab", "Lab ensembling"), about: l("Mix ten real models and climb to the best blend.", "Campur sepuluh model sungguhan dan panjat ke campuran terbaik.") },
  "/playbook": { kind: "tool", title: l("Model picker", "Pemilih model"), about: l("Answer five questions about your data and get a first plan.", "Jawab lima pertanyaan tentang datamu dan dapatkan rencana awal.") },
  "/playbook/checklist": { kind: "tool", title: l("Competition checklist", "Checklist kompetisi"), about: l("Everything to do from the first day to the final submission, with dates.", "Semua yang perlu dikerjakan dari hari pertama sampai submission akhir, lengkap dengan tanggal.") },
  "/playbook/notebooks": { kind: "tool", title: l("Notebook templates", "Template notebook"), about: l("Six notebooks to download and change.", "Enam notebook untuk diunduh dan diubah.") },
  "/winners": { kind: "tool", title: l("How winners won", "Cara para juara menang"), about: l("Read what first-place teams did, with a link to every write-up.", "Baca apa yang dilakukan tim juara 1, dengan tautan ke setiap tulisannya.") },
  "/practice/churn/timed": { kind: "practice", title: l("Timed run", "Latihan berbatas waktu"), about: l("Play a whole competition against the clock and a board of real models.", "Jalani satu kompetisi penuh melawan waktu dan papan berisi model sungguhan.") },
  "/practice/your-data": { kind: "practice", title: l("Your own table", "Tabel milikmu"), about: l("Open your own CSV and get charts, a split and first models.", "Buka CSV milikmu dan dapatkan grafik, pembagian data, dan model awal.") },
};

/** A bare word is a lesson, a path is a practice case or a page. A quiz and a checkpoint are added at the end of each path. */
type Plan = { place: Localized; path: string[]; tracks?: { key: Track; name: Localized; stops: string[] }[]; trails: { name: Localized; stops: string[] }[] };
const plan: Record<string, Plan> = {
  foundations: { place: l("Foundation meadow", "Padang dasar"), path: ["/practice/data/wine", "/playbook/metrics", "/lab/cleaning"], trails: [] },
  "first-submission": {
    place: l("First pier", "Dermaga pertama"),
    path: ["linear-regression", "logistic-regression", "ridge", "knn", "naive-bayes", "/practice/churn"],
    trails: [{ name: l("More simple models", "Model sederhana lainnya"), stops: ["elastic-net", "svm", "lda-qda", "gam"] }],
  },
  validation: { place: l("Validation bridge", "Jembatan validasi"), path: ["k-fold", "group-folds", "/practice/loan", "time-splits", "leakage", "leaderboard", "adversarial-validation", "nested-validation", "/practice/tremor"], trails: [] },
  "trees-and-boosting": {
    place: l("Tree forest", "Hutan pohon"),
    path: ["decision-tree", "random-forest", "gradient-boosting", "lightgbm", "xgboost", "catboost", "/practice/prices"],
    trails: [{ name: l("Two older forests", "Dua hutan yang lebih tua"), stops: ["extra-trees", "adaboost"] }],
  },
  features: {
    place: l("Feature workshop", "Bengkel fitur"),
    path: ["missing-values", "outliers", "duplicates", "scaling", "encoding", "target-encoding", "group-statistics", "dates", "feature-selection", "class-imbalance", "/practice/fraud"],
    trails: [
      { name: l("Fewer columns", "Kolom lebih sedikit"), stops: ["lasso", "pca", "svd", "nmf"] },
      { name: l("Find groups", "Temukan kelompok"), stops: ["k-means", "hierarchical", "dbscan", "hdbscan", "gmm", "tsne", "umap", "/practice/segments"] },
      { name: l("Find the odd rows", "Temukan baris yang aneh"), stops: ["isolation-forest", "lof", "autoencoder"] },
    ],
  },
  track: {
    place: l("The crossroads", "Persimpangan"),
    path: [],
    tracks: [
      { key: "tables", name: l("Tables", "Tabel"), stops: ["ranking", "matrix-factorisation", "/practice/shop", "graph-networks", "/practice/network"] },
      { key: "text", name: l("Text", "Teks"), stops: ["text-cleanup", "tfidf", "word-vectors", "/practice/reviews", "typos-and-slang", "truncation"] },
      { key: "pictures", name: l("Images and sound", "Gambar dan audio"), stops: ["cnn", "augmentation", "/practice/images", "spectrograms", "/practice/sounds"] },
      { key: "time", name: l("Time", "Waktu"), stops: ["lag-features", "exponential-smoothing", "arima", "prophet", "/practice/sales"] },
    ],
    trails: [{ name: l("Learning by playing", "Belajar sambil bermain"), stops: ["reinforcement-learning"] }],
  },
  "neural-networks": {
    place: l("Lantern valley", "Lembah lentera"),
    path: ["mlp", "embeddings", "tabm"],
    trails: [
      { name: l("Networks for tables", "Jaringan untuk tabel"), stops: ["ft-transformer", "tabpfn", "tabnet"] },
      { name: l("Networks for text", "Jaringan untuk teks"), stops: ["rnn", "bert", "roberta", "deberta", "modernbert", "sentence-embeddings", "llm"] },
      { name: l("Networks for images and sound", "Jaringan untuk gambar dan audio"), stops: ["resnet", "efficientnet", "vit", "swin", "yolo", "unet", "whisper"] },
    ],
  },
  tuning: { place: l("Tuning observatory", "Observatorium tuning"), path: ["/lab"], trails: [{ name: l("A model that knows where it guesses", "Model yang tahu di mana ia menebak"), stops: ["gaussian-process"] }] },
  ensembling: {
    place: l("Ensemble river", "Sungai ensemble"),
    path: ["voting", "bagging", "blending", "hill-climbing", "stacking", "/lab/ensembling"],
    trails: [{ name: l("Ready-made help", "Bantuan siap pakai"), stops: ["autogluon", "/playbook/notebooks"] }],
  },
  "full-competition": {
    place: l("Competition peak", "Puncak kompetisi"),
    path: ["/winners", "/playbook", "/playbook/checklist", "/practice/churn/timed"],
    trails: [{ name: l("Real data to explore", "Data nyata untuk dijelajahi"), stops: ["/practice/your-data", "/practice/data/cancer", "/practice/data/diabetes"] }],
  },
};

const lessonBySlug = new Map(lessons.map((x) => [x.slug, x]));

/** Reading at 200 words a minute, one minute per question, and three minutes in the simulator. Lessons with an easy part count only that part. */
function minutes(lesson: Lesson, lang: Lang) {
  let words = 0;
  const count = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    if (lang in value) words += String((value as Localized)[lang]).split(/\s+/).length;
    else Object.values(value).forEach(count);
  };
  const easy = simple[lesson.slug];
  count(easy ? { ...easy, check: easyQuestions[lesson.slug] } : { ...lesson, quiz: [], sources: {} });
  return Math.round(words / 200 + (easy ? easyQuestions[lesson.slug] : lesson.quiz).length + 3);
}

const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

/** What can be tested. Each path ends in the test of its lessons, or of its area when it has none. The side trails have a test too, but no stop. */
export const topics: { slug: string; area: string; title: Localized; keys: string[]; onMap: boolean }[] = Object.entries(plan).flatMap(([area, p]) => {
  const topic = steps.find((s) => s.slug === area)!.title;
  const paths = p.tracks?.map((t) => ({ slug: `${area}-${t.key}`, title: t.name, stops: t.stops })) ?? [{ slug: area, title: topic, stops: p.path }];
  const own = (stops: string[]) => stops.filter((s) => lessonBySlug.has(s));
  return [
    ...paths.map((x) => ({ slug: x.slug, area, title: x.title, keys: own(x.stops).length ? own(x.stops) : [`area-${area}`], onMap: true })),
    ...p.trails.filter((x) => own(x.stops).length).map((x) => ({ slug: `${area}-${slugOf(x.name.en)}`, area, title: x.name, keys: own(x.stops), onMap: false })),
  ];
});

export function buildMap(lang: Lang): Area[] {
  const t = text[lang].map;
  const quizFor = (slug: string): Stop[] => topics.filter((q) => q.onMap && q.slug === slug).map((q) => {
    const count = countFor(q.keys);
    return { id: `quiz:${slug}`, ids: [`quiz:${slug}`], kind: "quiz", area: q.area, title: `${t.kinds.quiz}: ${q.title[lang]}`, about: t.quizAbout(count), href: `/quiz/${slug}`, minutes: count };
  });
  return steps.map((step): Area => {
    const p = plan[step.slug];
    const stop = (ref: string): Stop => {
      const lesson = lessonBySlug.get(ref);
      if (lesson) return { id: lessonId(ref), ids: [lessonId(ref)], kind: "lesson", area: step.slug, title: lesson.name, about: (simple[ref]?.question ?? lesson.headline)[lang], href: `/learn/${ref}`, minutes: minutes(lesson, lang) };
      const base = { id: `stop:${ref}`, ids: [`stop:${ref}`], area: step.slug, href: ref };
      const page = pages[ref];
      if (page) return { ...base, kind: page.kind, title: page.title[lang], about: page.about[lang] };
      const slug = ref.split("/").at(-1);
      const found = cases.find((c) => c.slug === slug), data = realData.find((d) => d.slug === slug);
      if (!found && !data) throw new Error(`The map points to ${ref}, which does not exist`);
      return { ...base, kind: "practice", title: (found ?? data)!.name[lang], about: found ? found.story[lang] : data!.about[lang] };
    };
    const checkpoint: Stop = {
      id: `check:${step.slug}`, ids: step.tasks.map((_, i) => taskId(step.slug, i)), kind: "checkpoint", area: step.slug,
      title: `${t.kinds.checkpoint}: ${step.title[lang]}`, about: `${text[lang].youCan} ${step.ready[lang]}.`, tasks: step.tasks.map((x) => x[lang]),
      evidence: step.evidence && { ...step.evidence, text: step.evidence.text[lang] },
    };
    return {
      slug: step.slug, place: p.place[lang], topic: step.title[lang], learn: step.learn[lang],
      path: [...p.path.map(stop), ...quizFor(step.slug), checkpoint],
      tracks: p.tracks?.map((x) => ({ key: x.key, name: x.name[lang], stops: [...x.stops.map(stop), ...quizFor(`${step.slug}-${x.key}`)] })),
      trails: p.trails.map((x) => ({ name: x.name[lang], stops: x.stops.map(stop) })),
    };
  });
}

/** The stop that follows a lesson on its own path or side trail. */
export function stopAfter(id: string, lang: Lang): Stop | undefined {
  for (const area of buildMap(lang)) for (const stops of [...(area.tracks?.map((t) => [...t.stops, ...area.path]) ?? [area.path]), ...area.trails.map((t) => t.stops)]) {
    const i = stops.findIndex((s) => s.id === id);
    if (i >= 0) return stops[i + 1];
  }
}
