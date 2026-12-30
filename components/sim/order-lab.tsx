"use client";

import { useCallback, useState } from "react";
import { shopCodes } from "@/lib/sim/order";
import { LabFrame, Pick, Slider } from "./lab-ui";
import { Gap, grid, say, type LabProps } from "./prep-labs";

const SIZES = [1, 2, 3, 5, 10, 25];
export function OrderLab({ lab, lang }: LabProps) {
  const t = say(lang), [at, setAt] = useState(2), [how, setHow] = useState<"all" | "before">("all");
  const run = useCallback((v: number) => shopCodes(v, how), [how]);
  return (
    <LabFrame lang={lang} intro={t("240 rows, each from one shop, and answers thrown with a coin. Every shop is replaced by its average answer. Live, averaged over 16 draws.", "240 baris, masing-masing dari satu toko, dan jawaban dari lemparan koin. Tiap toko diganti rata-rata jawabannya. Langsung, dirata-ratakan dari 16 undian.")} tries={lab.tries} now={{ facts: { how } }}
      picture={<Gap lang={lang} values={SIZES} at={at} run={run} xLabel={t("Rows per shop", "Baris per toko")} yLabel="AUC" names={[t("What the training rows say", "Kata baris latih"), t("New rows", "Baris baru")]} />}
      controls={<div className={grid}>
        <Slider id="lab-size" label={t("Rows per shop", "Baris per toko")} shown={String(SIZES[at])} min={0} max={SIZES.length - 1} value={at} onChange={setAt} />
        <div className="col-span-2 grid"><Pick label={t("Whose answers count", "Jawaban siapa yang dihitung")} value={how} options={[{ value: "all", label: t("All rows of the shop, your own too", "Semua baris toko itu, termasuk milikmu") }, { value: "before", label: t("Only the rows before you", "Hanya baris sebelum kamu") }]} onChange={setHow} /></div>
      </div>} />
  );
}
