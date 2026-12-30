import data from "@/content/winners/data.json";
import type { Evidence } from "@/components/playbook/picker";
import type { Plan } from "./picker";

/** Names of the tags that say which model or way of combining was mentioned. */
const TOOLS: Record<string, string> = {
  blend: "Blending", xgboost: "XGBoost", lightgbm: "LightGBM", catboost: "CatBoost", linear: "Linear models", mlp: "MLP", "tabular-dl": "Deep learning for tables", automl: "AutoML", stacking: "Stacking", "hill-climbing": "Hill climbing",
  cnn: "CNN", unet: "U-Net", "vision-transformer": "Vision transformer", detector: "Object detector", llm: "LLM", deberta: "DeBERTa", rnn: "RNN", knn: "KNN", "random-forest": "Random forest", svm: "SVM", "pseudo-label": "Pseudo-labels",
};
const SINCE = 2023;

export function evidenceFor(kind: Plan["kind"]): Evidence {
  const all = data.winners.filter((w) => w.kind === kind), posts = all.filter((w) => w.year >= SINCE);
  const tools = Object.entries(TOOLS).map(([tag, name]) => ({ name, count: posts.filter((w) => w.tags.includes(tag)).length })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);
  const examples = all.flatMap((w) => (w.note ? [{ title: w.title, year: w.year, url: w.url, note: w.note }] : [])).sort((a, b) => b.year - a.year).slice(0, 3);
  return { since: SINCE, posts: posts.length, tools, examples };
}
