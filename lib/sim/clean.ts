/** The steps of the cleaning lab. Each one is small enough to copy into Python; tests/clean.test.ts checks them against the Python in the lessons. */
export type StepKey = "encoding" | "html" | "links" | "emoji" | "lowercase" | "repeats" | "slang" | "typos" | "stopwords" | "endings";
export const ORDER: StepKey[] = ["encoding", "html", "links", "emoji", "lowercase", "repeats", "slang", "typos", "stopwords", "endings"];

const BROKEN: [string, string][] = [["â€™", "'"], ["â€˜", "'"], ["â€œ", '"'], ["â€\u009d", '"'], ["â€“", "-"], ["Ã©", "é"], ["Ã¨", "è"], ["Ã¼", "ü"], ["Ã¶", "ö"], ["Ã±", "ñ"], ["Â ", " "], ["Â", ""]];
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", "#39": "'", apos: "'" };
/** Face to word. Everything not listed is dropped. */
const EMOJI: [RegExp, string][] = [[/[😀😃😄😁😊🙂😍🥰😻👍👏🎉💯]|❤️?/gu, " good "], [/[😡😠🤬😞😢😭👎💩🤮]|☹️?/gu, " bad "]];
export const SLANG: Record<string, string> = {
  u: "you", ur: "your", r: "are", gr8: "great", b4: "before", pls: "please", plz: "please", thx: "thanks", cuz: "because", rly: "really", wanna: "want to", gonna: "going to", dont: "do not", "don't": "do not", didnt: "did not", "didn't": "did not", isnt: "is not", "isn't": "is not", cant: "cannot", "can't": "cannot",
  gk: "tidak", ga: "tidak", gak: "tidak", nggak: "tidak", tdk: "tidak", gw: "saya", gue: "saya", bgt: "banget", bgs: "bagus", udh: "sudah", yg: "yang", dgn: "dengan", jg: "juga", tp: "tapi", krn: "karena", bgmn: "bagaimana", sm: "sama", blm: "belum",
};
export const VOCABULARY = "great good nice solid perfect terrible awful horrible useless broken flimsy cheap battery screen charger cable strap button handle quality delivery package packaging arrived stopped working weeks month money refund product review really because would never again before after quickly expected recommend recommended comfortable sound colour please thanks today tomorrow should with this that they have were bagus jelek rusak mantap nyaman kualitas barang pengiriman cepat lambat sampai pesan pesanan kecewa mengecewakan sekali banget tidak sudah belum baterai layar kabel tombol harga murah mahal sesuai penjual pembeli kembali uang kemasan".split(" ");
export const STOPWORDS = "the a an and or but is are was were be been it its this that these those of to in on at for with not no nor do does did i you he she we they my your his her our their me him them so very too can will just as from by yang di ke dari dan ini itu tidak saya untuk dengan juga ada".split(" ");
const known = new Set([...VOCABULARY, ...STOPWORDS, ...Object.values(SLANG).flatMap((v) => v.split(" "))]), stops = new Set(STOPWORDS);

/** One dropped, added, changed or swapped letter. */
export function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y || y.slice(1) === x || x.slice(1) === y.slice(1) || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
/** Runs over every word and keeps the spaces and marks between them. */
const words = (t: string, f: (word: string) => string) => t.replace(/[\p{L}\p{N}$]+(?:'[\p{L}]+)?/gu, f);
const like = (from: string, to: string) => (from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to);
const tidy = (t: string) => t.replace(/[ \t\u00a0]+/g, " ").replace(/ +([.,!?])/g, "$1").trim();

export const apply: Record<StepKey, (t: string) => string> = {
  encoding: (t) => BROKEN.reduce((s, [bad, good]) => s.replaceAll(bad, good), t).normalize("NFKC"),
  html: (t) => tidy(t.replace(/<\/?[a-z][^<>]*>/gi, " ").replace(/&(#?\w+);/g, (all, name: string) => ENTITIES[name.toLowerCase()] ?? all)),
  links: (t) => tidy(t.replace(/\bhttps?:\/\/\S+|\bwww\.\S+/gi, " ").replace(/\S+@\S+\.\w+/g, " ")),
  emoji: (t) => tidy(EMOJI.reduce((s, [face, word]) => s.replace(face, word), t).replace(/[\u{1f000}-\u{1faff}\u2600-\u27bf]\uFE0F?/gu, " ")),
  lowercase: (t) => t.toLowerCase(),
  repeats: (t) => t.replace(/(\p{L})\1{2,}/gu, "$1").replace(/([!?.,])\1+/g, "$1"),
  slang: (t) => words(t, (w) => (Object.hasOwn(SLANG, w.toLowerCase()) ? like(w, SLANG[w.toLowerCase()]) : w)),
  typos: (t) => words(t, (w) => { const low = w.toLowerCase(); if (low.length < 4 || known.has(low) || /\d/.test(low)) return w; const hit = VOCABULARY.find((v) => v.length > 3 && oneEdit(low, v)); return hit ? like(w, hit) : w; }),
  stopwords: (t) => tidy(words(t, (w) => (stops.has(w.toLowerCase()) ? "" : w))),
  endings: (t) => words(t, (w) => (w.length > 5 ? w.replace(/(?:ing|ed|ly|nya|kan|s)$/i, "") : w)),
};
export type Change = { key: StepKey; before: string; after: string };
/** Always in the same order, because links have to go before slang and slang before typing mistakes. */
export function clean(text: string, on: StepKey[]): Change[] {
  let now = text;
  return ORDER.filter((k) => on.includes(k)).map((key) => { const before = now; now = apply[key](before); return { key, before, after: now }; });
}

export type Part = { text: string; kind: "same" | "gone" | "new" };
/** Word by word difference, by longest common run. */
export function difference(a: string, b: string): Part[] {
  const x = a.match(/\S+/g) ?? [], y = b.match(/\S+/g) ?? [], w = y.length + 1, L = new Uint16Array((x.length + 1) * w);
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i * w + j] = x[i] === y[j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]);
  const out: Part[] = [], put = (text: string, kind: Part["kind"]) => { const last = out.at(-1); if (last?.kind === kind) last.text += ` ${text}`; else out.push({ text, kind }); };
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { put(x[i++], "same"); j++; } else if (i < x.length && (j === y.length || L[(i + 1) * w + j] >= L[i * w + j + 1])) put(x[i++], "gone"); else put(y[j++], "new");
  }
  return out;
}

export type Keep = "head" | "tail" | "ends" | "windows";
/** Which words survive. `windows` gives overlapping pieces that together cover everything. */
export function keepWords(count: number, room: number, how: Keep, headShare = 0.5): [from: number, to: number][] {
  if (count <= room) return [[0, count]];
  if (how === "head") return [[0, room]];
  if (how === "tail") return [[count - room, count]];
  if (how === "ends") { const head = Math.round(room * headShare); return [[0, head] as [number, number], [count - (room - head), count] as [number, number]].filter(([a, b]) => b > a); }
  const step = Math.max(1, Math.floor(room / 2)), out: [number, number][] = [];
  for (let a = 0; ; a += step) { if (a + room >= count) { out.push([count - room, count]); return out; } out.push([a, a + room]); }
}
