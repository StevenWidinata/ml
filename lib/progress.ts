"use client";

import { useSyncExternalStore } from "react";

const KEY = "ml:progress";
const EMPTY: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
let raw: string | null = null;
let current = EMPTY;

function read() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked; progress then lasts until the tab closes.
    return current;
  }
  if (stored !== raw) {
    raw = stored;
    try {
      const list: unknown = JSON.parse(stored ?? "[]");
      current = new Set(Array.isArray(list) ? list.filter((item) => typeof item === "string") : []);
    } catch {
      current = EMPTY;
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setDone(id: string, done: boolean) {
  const next = new Set(read());
  if (done) next.add(id);
  else next.delete(id);
  current = next;
  raw = JSON.stringify([...next]);
  try {
    localStorage.setItem(KEY, raw);
  } catch {}
  listeners.forEach((listener) => listener());
}

export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const taskId = (step: string, index: number) => `${step}:${index}`;
export const lessonId = (slug: string) => `lesson:${slug}`;
