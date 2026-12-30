"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PictureLab as Config } from "@/content/lessons/labs";
import { fixed, type Lang } from "@/lib/i18n";
import data from "@/research/lessons/pictures.json";
import { LabFrame, Slider } from "./lab-ui";
import { Points } from "./points";

type Method = { steps: { error: number; images: string[] }[]; parts?: number[][] };
const methods = data.methods as Record<string, Method>;
const copy = {
  en: { intro: "Four handwritten digits of 64 pixels each, squeezed into a few numbers and rebuilt. Recorded results.", before: "Original", after: "Rebuilt", error: "Average error per pixel", saved: "Numbers kept per picture", parts: "The first eight building blocks. Purple adds ink, teal removes it.", map: "400 handwritten digits placed on a flat map. The method never saw which digit is which. Recorded results.", straight: "The same digits with PCA", alt: "Map of digits, coloured by the true digit", perplexity: "Colour and shape show the true digit. Ten digits share nine styles, so 0 and 9 look the same." },
  id: { intro: "Empat angka tulisan tangan, masing-masing 64 piksel, diperas menjadi beberapa angka lalu dibangun lagi. Hasil rekaman.", before: "Asli", after: "Dibangun lagi", error: "Kesalahan rata-rata per piksel", saved: "Angka yang disimpan per gambar", parts: "Delapan bagian penyusun pertama. Ungu menambah tinta, toska menghapusnya.", map: "400 angka tulisan tangan di peta datar. Metodenya tidak pernah tahu angka apa itu. Hasil rekaman.", straight: "Angka yang sama dengan PCA", alt: "Peta angka, berwarna menurut angka aslinya", perplexity: "Warna dan bentuk menunjukkan angka aslinya. Sepuluh angka berbagi sembilan gaya, jadi 0 dan 9 terlihat sama." },
};
const decode = (s: string) => [...s].map((c) => parseInt(c, 17) / 16);

function Tile({ values, signed, label }: { values: number[]; signed?: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = canvas.current!.getContext("2d")!;
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 8, 8);
    values.forEach((v, i) => {
      g.globalAlpha = Math.abs(v);
      g.fillStyle = signed && v < 0 ? "#0f9488" : signed ? "#5b1f57" : "#2b2a33";
      g.fillRect(i % 8, Math.floor(i / 8), 1, 1);
    });
    g.globalAlpha = 1;
  }, [values, signed]);
  return <canvas ref={canvas} width={8} height={8} role="img" aria-label={label} className="aspect-square w-full rounded-[4px] [image-rendering:pixelated]" />;
}

/** Centres a recorded map and leaves room for the marks at the edge. */
const fit = (points: [number, number][]) => {
  const side = [0, 1].map((d) => { const v = points.map((p) => p[d]); return [Math.min(...v), Math.max(...v)]; });
  const reach = Math.max(...side.map(([lo, hi]) => hi - lo)) / 2 / 0.95;
  return points.map((p) => p.map((v, d) => (v - (side[d][0] + side[d][1]) / 2) / reach) as [number, number]);
};
const flat = fit(data.tsne.pca as [number, number][]);
const keys = Object.keys(data.tsne.maps).map(Number).sort((a, b) => a - b);

export function PictureLab({ lab, lang }: { lab: Config; lang: Lang }) {
  const t = copy[lang];
  const [at, setAt] = useState(3);
  const method = methods[lab.method];
  const originals = useMemo(() => data.original.map(decode), []);
  const step = method?.steps[at];
  const images = useMemo(() => step?.images.map(decode) ?? [], [step]);
  const key = String(keys[Math.min(at, keys.length - 1)]) as keyof typeof data.tsne.maps;
  const map = useMemo(() => fit(data.tsne.maps[key] as [number, number][]), [key]);
  if (lab.method === "tsne") {
    return (
      <LabFrame lang={lang} intro={t.map} tries={lab.tries} now={{ facts: { spread: Number(key) } }}
        picture={<Points points={map} groups={data.tsne.labels} alt={t.alt} />}
        controls={<div className="text-sm text-soft">
          <Slider id="lab-main" label="perplexity" shown={key} min={0} max={keys.length - 1} value={at} onChange={setAt} />
          <p className="mt-3 leading-6 text-muted">{t.perplexity}</p>
          <p className="mb-2 mt-6 font-medium text-ink">{t.straight}</p>
          <div className="max-w-64"><Points points={flat} groups={data.tsne.labels} alt={`PCA. ${t.alt}`} /></div>
        </div>}
      />
    );
  }
  return (
    <LabFrame lang={lang} intro={t.intro} tries={lab.tries} now={{ facts: { kept: data.ranks[at], error: step.error } }}
      picture={<div className="space-y-5 text-sm text-soft">
        {([[t.before, originals], [t.after, images]] as const).map(([name, list]) => (
          <div key={name}><p className="mb-2">{name}</p><div className="grid grid-cols-4 gap-2">{list.map((v, i) => <Tile key={i} values={v} label={`${name} ${i + 1}`} />)}</div></div>
        ))}
      </div>}
      controls={<div className="text-sm text-soft">
        <Slider id="lab-main" label={t.saved} shown={`${data.ranks[at]} / 64`} min={0} max={data.ranks.length - 1} value={at} onChange={setAt} />
        <dl className="mt-5 flex items-baseline justify-between border-t border-hair pt-3"><dt>{t.error}</dt><dd className="text-xl font-medium tabular-nums text-ink" aria-live="polite">{fixed(step.error, 3, lang)}</dd></dl>
        {method.parts && <><p className="mb-2 mt-6 max-w-[46ch] leading-6">{t.parts}</p><div className="grid grid-cols-8 gap-1.5">{method.parts.map((v, i) => <Tile key={i} values={v} signed label={`${i + 1}`} />)}</div></>}
      </div>}
    />
  );
}
