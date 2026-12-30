import { describe, expect, it } from "vitest";
import raw from "../content/lessons/digits.json";
import { alarm, changed, clock, copies, encoded, leaks, lookalikes, luckyColumns, manyTries, missing, nearDays, people, rulers, shakeUp, spectrogram, spread, strangers, twoFiles, typedWrong, wave } from "../lib/sim/prep";

const digits = raw.map((d) => ({ digit: d.digit, pixels: [...d.pixels].map((c) => parseInt(c, 17)) })), still = { down: 0, right: 0, mirror: false, turn: false, noise: 0 };
/** The labs must show live what the lesson next to them says. */
describe("live experiments agree with the lessons", () => {
  it("missing values: the mark helps when the gap tells something, and not otherwise", () => {
    expect(missing(0.3, 0.6, "mark").auc).toBeGreaterThan(missing(0.3, 0.6, "median").auc + 0.02);
    expect(Math.abs(missing(0.3, 0, "mark").auc - missing(0.3, 0, "median").auc)).toBeLessThan(0.01);
  });
  it("outliers: repairing beats capping beats nothing", () => {
    const [raw, capped, repaired] = (["raw", "capped", "repaired"] as const).map((c) => typedWrong(2, c).miss);
    expect(repaired).toBeLessThan(capped);
    expect(capped).toBeLessThan(raw);
  });
  it("copies raise only the local score", () => {
    const [cv, together, real] = copies(0.4);
    expect(cv).toBeGreaterThan(real + 0.05);
    expect(Math.abs(together - real)).toBeLessThan(0.05);
  });
  it("raw income decides every distance", () => {
    expect(rulers("raw", false).income).toBeGreaterThan(0.999);
    expect(rulers("standard", false).income).toBeLessThan(0.75);
    expect(rulers("minmax", true).income).toBeLessThan(rulers("rank", true).income);
  });
  it("target encoding lies most for small groups", () => {
    const [say, real] = encoded(3, 0, false), [say2, real2] = encoded(50, 0, false), [safe, real3] = encoded(3, 5, true);
    expect(say - real).toBeGreaterThan(0.15);
    expect(say2 - real2).toBeLessThan(0.05);
    expect(Math.abs(safe - real3)).toBeLessThan(0.05);
  });
  it("group statistics, clock, lucky columns", () => {
    expect(people(14, true).auc).toBeGreaterThan(people(14, false).auc + 0.1);
    expect(clock("number").miss).toBeGreaterThan(clock("circle").miss);
    expect(clock("circle").miss).toBeGreaterThan(clock("waves").miss);
    const [outside, inside] = luckyColumns(500);
    expect(outside).toBeGreaterThan(0.8);
    expect(Math.abs(inside - 0.5)).toBeLessThan(0.06);
  });
  it("a class weight does the same as another threshold", () => {
    const weighted = alarm(0.5, 49), moved = alarm(1 / 50, 1);
    expect([weighted.caught, weighted.wrong]).toEqual([moved.caught, moved.wrong]);
    expect(weighted.ap).toBeCloseTo(moved.ap, 10);
    expect(alarm(0.5, 1).mean).toBeGreaterThan(0.01);
    expect(alarm(0.5, 1).mean).toBeLessThan(0.035);
    expect(weighted.mean).toBeGreaterThan(0.1);
  });
  it("validation: folds must copy the exam", () => {
    const [random, whole, fresh] = strangers(3);
    expect(random).toBeGreaterThan(fresh + 0.08);
    expect(Math.abs(whole - fresh)).toBeLessThan(0.06);
    const calm = nearDays(0), wild = nearDays(4);
    expect(Math.abs(calm[0] - calm[2])).toBeLessThan(0.3);
    expect(wild[2]).toBeGreaterThan(wild[0] * 2);
    const off = (j: number) => { const s = spread(100); return s.reduce((a, r) => a + Math.abs(r[j] - r[2]), 0) / s.length; };
    expect(off(0)).toBeGreaterThan(off(1));
  });
  it("many tries raise the best score and not the model", () => {
    const a = manyTries(1), b = manyTries(100);
    expect(b[0] - a[0]).toBeGreaterThan(0.05);
    expect(b[1] - a[1]).toBeLessThan((b[0] - a[0]) / 2);
  });
  it("two files, leaks, shake-up", () => {
    expect(twoFiles(0).auc).toBeCloseTo(0.5, 1);
    expect(twoFiles(1.5).auc).toBeGreaterThan(0.8);
    const gap = (on: Parameters<typeof leaks>[0]) => { const [a, b] = leaks(on); return a - b; };
    expect(Math.abs(gap(["scaler"]))).toBeLessThan(0.04);
    for (const bad of ["choice", "copies", "future"] as const) expect(gap([bad]), bad).toBeGreaterThan(0.08);
    expect(shakeUp(300, 1).move).toBeGreaterThan(shakeUp(20000, 1).move);
  });
  it("spectrogram matches a plain Fourier sum and shows the trade", () => {
    const s = wave("tones", 0), g = spectrogram(s, 64, 32), re = [0, 0];
    for (let i = 0; i < 64; i++) { const v = s[32 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 63)); re[0] += v * Math.cos((2 * Math.PI * 13 * i) / 64); re[1] += v * Math.sin((2 * Math.PI * 13 * i) / 64); }
    expect(g[1][13]).toBeCloseTo(Math.hypot(...re), 8);
    const column = spectrogram(s, 512, 128)[4], dip = Math.round((420 * 512) / 2000);
    expect(column[dip]).toBeLessThan(column[Math.round((400 * 512) / 2000)] / 2);
  });
  it("digits: a small shift keeps the label, a mirror often does not", () => {
    const keep = (c: typeof still) => digits.filter((d) => lookalikes(changed(d.pixels, c), digits.filter((k) => k !== d))[0][0] === d.digit).length / digits.length;
    expect(keep(still)).toBeGreaterThan(0.85);
    expect(keep({ ...still, mirror: true })).toBeLessThan(keep(still) - 0.25);
    expect(changed(digits[0].pixels, still)).toEqual(digits[0].pixels);
  });
});
