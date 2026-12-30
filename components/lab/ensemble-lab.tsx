"use client";

import { useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { ONE, Pick, ZERO } from "@/components/sim/lab-ui";
import data from "@/content/lab/ensemble.json";
import { fixed, type Lang, type Localized } from "@/lib/i18n";
import { scale } from "@/lib/scale";
import { climb, error, honest, nextStep, pool, together, type Pool } from "@/lib/sim/blend";

type Name = "prices" | "loan" | "diabetes";
const pools = data as Record<Name, Pool>;
const l = (en: string, id: string): Localized => ({ en, id });
const models: Record<string, Localized> = {
  linear: l("Linear model", "Model linear"), knn: l("K-nearest neighbours", "K-nearest neighbours"), tree: l("One decision tree", "Satu decision tree"), forest: l("Random forest", "Random forest"), extra: l("Extra trees", "Extra trees"),
  lightgbm: l("LightGBM", "LightGBM"), xgboost: l("XGBoost", "XGBoost"), catboost: l("CatBoost", "CatBoost"), network: l("Neural network", "Jaringan saraf"), average: l("Always the average", "Selalu rata-rata"),
};
const copy = {
  en: {
    set: "Dataset", sets: { prices: "House prices (4,000 rows)", loan: "Loan default (7,000 rows)", diabetes: "Diabetes (265 rows)" }, note: { prices: "Error on the log of the price", loan: "Error of the predicted probability", diabetes: "Error in points on the disease scale" },
    model: "Model", alone: "Alone", adds: "One more copy", copies: "Copies in the blend", fewer: (m: string) => `Fewer ${m}`, more: (m: string) => `More ${m}`, step: "Add the best next model", all: "Climb to the top", equal: "One of each", clear: "Empty the blend",
    score: "Blend, on your folds", best: "Best single model", folds: "Folds where the blend wins", empty: "Add a model to start", fair: "Hill climbing, graded on folds it did not see", seal: "Open the test rows", test: "Blend, on the test rows", bestTest: "Best single model, on the test rows",
    chart: "Error while hill climbing", x: "Models added", cv: "Your folds", hidden: "Test rows", top: "Nothing lowers the error any more", lower: "Lower is better everywhere on this page.", alike: "How alike are the mistakes?", alikeText: "Correlation of the errors. A pair near 1 fails on the same rows, so one of the two is enough.",
  },
  id: {
    set: "Dataset", sets: { prices: "Harga rumah (4.000 baris)", loan: "Gagal bayar (7.000 baris)", diabetes: "Diabetes (265 baris)" }, note: { prices: "Kesalahan pada log harga", loan: "Kesalahan peluang yang diprediksi", diabetes: "Kesalahan dalam poin skala penyakit" },
    model: "Model", alone: "Sendirian", adds: "Satu salinan lagi", copies: "Salinan di blend", fewer: (m: string) => `Kurangi ${m}`, more: (m: string) => `Tambah ${m}`, step: "Tambah model terbaik berikutnya", all: "Panjat sampai puncak", equal: "Masing-masing satu", clear: "Kosongkan blend",
    score: "Blend, di fold-mu", best: "Model tunggal terbaik", folds: "Fold yang dimenangkan blend", empty: "Tambah satu model untuk mulai", fair: "Hill climbing, dinilai di fold yang belum dilihatnya", seal: "Buka baris test", test: "Blend, di baris test", bestTest: "Model tunggal terbaik, di baris test",
    chart: "Kesalahan selama hill climbing", x: "Model yang ditambahkan", cv: "Fold-mu", hidden: "Baris test", top: "Tidak ada lagi yang menurunkan kesalahan", lower: "Di halaman ini, makin rendah selalu makin baik.", alike: "Seberapa mirip kesalahannya?", alikeText: "Korelasi kesalahan. Pasangan yang dekat 1 gagal di baris yang sama, jadi satu saja cukup.",
  },
};

export function EnsembleLab({ lang }: { lang: Lang }) {
  const t = copy[lang], [set, setSet] = useState<Name>("prices"), [copies, setCopies] = useState<number[]>(() => pools.prices.models.map(() => 0)), [open, setOpen] = useState(false);
  const p = pools[set], names = p.models.map((m) => models[m][lang]);
  const g = useMemo(() => pool(p), [p]);
  const path = useMemo(() => climb(g).slice(1), [g]);
  const fair = useMemo(() => honest(p), [p]);
  const show = (v: number) => (set === "diabetes" ? fixed(v, 2, lang) : fixed(v, 4, lang)), solo = g.map((r, i) => Math.sqrt(r[i])), best = solo.indexOf(Math.min(...solo)), any = copies.some(Boolean);
  const mine = any ? error(g, copies) : null, next = nextStep(g, copies), wins = any ? p.folds.filter((f) => error(f, copies) < Math.sqrt(f[best][best])).length : 0;
  const curve = { cv: path.map((w) => error(g, w)), test: path.map((w) => error(p.test, w)) }, axis = scale([...curve.cv, ...(open ? curve.test : [])], 4);
  const button = "min-h-11 cursor-pointer rounded-lg bg-surface px-4 py-2 text-sm text-paper transition-colors hover:bg-[#2c241c] disabled:cursor-not-allowed disabled:opacity-50", small = "size-11 cursor-pointer rounded-lg text-xl text-soft transition-colors hover:bg-surface hover:text-paper disabled:cursor-not-allowed disabled:opacity-30";
  const line = (name: string, value: string, strong = false) => <div className="flex items-baseline justify-between gap-6 border-t border-hair py-3"><dt className="text-soft">{name}</dt><dd className={`whitespace-nowrap tabular-nums ${strong ? "text-2xl font-medium" : ""}`}>{value}</dd></div>;
  function choose(name: Name) { setSet(name); setCopies(pools[name].models.map(() => 0)); setOpen(false); }
  return (
    <div className="space-y-20">
      <section className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div className="min-w-0">
          <div className="max-w-sm text-soft"><Pick label={t.set} value={set} options={(["prices", "loan", "diabetes"] as const).map((v) => ({ value: v, label: t.sets[v] }))} onChange={choose} /></div>
          <p className="mt-3 text-sm text-muted">{t.note[set]}. {t.lower}</p>
          <table className="mt-6 w-full text-left text-sm tabular-nums">
            <thead className="text-muted"><tr><th className="py-2 font-normal">{t.model}</th><th className="text-right font-normal">{t.alone}</th><th className="hidden text-right font-normal sm:table-cell">{t.adds}</th><th className="w-36 text-right font-normal">{t.copies}</th></tr></thead>
            <tbody>{p.models.map((m, i) => {
              const change = mine === null ? null : error(g, copies.map((c, j) => c + +(i === j))) - mine;
              return (
                <tr key={m} className="border-t border-hair">
                  <th scope="row" className={`py-1 text-left text-base font-normal ${copies[i] ? "text-paper" : "text-soft"}`}>{names[i]}</th>
                  <td className={`text-right ${i === best ? "text-lamp" : ""}`}>{show(solo[i])}</td>
                  <td className={`hidden text-right sm:table-cell ${change !== null && change < 0 ? "text-paper" : "text-muted"}`}>{change === null ? "" : `${change < 0 ? "−" : "+"}${show(Math.abs(change))}`}</td>
                  <td><div className="flex items-center justify-end">
                    <button type="button" aria-label={t.fewer(names[i])} disabled={!copies[i]} onClick={() => setCopies(copies.map((c, j) => c - +(i === j)))} className={small}>−</button>
                    <span className="w-7 text-center text-base">{copies[i]}</span>
                    <button type="button" aria-label={t.more(names[i])} disabled={copies[i] > 29} onClick={() => setCopies(copies.map((c, j) => c + +(i === j)))} className={small}>+</button>
                  </div></td>
                </tr>
              );
            })}</tbody>
          </table>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" disabled={next < 0} onClick={() => setCopies(copies.map((c, j) => c + +(j === next)))} className={button}>{t.step}</button>
            <button type="button" onClick={() => setCopies(path.at(-1)!)} className={button}>{t.all}</button>
            <button type="button" onClick={() => setCopies(copies.map(() => 1))} className={button}>{t.equal}</button>
            <button type="button" disabled={!any} onClick={() => setCopies(copies.map(() => 0))} className={button}>{t.clear}</button>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm text-muted">{any && next < 0 ? t.top : ""}</p>
        </div>
        <div className="self-start rounded-2xl bg-panel p-6">
          <dl aria-live="polite">
            <dt className="text-sm text-muted">{t.score}</dt>
            <dd className="mb-5 mt-1 text-4xl font-medium tabular-nums">{mine === null ? <span className="text-xl text-soft">{t.empty}</span> : show(mine)}</dd>
            {line(`${t.best}, ${names[best]}`, show(solo[best]))}
            {line(t.folds, any ? `${wins} / ${p.folds.length}` : "0 / 5")}
            {line(t.fair, show(fair))}
            {open && line(t.test, any ? show(error(p.test, copies)) : "", true)}
            {open && line(t.bestTest, show(Math.sqrt(p.test[best][best])))}
          </dl>
          {!open && <button type="button" disabled={!any} onClick={() => setOpen(true)} className={`${button} mt-4`}>{t.seal}</button>}
        </div>
      </section>
      <section className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0"><h2 className="mb-5 text-2xl font-medium">{t.chart}</h2>
          {path.length > 1 && <LineChart lang={lang} x={path.map((_, i) => i + 1)} even percent={false} range={axis.range} ticks={axis.ticks} xLabel={t.x} yLabel={t.chart} series={[{ name: t.cv, color: ONE, values: curve.cv }, ...(open ? [{ name: t.hidden, color: ZERO, values: curve.test, dashed: true }] : [])]} />}
        </div>
        <div className="min-w-0"><h2 className="text-2xl font-medium">{t.alike}</h2><p className="mb-5 mt-2 max-w-[58ch] leading-7 text-soft">{t.alikeText}</p>
          <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={t.alike}>
            <table className="text-xs tabular-nums"><thead><tr><td />{names.map((n, i) => <th key={n} scope="col" className="pb-1 text-center font-normal text-muted"><span aria-hidden="true">{i + 1}</span><span className="sr-only">{n}</span></th>)}</tr></thead><tbody>{p.models.map((m, i) => (
              <tr key={m}><th scope="row" className="whitespace-nowrap pr-3 text-right font-normal text-muted">{names[i]} <span aria-hidden="true" className="ml-1 inline-block w-4">{i + 1}</span></th>{p.models.map((n, j) => {
                const r = together(g, i, j);
                return <td key={n} title={`${names[i]}, ${names[j]}`} className="size-10 border-2 border-room text-center" style={i === j ? undefined : { background: `rgb(201 138 43 / ${(Math.max(0, r - 0.2) * 0.62).toFixed(2)})` }}>{i === j ? "" : fixed(r, 2, lang).replace(/0([.,])/, "$1")}</td>;
              })}</tr>
            ))}</tbody></table>
          </div>
        </div>
      </section>
    </div>
  );
}
