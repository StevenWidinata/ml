"use client";

import { useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { CopyCode } from "@/components/lesson/parts";
import { Pick, Slider } from "@/components/sim/lab-ui";
import { axisNames, code } from "@/content/lab/text";
import { decimal, fixed, type Lang } from "@/lib/i18n";
import { about, bestStep, compare, find, grids, isSetup, luck, mean, seedScores, type Kind, type Setup } from "@/lib/lab";
import { scale } from "@/lib/scale";
import { useStored } from "@/lib/stored";

const copy = {
  en: {
    kinds: { boosting: "LightGBM", network: "Neural network", transformer: "Transformer" }, stop: { boosting: "Stop after this many trees", network: "Stop after this many epochs", transformer: "Stop after this many epochs" }, unit: { boosting: "Trees", network: "Epochs", transformer: "Epochs" },
    data: { loans: "Trained on 3,000 loans. The question: will it default?", reviews: "1,200 reviews, English and Indonesian. The question: is it positive? The transformer is a small one trained on this computer, so expect higher scores from a real BERT." }, start: ["No, from zero", "Yes, on all reviews without labels"], short: ["from zero", "pretrained"],
    model: "Model", jump: "Jump to the best local score", local: "Local score", train: "Training rows", curve: "Learning curve",
    seeds: "The same settings with five seeds", seedsText: (folds: number) => `Each dot is a full ${folds}-fold run. Only the seed changed.`, average: "Mean", spread: "From lowest to highest", cost: (runs: number) => `Computing time, ${runs} runs`, save: "Add to the log", saved: "In the log",
    log: "Your log", empty: "Add two different setups to compare them. The best way to learn here is to guess first which one will win.", setup: "Settings", sealed: "New rows", hidden: "sealed", open: (rows: string) => `Open the ${rows} sealed rows`, clear: "Clear the log", remove: "Remove",
    verdict: (a: string, b: string, gap: string, wins: number, real: boolean) => `${a} leads ${b} by ${gap} and wins on ${wins} of 5 seeds. ${real ? "The gain is steady enough to believe." : "That is within the noise. Treat them as equal and keep the simpler or faster one."}`,
    after: (kept: boolean) => (kept ? "On the sealed rows the leader was ahead as well." : "On the sealed rows the leader was not ahead. This is what a lucky local score looks like."), opened: "Now that you have seen these rows, you cannot choose by them any more. In a competition you get this look only once.",
    luck: "What you gain by trying more settings", luckText: (n: number, kind: string, a: string, b: string) => `Try all ${n} settings of ${kind}, keep the best local score, and that score rises by ${a}. On new rows the same choice gains only ${b}. The rest was luck, picked by you.`, tries: "Settings tried", gainLocal: "Gain in local score", gainReal: "Gain on new rows", luckDo: "Expect part of every tuning gain to vanish, and more of it the longer you search. Spend the time on features and on a different kind of model instead.",
    more: "What you gain by averaging seeds", moreText: (a: string, b: string, folds: number) => `With the settings above, averaging the predictions of five seeds changes the local score by ${a} and the score on new rows by ${b}. The local gain looks larger because the new rows are already predicted by ${folds} fold models each.`, count: "Seeds averaged", fullText: (a: string, b: string, folds: number) => `One model trained on all rows scored ${a} on new rows. The average of the ${folds} fold models scored ${b}. Retraining on everything helps most when you also average several seeds of it.`,
    budget: "Count before you start", budgetText: "Every setting costs folds times seeds. Do this sum before you press run.", combos: "Settings to try", folds: "Folds", seedCount: "Seeds", minutes: "Minutes for one training run", runs: "Training runs", time: "Total time", hours: "hours", cheap: (n: string) => `Search with one seed first, then repeat only the best three with all seeds: ${n}.`,
    code: "This experiment in Python", codeText: { loans: "It uses the training file of the loan case. The numbers will differ slightly from the recorded ones.", reviews: "It uses the training file of the reviews case and runs on a normal computer. The numbers will differ from the recorded ones." },
  },
  id: {
    kinds: { boosting: "LightGBM", network: "Jaringan saraf", transformer: "Transformer" }, stop: { boosting: "Berhenti setelah sekian pohon", network: "Berhenti setelah sekian epoch", transformer: "Berhenti setelah sekian epoch" }, unit: { boosting: "Pohon", network: "Epoch", transformer: "Epoch" },
    data: { loans: "Dilatih di 3.000 pinjaman. Pertanyaannya: apakah akan gagal bayar?", reviews: "1.200 ulasan, bahasa Inggris dan Indonesia. Pertanyaannya: apakah positif? Transformer ini kecil dan dilatih di komputer ini, jadi BERT sungguhan akan mendapat skor lebih tinggi." }, start: ["Tidak, dari nol", "Ya, di semua ulasan tanpa label"], short: ["dari nol", "pretrained"],
    model: "Model", jump: "Lompat ke skor lokal terbaik", local: "Skor lokal", train: "Baris latih", curve: "Kurva belajar",
    seeds: "Setelan yang sama dengan lima seed", seedsText: (folds: number) => `Tiap titik adalah satu run ${folds} fold penuh. Hanya seed-nya yang berubah.`, average: "Rata-rata", spread: "Dari terendah ke tertinggi", cost: (runs: number) => `Waktu komputasi, ${runs} run`, save: "Tambah ke catatan", saved: "Sudah dicatat",
    log: "Catatanmu", empty: "Tambahkan dua setelan berbeda untuk membandingkannya. Cara belajar terbaik di sini adalah menebak dulu mana yang akan menang.", setup: "Setelan", sealed: "Baris baru", hidden: "tersegel", open: (rows: string) => `Buka ${rows} baris tersegel`, clear: "Kosongkan catatan", remove: "Hapus",
    verdict: (a: string, b: string, gap: string, wins: number, real: boolean) => `${a} unggul ${gap} dari ${b} dan menang di ${wins} dari 5 seed. ${real ? "Kenaikannya cukup stabil untuk dipercaya." : "Itu masih di dalam noise. Anggap keduanya setara dan simpan yang lebih sederhana atau lebih cepat."}`,
    after: (kept: boolean) => (kept ? "Di baris tersegel, yang memimpin juga unggul." : "Di baris tersegel, yang memimpin ternyata tidak unggul. Beginilah rupa skor lokal yang kebetulan bagus."), opened: "Karena kamu sudah melihat baris ini, kamu tidak bisa lagi memilih berdasarkan baris ini. Di kompetisi, kesempatan ini hanya sekali.",
    luck: "Hasil dari mencoba lebih banyak setelan", luckText: (n: number, kind: string, a: string, b: string) => `Coba semua ${n} setelan ${kind}, simpan skor lokal terbaik, dan skor itu naik ${a}. Di baris baru, pilihan yang sama hanya naik ${b}. Sisanya keberuntungan yang kamu pilih sendiri.`, tries: "Setelan yang dicoba", gainLocal: "Kenaikan skor lokal", gainReal: "Kenaikan di baris baru", luckDo: "Perkirakan sebagian dari tiap kenaikan tuning akan hilang, dan makin lama mencari makin banyak yang hilang. Lebih baik pakai waktunya untuk fitur dan jenis model lain.",
    more: "Hasil dari merata-ratakan seed", moreText: (a: string, b: string, folds: number) => `Dengan setelan di atas, merata-ratakan prediksi lima seed mengubah skor lokal sebesar ${a} dan skor di baris baru sebesar ${b}. Kenaikan lokal terlihat lebih besar karena baris baru sudah diprediksi oleh ${folds} model fold.`, count: "Seed yang dirata-ratakan", fullText: (a: string, b: string, folds: number) => `Satu model yang dilatih di semua baris mendapat ${a} di baris baru. Rata-rata ${folds} model fold mendapat ${b}. Melatih ulang di semua data paling berguna kalau kamu juga merata-ratakan beberapa seed-nya.`,
    budget: "Hitung sebelum mulai", budgetText: "Tiap setelan memakan fold kali seed. Hitung dulu sebelum menekan tombol jalan.", combos: "Setelan yang dicoba", folds: "Fold", seedCount: "Seed", minutes: "Menit untuk satu kali latihan", runs: "Jumlah latihan", time: "Total waktu", hours: "jam", cheap: (n: string) => `Cari dulu dengan satu seed, lalu ulangi hanya tiga terbaik dengan semua seed: ${n}.`,
    code: "Eksperimen ini dalam Python", codeText: { loans: "Memakai file latih dari kasus pinjaman. Angkanya akan sedikit berbeda dari hasil rekaman.", reviews: "Memakai file latih dari kasus ulasan dan berjalan di komputer biasa. Angkanya akan berbeda dari hasil rekaman." },
  },
};
/** `opened` is for the loans and `reviews` for the reviews. */
type Log = { list: Setup[]; opened: boolean; reviews?: boolean };
const FIRST: Record<Kind, Setup> = { boosting: { kind: "boosting", key: "0.05|31|1", at: 8 }, network: { kind: "network", key: "0.003|64|0|128", at: 10 }, transformer: { kind: "transformer", key: "0.0005|32|1", at: 3 } };
const EMPTY: Log = { list: [], opened: false };
const isLog = (v: unknown): v is Log => !!v && typeof v === "object" && Array.isArray((v as Log).list) && (v as Log).list.every(isSetup);
const same = (a: Setup, b: Setup) => a.kind === b.kind && a.key === b.key && a.at === b.at;
const quiet = "min-h-11 cursor-pointer rounded-lg bg-surface px-4 text-sm font-medium text-lamp transition-colors hover:bg-[#2c241c] disabled:cursor-default disabled:text-muted disabled:hover:bg-surface";
const signed = (v: number, lang: Lang) => `${v < 0 ? "−" : "+"}${fixed(Math.abs(v), 4, lang)}`;

function SeedStrip({ lang, values, range, ticks }: { lang: Lang; values: number[]; range: [number, number]; ticks: number[] }) {
  const at = (v: number) => `${((v - range[0]) / (range[1] - range[0])) * 100}%`;
  return (
    <div className="px-4" aria-hidden="true">
      <div className="relative h-12">
        {ticks.map((t) => <span key={t} className="absolute inset-y-0 w-px bg-hair" style={{ left: at(t) }} />)}
        <span className="absolute inset-y-1 w-0.5 -translate-x-1/2 bg-paper" style={{ left: at(mean(values)) }} />
        {values.map((v, i) => <span key={i} className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-one/85 ring-2 ring-panel transition-[left] duration-200" style={{ left: at(v) }} />)}
      </div>
      <div className="relative h-5 text-sm tabular-nums text-muted">{ticks.map((t, i) => <span key={t} className={`absolute -translate-x-1/2 ${i % 2 ? "max-sm:hidden" : ""}`} style={{ left: at(t) }}>{decimal(t, lang)}</span>)}</div>
    </div>
  );
}

export function ExperimentLab({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const [now, setNow] = useState<Setup>(FIRST.boosting);
  const [log, setLog] = useStored<Log>("ml:lab", EMPTY, isLog);
  const [plan, setPlan] = useState({ combos: 20, folds: 5, seeds: 3, minutes: 4 });
  const { kind, key, at } = now, grid = grids[kind], run = find(now), names = Object.keys(grid.grid);
  const values = key.split("|"), step = grid.steps[at];
  const cv = grid.steps.map((_, i) => mean(run.cv.map((row) => row[i])));
  // One scale for every setting of a model, so that changes are visible as movement.
  const frame = useMemo(() => {
    const all = Object.values(grid.runs), every = (f: (r: (typeof all)[number]) => number[]) => all.flatMap(f);
    return { curve: scale([...every((r) => r.cv.flat()), 1]), strip: scale([Math.min(...every((r) => r.cv.map((row) => Math.max(...row)))) - 0.012, Math.max(...every((r) => r.cv.flat()))]) };
  }, [grid]);
  const scores = seedScores(now), low = Math.min(...scores), offScale = low < frame.strip.range[0];
  const strip = offScale ? scale([...scores, frame.strip.range[1]]) : frame.strip;
  const chance = useMemo(() => luck(kind), [kind]);
  const chanceScale = scale([0, ...chance.local, ...chance.real]);
  const averaged = { cv: run.cvAvg.map((row) => row[at]), fresh: run.newAvg.map((row) => row[at]) };
  const averagedScale = scale([...averaged.cv, ...averaged.fresh]);
  const { data, folds } = about[kind], sealedRows = data === "loans" ? (lang === "en" ? "4,000" : "4.000") : (lang === "en" ? "2,500" : "2.500");
  const list = log.list.filter((s) => about[s.kind].data === data), opened = data === "loans" ? log.opened : !!log.reviews;
  const setOpened = (v: boolean, rest: Setup[]) => setLog({ ...log, list: rest, [data === "loans" ? "opened" : "reviews"]: v });
  const label = (s: Setup) => {
    const g = grids[s.kind];
    return `${t.kinds[s.kind]}, ${Object.keys(g.grid).map((n, i) => (n === "pretrained" ? t.short[+s.key.split("|")[i]] : `${axisNames[n][lang].toLowerCase()} ${s.key.split("|")[i]}`)).join(", ")}, ${g.steps[s.at]} ${t.unit[s.kind].toLowerCase()}`;
  };
  const ranked = [...list].sort((a, b) => mean(seedScores(b)) - mean(seedScores(a)));
  const duel = ranked.length > 1 ? compare(ranked[0], ranked[1]) : null;
  const number = (s: Setup) => `${lang === "en" ? "Setup" : "Setelan"} ${list.indexOf(s) + 1}`;
  const total = plan.combos * plan.folds * plan.seeds, hours = (n: number) => `${fixed((n * plan.minutes) / 60, 1, lang)} ${t.hours}`;
  const settings = Object.fromEntries(names.map((n, i) => [n, +values[i]]));
  const script = code(kind, settings, step, plan.seeds);
  const h2 = "text-3xl font-medium";

  return (
    <div className="space-y-20 md:space-y-28">
      <section className="grid gap-8 rounded-2xl bg-panel p-5 md:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
        <div>
          <div role="group" aria-label={t.model} className="flex gap-1 rounded-xl bg-field p-1">
            {(Object.keys(grids) as Kind[]).map((k) => (
              <button key={k} type="button" aria-pressed={k === kind} onClick={() => k !== kind && setNow(FIRST[k])} className="min-h-11 flex-1 cursor-pointer rounded-lg px-2 text-sm text-soft transition-colors hover:text-paper aria-pressed:bg-surface aria-pressed:text-lamp">{t.kinds[k]}</button>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">{t.data[data]}</p>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
            {names.map((n, i) => <Pick key={n} label={axisNames[n][lang]} value={+values[i]} options={grid.grid[n].map((v) => ({ value: v, label: n === "pretrained" ? t.start[v] : decimal(v, lang) }))} onChange={(v) => setNow({ ...now, key: values.map((old, j) => (j === i ? String(v) : old)).join("|") })} />)}
            <Slider id="lab-stop" label={t.stop[kind]} shown={String(step)} min={0} max={grid.steps.length - 1} value={at} onChange={(v) => setNow({ ...now, at: v })} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={quiet} disabled={bestStep(kind, key) === at} onClick={() => setNow({ ...now, at: bestStep(kind, key) })}>{t.jump}</button>
            <button type="button" className={quiet} disabled={log.list.some((s) => same(s, now))} onClick={() => setLog({ ...log, list: [...log.list, now].slice(-24) })}>{log.list.some((s) => same(s, now)) ? t.saved : t.save}</button>
          </div>
        </div>
        <div className="min-w-0">
          <h2 className="mb-3 font-medium">{t.curve}</h2>
          <LineChart lang={lang} x={grid.steps} even percent={false} marker={step} range={frame.curve.range} ticks={frame.curve.ticks} xLabel={t.unit[kind]} yLabel="ROC AUC" series={[{ name: t.local, color: "#c98a2b", values: cv }, { name: t.train, color: "#4f93d8", values: run.train, dashed: true }]} />
          <h2 className="mt-8 font-medium">{t.seeds}</h2>
          <p className="mb-3 mt-1 text-sm leading-6 text-muted">{t.seedsText(folds)}</p>
          <SeedStrip lang={lang} values={scores} {...strip} />
          <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-3" aria-live="polite">
            {[[t.average, fixed(mean(scores), 4, lang)], [t.spread, `${fixed(low, 4, lang)} – ${fixed(Math.max(...scores), 4, lang)}`], [t.cost(5 * folds), `${fixed(run.seconds * 5 * folds, run.seconds > 5 ? 0 : 1, lang)} s`]].map(([n, v]) => <div key={n} className="border-t border-hair pt-3"><dt className="text-sm text-muted">{n}</dt><dd className="mt-1 text-lg font-medium tabular-nums">{v}</dd></div>)}
          </dl>
        </div>
      </section>

      <section>
        <h2 className={h2}>{t.log}</h2>
        {!duel && <p className="mt-3 max-w-[62ch] leading-7 text-soft">{t.empty}</p>}
        {duel && (
          <div className="mt-4 max-w-[70ch] text-lg leading-8" aria-live="polite">
            <p>{t.verdict(number(ranked[0]), number(ranked[1]).toLowerCase(), fixed(duel.gap, 4, lang), duel.wins, duel.real)}</p>
            {opened && <p className="mt-2 text-soft">{t.after(compare(ranked[0], ranked[1], "new").gap > 0)}</p>}
          </div>
        )}
        {list.length > 0 && (
          <>
            <table className="mt-6 w-full text-left text-sm">
              <thead className="text-muted"><tr><th className="py-2 font-normal"><span className="sr-only">#</span></th><th className="font-normal">{t.setup}</th><th className="pl-4 text-right font-normal">{t.local}</th><th className="pl-4 text-right font-normal">{t.sealed}</th><th><span className="sr-only">{t.remove}</span></th></tr></thead>
              <tbody>
                {list.map((s, i) => (
                  <tr key={`${s.kind}${s.key}${s.at}`} className="border-t border-hair align-top">
                    <td className="py-3 pr-3 text-muted">{i + 1}</td>
                    <td className="py-3 leading-6 text-soft">{label(s)}</td>
                    <td className={`py-3 pl-4 text-right tabular-nums ${s === ranked[0] ? "text-lamp" : ""}`}>{fixed(mean(seedScores(s)), 4, lang)}</td>
                    <td className="py-3 pl-4 text-right tabular-nums">{opened ? fixed(mean(seedScores(s, "new")), 4, lang) : <span className="text-muted">{t.hidden}</span>}</td>
                    <td className="w-12 text-right"><button type="button" aria-label={`${t.remove} ${i + 1}`} onClick={() => setLog({ ...log, list: log.list.filter((x) => x !== s) })} className="size-11 cursor-pointer rounded-lg text-muted transition-colors hover:text-paper">×</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {opened && <p className="mt-4 max-w-[65ch] leading-7 text-soft">{t.opened}</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              {!opened && <button type="button" className={quiet} onClick={() => setOpened(true, log.list)}>{t.open(sealedRows)}</button>}
              <button type="button" className={quiet} onClick={() => setOpened(false, log.list.filter((s) => about[s.kind].data !== data))}>{t.clear}</button>
            </div>
          </>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className={h2}>{t.luck}</h2>
          <p className="mt-4 max-w-[58ch] leading-7 text-soft">{t.luckText(chance.tries.at(-1)!, { boosting: "LightGBM", network: lang === "en" ? "the neural network" : "jaringan saraf", transformer: lang === "en" ? "the transformer" : "transformer" }[kind], fixed(chance.local.at(-1)!, 4, lang), fixed(chance.real.at(-1)!, 4, lang))}</p>
          <p className="mt-4 max-w-[58ch] leading-7">{t.luckDo}</p>
        </div>
        <div className="min-w-0 rounded-2xl bg-panel p-5 md:p-6">
          <LineChart lang={lang} x={chance.tries} even percent={false} range={chanceScale.range} ticks={chanceScale.ticks} xLabel={t.tries} yLabel="ROC AUC" series={[{ name: t.gainLocal, color: "#c98a2b", values: chance.local }, { name: t.gainReal, color: "#4f93d8", values: chance.real, dashed: true }]} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className={h2}>{t.more}</h2>
          <p className="mt-4 max-w-[58ch] leading-7 text-soft">{t.moreText(signed(averaged.cv[4] - mean(scores), lang), signed(averaged.fresh[4] - mean(seedScores(now, "new")), lang), folds)}</p>
          <p className="mt-4 max-w-[58ch] leading-7 text-soft">{t.fullText(fixed(mean(seedScores(now, "full")), 4, lang), fixed(mean(seedScores(now, "new")), 4, lang), folds)}</p>
        </div>
        <div className="min-w-0 rounded-2xl bg-panel p-5 md:p-6">
          <LineChart lang={lang} x={[1, 2, 3, 4, 5]} even percent={false} range={averagedScale.range} ticks={averagedScale.ticks} xLabel={t.count} yLabel="ROC AUC" series={[{ name: t.local, color: "#c98a2b", values: averaged.cv }, { name: t.sealed, color: "#4f93d8", values: averaged.fresh, dashed: true }]} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className={h2}>{t.budget}</h2>
          <p className="mt-4 max-w-[58ch] leading-7 text-soft">{t.budgetText}</p>
          <p className="mt-6 text-5xl font-medium" aria-live="polite">{hours(total)}</p>
          <p className="mt-3 text-soft">{plan.combos} × {plan.folds} × {plan.seeds} = {total} {t.runs.toLowerCase()}</p>
          <p className="mt-4 max-w-[58ch] leading-7">{t.cheap(hours(plan.combos * plan.folds + 3 * plan.folds * (plan.seeds - 1)))}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-4 self-start rounded-2xl bg-panel p-5 text-sm text-soft md:p-6">
          <Slider id="plan-combos" label={t.combos} shown={String(plan.combos)} min={1} max={100} value={plan.combos} onChange={(combos) => setPlan({ ...plan, combos })} />
          <Slider id="plan-folds" label={t.folds} shown={String(plan.folds)} min={2} max={20} value={plan.folds} onChange={(folds) => setPlan({ ...plan, folds })} />
          <Slider id="plan-seeds" label={t.seedCount} shown={String(plan.seeds)} min={1} max={10} value={plan.seeds} onChange={(seeds) => setPlan({ ...plan, seeds })} />
          <Slider id="plan-minutes" label={t.minutes} shown={String(plan.minutes)} min={1} max={60} value={plan.minutes} onChange={(minutes) => setPlan({ ...plan, minutes })} />
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2"><h2 className={h2}>{t.code}</h2><CopyCode code={script} lang={lang} /></div>
        <p className="mt-3 max-w-[62ch] leading-7 text-soft">{t.codeText[data]}</p>
        <pre tabIndex={0} aria-label={t.code} className="mt-4 max-h-[32rem] overflow-auto rounded-2xl bg-field p-5 text-sm leading-6 text-soft md:p-6"><code translate="no">{script}</code></pre>
      </section>
    </div>
  );
}
