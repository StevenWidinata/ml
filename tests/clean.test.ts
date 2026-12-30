import { expect, it } from "vitest";
import { apply, clean, difference, keepWords, oneEdit, ORDER } from "../lib/sim/clean";

it("does one thing per step", () => {
  expect(apply.html("<p>Great&nbsp;phone &amp; case</p><br/>5 < 6")).toBe("Great phone & case 5 < 6");
  expect(apply.links("See https://a.b/c?d=1 or mail me@shop.example now")).toBe("See or mail now");
  expect(apply.encoding("Itâ€™s a cafÃ©")).toBe("It's a café");
  expect(apply.emoji("love it 😍😍 📦")).toBe("love it good good");
  expect(apply.repeats("Sooooo good!!! coffee 100000")).toBe("So good! coffee 100000");
  expect(apply.slang("U dont know, brgnya bgs bgt. constructor")).toBe("You do not know, brgnya bagus banget. constructor");
  expect(apply.typos("The battrey is terible, Kualtias ok, B4 word")).toBe("The battery is terrible, Kualitas ok, B4 word");
  expect(apply.stopwords("This is not a good phone.")).toBe("good phone.");
  expect(apply.endings("charging arrived barangnya bus")).toBe("charg arriv barang bus");
  expect(clean("", ORDER)).toHaveLength(ORDER.length);
});
it("knows what one typing mistake is", () => {
  for (const [a, b] of [["battery", "batery"], ["battery", "battrey"], ["cable", "cablle"], ["cable", "cabke"], ["cable", "xcable"]]) expect(oneEdit(a, b) && oneEdit(b, a), `${a} ${b}`).toBe(true);
  for (const [a, b] of [["cable", "cable"], ["cable", "cbale2"], ["screen", "strain"]]) expect(oneEdit(a, b)).toBe(false);
});
it("shows what changed", () => {
  expect(difference("the battrey is bad", "the battery is bad")).toEqual([{ text: "the", kind: "same" }, { text: "battrey", kind: "gone" }, { text: "battery", kind: "new" }, { text: "is bad", kind: "same" }]);
});
it("keeps exactly the words that fit", () => {
  expect(keepWords(10, 20, "ends")).toEqual([[0, 10]]);
  expect(keepWords(100, 20, "head")).toEqual([[0, 20]]);
  expect(keepWords(100, 20, "ends", 0.25)).toEqual([[0, 5], [85, 100]]);
  expect(keepWords(100, 20, "ends", 0)).toEqual([[80, 100]]);
  for (const [n, room] of [[100, 20], [101, 20], [21, 20], [7, 1]]) {
    const pieces = keepWords(n, room, "windows"), seen = new Set(pieces.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)));
    expect(seen.size).toBe(n);
    expect(pieces.every(([a, b]) => b - a === room)).toBe(true);
  }
});
