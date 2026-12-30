export type StopKind = "lesson" | "practice" | "tool" | "quiz" | "checkpoint" | "review";
export type Stop = {
  id: string;
  /** What must be in the saved progress before this stop counts as done. */
  ids: string[];
  kind: StopKind;
  area: string;
  title: string;
  about: string;
  /** A checkpoint has no page of its own: its tasks are ticked on the map. */
  href?: string;
  minutes?: number;
  tasks?: string[];
  evidence?: { text: string; title: string; url: string };
};
export type Trail = { name: string; stops: Stop[] };
export type Track = "tables" | "text" | "pictures" | "time";
export type Area = {
  slug: string;
  place: string;
  topic: string;
  learn: string;
  /** Empty in the one area where the learner picks a track. Its checkpoint follows every track. */
  path: Stop[];
  tracks?: ({ key: Track } & Trail)[];
  trails: Trail[];
};

/** Names in the saved progress. Kept from before the map, so old ticks still count. */
export const taskId = (step: string, index: number) => `${step}:${index}`;
export const lessonId = (slug: string) => `lesson:${slug}`;

export const TRACK_KEY = "ml:track";
export const FIRST_TRACK: Track = "tables";
export const isTrack = (value: unknown): value is Track => ["tables", "text", "pictures", "time"].includes(value as Track);
/** Remembers the next stop, so the server can already draw the right one. */
export const SPOT_COOKIE = "spot";
export const END = "end";

export const isDone = (stop: Stop, progress: ReadonlySet<string>) => stop.ids.every((id) => progress.has(id));
export const mainStops = (area: Area, track: Track) => [...(area.tracks?.find((t) => t.key === track)?.stops ?? []), ...area.path];
export const sideTrails = (area: Area, track: Track): Trail[] => [...(area.tracks?.filter((t) => t.key !== track) ?? []), ...area.trails];

/** The review stop stands just before the next stop, or at the very end when everything is done. It is there only while questions wait. */
export function withReview(stops: Stop[], area: Area, areas: Area[], next: Stop | undefined, review: Stop | undefined): Stop[] {
  if (!review) return stops;
  if (!next) return area === areas.at(-1) ? [...stops, review] : stops;
  return stops.flatMap((s) => (s.id === next.id ? [review, s] : [s]));
}

/** The first open stop after the one finished last, so skipping ahead is respected. Progress keeps the order in which things were done. */
export function nextStop(path: Stop[], progress: ReadonlySet<string>): Stop | undefined {
  const last = [...progress].reverse().map((id) => path.findIndex((s) => s.ids.includes(id))).find((i) => i >= 0) ?? 0;
  return [...path.slice(last), ...path.slice(0, last)].find((s) => !isDone(s, progress));
}
