"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { Lab as Config, TextLab } from "@/content/lessons/labs";
import type { Lang } from "@/lib/i18n";

/* One entry per simulator, so a lesson only downloads its own. This has to be a client file: imports in a server page are not split. */
const KnnLab = dynamic(() => import("./knn-lab").then((m) => m.KnnLab));
const MapLab = dynamic(() => import("./map-lab").then((m) => m.MapLab));
const ClusterLab = dynamic(() => import("./cluster-lab").then((m) => m.ClusterLab));
const PictureLab = dynamic(() => import("./picture-lab").then((m) => m.PictureLab));
const ForecastLab = dynamic(() => import("./other-labs").then((m) => m.ForecastLab));
const CurveLab = dynamic(() => import("./curve-lab").then((m) => m.CurveLab));

const special: Record<TextLab["type"], ComponentType<{ lab: TextLab; lang: Lang; slug: string }>> = {
  mini: dynamic(() => import("./mini-lab").then((m) => m.MiniLab)),
  robot: dynamic(() => import("./robot-lab").then((m) => m.RobotLab)),
  web: dynamic(() => import("./web-lab").then((m) => m.WebLab)),
  order: dynamic(() => import("./order-lab").then((m) => m.OrderLab)),
  words: dynamic(() => import("./word-labs").then((m) => m.WordsLab)),
  mask: dynamic(() => import("./word-labs").then((m) => m.MaskLab)),
  filter: dynamic(() => import("./image-labs").then((m) => m.FilterLab)),
  boxes: dynamic(() => import("./image-labs").then((m) => m.BoxLab)),
  factors: dynamic(() => import("./other-labs").then((m) => m.FactorLab)),
  rank: dynamic(() => import("./other-labs").then((m) => m.RankLab)),
  flow: dynamic(() => import("./other-labs").then((m) => m.FlowLab)),
  maze: dynamic(() => import("./other-labs").then((m) => m.MazeLab)),
  missing: dynamic(() => import("./prep-labs").then((m) => m.MissingLab)),
  outlier: dynamic(() => import("./prep-labs").then((m) => m.OutlierLab)),
  copies: dynamic(() => import("./prep-labs").then((m) => m.CopiesLab)),
  ruler: dynamic(() => import("./prep-labs").then((m) => m.RulerLab)),
  encoding: dynamic(() => import("./prep-labs").then((m) => m.EncodingLab)),
  target: dynamic(() => import("./prep-labs").then((m) => m.TargetLab)),
  people: dynamic(() => import("./prep-labs").then((m) => m.PeopleLab)),
  clock: dynamic(() => import("./prep-labs").then((m) => m.ClockLab)),
  luck: dynamic(() => import("./prep-labs").then((m) => m.LuckLab)),
  alarm: dynamic(() => import("./prep-labs").then((m) => m.AlarmLab)),
  digit: dynamic(() => import("./prep-labs").then((m) => m.DigitLab)),
  sound: dynamic(() => import("./prep-labs").then((m) => m.SoundLab)),
  folds: dynamic(() => import("./fold-labs").then((m) => m.FoldLab)),
  strangers: dynamic(() => import("./fold-labs").then((m) => m.StrangerLab)),
  time: dynamic(() => import("./fold-labs").then((m) => m.TimeLab)),
  tries: dynamic(() => import("./fold-labs").then((m) => m.TriesLab)),
  files: dynamic(() => import("./fold-labs").then((m) => m.FilesLab)),
  leak: dynamic(() => import("./fold-labs").then((m) => m.LeakLab)),
  board: dynamic(() => import("./fold-labs").then((m) => m.BoardLab)),
  cleaning: dynamic(() => import("./text-labs").then((m) => m.CleaningLab)),
  slang: dynamic(() => import("./text-labs").then((m) => m.SlangLab)),
  cut: dynamic(() => import("./text-labs").then((m) => m.CutLab)),
};

/** The simulator of a lesson, or nothing when it has none. */
export function Lab({ slug, lab, lang }: { slug: string; lab?: Config; lang: Lang }) {
  if (slug === "knn") return <KnnLab lang={lang} />;
  if (!lab) return null;
  switch (lab.type) {
    case "map": return <MapLab lab={lab} lang={lang} />;
    case "cluster": return <ClusterLab lab={lab} lang={lang} />;
    case "picture": return <PictureLab lab={lab} lang={lang} />;
    case "forecast": return <ForecastLab lab={lab} lang={lang} />;
    case "curve": return <CurveLab lab={lab} lang={lang} />;
    default: { const Special = special[lab.type]; return <Special lab={lab} lang={lang} slug={slug} />; }
  }
}
