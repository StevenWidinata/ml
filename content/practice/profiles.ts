import type { Profile } from "@/components/practice/explorer";
import cancer from "../cases/cancer.json";
import churn from "../cases/churn.json";
import diabetes from "../cases/diabetes.json";
import fraud from "../cases/fraud.json";
import loan from "../cases/loan.json";
import prices from "../cases/prices.json";
import segments from "../cases/segments.json";
import wine from "../cases/wine.json";

/** Chart data written by research/cases/profile.py. */
export const profiles = { cancer, churn, diabetes, fraud, loan, prices, segments, wine } as unknown as Record<string, Profile & { header: string[]; sample: (string | number | null)[][] }>;
