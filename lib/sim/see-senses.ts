import raw from "@/content/lessons/digits.json";
import { clean, keepWords, type Keep, type StepKey } from "./clean";
import { filter, tfidf } from "./signals";
import { changed, lookalikes, spectrogram, wave } from "./prep";
import { sentences, wordGroups, wordMap, type Tongue } from "./word-map";
/* Small, real calculations behind the pictures of the text, picture and sound lessons. */

export const MESSY = { en: "<p>Itâ€™s sooooo good 😍</p> not cheap, but thx &amp; see https://shop.example", id: "<p>Baguuuus bgt 😍</p> tidak murah, tapi thx &amp; lihat https://shop.example" };
const stages: StepKey[][] = [[], ["encoding", "html", "links"], ["encoding", "html", "links", "emoji"], ["encoding", "html", "links", "emoji", "lowercase", "repeats", "slang"], ["encoding", "html", "links", "emoji", "lowercase", "repeats", "slang", "stopwords"]];
export const washed = (lang: Tongue, step: number) => clean(MESSY[lang], stages[step]).at(-1)?.after ?? MESSY[lang];

export const reviews = { en: ["the kite is torn", "the kite is great", "the string is great", "the tail is long"], id: ["layangan ini robek", "layangan ini bagus", "tali ini bagus", "ekor ini panjang"] };
/** For every word of the first review: in how many reviews it stands, and its weight. */
export const rare = (lang: Tongue) => { const row = tfidf(reviews[lang], "words")[0]; return reviews[lang][0].split(" ").map((w) => { const p = row.find((r) => r.piece === w)!; return { word: w, docs: p.docs, weight: p.weight }; }); };

export const spellings = ["battery", "battrey", "batery", "batterry", "battary"];
export const repaired = (w: string) => clean(w, ["typos"])[0].after;

export const LETTER = { en: "The kite broke on day one and I was sad . We walked home . Then the shop gave me a new one and now I love it", id: "Layangannya rusak di hari pertama dan aku sedih . Kami jalan pulang . Lalu toko memberi yang baru dan sekarang aku suka sekali" };
export const letter = (lang: Tongue) => LETTER[lang].replaceAll(" .", ".").split(" ");
export const cut = (lang: Tongue, how: Keep) => keepWords(letter(lang).length, 10, how, 0.5);

export const story = (lang: Tongue) => { const m = wordMap(sentences(lang, 160, 1), lang), groups = wordGroups(lang); return { m, groups, at: m.targets.map((t) => groups.map((g) => Math.max(...g.filter((w) => w !== t).map((w) => m.alike(t, w))))) }; };

/** A small picture: a house outline, 12 by 12. */
export const SIDE = 12;
export const house = ["............", ".....##.....", "....####....", "...######...", "..########..", "..########..", "..########..", "..###..###..", "..###..###..", "..###..###..", "............", "............"].flatMap((r) => [...r].map((c) => (c === "#" ? 1 : 0)));
export const upright = [-1, 0, 1, -2, 0, 2, -1, 0, 1], level = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
export const slid = (k: number[]) => filter(house, SIDE, k);
export const halved = (v: number[]) => Array.from({ length: 36 }, (_, i) => { const r = Math.floor(i / 6) * 2, c = (i % 6) * 2; return Math.max(...[0, 1, SIDE, SIDE + 1].map((d) => Math.abs(v[r * SIDE + c + d]))); });

const digits = raw.map((d) => ({ digit: d.digit, pixels: [...d.pixels].map((c) => parseInt(c, 17)) }));
const none = { down: 0, right: 0, mirror: false, turn: false, noise: 0 }, first = (n: number) => digits.findIndex((d) => d.digit === n);
export const drawn = (n: number, c: Partial<typeof none> = {}) => changed(digits[first(n)].pixels, { ...none, ...c });
export const looks = (n: number, c: Partial<typeof none>) => lookalikes(drawn(n, c), digits.filter((_, i) => i !== first(n)))[0][0];

const clear = wave("call", 0.05);
export const voice = clear.slice(300, 1740);
/** Loudness by time and pitch, as cells from 0 to 1. Row 0 is the lowest pitch. */
export const cells = (kind: "call" | "tones", window: number, hop: number, low: number, high: number) => { const s = spectrogram(wave(kind, 0.05), window, hop).map((c) => c.slice(Math.round((low * window) / 2000), Math.round((high * window) / 2000))), top = Math.max(...s.flat()); return s.map((c) => c.map((v) => v / top)); };
export const song = cells("call", 128, 64, 100, 700), oneWindow = song[Math.floor(song.length * 0.55)];
export const shortWindow = cells("tones", 64, 64, 200, 640), longWindow = cells("tones", 256, 64, 200, 640);
