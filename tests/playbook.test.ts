import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import ensemble from "@/content/lab/ensemble.json";
import { lessons } from "@/content/lessons";
import { stages } from "@/content/playbook/checklist";
import { evidenceFor } from "@/content/playbook/evidence";
import { metricGroups } from "@/content/playbook/metrics";
import { notebooks } from "@/content/playbook/notebooks";
import { choose, goalsFor, labels, type Data, type Hidden, type Rows } from "@/content/playbook/picker";
import { cases, findCase } from "@/content/practice/cases";
import { rivals } from "@/content/practice/rivals";
import { steps } from "@/content/roadmap/steps";
import winners from "@/content/winners/data.json";
import { toNotebook } from "@/lib/notebook";
import { climb, error, honest, nextStep, pool, together, type Pool } from "@/lib/sim/blend";
import { seal, unseal } from "@/lib/seal";

const lesson = new Set(lessons.map((l) => l.slug)), secret = "a".repeat(64);
/** Every piece of text in both languages, without dashes that read as machine-made. */
function texts(value: unknown, out: { en: string; id: string }[] = []) {
  if (Array.isArray(value)) value.forEach((v) => texts(v, out));
  else if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    if (typeof v.en === "string" && typeof v.id === "string") out.push(v as { en: string; id: string });
    else Object.values(v).forEach((x) => texts(x, out));
  }
  return out;
}

describe("picker", () => {
  it("gives a complete plan with real links for every answer", () => {
    let seen = 0;
    for (const data of Object.keys(goalsFor) as Data[]) for (const goal of goalsFor[data]) for (const rows of Object.keys(labels.rows) as Rows[]) for (const hidden of Object.keys(labels.hidden) as Hidden[]) for (const gpu of [true, false]) {
      const plan = choose({ data, goal, rows, hidden, gpu });
      for (const m of [plan.first, plan.main, plan.partner, plan.split]) expect(lesson.has(m.slug), m.slug).toBe(true);
      expect(findCase(plan.practice), plan.practice).toBeTruthy();
      expect(plan.notebook === null || notebooks.some((n) => n.slug === plan.notebook)).toBe(true);
      expect(new Set([plan.first.slug, plan.main.slug, plan.partner.slug]).size, JSON.stringify({ data, goal, rows, gpu })).toBe(3);
      for (const x of texts(plan)) { expect(x.en && x.id).toBeTruthy(); expect(x.en + x.id).not.toMatch(/[—–!]/); }
      seen++;
    }
    expect(seen).toBeGreaterThan(300);
  });
  it("counts evidence from real posts", () => {
    for (const kind of ["tabular", "text", "image", "audio", "time", "other"] as const) {
      const e = evidenceFor(kind);
      expect(e.posts).toBeGreaterThan(5);
      expect(e.tools.length).toBeGreaterThan(2);
      expect(e.tools.every((t) => t.count <= e.posts)).toBe(true);
    }
  });
});

describe("playbook content", () => {
  it("is written in both languages without machine-made dashes", () => {
    const all = texts([stages, metricGroups, notebooks, rivals]);
    expect(all.length).toBeGreaterThan(150);
    for (const x of all) { expect(x.en && x.id, x.en).toBeTruthy(); expect(x.en + x.id).not.toMatch(/[—–!]/); }
  });
  it("links only to pages, lessons, cases and posts that exist", () => {
    const pages = ["/playbook", "/lab", "/winners"], page = (h: string) => pages.includes(h) || existsSync(path.join("app/(app)", h, "page.tsx"));
    for (const item of stages.flatMap((s) => s.items)) {
      if (item.href) expect(item.href.startsWith("/learn/") ? lesson.has(item.href.slice(7)) : page(item.href), item.href).toBe(true);
      if (item.winner) expect(winners.winners.find((w) => w.id === item.winner)?.note, item.winner).toBeTruthy();
    }
    for (const m of metricGroups.flatMap((g) => g.metrics)) if (m.practice) expect(findCase(m.practice), m.practice).toBeTruthy();
    for (const s of steps) { for (const p of s.pages ?? []) expect(page(p), p).toBe(true); for (const c of s.cases ?? []) expect(findCase(c)).toBeTruthy(); }
  });
});

describe("timed run", () => {
  it("has a field of real teams for every case, in an order that gives nothing away", () => {
    for (const c of cases) {
      const teams = rivals[c.slug];
      expect(teams.length, c.slug).toBeGreaterThan(10);
      expect(teams.every((t) => Number.isFinite(t.public) && Number.isFinite(t.private))).toBe(true);
      expect(new Set(teams.map((t) => t.did.en)).size, c.slug).toBe(teams.length);
    }
  });
  it("opens a sealed score only for its own case and key", () => {
    const token = seal("churn", 0.1234, secret);
    expect(unseal("churn", token, secret)).toBeCloseTo(0.1234, 10);
    expect(unseal("prices", token, secret)).toBeNull();
    expect(unseal("churn", token, "b".repeat(64))).toBeNull();
    expect(unseal("churn", (token[0] === "A" ? "B" : "A") + token.slice(1), secret)).toBeNull();
    for (const bad of ["", "abc", "x".repeat(5000)]) expect(unseal("churn", bad, secret)).toBeNull();
    expect(seal("churn", 0.1234, secret)).not.toBe(token);
  });
});

describe("blending", () => {
  // Three rows, two models, errors [1, -1, 2] and [-1, 1, 2]: half and half leaves only the last row.
  const g = [[2, 2 / 3], [2 / 3, 2]];
  it("scores a blend from the table of errors", () => {
    expect(error(g, [1, 0])).toBeCloseTo(Math.sqrt(2));
    expect(error(g, [1, 1])).toBeCloseTo(Math.sqrt(4 / 3));
    expect(error(g, [3, 3])).toBeCloseTo(error(g, [1, 1]));
    expect(error(g, [0, 0])).toBeNaN();
    expect(together(g, 0, 1)).toBeCloseTo(1 / 3);
  });
  it("climbs while it helps and stops", () => {
    for (const p of Object.values(ensemble) as Pool[]) {
      const all = pool(p), path = climb(all), scores = path.slice(1).map((w) => error(all, w)), solo = Math.min(...all.map((r, i) => Math.sqrt(r[i])));
      expect(scores[0]).toBeCloseTo(solo, 10);
      scores.slice(1).forEach((s, i) => expect(s).toBeLessThan(scores[i]));
      if (path.length < 31) expect(nextStep(all, path.at(-1)!)).toBe(-1);
      // Weights chosen on the same rows always look at least as good as weights chosen on other rows.
      expect(honest(p)).toBeGreaterThanOrEqual(scores.at(-1)!);
      expect(p.sizes.reduce((a, b) => a + b, 0)).toBe(p.rows[0]);
      expect(p.models).toHaveLength(10);
    }
  });
});

describe("notebooks", () => {
  it("turns every script into a valid notebook in one language", () => {
    for (const n of notebooks) {
      const script = readFileSync(`data/notebooks/${n.slug}.py`, "utf8"), en = toNotebook(script, "en"), id = toNotebook(script, "id");
      expect(en.cells.length, n.slug).toBe(id.cells.length);
      expect(en.cells[0]).toMatchObject({ cell_type: "markdown" });
      expect(en.cells[0].source[0]).toMatch(/^# /);
      expect(JSON.stringify(en)).not.toContain("# %%");
      expect(en.cells.filter((c) => c.cell_type === "code").map((c) => c.source)).toEqual(id.cells.filter((c) => c.cell_type === "code").map((c) => c.source));
      expect(en.cells[0].source).not.toEqual(id.cells[0].source);
      expect(new Set(en.cells.map((c) => c.id)).size).toBe(en.cells.length);
      expect(findCase(n.practice)).toBeTruthy();
      expect(script).not.toMatch(/[—–]/);
    }
  });
});
