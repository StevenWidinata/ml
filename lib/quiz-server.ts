import { readDue } from "./quiz";

/** How many missed questions are back, as the browser last told us. */
export const waiting = (cookie: string | undefined) => readDue(cookie, Date.now());
