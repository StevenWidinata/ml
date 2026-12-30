"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { END, FIRST_TRACK, SPOT_COOKIE, TRACK_KEY, isTrack, mainStops, nextStop, type Area } from "@/lib/map";
import { useProgress } from "@/lib/progress";
import { useStored } from "@/lib/stored";

const never = () => () => {};

/** `spot` is the next stop from the last visit. It is used until the saved progress can be read. */
export function useMap(areas: Area[], spot?: string) {
  const progress = useProgress();
  const [track, setTrack] = useStored(TRACK_KEY, FIRST_TRACK, isTrack);
  const ready = useSyncExternalStore(never, () => true, () => false);
  const path = useMemo(() => areas.flatMap((a) => mainStops(a, track)), [areas, track]);
  const next = useMemo(() => {
    if (ready) return nextStop(path, progress);
    if (spot === END) return undefined;
    return areas.flatMap((a) => [...(a.tracks?.flatMap((t) => t.stops) ?? []), ...a.path]).find((s) => s.id === spot) ?? path[0];
  }, [ready, path, progress, areas, spot]);
  const id = next?.id ?? END;
  useEffect(() => {
    if (ready) document.cookie = `${SPOT_COOKIE}=${encodeURIComponent(id)}; path=/; max-age=31536000; samesite=lax`;
  }, [ready, id]);
  return { progress, track, setTrack, next };
}
