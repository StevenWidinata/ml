import { describe, expect, it } from "vitest";
import { lessons } from "@/content/lessons";
import { POINT } from "@/content/lessons/make";
import { decimal, fixed } from "@/lib/i18n";

describe("numbers in both languages", () => {
  it("writes a comma only in Indonesian", () => {
    expect([fixed(0.5, 2, "en"), fixed(0.5, 2, "id"), decimal(1000, "id"), decimal(0.05, "id")]).toEqual(["0.50", "0,50", "1000", "0,05"]);
  });
  it("leaves no placeholder point in a lesson", () => {
    expect(JSON.stringify(lessons)).not.toContain(POINT);
  });
  it("reports experiments with the right decimal mark", () => {
    for (const { slug, result } of lessons) {
      if (!result) continue;
      expect(result.text.id, slug).not.toMatch(/(?<![\d.,])0\.\d/);
      expect(result.text.en, slug).not.toMatch(/(?<![\d.,])0,\d/);
    }
  });
});
