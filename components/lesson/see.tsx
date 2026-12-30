"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import type { Props } from "./pictures/kit";

/* One file per area, so a lesson only downloads the pictures of its own area. */
const areas: [ComponentType<Props & { slug: string }>, string][] = [
  [dynamic(() => import("./pictures/linear")), "linear-regression logistic-regression ridge knn naive-bayes"],
  [dynamic(() => import("./pictures/validation")), "k-fold group-folds time-splits leakage leaderboard adversarial-validation nested-validation"],
  [dynamic(() => import("./pictures/trees")), "decision-tree random-forest gradient-boosting lightgbm xgboost catboost extra-trees adaboost"],
  [dynamic(() => import("./pictures/features")), "missing-values outliers duplicates scaling encoding target-encoding group-statistics dates feature-selection class-imbalance"],
  [dynamic(() => import("./pictures/shapes")), "lasso elastic-net svm lda-qda gam pca svd nmf autoencoder"],
  [dynamic(() => import("./pictures/groups")), "k-means hierarchical dbscan hdbscan gmm tsne umap isolation-forest lof"],
  [dynamic(() => import("./pictures/ensembles")), "voting bagging blending hill-climbing stacking autogluon gaussian-process"],
  [dynamic(() => import("./pictures/time")), "lag-features exponential-smoothing arima prophet ranking matrix-factorisation graph-networks reinforcement-learning"],
  [dynamic(() => import("./pictures/senses")), "text-cleanup tfidf typos-and-slang truncation word-vectors cnn augmentation spectrograms"],
  [dynamic(() => import("./pictures/nets")), "mlp embeddings tabm ft-transformer tabpfn tabnet"],
  [dynamic(() => import("./pictures/readers")), "rnn bert roberta deberta modernbert sentence-embeddings llm"],
  [dynamic(() => import("./pictures/lookers")), "resnet efficientnet vit swin yolo unet whisper"],
];
const files = Object.fromEntries(areas.flatMap(([file, slugs]) => slugs.split(" ").map((s) => [s, file])));

/** The picture stays in place while the steps scroll past it. Each step has the whole explanation in words, so the picture is hidden from screen readers. */
export function See({ slug, lang, children }: { slug: string; lang: Lang; children: ReactNode[] }) {
  const [step, setStep] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // The step whose card is around two thirds down the screen, whichever way you scroll.
    const onScroll = () => {
      const line = innerHeight * 0.68;
      let now = 0;
      Array.from(list.current!.children).forEach((item, i) => {
        if (item.getBoundingClientRect().top < line) now = i;
      });
      setStep(now);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);
  const Picture = files[slug];
  return (
    <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
      <div className="sticky top-28 z-10 -mx-5 bg-page px-5 pb-3 pt-2 lg:order-2 lg:mx-0 lg:self-start lg:px-0 lg:pt-6">
        <svg viewBox="0 0 400 300" aria-hidden="true" className="mx-auto block max-h-[40dvh] w-full rounded-2xl bg-card p-1 sm:p-3 lg:max-h-[calc(100dvh-14rem)]"><Picture slug={slug} step={step} lang={lang} /></svg>
      </div>
      <ol ref={list} className="relative">
        {children.map((child, i) => (
          <li key={i} data-step={i} data-on={i === step || undefined} className="flex min-h-[46dvh] items-center py-4 last:min-h-[40dvh] lg:min-h-[60dvh]">
            <div className={`w-full rounded-2xl border-2 bg-card p-5 transition-colors ${i === step ? "border-ink" : "border-transparent"}`}>
              <p className="text-sm tabular-nums text-soft">{i + 1} / {children.length}</p>
              <p className="mt-1 text-lg leading-8">{child}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
