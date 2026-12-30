import { linearSimple } from "./linear";
import type { Simple } from "./types";

/** Lessons with an easy first part. The others still show only the expert text. */
export const simple: Record<string, Simple> = { ...linearSimple };
