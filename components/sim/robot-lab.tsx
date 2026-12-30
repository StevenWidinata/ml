"use client";

import { useMemo, useState } from "react";
import { fixed } from "@/lib/i18n";
import { fits, helper } from "@/lib/sim/robot";
import { labText, LabFrame, Slider } from "./lab-ui";
import { grid, say, type LabProps } from "./prep-labs";

const TIMES = [5, 15, 30, 60];
/** An automatic helper in small: train what fits in the time, then mix by hill climbing. */
export function RobotLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(1), [leak, setLeak] = useState(false), [seed, setSeed] = useState(3), time = TIMES[at];
  const r = useMemo(() => helper(time, leak, seed), [time, leak, seed]), pct = (v: number) => `${fixed(v * 100, 0, lang)}%`;
  return (
    <LabFrame lang={lang} intro={t("A small helper with six models and 160 made-up rows. It trains what fits in the time, checks each with 5 folds, and mixes them. The seconds are pretended, the scores are real.", "Pembantu kecil dengan enam model dan 160 baris buatan. Ia melatih yang muat dalam waktunya, memeriksa tiap model dengan 5 fold, lalu mencampurnya. Detiknya pura-pura, skornya nyata.")} tries={lab.tries} now={{ facts: { time, leak, models: fits(time).length } }}
      picture={<table className="w-full text-left"><caption className="sr-only">{t("Models it trained", "Model yang dilatih")}</caption><thead className="text-sm text-soft"><tr><th className="pb-2 font-normal">{t("Model", "Model")}</th><th className="pb-2 font-normal">{t("Share in the mix", "Porsi di campuran")}</th><th className="pb-2 text-right font-normal">{t("Score", "Skor")}</th></tr></thead>
        <tbody>{r.team.map((m) => <tr key={m.name} className="border-t border-hair"><td className="py-3 pr-3">{m.name}</td><td className="w-2/5 py-3"><span className="flex items-center gap-2"><span aria-hidden="true" className="h-4 rounded-sm bg-group-a" style={{ width: `${m.weight * 70}%` }} /><span className="text-sm tabular-nums">{pct(m.weight)}</span></span></td><td className="py-3 text-right tabular-nums">{pct(m.score)}</td></tr>)}</tbody></table>}
      controls={<>
        <div className={grid}>
          <Slider id="lab-time" label={t("Time limit, in seconds", "Batas waktu, dalam detik")} shown={String(time)} min={0} max={TIMES.length - 1} value={at} onChange={setAt} />
          <label className="col-span-2 flex min-h-12 cursor-pointer items-center gap-3 text-base text-ink"><input type="checkbox" checked={leak} onChange={(e) => setLeak(e.target.checked)} className="size-5 shrink-0 cursor-pointer accent-change" />{t("Leave the leaky column in", "Biarkan kolom yang bocor")}</label>
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="btn-soft">{labText[lang].shuffle}</button>
        </div>
        <dl className="mt-6 space-y-3" aria-live="polite">
          {[[t("The score the helper reports", "Skor yang dilaporkan pembantu"), pct(r.says)], [t("The score on new rows", "Skor di baris baru"), pct(r.later)]].map(([name, v]) => <div key={name} className="flex items-baseline justify-between gap-6 border-t border-hair pt-3"><dt className="text-sm text-soft">{name}</dt><dd className="text-xl font-medium tabular-nums">{v}</dd></div>)}
        </dl>
      </>} />
  );
}
