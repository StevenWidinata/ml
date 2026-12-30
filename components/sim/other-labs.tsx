"use client";

import { useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import network from "@/content/cases/network.json";
import type { ForecastLab as ForecastConfig, TextLab } from "@/content/lessons/labs";
import { decimal, fixed, type Lang } from "@/lib/i18n";
import { scale } from "@/lib/scale";
import { factorise, flow, forecast, makeSeries, MAZE, qLearn, rankScores, rmse } from "@/lib/sim/signals";
import { Facts } from "./image-labs";
import { LabFrame, labText, ONE, Pick, Slider, ZERO } from "./lab-ui";
import { groupStyle } from "./points";

const quiet = "btn-soft self-end";
const copy = {
  en: {
    series: "Sixteen made-up weeks of sales. The method sees the days left of the line and forecasts the last four weeks, live.", real: "What happened", guess: "Forecast", day: "Day", sold: "Sold per day", trend: "Trend", trends: ["Keeps rising", "Turns before the forecast"], miss: "Typical error of the forecast", naive: "Typical error of copying the last week",
    table: "Eight people rated six films. Dots are ratings nobody gave, and four more were hidden from the model. It fills in the table live.", size: "Numbers per person and film", passes: "Passes over the ratings", known: "Error on ratings it saw", hidden: "Error on the four hidden ratings", legend: "Large: the rating, or a dot. Small: the model's guess. The black frame marks a hidden rating.", person: "Person", film: "Film",
    rank: "Ten places on a page. The three purple items are the ones this person wanted. Move them and watch the scores.", up: "Move up", item: "Item", wanted: "wanted", scores: ["MAP@10", "NDCG@10", "Reciprocal rank", "Recall@5"], reset: "Start again",
    flow: "140 papers from the citation case. A few start with a known field. Each round, a paper takes on the average of its neighbours.", share: "Papers with a known field", round: "Rounds", reached: "Papers reached", right: "Right among those reached", graph: "Citation network with labels spreading along the links",
    maze: "The agent starts at the top left and wants the ring at the bottom right. The cross costs 50 points, every step 1. It learns only by trying.", games: "Games played", explore: "Random moves while learning", games50: "Points per game", way: "Finds the goal", steps: "Steps on its best path", yes: "Yes", no: "Not yet", arrows: "Arrows show the best move it knows. The line is the path it would take now.", alt: "Maze with the learned moves",
  },
  id: {
    series: "Enam belas minggu penjualan buatan. Metodenya melihat hari di kiri garis dan meramal empat minggu terakhir, langsung.", real: "Yang terjadi", guess: "Ramalan", day: "Hari", sold: "Terjual per hari", trend: "Tren", trends: ["Terus naik", "Berbalik sebelum ramalan"], miss: "Kesalahan umum ramalan", naive: "Kesalahan umum kalau menyalin minggu terakhir",
    table: "Delapan orang menilai enam film. Titik berarti tidak ada yang menilai, dan empat lagi disembunyikan dari model. Ia mengisi tabelnya langsung.", size: "Angka per orang dan film", passes: "Putaran melewati nilai", known: "Kesalahan di nilai yang dilihat", hidden: "Kesalahan di empat nilai tersembunyi", legend: "Besar: nilainya, atau titik. Kecil: tebakan model. Bingkai hitam menandai nilai tersembunyi.", person: "Orang", film: "Film",
    rank: "Sepuluh tempat di sebuah halaman. Tiga barang ungu adalah yang diinginkan orang ini. Pindahkan dan lihat skornya.", up: "Naikkan", item: "Barang", wanted: "diinginkan", scores: ["MAP@10", "NDCG@10", "Reciprocal rank", "Recall@5"], reset: "Mulai lagi",
    flow: "140 simpul dari kasus kutipan. Beberapa makalah mulai dengan bidang yang diketahui. Tiap putaran, makalah mengambil rata-rata tetangganya.", share: "Makalah dengan bidang diketahui", round: "Putaran", reached: "Makalah terjangkau", right: "Benar di antara yang terjangkau", graph: "Jaringan kutipan dengan label yang menyebar lewat tautan",
    maze: "Agen mulai di kiri atas dan mengejar cincin di kanan bawah. Tanda silang berharga minus 50, tiap langkah minus 1. Ia belajar hanya dengan mencoba.", games: "Permainan dimainkan", explore: "Gerakan acak saat belajar", games50: "Poin per permainan", way: "Menemukan tujuan", steps: "Langkah di jalur terbaiknya", yes: "Ya", no: "Belum", arrows: "Panah menunjukkan gerakan terbaik yang diketahuinya. Garisnya adalah jalur yang akan diambil sekarang.", alt: "Labirin dengan gerakan yang dipelajari",
  },
};

export function ForecastLab({ lab, lang }: { lab: ForecastConfig; lang: Lang }) {
  const t = copy[lang];
  const [at, setAt] = useState(lab.values.indexOf(lab.start));
  const [turn, setTurn] = useState(0);
  const [noise, setNoise] = useState(3);
  const [seed, setSeed] = useState(1);
  const all = useMemo(() => makeSeries(seed, noise, turn === 1), [seed, noise, turn]);
  const past = all.slice(0, 84), future = all.slice(84), guess = useMemo(() => forecast(all.slice(0, 84), 28, lab.method, lab.values[at]), [all, lab, at]);
  const { range, ticks } = scale([...all, ...guess]);
  return (
    <LabFrame lang={lang} intro={t.series} tries={lab.tries} now={{ facts: { value: lab.values[at], turn, miss: rmse(guess, future) } }}
      picture={<LineChart lang={lang} x={all.map((_, i) => i + 1)} marker={84} percent={false} range={range} ticks={ticks} xLabel={t.day} yLabel={t.sold} series={[{ name: t.real, color: ZERO, values: all }, { name: t.guess, color: ONE, values: all.map((_, i) => (i < 84 ? NaN : guess[i - 84])) }]} />}
      controls={<>
        <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
          <Slider id="lab-main" label={lab.label[lang]} shown={decimal(lab.values[at], lang)} min={0} max={lab.values.length - 1} value={at} onChange={setAt} />
          <Slider id="lab-noise" label={labText[lang].noise} shown={String(noise)} min={0} max={8} value={noise} onChange={setNoise} />
          <Pick label={t.trend} value={turn} options={t.trends.map((label, value) => ({ value, label }))} onChange={setTurn} />
          <button type="button" onClick={() => setSeed(seed + 1)} className={quiet}>{labText[lang].shuffle}</button>
        </div>
        <Facts rows={[[t.miss, fixed(rmse(guess, future), 1, lang)], [t.naive, fixed(rmse(future.map((_, i) => past[77 + (i % 7)]), future), 1, lang)]]} />
      </>}
    />
  );
}

// Two hidden tastes: action (first number) and romance (second number).
const PEOPLE = [[2, 0], [1.6, -0.5], [2.1, 0.4], [0.2, 1.9], [-0.5, 1.7], [0.3, 2.1], [1.4, 1.2], [-1, -0.8]], FILMS = [[1, 0], [0.9, -0.2], [0, 1], [-0.2, 0.9], [0.7, 0.6], [-0.6, -0.5]];
const FULL = PEOPLE.map((p) => FILMS.map((f) => Math.max(1, Math.min(5, Math.round(3 + p[0] * f[0] + p[1] * f[1])))));
const EMPTY = new Set([3, 8, 16, 21, 25, 34, 40, 47]), HIDDEN = new Set([5, 14, 27, 36]);
export function FactorLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [size, setSize] = useState(1);
  const [epochs, setEpochs] = useState(60);
  const guess = useMemo(() => factorise(FULL.map((r, u) => r.map((v, i) => (EMPTY.has(u * 6 + i) || HIDDEN.has(u * 6 + i) ? null : v))), size, epochs, 3), [size, epochs]);
  const error = (keep: (c: number) => boolean) => { const cells = FULL.flat().map((v, c) => [v, guess[Math.floor(c / 6)][c % 6], c]).filter((x) => keep(x[2])); return fixed(rmse(cells.map((c) => c[0]), cells.map((c) => c[1])), 2, lang); };
  return (
    <LabFrame lang={lang} intro={t.table} tries={lab.tries} now={{ facts: { size, epochs } }}
      picture={<>
        <table className="w-full table-fixed border-separate border-spacing-1 text-center tabular-nums">
          <thead><tr><td />{FILMS.map((_, i) => <th key={i} scope="col" className="text-xs font-normal text-muted"><span className="sr-only">{t.film} </span>{"ABCDEF"[i]}</th>)}</tr></thead>
          <tbody>{FULL.map((r, u) => <tr key={u}><th scope="row" className="text-xs font-normal text-muted"><span className="sr-only">{t.person} </span>{u + 1}</th>{r.map((v, i) => { const c = u * 6 + i, g = guess[u][i], w = Math.max(0, Math.min(1, (g - 1) / 4)); return (
            <td key={i} className={`h-12 rounded-lg ${HIDDEN.has(c) ? "outline-2 -outline-offset-2 outline-ink" : ""}`} style={{ background: `color-mix(in oklab, ${ONE} ${Math.round(w * 35)}%, #ffffff)` }}><span className="block text-base font-medium leading-5">{EMPTY.has(c) ? "·" : v}</span><span className="block text-xs leading-4">{fixed(g, 1, lang)}</span></td>
          ); })}</tr>)}</tbody>
        </table>
        <p className="mt-3 text-sm text-muted">{t.legend}</p>
      </>}
      controls={<>
        <div className="grid grid-cols-2 gap-y-4 text-sm text-soft">
          <Slider id="lab-main" label={t.size} shown={String(size)} min={1} max={6} value={size} onChange={setSize} />
          <Slider id="lab-epochs" label={t.passes} shown={String(epochs)} min={0} max={400} step={20} value={epochs} onChange={setEpochs} />
        </div>
        <Facts rows={[[t.known, error((c) => !EMPTY.has(c) && !HIDDEN.has(c))], [t.hidden, error((c) => HIDDEN.has(c))]]} />
      </>}
    />
  );
}

const START = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], WANTED = new Set([2, 5, 8]);
export function RankLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [order, setOrder] = useState(START);
  const hits = order.map((i) => WANTED.has(i)), s = rankScores(hits, 3), values = [s.ap, s.ndcg, s.first, rankScores(hits.slice(0, 5), 3).recall];
  return (
    <LabFrame lang={lang} intro={t.rank} tries={lab.tries} now={{ facts: { first: s.first, ndcg: s.ndcg } }}
      picture={<ol className="space-y-1.5">{order.map((item, i) => (
        <li key={item} className={`flex min-h-15 items-center gap-4 rounded-lg pl-4 pr-1 ${WANTED.has(item) ? "bg-group-a text-page" : "bg-well text-soft"}`}>
          <span className="w-5 tabular-nums">{i + 1}</span><span className="flex-1">{t.item} {"ABCDEFGHIJ"[item]}{WANTED.has(item) && `, ${t.wanted}`}</span>
          {i > 0 && <button type="button" aria-label={`${t.up} ${t.item} ${"ABCDEFGHIJ"[item]}`} onClick={() => setOrder(order.with(i, order[i - 1]).with(i - 1, item))} className="h-12 cursor-pointer rounded-lg border-2 border-press bg-card px-3 text-sm font-semibold text-press hover:bg-press-tint">{t.up}</button>}
        </li>
      ))}</ol>}
      controls={<><Facts rows={t.scores.map((n, i) => [n, fixed(values[i], 3, lang)])} /><button type="button" onClick={() => setOrder(START)} className={`${quiet} mt-6`}>{t.reset}</button></>}
    />
  );
}

const { nodes, links, names } = network.graph as unknown as { nodes: [number, number, number][]; links: [number, number][]; names: string[] };
export function FlowLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [share, setShare] = useState(10);
  const [round, setRound] = useState(0);
  const known = useMemo(() => nodes.map((n, i) => ((i * 61) % nodes.length < (share / 100) * nodes.length ? n[2] : null)), [share]);
  const now = useMemo(() => flow(nodes.length, links, known, names.length, 12), [known])[round];
  const label = now.map((s) => (s.some((v) => v > 0) ? s.indexOf(Math.max(...s)) : -1));
  const open = nodes.map((_, i) => i).filter((i) => known[i] === null && label[i] >= 0);
  return (
    <LabFrame lang={lang} intro={t.flow} tries={lab.tries} now={{ facts: { round, share, left: known.filter((k) => k === null).length - open.length } }}
      picture={<>
        <svg viewBox="-12 -12 1024 724" role="img" aria-label={t.graph} className="w-full rounded-lg bg-well">
          {links.map(([a, b], i) => <line key={i} x1={nodes[a][0] * 1000} y1={nodes[a][1] * 700} x2={nodes[b][0] * 1000} y2={nodes[b][1] * 700} stroke="var(--color-muted)" strokeOpacity="0.4" strokeWidth="1.5" />)}
          {nodes.map(([x, y], i) => { const { color, shape } = groupStyle(label[i]), s = known[i] === null ? 8 : 12; return <g key={i} transform={`translate(${x * 1000} ${y * 700})`} stroke={known[i] === null ? "none" : "#2b2a33"} strokeWidth="2.5">{shape === 1 ? <rect x={-s} y={-s} width={2 * s} height={2 * s} fill={color} /> : <circle r={label[i] < 0 ? 5 : s} fill={color} />}</g>; })}
        </svg>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">{names.map((n, k) => <span key={n} className="flex items-center gap-2"><svg width="12" height="12" aria-hidden="true">{groupStyle(k).shape === 1 ? <rect x="1" y="1" width="10" height="10" fill={groupStyle(k).color} /> : <circle cx="6" cy="6" r="5" fill={groupStyle(k).color} />}</svg>{n}</span>)}</p>
      </>}
      controls={<>
        <div className="grid grid-cols-2 gap-y-4 text-sm text-soft">
          <Slider id="lab-main" label={t.round} shown={String(round)} min={0} max={12} value={round} onChange={setRound} />
          <Slider id="lab-share" label={t.share} shown={`${share}%`} min={3} max={40} value={share} onChange={setShare} />
        </div>
        <Facts rows={[[t.reached, `${open.length} / ${known.filter((k) => k === null).length}`], [t.right, open.length ? `${Math.round((open.filter((i) => label[i] === nodes[i][2]).length / open.length) * 100)}%` : "0%"]]} />
      </>}
    />
  );
}

const GAMES = [1, 5, 10, 20, 40, 80, 150, 300, 600];
export function MazeLab({ lab, lang }: { lab: TextLab; lang: Lang }) {
  const t = copy[lang];
  const [at, setAt] = useState(2);
  const [explore, setExplore] = useState(20);
  const [seed, setSeed] = useState(1);
  const { Q, totals, path, reached } = useMemo(() => qLearn(GAMES[at], explore / 100, seed), [at, explore, seed]);
  const long = useMemo(() => { const all = qLearn(600, explore / 100, seed).totals; return Array.from({ length: 30 }, (_, i) => all.slice(i * 20, i * 20 + 20).reduce((a, b) => a + b, 0) / 20); }, [explore, seed]);
  const { range, ticks } = scale(long), centre = (s: number) => [(s % 8) * 10 + 5, Math.floor(s / 8) * 10 + 5];
  return (
    <LabFrame lang={lang} intro={t.maze} tries={lab.tries} now={{ facts: { games: GAMES[at], explore, reached } }}
      picture={<>
        <svg viewBox="0 0 80 80" role="img" aria-label={t.alt} className="w-full rounded-lg bg-well">
          {MAZE.flatMap((row, r) => [...row].map((kind, c) => {
            const s = r * 8 + c, best = Math.max(...Q[s]), x = c * 10, y = r * 10;
            return kind === "#" ? <rect key={s} x={x + 0.3} y={y + 0.3} width="9.4" height="9.4" rx="1" fill="#d8cbb0" />
              : kind === "G" ? <circle key={s} cx={x + 5} cy={y + 5} r="3" fill="none" stroke="#5b1f57" strokeWidth="1.2" />
              : kind === "x" ? <path key={s} d={`M${x + 2.5} ${y + 2.5}l5 5m0-5l-5 5`} stroke="#a87b00" strokeWidth="1.2" />
              : Q[s].some((v) => v !== 0) && <path key={s} d="M0 -2.2V2.2M0 -2.2L-1.3 -.7M0 -2.2L1.3 -.7" transform={`translate(${x + 5} ${y + 5}) rotate(${Q[s].indexOf(best) * 90})`} stroke="#6e7b91" strokeWidth=".6" fill="none" />;
          }))}
          <polyline points={path.map((s) => centre(s).join()).join(" ")} fill="none" stroke="#5b1f57" strokeWidth="1.4" strokeOpacity="0.6" strokeLinejoin="round" />
          <circle cx="5" cy="5" r="2" fill="#5b1f57" />
        </svg>
        <p className="mt-3 text-sm text-muted">{t.arrows}</p>
      </>}
      controls={<>
        <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-soft">
          <Slider id="lab-main" label={t.games} shown={String(GAMES[at])} min={0} max={GAMES.length - 1} value={at} onChange={setAt} />
          <Slider id="lab-explore" label={t.explore} shown={`${explore}%`} min={0} max={60} step={5} value={explore} onChange={setExplore} />
          <button type="button" onClick={() => setSeed(seed + 1)} className={`${quiet} col-span-2`}>{lang === "en" ? "New random moves" : "Gerakan acak baru"}</button>
        </div>
        <Facts rows={[[t.way, reached ? t.yes : t.no], ...(reached ? ([[t.steps, String(path.length - 1)]] as [string, string][]) : []), [t.games50, fixed(totals.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, totals.length), 0, lang)]]} />
        <div className="mt-6"><LineChart lang={lang} x={long.map((_, i) => (i + 1) * 20)} percent={false} marker={GAMES[at]} range={range} ticks={ticks} xLabel={t.games} yLabel={t.games50} series={[{ name: t.games50, color: ONE, values: long }]} /></div>
      </>}
    />
  );
}
