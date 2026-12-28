"use client";

import { useEffect, useState } from "react";

export type Score = { train: number; cv: number };
/** Scores every setting in small slices, so the sliders never freeze. Old scores stay until the new ones are ready. */
export function useScores(values: number[], run: (value: number) => Score) {
  const [result, setResult] = useState<{ scores: Score[]; run: unknown } | null>(null);
  useEffect(() => {
    let stopped = false;
    const scores: Score[] = [];
    const next = () => {
      if (stopped) return;
      if (scores.length === values.length) return setResult({ scores, run });
      scores.push(run(values[scores.length]));
      timer = setTimeout(next, 0);
    };
    let timer = setTimeout(next, 150);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [values, run]);
  return { scores: result?.scores.length === values.length ? result.scores : null, stale: result?.run !== run };
}
