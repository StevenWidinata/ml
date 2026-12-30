"use client";

import { useCallback, useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { ChartHelp } from "@/components/lesson/mission";
import type { CurveLab as Config } from "@/content/lessons/labs";
import { decimal, fixed, type Lang } from "@/lib/i18n";
import { curveError, fitCurve, makePoints, type Truth } from "@/lib/sim/curves";
import { LabFrame, labText, ONE, Pick, Slider, ZERO } from "./lab-ui";
import { useScores } from "./use-scores";

const xs = Array.from({ length: 121 }, (_, i) => i / 60 - 1);
const px = (x: number) => ((x + 1) / 2) * 400;
const py = (y: number) => 150 - Math.max(-1.4, Math.min(1.4, y)) * 120;

export function CurveLab({ lab, lang }: { lab: Config; lang: Lang }) {
  const t = labText[lang];
  const [at, setAt] = useState(lab.values.indexOf(lab.start));
  const [truth, setTruth] = useState<Truth>(lab.truth ?? "wave");
  const [noise, setNoise] = useState(lab.noise ?? 0.16);
  const [mix, setMix] = useState(0.5);
  const [seed, setSeed] = useState(7);
  const points = useMemo(() => makePoints(truth, noise, seed), [truth, noise, seed]);
  const curve = useMemo(() => fitCurve(lab.kind, points, lab.values[at], mix), [lab, points, at, mix]);
  const run = useCallback((value: number) => curveError(lab.kind, points, value, mix), [lab.kind, points, mix]);
  const { scores, stale } = useScores(lab.values, run);
  const path = xs.map((x, i) => `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(curve.at(x)).toFixed(1)}`).join("");
  const band = useMemo(() => {
    if (!curve.spread) return null;
    const edge = (sign: number) => xs.map((x) => `${px(x).toFixed(1)} ${py(curve.at(x) + sign * 1.645 * curve.spread!(x)).toFixed(1)}`);
    return `M${[...edge(1), ...edge(-1).reverse()].join("L")}Z`;
  }, [curve]);
  const best = scores ? scores.reduce((b, s, i) => (s.cv < scores[b].cv ? i : b), 0) : 0;
  const biggest = curve.weights && Math.max(1e-9, ...curve.weights.map(Math.abs));
  // One wild fold must not flatten the rest of the chart.
  const cap = 0.6;
  return (
    <LabFrame
      lang={lang} intro={t.curve} tries={lab.tries} now={{ shape: truth, facts: { at: lab.values[at], mix, zeros: curve.weights?.filter((w) => w === 0).length ?? 0 }, best: !!scores && !stale && at === best }}
      picture={
        <>
          <svg viewBox="0 0 400 300" role="img" aria-label={`${t.truth}, ${t.fit}`} className="w-full rounded-lg bg-well">
            {band && <path d={band} fill={ONE} fillOpacity="0.18" />}
            {points.map((p, i) => <circle key={i} cx={px(p.x)} cy={py(p.y)} r="3.5" fill="none" stroke="#0f9488" strokeWidth="1.6" />)}
            <path d={path} fill="none" stroke="#5b1f57" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
            <span><span aria-hidden="true" className="mr-2 inline-block size-2.5 rounded-full border-2 border-[#0f9488]" />{t.truth}</span>
            <span><span aria-hidden="true" className="mr-2 inline-block h-0.5 w-5 bg-group-a align-middle" />{t.fit}</span>
            {band && <span><span aria-hidden="true" className="mr-2 inline-block h-3 w-5 bg-group-a/30 align-middle" />{t.band}</span>}
          </p>
          {curve.weights && lab.kind !== "linear" && (
            <div className="mt-6 text-sm">
              <p className="text-muted">{t.weights}</p>
              <div className="mt-2 flex h-20 items-end gap-1" aria-hidden="true">
                {curve.weights.map((w, i) => <span key={i} className="flex-1 rounded-t-sm bg-group-a" style={{ height: w === 0 ? 0 : `${Math.max(3, (Math.abs(w) / biggest!) * 100)}%` }} />)}
              </div>
              <div className="h-px bg-hair" />
              <p className="mt-2 tabular-nums text-soft">{t.zero(curve.weights.filter((w) => w === 0).length)}</p>
            </div>
          )}
        </>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
            <Slider id="lab-main" label={lab.label[lang]} shown={decimal(lab.values[at], lang)} min={0} max={lab.values.length - 1} value={at} onChange={setAt} />
            <Slider id="lab-noise" label={t.noise} shown={fixed(noise, 2, lang)} min={0.02} max={0.4} step={0.02} value={noise} onChange={setNoise} />
            {lab.mix && <Pick label={t.mix} value={mix} options={[0.1, 0.5, 0.9].map((v, i) => ({ value: v, label: t.mixes[i] }))} onChange={setMix} />}
            <Pick label={t.shape} value={truth} options={(["wave", "line", "bend"] as const).map((s) => ({ value: s, label: t[s] }))} onChange={setTruth} />
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="btn-soft self-end">{t.shuffle}</button>
          </div>
          {scores ? (
            <div className={stale ? "opacity-50" : undefined} aria-busy={stale}>
              <h3 className="mb-2 mt-6 font-medium">{t.chart}</h3>
              <ChartHelp lang={lang} />
              <LineChart lang={lang} x={lab.values} even percent={false} marker={lab.values[at]} series={[{ name: t.cv, color: ONE, values: scores.map((s) => Math.min(cap, s.cv)) }, { name: t.train, color: ZERO, values: scores.map((s) => Math.min(cap, s.train)), dashed: true }]} xLabel={lab.label[lang]} yLabel={t.error} range={[0, cap]} ticks={[0, 0.2, 0.4, 0.6]} />
              <p className="mt-1 text-sm tabular-nums text-soft">{t.best(decimal(lab.values[best], lang), fixed(scores[best].cv, 3, lang))}</p>
            </div>
          ) : <p className="mt-6 min-h-40 text-sm text-muted">{t.computing}</p>}
        </>
      }
    />
  );
}
