import { random } from "./knn";
/* Word vectors in small: count which words stand together in made-up sentences, then compare the counts. */
const GROUPS = {
  en: [["cat", "dog", "rabbit", "goat"], ["rice", "bread", "soup", "noodles"], ["bus", "train", "taxi", "tram"]],
  id: [["kucing", "anjing", "kelinci", "kambing"], ["nasi", "roti", "sup", "mi"], ["bus", "kereta", "taksi", "trem"]],
};
const SAY = {
  en: [["the * sleeps in the sun", "we feed the * every morning", "the * runs after a ball", "my * drinks some water", "the * has soft fur", "the little * is hungry", "the * runs in the sun"],
    ["we eat * from a plate", "the * is still hot", "please cook some * for dinner", "this * tastes good", "a spoon for the *", "the hot * tastes good", "we cook * every morning"],
    ["the * stops at the corner", "we ride the * to school", "a ticket for the *", "the * is late again", "the * is full of people", "the late * stops at school", "the * to school is full"]],
  id: [["* tidur di bawah matahari", "kami memberi makan * tiap pagi", "* berlari mengejar bola", "* saya minum air", "* punya bulu lembut", "* kecil itu lapar", "* berlari di bawah matahari"],
    ["kami makan * dari piring", "* itu masih panas", "tolong masak * untuk malam ini", "* ini rasanya enak", "sendok untuk *", "* panas rasanya enak", "kami masak * tiap pagi"],
    ["* berhenti di pojok", "kami naik * ke sekolah", "tiket untuk *", "* terlambat lagi", "* penuh dengan orang", "* berhenti di dekat sekolah", "* ke sekolah selalu penuh"]],
};
export type Tongue = "en" | "id";
export const wordGroups = (lang: Tongue) => GROUPS[lang];
export function sentences(lang: Tongue, count: number, seed: number) {
  const { uniform } = random(seed * 977 + 3), pick = <V,>(v: V[]) => v[Math.floor(uniform() * v.length)];
  return Array.from({ length: count }, () => { const g = Math.floor(uniform() * 3); return pick(SAY[lang][g]).replace("*", pick(GROUPS[lang][g])); });
}
/** How often each word stands in one sentence with each other word. Words that are everywhere count less. */
export function wordMap(list: string[], lang: Tongue) {
  const targets = GROUPS[lang].flat(), split = list.map((s) => s.split(" ")), docs = new Map<string, number>();
  for (const s of split) for (const w of new Set(s)) docs.set(w, (docs.get(w) ?? 0) + 1);
  const near = [...docs.keys()].filter((w) => !targets.includes(w));
  const vector = new Map(targets.map((t) => [t, near.map((w) => split.filter((s) => s.includes(t) && s.includes(w)).length * Math.log((1 + list.length) / docs.get(w)!))]));
  const alike = (a: string, b: string) => { const x = vector.get(a)!, y = vector.get(b)!, n = Math.hypot(...x) * Math.hypot(...y); return n ? x.reduce((s, v, i) => s + v * y[i], 0) / n : 0; };
  return { targets, near, vector, alike, closest: (w: string) => targets.filter((t) => t !== w).map((t) => ({ word: t, alike: alike(w, t) })).sort((a, b) => b.alike - a.alike) };
}
/** How many of the three closest words are of the same kind, over all words. */
export const sorted = (m: ReturnType<typeof wordMap>, lang: Tongue) => { const g = (w: string) => GROUPS[lang].findIndex((k) => k.includes(w)); return m.targets.reduce((s, w) => s + m.closest(w).slice(0, 3).filter((c) => c.alike > 0 && g(c.word) === g(w)).length, 0) / (m.targets.length * 3); };
