import { deep, filterWeights, leaf, listen, outline, seenShapes, shots, spread } from "./image-nets";
import { cells } from "./see-senses";
import { OBJECTS, overlap, PROPOSED, suppress } from "./signals";
/* What the pictures of the networks for images and speech show. All computed with the same code as their simulators. */
export const nets = { few: deep(4, false, 1), many: deep(32, false, 1), short: deep(32, true, 1) };
export const works = { one: filterWeights(32, 1, false), split: filterWeights(32, 1, true), each: 9 * 32, mix: 32 * 32 };
export const TILE = 8, tiles = Array.from({ length: 16 }, (_, t) => Array.from({ length: 64 }, (_, i) => leaf[(Math.floor(t / 4) * 8 + Math.floor(i / 8)) * 32 + (t % 4) * 8 + (i % 8)]));
export const SEEN = [2, 8, 32, 128, 512, 2048], learnt = SEEN.map((n) => ({ tiles: seenShapes(n, false, 1).score, filter: seenShapes(n, true, 1).score }));
export const crossRing = shots(12, 4).filter((s, i, all) => all.findIndex((o) => o.kind === s.kind) === i || i < 6).slice(0, 6);
export const news = { stuck: spread(3, 4, false), moved: spread(3, 4, true), all: 64 * 64, room: 64 * 16, big: { all: 3136 * 3136, room: 3136 * 49 } };
const look = (sure: number, same: number) => { const kept = suppress(PROPOSED, sure, same), free = new Set(OBJECTS.keys()); let hits = 0; for (const i of kept) { const o = [...free].find((k) => overlap(OBJECTS[k], PROPOSED[i]) >= 0.5); if (o !== undefined) { free.delete(o); hits++; } } return { kept, hits, wrong: kept.length - hits }; };
export const market = [look(0, 1), look(0.5, 1), look(0.5, 0.4), look(0.5, 0.1)];
export const field = { fine: outline(1, false, 1), rough: outline(8, false, 1), both: outline(8, true, 1) };
const hear = (lang: "en" | "id") => { const a = listen(lang, 0.9, false, 1), b = listen(lang, 0.9, true, 1), pick = a.said.map((s, i) => ({ i, bad: s.filter((w, j) => a.heard[i][j] !== w).length, good: s.join() === b.heard[i].join() && s.length < 6 })).filter((s) => s.good).sort((x, y) => y.bad - x.bad)[0].i; return { said: a.said[pick], alone: a.heard[pick], knows: b.heard[pick], score: [a.score, b.score], quiet: listen(lang, 0.6, true, 1, true).heard.filter((h) => h.length < 6).slice(0, 3) }; };
export const station = { en: hear("en"), id: hear("id") };
export const chirp = cells("call", 128, 64, 100, 700);
