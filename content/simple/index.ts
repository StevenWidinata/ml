import { linearSimple } from "./linear";
import { featuresSimple } from "./features";
import { ensemblesSimple } from "./ensembles";
import { timeSimple } from "./time";
import { sensesSimple } from "./senses";
import { readersSimple } from "./readers";
import { lookersSimple } from "./lookers";
import { netsSimple } from "./nets";
import { groupsSimple } from "./groups";
import { shapesSimple } from "./shapes";
import { treesSimple } from "./trees";
import type { Simple } from "./types";
import { validationSimple } from "./validation";

/** Lessons with an easy first part. The others still show only the expert text. */
export const simple: Record<string, Simple> = { ...linearSimple, ...validationSimple, ...treesSimple, ...featuresSimple, ...shapesSimple, ...groupsSimple, ...ensemblesSimple, ...timeSimple, ...sensesSimple, ...netsSimple, ...readersSimple, ...lookersSimple };
