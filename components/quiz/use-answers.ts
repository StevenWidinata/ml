"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { DUE_COOKIE, answered, dueCookie, dueNow, isAnswers, type Answers } from "@/lib/quiz";
import { useStored } from "@/lib/stored";

const NONE: Answers = {};
const never = () => () => {};

/** Every quiz answer of this browser, and a way to add one. */
export function useAnswers() {
  const [answers, setAnswers] = useStored("ml:quiz", NONE, isAnswers);
  const save = useCallback((change: (now: Answers) => Answers) => setAnswers((now) => {
    const next = change(now);
    document.cookie = `${DUE_COOKIE}=${dueCookie(next)}; path=/; max-age=31536000; samesite=lax`;
    return next;
  }), [setAnswers]);
  const record = useCallback((id: string, ok: boolean) => save((now) => ({ ...now, [id]: answered(now[id], ok, Date.now()) })), [save]);
  /** For questions that no longer exist. */
  const forget = useCallback((ids: string[]) => save((now) => Object.fromEntries(Object.entries(now).filter(([id]) => !ids.includes(id)))), [save]);
  return { answers, record, forget };
}

/** How many missed questions are back. `known` comes from the server and is used until the saved answers can be read. */
export function useDue(known: number) {
  const { answers } = useAnswers();
  const [now] = useState(() => Date.now());
  const ready = useSyncExternalStore(never, () => true, () => false);
  return ready ? dueNow(answers, now).length : known;
}
