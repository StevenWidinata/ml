import { readFile } from "node:fs/promises";
import path from "node:path";
import { cases, dataFiles } from "@/content/practice/cases";
import { metrics, readSubmission, score, type Problem } from "./score";

export const FILES = ["train.csv", "test.csv", "customers.csv", "links.csv", "purchases.csv", "items.csv", "train.npz", "test.npz", "sample_submission.csv", "baseline.py", "solution.py"] as const;
export type PracticeFile = (typeof FILES)[number];
export const MAX_BYTES = 3_000_000;

/** Both parts are checked against fixed lists, so a request can never reach another file. */
export async function practiceFile(slug: string, file: string) {
  const found = cases.find((c) => c.slug === slug);
  if (!found || !FILES.includes(file as PracticeFile) || (!file.endsWith(".py") && !dataFiles(found).includes(file))) return null;
  return readFile(path.join(process.cwd(), "data", "cases", slug, file));
}

export async function scoreSubmission(slug: string, csv: string): Promise<{ public: number; private: number } | Problem | null> {
  const found = cases.find((c) => c.slug === slug);
  if (!found) return null;
  const answers = JSON.parse(await readFile(path.join(process.cwd(), "data", "cases", slug, "answers.json"), "utf8")) as { id: number[]; y: (number | string)[]; p: number[] };
  const read = readSubmission(csv, found.id, found.target, answers.id, metrics[found.metric].text ?? false);
  if ("code" in read) return read;
  const part = (board: number) => {
    const rows = answers.p.flatMap((p, i) => (p === board ? [i] : []));
    return score(found.metric, rows.map((i) => answers.y[i]), rows.map((i) => read.guess[i]));
  };
  return { public: part(1), private: part(0) };
}
