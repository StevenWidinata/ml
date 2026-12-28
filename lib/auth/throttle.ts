/**
 * Slows down password guessing per visitor. Memory is per server instance, so
 * this is the inner layer; the Vercel Firewall rate limit is the shared one.
 */
const FREE_ATTEMPTS = 5;
const BASE_LOCK_MS = 30_000;
const MAX_LOCK_MS = 60 * 60_000;
const FORGET_MS = 24 * 60 * 60_000;
const MAX_ENTRIES = 5_000;

type Entry = { failures: number; lockedUntil: number; last: number };
const entries = new Map<string, Entry>();

/** Milliseconds left on the lock, or 0. */
export function lockedFor(key: string, now = Date.now()) {
  return Math.max(0, (entries.get(key)?.lockedUntil ?? 0) - now);
}

/** Call before checking the password, so parallel guesses all count. */
export function recordAttempt(key: string, now = Date.now()) {
  const previous = entries.get(key);
  const failures = previous && now - previous.last < FORGET_MS ? previous.failures + 1 : 1;
  const over = failures - FREE_ATTEMPTS;
  const lock = over >= 0 ? Math.min(MAX_LOCK_MS, BASE_LOCK_MS * 2 ** over) : 0;
  entries.delete(key);
  entries.set(key, { failures, lockedUntil: lock ? now + lock : 0, last: now });
  if (entries.size > MAX_ENTRIES) entries.delete(entries.keys().next().value!);
}

export function clearAttempts(key: string) {
  entries.delete(key);
}
