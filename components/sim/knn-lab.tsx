"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { ChartHelp, MissionCard } from "@/components/lesson/mission";
import { fixed, type Lang } from "@/lib/i18n";
import { curve, makeRows, neighbours, vote, type Metric, type Row, type Shape, type Weights } from "@/lib/sim/knn";

const MAX_K = 60;
const GRID = 48;
const RAW_SCALE = 0.03; // Income spans about 30 times more units than age once both are in thousands.
const ONE = "#5b1f57";
const ZERO = "#0f9488";

const copy = {
  en: {
    title: "Try it: will this customer stay?",
    intro: "160 made-up customers. Move over the plot to place a new one and watch its neighbours vote.",
    stays: "stays", leaves: "leaves", age: "Age", income: "Income",
    shape: "Pattern", moons: "Moons", rings: "Rings", blobs: "Two groups",
    k: "Neighbours (k)", noise: "Noise", weights: "Votes", uniform: "Equal", distance: "Closer counts more",
    metric: "Distance", euclidean: "Straight line", manhattan: "City blocks",
    scale: "Put both columns on one scale", shuffle: "Draw new customers",
    voteText: (n: number, k: number, name: string) => `${n} of ${k} neighbours say ${name}`,
    train: "On its own training rows", cv: "5-fold cross-validation", accuracy: "Accuracy",
    chart: "The same data, every k",
    best: (k: number, v: string) => `Best k by cross-validation here: ${k} (${v})`,
    tryTitle: "Predict first, then test",
    tries: [
      "Set k to 1. Which of the two scores will reach 100%, and should you believe it?",
      "Untick the scale box. Which column will the model stop looking at?",
      "Raise the noise. Will the best k go up or down?",
    ],
    rows: "Look at the rows", label: "Result",
    canvas: "Plot of customers by age and income. Use the arrow keys to move the new customer.",
  },
  id: {
    title: "Coba: apakah pelanggan ini bertahan?",
    intro: "160 pelanggan buatan. Gerakkan kursor di atas plot untuk menaruh pelanggan baru dan lihat tetangganya memilih.",
    stays: "bertahan", leaves: "pergi", age: "Umur", income: "Pendapatan",
    shape: "Pola", moons: "Bulan sabit", rings: "Cincin", blobs: "Dua kelompok",
    k: "Tetangga (k)", noise: "Noise", weights: "Suara", uniform: "Sama rata", distance: "Dekat lebih berat",
    metric: "Jarak", euclidean: "Garis lurus", manhattan: "Blok kota",
    scale: "Samakan skala kedua kolom", shuffle: "Buat pelanggan baru",
    voteText: (n: number, k: number, name: string) => `${n} dari ${k} tetangga memilih ${name}`,
    train: "Di baris latihnya sendiri", cv: "Cross-validation 5 fold", accuracy: "Akurasi",
    chart: "Data yang sama, semua nilai k",
    best: (k: number, v: string) => `k terbaik menurut cross-validation di sini: ${k} (${v})`,
    tryTitle: "Tebak dulu, lalu uji",
    tries: [
      "Ubah k menjadi 1. Skor mana yang akan mencapai 100%, dan apakah bisa dipercaya?",
      "Hapus centang skala. Kolom mana yang tidak lagi diperhatikan model?",
      "Naikkan noise. Apakah k terbaik akan naik atau turun?",
    ],
    rows: "Lihat barisnya", label: "Hasil",
    canvas: "Plot pelanggan menurut umur dan pendapatan. Pakai tombol panah untuk memindahkan pelanggan baru.",
  },
};

const age = (x: number) => Math.round(49 + x * 31);
const income = (y: number) => Math.round((45 + y * 42) * 10) * 100;

function mark(g: CanvasRenderingContext2D, x: number, y: number, label: number, size: number) {
  g.beginPath();
  if (label) g.arc(x, y, size, 0, Math.PI * 2);
  else {
    g.moveTo(x - size, y - size);
    g.lineTo(x + size, y + size);
    g.moveTo(x + size, y - size);
    g.lineTo(x - size, y + size);
  }
  g.stroke();
}

export function KnnLab({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shape, setShape] = useState<Shape>("moons");
  const [noise, setNoise] = useState(0.22);
  const [seed, setSeed] = useState(19);
  const [k, setK] = useState(9);
  const [weights, setWeights] = useState<Weights>("uniform");
  const [metric, setMetric] = useState<Metric>("euclidean");
  const [scaled, setScaled] = useState(true);
  const [query, setQuery] = useState({ x: 0.08, y: 0.1 });
  const [size, setSize] = useState(0);

  const xScale = scaled ? 1 : RAW_SCALE;
  const rows = useMemo(() => makeRows(shape, noise, seed), [shape, noise, seed]);
  // Sorting is the slow part and does not depend on k, so dragging k stays smooth.
  // Only the canvas needs it, so the server and the first render skip it.
  const drawn = size > 0;
  const cells = useMemo(() => {
    if (!drawn) return [];
    const centre = (i: number) => ((i + 0.5) / GRID) * 2 - 1;
    return Array.from({ length: GRID * GRID }, (_, i) =>
      neighbours(rows, centre(i % GRID), -centre(Math.floor(i / GRID)), { metric, xScale }).slice(0, MAX_K),
    );
  }, [drawn, rows, metric, xScale]);
  // The curve is the slow part, so it follows a moment after the slider.
  const later = useDeferredValue(useMemo(() => ({ rows, weights, metric, xScale }), [rows, weights, metric, xScale]));
  const scores = useMemo(() => curve(later.rows, later, MAX_K), [later]);
  const near = useMemo(() => neighbours(rows, query.x, query.y, { metric, xScale }).slice(0, k), [rows, query, metric, xScale, k]);
  const says = vote(near, k, weights) > 0.5 ? 1 : 0;
  const agree = near.filter((n) => n.row.label === says).length;
  const bestK = scores.cv.indexOf(Math.max(...scores.cv)) + 1;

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
    const px = (row: { x: number; y: number }) => [((row.x + 1) / 2) * size, ((1 - row.y) / 2) * size] as const;
    // Paint one pixel per cell, then let the browser enlarge it smoothly.
    const small = document.createElement("canvas");
    small.width = small.height = GRID;
    const s = small.getContext("2d")!;
    cells.forEach((sorted, i) => {
      const p = vote(sorted, k, weights);
      s.globalAlpha = 0.1 + Math.abs(p - 0.5) * 0.5;
      s.fillStyle = p > 0.5 ? ONE : ZERO;
      s.fillRect(i % GRID, Math.floor(i / GRID), 1, 1);
    });
    g.drawImage(small, 0, 0, size, size);
    const [qx, qy] = px(query);
    g.strokeStyle = "rgba(244,234,217,0.55)";
    g.lineWidth = 1;
    g.beginPath();
    near.forEach(({ row }) => {
      g.moveTo(qx, qy);
      g.lineTo(...px(row));
    });
    g.stroke();
    const chosen = new Set(near.map((n) => n.index));
    rows.forEach((row: Row, i) => {
      g.strokeStyle = row.label ? "#5b1f57" : "#0f9488";
      g.lineWidth = chosen.has(i) ? 3 : 1.6;
      mark(g, ...px(row), row.label, chosen.has(i) ? 5.5 : 4);
    });
    g.fillStyle = "#2b2a33";
    g.strokeStyle = "#fbf3e1";
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(qx, qy, 8, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }, [cells, k, weights, query, near, rows, size]);

  const clamp = (v: number) => Math.max(-0.99, Math.min(0.99, v));
  function onPointer(event: PointerEvent<HTMLCanvasElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setQuery({ x: clamp(((event.clientX - box.left) / box.width) * 2 - 1), y: clamp(1 - ((event.clientY - box.top) / box.height) * 2) });
  }
  function onKey(event: KeyboardEvent) {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (!move) return;
    event.preventDefault();
    setQuery((q) => ({ x: clamp(q.x + move[0] * 0.05), y: clamp(q.y + move[1] * 0.05) }));
  }

  const select = "control mt-1 h-12 w-full px-3";
  return (
    <section aria-labelledby="lab" className="rounded-2xl bg-card p-5 md:p-8">
      <h2 id="lab" className="text-2xl font-medium">{t.title}</h2>
      <p className="mt-2 max-w-[65ch] leading-7 text-soft">{t.intro}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <canvas ref={canvas} role="img" aria-label={t.canvas} tabIndex={0} onPointerMove={onPointer} onPointerDown={onPointer} onKeyDown={onKey} className="aspect-square w-full cursor-crosshair touch-pan-y rounded-lg" />
          <div className="mt-2 flex justify-between text-sm text-muted">
            <span>↑ {t.income}</span>
            <span>{t.age} →</span>
          </div>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
            <span><span aria-hidden="true" className="mr-2 inline-block size-2.5 rounded-full border-2 border-group-a" />{t.stays}</span>
            <span><span aria-hidden="true" className="mr-1.5 text-[#0f9488]">×</span>{t.leaves}</span>
          </p>
          <p className="mt-2 text-lg tabular-nums" aria-live="polite">{t.voteText(agree, k, says ? t.stays : t.leaves)}</p>
        </div>

        <div className="min-w-0">
          <MissionCard now={{ shape, cv: scores.cv[k - 1], train: scores.train[k - 1] }} lang={lang} />
          <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
            {/* An output inside a label would steal it from the slider. */}
            <div className="col-span-2">
              <div className="flex justify-between"><label htmlFor="lab-k">{t.k}</label><output htmlFor="lab-k" className="text-base font-medium tabular-nums text-ink">{k}</output></div>
              <input id="lab-k" type="range" min={1} max={MAX_K} value={k} onChange={(e) => setK(+e.target.value)} className="h-8 w-full cursor-pointer accent-change" />
            </div>
            <div className="col-span-2">
              <div className="flex justify-between"><label htmlFor="lab-noise">{t.noise}</label><output htmlFor="lab-noise" className="text-base font-medium tabular-nums text-ink">{fixed(noise, 2, lang)}</output></div>
              <input id="lab-noise" type="range" min={0.04} max={0.4} step={0.02} value={noise} onChange={(e) => setNoise(+e.target.value)} className="h-8 w-full cursor-pointer accent-change" />
            </div>
            <label>{t.shape}
              <select value={shape} onChange={(e) => setShape(e.target.value as Shape)} className={select}>
                {(["moons", "rings", "blobs"] as const).map((s) => <option key={s} value={s}>{t[s]}</option>)}
              </select>
            </label>
            <label>{t.weights}
              <select value={weights} onChange={(e) => setWeights(e.target.value as Weights)} className={select}>
                {(["uniform", "distance"] as const).map((s) => <option key={s} value={s}>{t[s]}</option>)}
              </select>
            </label>
            <label>{t.metric}
              <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)} className={select}>
                {(["euclidean", "manhattan"] as const).map((s) => <option key={s} value={s}>{t[s]}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="btn-soft mt-6">{t.shuffle}</button>
            <label className="col-span-2 flex min-h-12 cursor-pointer items-center gap-3 text-base text-ink">
              <input type="checkbox" checked={scaled} onChange={(e) => setScaled(e.target.checked)} className="size-5 cursor-pointer accent-change" />
              {t.scale}
            </label>
          </div>
          <h3 className="mb-2 mt-6 font-medium">{t.chart}</h3>
          <ChartHelp lang={lang} />
          <LineChart
 lang={lang}
            x={scores.cv.map((_, i) => i + 1)}
            series={[
              { name: t.cv, color: ONE, values: scores.cv },
              { name: t.train, color: ZERO, values: scores.train, dashed: true },
            ]}
            xLabel="k" yLabel={t.accuracy} range={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} marker={k}
          />
          <p className="mt-1 text-sm tabular-nums text-soft">{t.best(bestK, `${fixed(scores.cv[bestK - 1] * 100, 1, lang)}%`)}</p>
        </div>
      </div>
      <h3 className="mt-8 font-medium">{t.tryTitle}</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5 leading-7 text-soft marker:text-muted">
        {t.tries.map((line) => <li key={line}>{line}</li>)}
      </ol>
      <details className="mt-5">
        <summary className="font-medium text-press hover:underline underline-offset-4 min-h-12 cursor-pointer py-3">{t.rows}</summary>
        <table className="mt-2 w-full max-w-md text-left text-sm tabular-nums">
          <thead className="text-muted"><tr><th className="py-1.5 font-normal">{t.age}</th><th className="font-normal">{t.income}</th><th className="font-normal">{t.label}</th></tr></thead>
          <tbody>
            {rows.slice(0, 10).map((row, i) => (
              <tr key={i} className="border-t border-hair"><td className="py-1.5">{age(row.x)}</td><td>{income(row.y).toLocaleString(lang)}</td><td>{row.label ? t.stays : t.leaves}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
