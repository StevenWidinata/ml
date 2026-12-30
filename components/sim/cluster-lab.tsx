"use client";

import { useMemo, useState } from "react";
import type { ClusterLab as Config } from "@/content/lessons/labs";
import { decimal, fixed, type Lang } from "@/lib/i18n";
import { score } from "@/lib/score";
import { bestKMeans, dbscan, hdbscan, hierarchical, isolationForest, kMeans, lof, makeScene, mixture, randomStart, type Linkage, type Scene } from "@/lib/sim/cluster";
import { LabFrame, labText, Pick, Slider } from "./lab-ui";
import { Points } from "./points";

const LINKS: Linkage[] = ["ward", "average", "complete", "single"];
const copy = {
  en: { intro: "Made-up points. The method never sees the true groups. We only use them afterwards, to score it.", odd: "Made-up points with eight strays, ringed in black. Bigger dots look odder to the method.", blobs: "Three round groups", moons: "Moons with strays", stretched: "Stretched groups", densities: "Different densities", oddScene: "Strays by a tight group", points: "Points", found: "Groups found", stray: "Points left out", ari: "Match with the true groups (ARI)", ariNote: "1 is a perfect match. 0 is what random labels get.", auc: "Strays ranked above ordinary points (AUC)", round: "Round", of: "of", next: "Next round", again: "New random start", link: "How distance between groups is measured", links: ["Ward: grow spread least", "Average distance", "Farthest pair", "Nearest pair"], min: "Neighbours for a dense point", form: "Shape of each group", forms: ["Any ellipse", "Only circles"], sure: "Points it is less than 90% sure about", spread: "Total distance to the centres", ring: "The circle in the corner shows the reach.", alt: "Scatter plot of points coloured by group" },
  id: { intro: "Titik buatan. Metodenya tidak pernah melihat kelompok aslinya. Kita hanya memakainya sesudahnya untuk memberi skor.", odd: "Titik buatan dengan delapan titik nyasar, dilingkari hitam. Titik besar terlihat lebih aneh bagi metodenya.", blobs: "Tiga kelompok bulat", moons: "Bulan sabit dengan titik nyasar", stretched: "Kelompok memanjang", densities: "Kepadatan berbeda", oddScene: "Titik nyasar dekat kelompok rapat", points: "Titik", found: "Kelompok ditemukan", stray: "Titik yang ditinggalkan", ari: "Kecocokan dengan kelompok asli (ARI)", ariNote: "1 berarti cocok sempurna. 0 adalah hasil label acak.", auc: "Titik nyasar di atas titik biasa (AUC)", round: "Putaran", of: "dari", next: "Putaran berikutnya", again: "Awal acak baru", link: "Cara mengukur jarak antar kelompok", links: ["Ward: sebaran tumbuh paling sedikit", "Jarak rata-rata", "Pasangan terjauh", "Pasangan terdekat"], min: "Tetangga untuk titik padat", form: "Bentuk tiap kelompok", forms: ["Elips apa pun", "Hanya lingkaran"], sure: "Titik dengan keyakinan di bawah 90%", spread: "Total jarak ke pusat", ring: "Lingkaran di pojok menunjukkan jangkauannya.", alt: "Diagram pencar titik berwarna menurut kelompok" },
};

export function ClusterLab({ lab, lang }: { lab: Config; lang: Lang }) {
  const t = copy[lang], odd = lab.kind === "lof" || lab.kind === "isolation-forest";
  const [at, setAt] = useState(lab.values.indexOf(lab.start));
  const [scene, setScene] = useState<Scene>(lab.scene);
  const [seed, setSeed] = useState(4);
  const [start, setStart] = useState(3);
  const [round, setRound] = useState(0);
  const [link, setLink] = useState<Linkage>("ward");
  const [min, setMin] = useState(6);
  const [circles, setCircles] = useState(0);
  const value = lab.values[at];
  const { points, truth } = useMemo(() => makeScene(scene, seed), [scene, seed]);
  const strays = useMemo(() => truth.map((g) => g < 0), [truth]);
  const steps = useMemo(() => (lab.kind === "k-means" ? kMeans(points, randomStart(points, value, start * 7919)) : null), [lab, points, value, start]);
  const shown = Math.min(round, (steps?.length ?? 1) - 1);
  const mix = useMemo(() => (lab.kind === "gmm" ? mixture(points, value, circles === 1, 3) : null), [lab, points, value, circles]);
  const labels = useMemo(() => {
    if (lab.kind === "hierarchical") return hierarchical(points, value, link);
    if (lab.kind === "dbscan") return dbscan(points, value, min);
    if (lab.kind === "hdbscan") return hdbscan(points, value);
    return null;
  }, [lab, points, value, link, min]);
  const raw = useMemo(() => (lab.kind === "lof" ? lof(points, value) : lab.kind === "isolation-forest" ? isolationForest(points, value, 11) : null), [lab, points, value]);
  const heat = useMemo(() => {
    if (!raw) return undefined;
    const lo = Math.min(...raw), hi = Math.max(...raw);
    return raw.map((v) => (v - lo) / (hi - lo || 1));
  }, [raw]);
  const best = useMemo(() => (steps ? score("ari", truth, bestKMeans(points, value, 5).labels) : 0), [steps, truth, points, value]);

  const groups = steps?.[shown].labels ?? mix?.labels ?? labels ?? undefined;
  const ari = groups ? score("ari", truth, groups) : 0;
  const facts: [string, string][] = raw
    ? [[t.auc, fixed(score("auc", strays.map(Number), raw), 2, lang)]]
    : [
        [t.ari, fixed(ari, 2, lang)],
        ...(steps ? ([[t.spread, fixed(steps[shown].labels.reduce((s, l, i) => s + (points[i][0] - steps[shown].centres[l][0]) ** 2 + (points[i][1] - steps[shown].centres[l][1]) ** 2, 0), 2, lang)]] as [string, string][]) : []),
        ...(labels ? ([[t.found, String(new Set(labels.filter((l) => l >= 0)).size)]] as [string, string][]) : []),
        ...(lab.kind === "dbscan" || lab.kind === "hdbscan" ? ([[t.stray, String(labels!.filter((l) => l < 0).length)]] as [string, string][]) : []),
        ...(mix ? ([[t.sure, String(mix.sure.filter((v) => v < 0.9).length)]] as [string, string][]) : []),
      ];
  const quiet = "btn-soft self-end";
  return (
    <LabFrame
      lang={lang} intro={odd ? t.odd : t.intro} tries={lab.tries}
      now={{ facts: { value, scene, link, min, circles, ari, ...(steps && { rounds: shown, done: shown === steps.length - 1 }), ...(raw && { auc: score("auc", strays.map(Number), raw) }), ...(labels && { groups: new Set(labels.filter((l) => l >= 0)).size }) } }}
      picture={<>
        <Points points={points} alt={t.alt} groups={groups} heat={heat} marked={odd ? strays : undefined} centres={steps?.[shown].centres} ellipses={mix?.parts} ring={lab.kind === "dbscan" ? value : undefined} />
        {lab.kind === "dbscan" && <p className="mt-3 text-sm text-muted">{t.ring}</p>}
      </>}
      controls={<>
        <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
          <Slider id="lab-main" label={lab.label[lang]} shown={decimal(value, lang)} min={0} max={lab.values.length - 1} value={at} onChange={(v) => { setAt(v); setRound(0); }} />
          {lab.kind === "hierarchical" && <div className="col-span-2 grid"><Pick label={t.link} value={link} options={LINKS.map((v, i) => ({ value: v, label: t.links[i] }))} onChange={setLink} /></div>}
          {lab.kind === "dbscan" && <Slider id="lab-min" label={t.min} shown={String(min)} min={2} max={20} value={min} onChange={setMin} />}
          {lab.kind === "gmm" && <Pick label={t.form} value={circles} options={t.forms.map((label, value) => ({ value, label }))} onChange={setCircles} />}
          <Pick label={t.points} value={scene} options={(odd ? (["odd", "moons"] as const) : (["blobs", "stretched", "densities", "moons"] as const)).map((s) => ({ value: s, label: s === "odd" ? t.oddScene : t[s] }))} onChange={(s) => { setScene(s); setRound(0); }} />
          <button type="button" onClick={() => { setSeed((s) => s + 1); setRound(0); }} className={quiet}>{labText[lang].shuffle}</button>
          {steps && <>
            <button type="button" onClick={() => { setStart((s) => s + 1); setRound(0); }} className={quiet}>{t.again}</button>
            <button type="button" disabled={shown === steps.length - 1} onClick={() => setRound(shown + 1)} className={quiet}>{t.next}</button>
          </>}
        </div>
        {steps && <p className="mt-5 text-sm tabular-nums text-soft" aria-live="polite">{t.round} {shown} {t.of} {steps.length - 1}</p>}
        <dl className="mt-6 space-y-3" aria-live="polite">
          {facts.map(([name, v]) => <div key={name} className="flex items-baseline justify-between gap-6 border-t border-hair pt-3"><dt className="text-sm text-soft">{name}</dt><dd className="text-xl font-medium tabular-nums">{v}</dd></div>)}
        </dl>
        {!odd && <p className="mt-3 text-sm leading-6 text-muted">{t.ariNote}{steps && ` ${lang === "en" ? "Ten careful starts reach" : "Sepuluh awal yang hati-hati mencapai"} ${fixed(best, 2, lang)}.`}</p>}
      </>}
    />
  );
}
