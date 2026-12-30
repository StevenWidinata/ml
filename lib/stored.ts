"use client";

import { useCallback, useSyncExternalStore } from "react";

const cache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** JSON kept in this browser. `fallback` must be a constant, and `valid` guards against edited or old data. */
export function useStored<T>(key: string, fallback: T, valid: (value: unknown) => value is T): [T, (value: T | ((now: T) => T)) => void] {
  const read = useCallback(() => {
    const known = cache.get(key);
    let raw: string | null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return known ? (known.value as T) : fallback; // storage is blocked, so this lasts until the tab closes
    }
    if (known && known.raw === raw) return known.value as T;
    let value = fallback;
    try {
      const parsed: unknown = JSON.parse(raw ?? "null");
      if (valid(parsed)) value = parsed;
    } catch {}
    cache.set(key, { raw, value });
    return value;
  }, [key, fallback, valid]);
  const value = useSyncExternalStore(subscribe, read, () => fallback);
  // A function gets the newest value, for changes that finish later, such as an upload.
  const write = useCallback((given: T | ((now: T) => T)) => {
    const next = given instanceof Function ? given(read()) : given;
    const raw = JSON.stringify(next);
    cache.set(key, { raw, value: next });
    try {
      localStorage.setItem(key, raw);
    } catch {}
    listeners.forEach((listener) => listener());
  }, [key, read]);
  return [value, write];
}
