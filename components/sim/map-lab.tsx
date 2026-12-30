"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { ChartHelp } from "@/components/lesson/mission";
import type { MapLab as Config } from "@/content/lessons/labs";
import { decimal, fixed, type Lang } from "@/lib/i18n";
import { makeRows, type Shape } from "@/lib/sim/knn";
import { mlpScores } from "@/lib/sim/mlp";
import { fit, score, type Kind, type Params } from "@/lib/sim/models";
import { LabFrame, labText, ONE, Pick, Slider, ZERO } from "./lab-ui";
import { useScores } from "./use-scores";

const GRID = 56;
const SINGLE = [0];

export function MapLab({ lab, lang }: { lab: Config; lang: Lang }) {
  const t = labText[lang];
  const [at, setAt] = useState(Math.max(0, lab.values.indexOf(lab.start)));
  const [chosen, setChosen] = useState<Params>(() => ({ ...Object.fromEntries((lab.choices ?? []).map((c) => [c.key, c.options[0].value])), ...lab.fixed }));
  const [shape, setShape] = useState<Shape>(lab.shape ?? "moons");
  const [noise, setNoise] = useState(lab.noise ?? 0.22);
  const [seed, setSeed] = useState(19);
  const [size, setSize] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);

  const kind: Kind = lab.kind === "lda" && chosen.own ? "qda" : lab.kind;
  const rows = useMemo(() => makeRows(shape, noise, seed), [shape, noise, seed]);
  const params = useMemo(() => ({ ...chosen, [lab.key]: lab.values[at] }), [chosen, lab, at]);
  // The slider moves first and the map follows, so a slow phone never freezes under the finger.
  const drawn = useDeferredValue(useMemo(() => ({ kind, rows, params }), [kind, rows, params]));
  const map = useMemo(() => {
    const f = fit(drawn.kind, drawn.rows, drawn.params);
    const centre = (i: number) => ((i + 0.5) / GRID) * 2 - 1;
    return Float32Array.from({ length: GRID * GRID }, (_, i) => f(centre(i % GRID), -centre(Math.floor(i / GRID))));
  }, [drawn]);
  const run = useMemo(() => {
    if (kind === "mlp") return mlpScores(rows, { width: chosen.width, rate: chosen.rate, decay: chosen.decay });
    return (value: number) => score(kind, rows, { ...chosen, [lab.key]: value });
  }, [kind, rows, chosen, lab]);
  const { scores, stale } = useScores(lab.values.length ? lab.values : SINGLE, run);

  useEffect(() => {
    const element = canvas.current!;
    const observer = new ResizeObserver(() => setSize(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = canvas.current!;
    if (!size) return;
    const ratio = Math.min(2, devicePixelRatio);
    element.width = element.height = size * ratio;
    const g = element.getContext("2d")!;
    g.scale(ratio, ratio);
    const small = document.createElement("canvas");
    small.width = small.height = GRID;
    const s = small.getContext("2d")!;
    map.forEach((p, i) => {
      s.globalAlpha = 0.08 + Math.abs(p - 0.5) * 0.6;
      s.fillStyle = p > 0.5 ? ONE : ZERO;
      s.fillRect(i % GRID, Math.floor(i / GRID), 1, 1);
    });
    // Hard edges are the truth for trees, so the map is not blurred.
    g.imageSmoothingEnabled = false;
    g.drawImage(small, 0, 0, size, size);
    for (const row of drawn.rows) {
      const x = ((row.x + 1) / 2) * size, y = ((1 - row.y) / 2) * size;
      g.strokeStyle = row.label ? "#5b1f57" : "#0f9488";
      g.lineWidth = 1.8;
      g.beginPath();
      if (row.label) g.arc(x, y, 4, 0, Math.PI * 2);
      else { g.moveTo(x - 3.5, y - 3.5); g.lineTo(x + 3.5, y + 3.5); g.moveTo(x + 3.5, y - 3.5); g.lineTo(x - 3.5, y + 3.5); }
      g.stroke();
    }
  }, [map, drawn, size]);

  const pct = (v: number) => `${fixed(v * 100, 1, lang)}%`;
  const best = scores ? scores.reduce((b, s, i) => (s.cv > scores[b].cv ? i : b), 0) : 0;
  return (
    <LabFrame
      lang={lang} intro={t.map} tries={lab.tries} now={{ shape, facts: params, ...(scores && !stale && { best: at === best, ...scores[Math.min(at, scores.length - 1)] }) }}
      picture={
        <>
          <canvas ref={canvas} role="img" aria-label={t.alt} className="aspect-square w-full rounded-lg" />
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
            <span><span aria-hidden="true" className="mr-2 inline-block size-2.5 rounded-full border-2 border-group-a" />{t.classes[1]}</span>
            <span><span aria-hidden="true" className="mr-1.5 text-[#0f9488]">×</span>{t.classes[0]}</span>
          </p>
        </>
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
            {lab.values.length > 0 && <Slider id="lab-main" label={lab.label[lang]} shown={decimal(lab.values[at], lang)} min={0} max={lab.values.length - 1} value={at} onChange={setAt} />}
            <Slider id="lab-noise" label={t.noise} shown={fixed(noise, 2, lang)} min={0.04} max={0.4} step={0.02} value={noise} onChange={setNoise} />
            {lab.choices?.map((c) => (
              <Pick key={c.key} label={c.label[lang]} value={chosen[c.key]} options={c.options.map((o) => ({ value: o.value, label: o.label[lang] }))} onChange={(v) => setChosen((p) => ({ ...p, [c.key]: v }))} />
            ))}
            <Pick label={t.shape} value={shape} options={(["moons", "rings", "blobs"] as const).map((s) => ({ value: s, label: t[s] }))} onChange={setShape} />
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="btn-soft self-end">{t.shuffle}</button>
          </div>
          {!scores ? (
            <p className="mt-6 min-h-40 text-sm text-muted">{t.computing}</p>
          ) : scores.length > 2 ? (
            <div className={stale ? "opacity-50" : undefined} aria-busy={stale}>
              <h3 className="mb-2 mt-6 font-medium">{t.chart}</h3>
              <ChartHelp lang={lang} />
              <LineChart lang={lang} x={lab.values} even marker={lab.values[at]} series={[{ name: t.cv, color: ONE, values: scores.map((s) => s.cv) }, { name: t.train, color: ZERO, values: scores.map((s) => s.train), dashed: true }]} xLabel={lab.label[lang]} yLabel={t.accuracy} range={[0.4, 1]} ticks={[0.4, 0.6, 0.8, 1]} />
              <p className="mt-1 text-sm tabular-nums text-soft">{t.best(decimal(lab.values[best], lang), pct(scores[best].cv))}</p>
            </div>
          ) : (
            <dl className={`mt-8 grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 tabular-nums ${stale ? "opacity-50" : ""}`} aria-busy={stale}>
              {([["cv", t.cv], ["train", t.train]] as const).map(([key, name]) => (
                <div key={key} className="contents"><dt className="text-soft">{name}</dt><dd className="text-xl font-medium">{pct(scores[Math.min(at, scores.length - 1)][key])}</dd></div>
              ))}
            </dl>
          )}
        </>
      }
    />
  );
}
