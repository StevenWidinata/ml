"use client";

import { useMemo, useState } from "react";
import { ONE, Pick, Slider, ZERO } from "@/components/sim/lab-ui";
import { Plot } from "@/components/sim/plot";
import { decimal, fixed, type Lang } from "@/lib/i18n";
import { score } from "@/lib/score";

// Eleven days of sales. One of them is a party.
const SALES = [2, 3, 3, 4, 5, 6, 7, 8, 9, 13, 50];
const errors = { rmse: (g: number) => score("rmse", SALES, SALES.map(() => g)), mae: (g: number) => score("mae", SALES, SALES.map(() => g)), rmsle: (g: number) => score("rmsle", SALES, SALES.map(() => g)) };
type Err = keyof typeof errors;
const GRID = Array.from({ length: 201 }, (_, i) => i * 0.1);

/** 200 rows, 40 of them yes. Fixed, so every reader sees the same numbers. */
const ROWS = Array.from({ length: 200 }, (_, i) => {
  const yes = i < 40, u = ((i * 0.6180339887 + 0.13) % 1) * 0.96 + 0.02;
  return { yes: +yes, odds: Math.log(u / (1 - u)) * 0.75 + (yes ? 0.45 : -1.75) };
});
const Y = ROWS.map((r) => r.yes);

const copy = {
  en: {
    a: "One guess for every day", aText: "Eleven days of sales: 2, 3, 3, 4, 5, 6, 7, 8, 9, 13 and one party with 50. You must send the same number for each. Which number is best depends only on the metric.", metric: "Metric", guess: "Your guess", now: "Your score", best: "Lowest possible", at: (v: string) => `at ${v}`,
    why: { rmse: "RMSE lands on the mean, 10. The party pulls it above nine of the eleven days.", mae: "MAE lands on the median, 6. The party counts as one day like any other.", rmsle: "RMSLE lands between them, near the mean of the logs. It asks for the right proportion." },
    b: "Same model, different metrics", bText: "200 rows, 40 of them yes. The model never changes. You only stretch its confidence or move the threshold.", stretch: "Confidence", threshold: "Say yes from", order: "Only the order counts", prob: "The probabilities count", cut: "The threshold counts", hist: "Predicted probability", no: "No", yes: "Yes",
    tryIt: ["Move the confidence. Which scores do not move at all?", "Find the confidence with the lowest log loss. Is it the most confident one?", "Find the threshold with the best F1. Is it 0.50? Is it also the best for accuracy?"], predict: "Predict first, then test",
  },
  id: {
    a: "Satu tebakan untuk semua hari", aText: "Sebelas hari penjualan: 2, 3, 3, 4, 5, 6, 7, 8, 9, 13, dan satu hari pesta dengan 50. Kamu harus mengirim angka yang sama untuk semuanya. Angka terbaiknya hanya bergantung pada metrik.", metric: "Metrik", guess: "Tebakanmu", now: "Skormu", best: "Terendah yang mungkin", at: (v: string) => `di ${v}`,
    why: { rmse: "RMSE jatuh di rata-rata, 10. Hari pesta menariknya ke atas sembilan dari sebelas hari.", mae: "MAE jatuh di median, 6. Hari pesta dihitung satu hari seperti yang lain.", rmsle: "RMSLE jatuh di antaranya, dekat rata-rata log. Yang diminta adalah perbandingan yang tepat." },
    b: "Model sama, metrik berbeda", bText: "200 baris, 40 di antaranya ya. Modelnya tidak pernah berubah. Kamu hanya meregangkan keyakinannya atau menggeser ambang.", stretch: "Keyakinan", threshold: "Jawab ya mulai", order: "Hanya urutan yang dihitung", prob: "Peluangnya dihitung", cut: "Ambangnya dihitung", hist: "Peluang yang diprediksi", no: "Tidak", yes: "Ya",
    tryIt: ["Geser keyakinannya. Skor mana yang sama sekali tidak bergerak?", "Cari keyakinan dengan log loss terendah. Apakah itu yang paling yakin?", "Cari ambang dengan F1 terbaik. Apakah 0,50? Apakah itu juga yang terbaik untuk accuracy?"], predict: "Tebak dulu, lalu uji",
  },
};

export function MetricLab({ lang }: { lang: Lang }) {
  const t = copy[lang], [kind, setKind] = useState<Err>("rmse"), [guess, setGuess] = useState(3), [stretch, setStretch] = useState(1), [cut, setCut] = useState(0.5);
  const curve = useMemo(() => GRID.map((g) => errors[kind](g)), [kind]);
  const low = curve.indexOf(Math.min(...curve)), top = Math.max(...curve), floor = Math.min(...curve) * 0.8;
  const p = useMemo(() => ROWS.map((r) => 1 / (1 + Math.exp(-r.odds * stretch))), [stretch]);
  const said = p.map((v) => +(v >= cut)), hit = said.reduce((s, v, i) => s + v * Y[i], 0), all = said.reduce((a, b) => a + b, 0);
  const bins = Array.from({ length: 20 }, (_, b) => [0, 1].map((y) => p.filter((v, i) => Y[i] === y && Math.min(19, Math.floor(v * 20)) === b).length)), high = Math.max(...bins.map(([a, b]) => a + b));
  const line = (name: string, v: number) => <div key={name} className="flex justify-between border-t border-hair py-2.5"><dt>{name}</dt><dd className="tabular-nums text-paper">{fixed(v, 3, lang)}</dd></div>;
  return (
    <div className="space-y-14 rounded-2xl bg-panel p-5 md:p-8">
      <section>
        <h2 className="text-2xl font-medium">{t.a}</h2><p className="mt-2 max-w-[65ch] leading-7 text-soft">{t.aText}</p>
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Plot dots={[{ x: guess, y: errors[kind](guess), color: ONE, ring: true, size: 7 }]} lines={[{ points: GRID.map((g, i) => [g, curve[i]]), color: ONE }]} x={[0, 20]} y={[floor, top]} xTicks={[[0, "0"], [5, "5"], [10, "10"], [15, "15"], [20, "20"]]} yTicks={[[curve[low], fixed(curve[low], 1, lang)], [top, fixed(top, 1, lang)]]} xLabel={t.guess} alt={`${kind.toUpperCase()}, ${t.guess}`} height={240} />
          <div className="text-sm text-soft">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5"><div className="col-span-2 max-w-52"><Pick label={t.metric} value={kind} options={[{ value: "rmse", label: "RMSE" }, { value: "mae", label: "MAE" }, { value: "rmsle", label: "RMSLE" }]} onChange={setKind} /></div><Slider id="metric-guess" label={t.guess} shown={fixed(guess, 1, lang)} min={0} max={20} step={0.1} value={guess} onChange={setGuess} /></div>
            <dl className="mt-4 text-base">{line(t.now, errors[kind](guess))}{line(`${t.best}, ${t.at(fixed(GRID[low], 1, lang))}`, curve[low])}</dl>
            <p className="mt-4 max-w-[52ch] text-base leading-7">{t.why[kind]}</p>
          </div>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-medium">{t.b}</h2><p className="mt-2 max-w-[65ch] leading-7 text-soft">{t.bText}</p>
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <svg viewBox="0 0 480 220" className="w-full" role="img" aria-label={t.hist}>
              {bins.map(([no, yes], b) => { const x = 8 + b * 23.2, h = (n: number) => (n / high) * 165; return <g key={b}><rect x={x} width="20" y={180 - h(no)} height={h(no)} fill={ZERO} /><rect x={x} width="20" y={180 - h(no) - h(yes)} height={h(yes)} fill={ONE} /></g>; })}
              <line x1="8" x2="472" y1="180.5" y2="180.5" stroke="var(--color-hair)" /><line x1={8 + cut * 464} x2={8 + cut * 464} y1="6" y2="180" stroke="var(--color-paper)" strokeDasharray="4 4" />
              {[0, 0.25, 0.5, 0.75, 1].map((v) => <text key={v} x={8 + v * 464} y="198" textAnchor={v === 0 ? "start" : v === 1 ? "end" : "middle"} fontSize="13" fill="var(--color-muted)">{decimal(v, lang)}</text>)}<text x="240" y="216" textAnchor="middle" fontSize="13" fill="var(--color-muted)">{t.hist}</text>
            </svg>
            <p className="mt-2 flex gap-5 text-sm text-soft">{([[ZERO, t.no], [ONE, t.yes]] as const).map(([c, n]) => <span key={n} className="flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-full" style={{ background: c }} />{n}</span>)}</p>
          </div>
          <div className="text-sm text-soft">
            <div className="grid grid-cols-2 gap-5"><Slider id="metric-stretch" label={t.stretch} shown={`× ${fixed(stretch, 1, lang)}`} min={0.2} max={4} step={0.1} value={stretch} onChange={setStretch} /><Slider id="metric-cut" label={t.threshold} shown={fixed(cut, 2, lang)} min={0.02} max={0.98} step={0.02} value={cut} onChange={setCut} /></div>
            <div className="mt-3 grid gap-x-8 text-base sm:grid-cols-2">
              <div className="sm:col-span-2"><p className="mt-3 text-sm text-muted">{t.order}</p><dl className="grid gap-x-8 sm:grid-cols-2">{line("ROC AUC", score("auc", Y, p))}{line("Average precision", score("ap", Y, p))}</dl></div>
              <div><p className="mt-3 text-sm text-muted">{t.prob}</p><dl>{line("Log loss", score("logloss", Y, p))}</dl></div>
              <div><p className="mt-3 text-sm text-muted">{t.cut}</p><dl>{line("F1", (2 * hit) / (all + 40))}{line("Accuracy", said.filter((v, i) => v === Y[i]).length / 200)}</dl></div>
            </div>
          </div>
        </div>
        <h3 className="mt-8 font-medium">{t.predict}</h3><ol className="mt-2 list-decimal space-y-1 pl-5 leading-7 text-soft marker:text-lamp">{t.tryIt.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
    </div>
  );
}
