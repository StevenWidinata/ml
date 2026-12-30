"use client";

import { useMemo, useState } from "react";
import { hangIn, layOut, makeRows, pieces, strings } from "@/lib/sim/web";
import { labText, LabFrame, Slider } from "./lab-ui";
import { Points } from "./points";
import { grid, say, type LabProps } from "./prep-labs";

const TIES = [1, 2, 3, 5, 8, 15, 30], EACH = 20, NEW = 5;
/** A small stand-in for UMAP: strings to the nearest rows pull, and all other rows push. */
export function WebLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(3), [seed, setSeed] = useState(3), [news, setNews] = useState(false), ties = TIES[at];
  const rows = useMemo(() => makeRows(EACH, seed), [seed]), extra = useMemo(() => makeRows(NEW, seed, true), [seed]);
  const net = useMemo(() => { const links = strings(rows, ties); return { map: layOut(rows.length, links), parts: pieces(rows.length, links), links: links.length }; }, [rows, ties]);
  const placed = useMemo(() => extra.map((r) => hangIn(r.x, rows, net.map, ties)), [extra, rows, net, ties]);
  const right = placed.filter((p, i) => { let best = 0; net.map.forEach((m, j) => { if (Math.hypot(m[0] - p[0], m[1] - p[1]) < Math.hypot(net.map[best][0] - p[0], net.map[best][1] - p[1])) best = j; }); return rows[best].group === extra[i].group; }).length;
  const shown = news ? [...net.map, ...placed] : net.map, groups = [...rows, ...(news ? extra : [])].map((r) => r.group);
  return (
    <LabFrame lang={lang} intro={t("60 made-up rows with five columns, of three kinds. This is a simplified UMAP: strings to the nearest rows pull, and all rows push. The colours are only for you.", "60 baris buatan dengan lima kolom, dari tiga jenis. Ini UMAP yang disederhanakan: tali ke baris terdekat menarik, dan semua baris mendorong. Warnanya hanya untukmu.")} tries={lab.tries} now={{ facts: { ties, pieces: net.parts, news } }}
      picture={<Points points={shown} groups={groups} marked={news ? shown.map((_, i) => i >= rows.length) : undefined} alt={t("Map of the rows, coloured by kind", "Peta baris, berwarna menurut jenis")} />}
      controls={<>
        <div className={grid}>
          <Slider id="lab-ties" label={t("Strings for each row (n_neighbors)", "Tali tiap baris (n_neighbors)")} shown={String(ties)} min={0} max={TIES.length - 1} value={at} onChange={setAt} />
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="btn-soft self-end">{labText[lang].shuffle}</button>
          <label className="col-span-2 flex min-h-12 cursor-pointer items-center gap-3 text-base text-ink"><input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="size-5 shrink-0 cursor-pointer accent-change" />{t(`Hang in ${extra.length} new rows`, `Gantungkan ${extra.length} baris baru`)}</label>
        </div>
        <dl className="mt-6 space-y-3" aria-live="polite">
          {([[t("Separate pieces of the net", "Potongan jaring yang terpisah"), String(net.parts)], [t("Strings in all", "Jumlah tali"), String(net.links)], ...(news ? [[t("New rows that land by their own kind", "Baris baru yang mendarat di jenisnya"), `${right} / ${extra.length}`]] : [])]).map(([name, v]) => <div key={name} className="flex items-baseline justify-between gap-6 border-t border-hair pt-3"><dt className="text-sm text-soft">{name}</dt><dd className="text-xl font-medium tabular-nums">{v}</dd></div>)}
        </dl>
      </>} />
  );
}
