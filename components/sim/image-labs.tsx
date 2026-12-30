"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import images from "@/content/cases/images.json";
import type { TextLab } from "@/content/lessons/labs";
import { fixed, type Lang } from "@/lib/i18n";
import { filter, overlap, suppress, type Box } from "@/lib/sim/signals";
import { LabFrame, Pick, Slider } from "./lab-ui";

const FILTERS: { en: string; id: string; k: number[] }[] = [
  { en: "Upright edges", id: "Tepi tegak", k: [-1, 0, 1, -2, 0, 2, -1, 0, 1] },
  { en: "Level edges", id: "Tepi mendatar", k: [-1, -2, -1, 0, 0, 0, 1, 2, 1] },
  { en: "Any edge", id: "Tepi apa pun", k: [-1, -1, -1, -1, 8, -1, -1, -1, -1] },
  { en: "Blur", id: "Buram", k: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
  { en: "Do nothing", id: "Tidak mengubah", k: [0, 0, 0, 0, 1, 0, 0, 0, 0] },
];
const copy = {
  en: { cnn: "A filter is nine numbers. It slides over the picture, multiplies and adds. A CNN learns these numbers itself. Here you set them.", shape: "Picture", preset: "Filter", own: "Your own", numbers: "The nine numbers", before: "Picture", after: "After the filter", pool: "Negative parts removed, then halved in size", key: "Purple is positive, teal is negative.", weight: "Row and column", box: "A detector proposes many boxes. Two settings decide which ones stay. The dashed boxes are the true objects.", sure: "Smallest confidence that counts", same: "Overlap that makes two boxes the same", kept: "Boxes kept", found: "Objects found", wrong: "Extra boxes", alt: "Three objects with the boxes a detector proposed", note: "A box counts as a hit when it overlaps a free object by at least 0.5." },
  id: { cnn: "Filter adalah sembilan angka. Ia bergeser di atas gambar, mengalikan, dan menjumlahkan. CNN mempelajari angka ini sendiri. Di sini kamu yang mengaturnya.", shape: "Gambar", preset: "Filter", own: "Buatanmu", numbers: "Sembilan angkanya", before: "Gambar", after: "Setelah filter", pool: "Bagian negatif dibuang, lalu ukurannya dibagi dua", key: "Ungu berarti positif, toska berarti negatif.", weight: "Baris dan kolom", box: "Detektor mengusulkan banyak kotak. Dua setelan menentukan mana yang tersisa. Kotak putus-putus adalah objek aslinya.", sure: "Keyakinan terkecil yang dihitung", same: "Tumpang tindih yang berarti kotak sama", kept: "Kotak tersisa", found: "Objek ditemukan", wrong: "Kotak berlebih", alt: "Tiga objek dengan kotak usulan detektor", note: "Kotak dihitung kena kalau tumpang tindihnya dengan objek yang belum terpakai minimal 0,5." },
};
export function Plane({ values, side, signed, label }: { values: number[]; side: number; signed?: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = canvas.current!.getContext("2d")!, top = Math.max(1e-9, ...values.map(Math.abs)), image = g.createImageData(side, side);
    values.forEach((v, i) => {
      const a = Math.abs(v) / top, from = signed ? 255 : 24, to = !signed ? [250, 250, 250] : v < 0 ? [15, 148, 136] : [91, 31, 87];
      image.data.set([...to.map((c) => from + (c - from) * a), 255], i * 4);
    });
    g.putImageData(image, 0, 0);
  }, [values, side, signed]);
  return <canvas ref={canvas} width={side} height={side} role="img" aria-label={label} className="aspect-square w-full rounded-lg border border-hair [image-rendering:pixelated]" />;
}
const pictures = [0, 4, 8, 12, 16].map((i) => images.tiles[i]);

export function FilterLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [shape, setShape] = useState(3);
  const [kernel, setKernel] = useState(FILTERS[0].k);
  const picture = useMemo(() => [...pictures[shape].pixels].map(Number), [shape]);
  const after = useMemo(() => filter(picture, 16, kernel), [picture, kernel]);
  const pooled = useMemo(() => Array.from({ length: 64 }, (_, i) => { const r = Math.floor(i / 8) * 2, c = (i % 8) * 2; return Math.max(0, after[r * 16 + c], after[r * 16 + c + 1], after[r * 16 + 16 + c], after[r * 16 + 17 + c]); }), [after]);
  const preset = FILTERS.findIndex((f) => f.k.every((v, i) => v === kernel[i]));
  return (
    <LabFrame lang={lang} intro={t.cnn} tries={lab.tries} now={{ facts: { shape, preset } }}
      picture={<div className="grid grid-cols-2 gap-4 text-sm text-soft">
        <div><p className="mb-2">{t.before}</p><Plane values={picture} side={16} label={pictures[shape].label} /></div>
        <div><p className="mb-2">{t.after}</p><Plane values={after} side={16} signed label={t.after} /></div>
        <p className="col-span-2 text-muted">{t.key}</p>
      </div>}
      controls={<div className="text-sm text-soft">
        <div className="grid grid-cols-2 gap-x-5">
          <Pick label={t.shape} value={shape} options={pictures.map((p, i) => ({ value: i, label: p.label }))} onChange={setShape} />
          <Pick label={t.preset} value={preset} options={[...FILTERS.map((f, i) => ({ value: i, label: f[lang] })), ...(preset < 0 ? [{ value: -1, label: t.own }] : [])]} onChange={(i) => i >= 0 && setKernel(FILTERS[i].k)} />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5">
          <div><p className="mb-2">{t.numbers}</p><div className="grid grid-cols-3 gap-1.5">{kernel.map((v, i) => <input key={i} type="number" min={-9} max={9} step={1} value={v} aria-label={`${t.weight} ${Math.floor(i / 3) + 1}, ${(i % 3) + 1}`} onChange={(e) => setKernel(kernel.map((k, j) => (j === i ? Math.max(-9, Math.min(9, Math.round(+e.target.value) || 0)) : k)))} className="control h-12 w-full text-center text-base tabular-nums" />)}</div></div>
          <div><p className="mb-2">{t.pool}</p><Plane values={pooled} side={8} signed label={t.pool} /></div>
        </div>
      </div>}
    />
  );
}

const OBJECTS: Box[] = [{ x: 6, y: 14, w: 26, h: 34, score: 1 }, { x: 44, y: 22, w: 22, h: 30, score: 1 }, { x: 57, y: 27, w: 24, h: 30, score: 1 }];
const PROPOSED: Box[] = [{ x: 7, y: 13, w: 26, h: 35, score: 0.94 }, { x: 10, y: 17, w: 25, h: 33, score: 0.81 }, { x: 3, y: 11, w: 27, h: 32, score: 0.66 }, { x: 44, y: 21, w: 22, h: 31, score: 0.9 }, { x: 47, y: 24, w: 21, h: 30, score: 0.72 }, { x: 58, y: 27, w: 23, h: 31, score: 0.78 }, { x: 60, y: 30, w: 24, h: 28, score: 0.55 }, { x: 80, y: 5, w: 13, h: 14, score: 0.41 }, { x: 30, y: 48, w: 15, h: 9, score: 0.28 }];
export function BoxLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [sure, setSure] = useState(0.25);
  const [same, setSame] = useState(0.9);
  const kept = suppress(PROPOSED, sure, same), free = new Set(OBJECTS.keys());
  let hits = 0;
  for (const i of kept) { const o = [...free].find((k) => overlap(OBJECTS[k], PROPOSED[i]) >= 0.5); if (o !== undefined) { free.delete(o); hits++; } }
  const facts: [string, string][] = [[t.kept, String(kept.length)], [t.found, `${hits} / 3`], [t.wrong, String(kept.length - hits)]];
  return (
    <LabFrame lang={lang} intro={t.box} tries={lab.tries} now={{ facts: { hits, wrong: kept.length - hits } }}
      picture={<svg viewBox="0 0 100 64" role="img" aria-label={t.alt} className="w-full rounded-lg bg-well">
        {OBJECTS.map((o, i) => <g key={i}><ellipse cx={o.x + o.w / 2} cy={o.y + o.h * 0.66} rx={o.w / 2} ry={o.h * 0.34} fill="#d8cbb0" /><circle cx={o.x + o.w / 2} cy={o.y + o.h * 0.22} r={o.h * 0.22} fill="#c2b28f" /><rect x={o.x} y={o.y} width={o.w} height={o.h} fill="none" stroke="#6e7b91" strokeWidth="0.4" strokeDasharray="1.4 1" /></g>)}
        {kept.map((i) => { const b = PROPOSED[i]; return <g key={i}><rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="#5b1f57" strokeWidth="0.7" /><text x={b.x + 0.8} y={b.y - 0.9} fontSize="3.4" fill="#2b2a33">{fixed(b.score, 2, lang)}</text></g>; })}
      </svg>}
      controls={<>
        <div className="grid grid-cols-2 gap-y-4 text-sm text-soft">
          <Slider id="lab-main" label={t.sure} shown={fixed(sure, 2, lang)} min={0} max={0.95} step={0.05} value={sure} onChange={setSure} />
          <Slider id="lab-same" label={t.same} shown={fixed(same, 2, lang)} min={0.05} max={0.95} step={0.05} value={same} onChange={setSame} />
        </div>
        <Facts rows={facts} />
        <p className="mt-3 text-sm leading-6 text-muted">{t.note}</p>
      </>}
    />
  );
}
export function Facts({ rows }: { rows: [string, string][] }) {
  return <dl className="mt-6 space-y-3" aria-live="polite">{rows.map(([name, v]) => <div key={name} className="flex items-baseline justify-between gap-6 border-t border-hair pt-3"><dt className="text-sm text-soft">{name}</dt><dd className="text-xl font-medium tabular-nums">{v}</dd></div>)}</dl>;
}
