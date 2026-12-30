"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import type { TextLab } from "@/content/lessons/labs";
import type { Lang, Localized } from "@/lib/i18n";
import { Facts } from "./image-labs";
import { labText, LabFrame, Pick, Slider } from "./lab-ui";
import { grid, Switch } from "./prep-labs";

/** A small simulator described by its controls and one pure function. The controls hold an index or a yes/no. */
type Value = number | string | boolean;
export type Values = Record<string, Value>;
export type Control = { key: string; label: Localized } & ({ values: number[]; start: number; show?: (v: number, lang: Lang) => string } | { options: [string, Localized][]; start: string } | { start: boolean });
export type Mini = { intro: Localized; controls: Control[] | ((lang: Lang) => Control[]); /** Offers other random rows. */ redraw?: boolean; run: (v: Values, lang: Lang, seed: number) => { picture: ReactNode; rows: [string, string][]; facts: Values } };
export type MiniProps = { lab: TextLab; lang: Lang; slug: string };

export function MiniFrame({ mini, lab, lang }: { mini: Mini; lab: TextLab; lang: Lang }) {
  const controls = useMemo(() => (typeof mini.controls === "function" ? mini.controls(lang) : mini.controls), [mini, lang]);
  const [values, setValues] = useState<Values>(() => Object.fromEntries(controls.map((c) => [c.key, c.start]))), [seed, setSeed] = useState(1);
  const set = (key: string) => (v: Value) => setValues((old) => ({ ...old, [key]: v })), out = useMemo(() => mini.run(values, lang, seed), [mini, values, lang, seed]);
  return (
    <LabFrame lang={lang} intro={mini.intro[lang]} tries={lab.tries} now={{ facts: { ...values, ...out.facts } }} picture={out.picture}
      controls={<><div className={grid}>
        {controls.map((c) => ("values" in c ? <Slider key={c.key} id={`lab-${c.key}`} label={c.label[lang]} shown={(c.show ?? String)(values[c.key] as number, lang)} min={0} max={c.values.length - 1} value={c.values.indexOf(values[c.key] as number)} onChange={(i) => set(c.key)(c.values[i])} />
          : "options" in c ? <div key={c.key} className="col-span-2 grid"><Pick label={c.label[lang]} value={values[c.key] as string} options={c.options.map(([value, label]) => ({ value, label: label[lang] }))} onChange={set(c.key)} /></div>
          : <Switch key={c.key} label={c.label[lang]} on={values[c.key] as boolean} onChange={set(c.key)} />))}
        {mini.redraw && <button type="button" onClick={() => setSeed(seed + 1)} className="btn-soft self-end">{labText[lang].shuffle}</button>}
      </div><Facts rows={out.rows} /></>} />
  );
}

const MINIS: [ComponentType<MiniProps>, string][] = [
  [dynamic(() => import("./minis/words")), "word-vectors"],
  [dynamic(() => import("./minis/tables")), "embeddings tabm ft-transformer tabpfn tabnet"],
  [dynamic(() => import("./minis/readers")), "rnn roberta deberta modernbert sentence-embeddings llm"],
  [dynamic(() => import("./minis/lookers")), "resnet efficientnet vit swin unet whisper"],
];
export function MiniLab(props: { lab: TextLab; lang: Lang; slug?: string }) {
  const found = MINIS.find(([, slugs]) => slugs.split(" ").includes(props.slug ?? ""));
  if (!found) return null;
  const Found = found[0];
  return <Found lab={props.lab} lang={props.lang} slug={props.slug!} />;
}
