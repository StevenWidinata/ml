import type { ChartData } from "@/components/practice/chart-notes";
import type { Profile } from "@/components/practice/explorer";
import type { Media } from "@/components/practice/gallery";
import cancer from "../cases/cancer.json";
import churn from "../cases/churn.json";
import diabetes from "../cases/diabetes.json";
import fraud from "../cases/fraud.json";
import images from "../cases/images.json";
import loan from "../cases/loan.json";
import network from "../cases/network.json";
import prices from "../cases/prices.json";
import reviews from "../cases/reviews.json";
import sales from "../cases/sales.json";
import segments from "../cases/segments.json";
import shop from "../cases/shop.json";
import sounds from "../cases/sounds.json";
import tremor from "../cases/tremor.json";
import wine from "../cases/wine.json";

type Table = { rows: number[]; header: string[]; sample: (string | number | null)[][] };
export type Charted = Table & Media & { charts: ChartData };
/** Chart data written by research/cases/profile.py and charts.py. */
export const profiles = { cancer, churn, diabetes, fraud, images, loan, network, prices, reviews, sales, segments, shop, sounds, tremor, wine } as unknown as Record<string, (Profile & Table) | Charted>;
