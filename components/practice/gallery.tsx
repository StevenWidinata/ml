"use client";

import { useEffect, useRef, useState } from "react";
import { groupStyle } from "@/components/sim/points";
import type { Lang } from "@/lib/i18n";

type Tile = { label: string; pixels: string };
type Clip = { label: string; wave: string; picture: string; size: [number, number] };
export type Media = { tiles?: Tile[]; mean?: Tile[]; clips?: Clip[]; graph?: { nodes: [number, number, number][]; links: [number, number][]; names: string[] } };
const copy = {
  en: { tiles: "Four training pictures of each shape", mean: "The average of all pictures per shape", clips: "Two training clips of each call. Time runs to the right, pitch upwards.", play: "Play", stop: "Stop", graph: "140 of the papers with a known field, and the links between them", alt: "A network of papers. Papers of one field sit close together" },
  id: { tiles: "Empat gambar latih dari tiap bentuk", mean: "Rata-rata semua gambar per bentuk", clips: "Dua klip latih dari tiap suara. Waktu ke kanan, nada ke atas.", play: "Putar", stop: "Berhenti", graph: "140 makalah yang bidangnya diketahui dan tautan di antaranya", alt: "Jaringan makalah. Makalah satu bidang saling berdekatan" },
};

function Grey({ digits, width, height, label, className = "" }: { digits: string; width: number; height: number; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = canvas.current!.getContext("2d")!, image = g.createImageData(width, height);
    for (let i = 0; i < digits.length; i++) {
      const v = +digits[i] / 9;
      image.data.set([21 + v * 223, 17 + v * 217, 13 + v * 204, 255], i * 4); // from the dark field colour to the paper colour
    }
    g.putImageData(image, 0, 0);
  }, [digits, width, height]);
  return <canvas ref={canvas} width={width} height={height} role="img" aria-label={label} className={`w-full rounded-lg [image-rendering:pixelated] ${className}`} />;
}

function Clips({ clips, lang }: { clips: Clip[]; lang: Lang }) {
  const t = copy[lang], [playing, setPlaying] = useState<number | null>(null), sound = useRef<{ context: AudioContext; source?: AudioBufferSourceNode }>(null);
  useEffect(() => () => void sound.current?.context.close(), []);
  function play(i: number) {
    sound.current ??= { context: new AudioContext() };
    const { context, source } = sound.current;
    if (source) { source.onended = null; source.stop(); }
    if (playing === i) return setPlaying(null);
    const bytes = Uint8Array.from(atob(clips[i].wave), (c) => c.charCodeAt(0)), rate = 2000, up = 4; // browsers accept 3,000 Hz and more, so each value is stretched to four
    const buffer = context.createBuffer(1, bytes.length * up, rate * up), out = buffer.getChannelData(0);
    for (let k = 0; k < out.length; k++) { const a = Math.floor(k / up), f = k / up - a, v = (j: number) => (bytes[Math.min(j, bytes.length - 1)] - 128) / 127; out[k] = v(a) * (1 - f) + v(a + 1) * f; }
    const next = context.createBufferSource();
    next.buffer = buffer;
    next.connect(context.destination);
    next.onended = () => setPlaying(null);
    void context.resume();
    next.start();
    sound.current.source = next;
    setPlaying(i);
  }
  return (
    <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-5">
      {clips.map((c, i) => (
        <li key={i}>
          <Grey digits={c.picture} width={c.size[0]} height={c.size[1]} label={c.label} className="aspect-square" />
          <div className="mt-1 flex items-center justify-between text-sm"><span className="text-soft">{c.label}</span><button type="button" onClick={() => play(i)} aria-label={`${playing === i ? t.stop : t.play} ${c.label} ${Math.floor(i % 2) + 1}`} className="h-11 cursor-pointer rounded-lg px-2 font-medium text-lamp transition-colors hover:text-paper">{playing === i ? t.stop : t.play}</button></div>
        </li>
      ))}
    </ul>
  );
}

/** Pictures, sounds or the network, when the data has them. */
export function Gallery({ data, lang }: { data: Media; lang: Lang }) {
  const t = copy[lang], { tiles, mean, clips, graph } = data;
  if (!tiles && !clips && !graph) return null;
  return (
    <div className="mb-14 md:mb-20">
      {tiles && mean && (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
          <div><p className="text-soft">{t.tiles}</p><ul className="mt-4 grid grid-cols-5 grid-rows-4 gap-2 [grid-auto-flow:column] sm:gap-3">{tiles.map((p, i) => <li key={i}><Grey digits={p.pixels} width={16} height={16} label={p.label} className="aspect-square" /></li>)}</ul></div>
          <div><p className="text-soft">{t.mean}</p><ul className="mt-4 grid grid-cols-5 gap-2 text-center text-xs text-muted sm:gap-3 sm:text-sm">{mean.map((p) => <li key={p.label}><Grey digits={p.pixels} width={16} height={16} label={p.label} className="aspect-square" /><span className="mt-1 block">{p.label}</span></li>)}</ul></div>
        </div>
      )}
      {clips && <><p className="text-soft">{t.clips}</p><Clips clips={clips} lang={lang} /></>}
      {graph && (
        <figure className="rounded-2xl bg-panel p-5 md:p-6">
          <figcaption className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft"><span className="mr-auto text-base">{t.graph}</span>{graph.names.map((n, k) => <span key={n} className="flex items-center gap-2"><svg width="12" height="12" viewBox="-6 -6 12 12" aria-hidden="true"><Mark k={k} /></svg>{n}</span>)}</figcaption>
          <svg viewBox="-12 -12 1024 624" className="mt-4 w-full" role="img" aria-label={t.alt}>
            {graph.links.map(([a, b], i) => <line key={i} x1={graph.nodes[a][0] * 1000} y1={graph.nodes[a][1] * 600} x2={graph.nodes[b][0] * 1000} y2={graph.nodes[b][1] * 600} stroke="var(--color-muted)" strokeOpacity="0.45" />)}
            {graph.nodes.map(([x, y, k], i) => <g key={i} transform={`translate(${x * 1000} ${y * 600}) scale(1.35)`}><Mark k={k} /></g>)}
          </svg>
        </figure>
      )}
    </div>
  );
}
function Mark({ k }: { k: number }) {
  const { color, shape } = groupStyle(k);
  return shape === 0 ? <circle r="4.5" fill={color} /> : <rect x="-4" y="-4" width="8" height="8" fill={color} />;
}
