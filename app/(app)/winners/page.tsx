import type { Metadata } from "next";
import { LineChart } from "@/components/charts/line-chart";
import { fixed, type Lang } from "@/lib/i18n";
import { Explorer, type Row } from "@/components/winners/explorer";
import data from "@/content/winners/data.json";
import { habits, practices, tools } from "@/content/winners/habits";
import { WhatNow } from "@/components/ui/what-now";
import { requireSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Winners" };

const { comparison, trends, winners, read } = data;
const HIDDEN = new Set(["leak", "error-analysis", "trust-cv", "feature-engineering", "blend"]);

const words = {
  en: {
    title: "Winners use the same tools as the rest of the top 20",
    intro: `After a contest on Kaggle, teams explain how they worked. We compared ${comparison.pairs} pairs of such reports: first place against places 5 to 20 in the same contest. We checked ${comparison.tags.length} tools and tricks. None was clearly more common among winners.`,
    intro2: "So the tools get you into the race. The reports suggest that how you use them decides your place.",
    steps: ["Read the six habits below. Each one ends with something you can do.", "Search for a contest like yours, by type of data.", "Open two or three reports of those winners before you start."],
    gapTitle: "How much more often winners mention it",
    gapNote: "The dot is the gap we measured. The bar shows where the true gap could be. Every bar touches zero or nearly does, so no tool stands out. For experts: these are 95% ranges, and no gap survives a correction for testing this many at once.",
    fewer: "less often", more: "more often", all: `All ${comparison.tags.length} gaps`, name: "Technique", first: "1st place", lower: "5th to 20th", gap: "Gap", range: "95% range",
    habits: "Six habits to copy", habitsIntro: `We took close notes on ${read} first-place reports. The number says how many of them show the habit.`, of: "of", next: "In your next competition", see: "Examples",
    explorer: "Find a winner like your competition", explorerIntro: "Choose your type of data, or search for a word such as a metric.",
    trends: "What changed over the years", trendsIntro: "How many of the top 20 mention each tool in their report.",
    text: "Text: LLMs replaced DeBERTa", textNote: "A trick rose with them: 47% of the 2025-26 reports mention a large model that teaches a small one. This is called distillation.",
    table: "Tables: XGBoost now has company", tableNote: "Neural networks made for tables, such as TabM and RealMLP, went from rare to common. Most recent reports come from Kaggle's Playground series, which allows long training and large mixes.",
    moreTools: "Compare more tools", until: "to 2019", period: "Year", posts: "Write-ups", share: "Share",
    method: "How we know, and what we don't",
    methodItems: [
      `The links come from a public index of Kaggle solutions, and the text from Kaggle's own forum dataset. We could safely match ${data.posts.toLocaleString("en")} write-ups from ${data.competitions} competitions.`,
      "Tools were found by keyword, ignoring sentences that say something failed. Some matches will be wrong.",
      "Winners write longer posts, so the main comparison only uses pairs of similar length.",
      "The test can miss small differences. It also says nothing about people outside the top 20.",
      `The notes on ${read} winners were written by Claude from the key passages of each post, not from the code. Open the original before you rely on a detail.`,
      "A write-up shows what the winner says mattered. That is not proof that it caused the win.",
    ],
    sources: "Sources", index: "Kaggle solutions index (MIT)", meta: "Meta Kaggle dataset (Apache 2.0)",
    kinds: { tabular: "Tables", text: "Text", image: "Images", audio: "Audio", time: "Time series", other: "Games, science and other" },
    labels: { search: "Search winners", kind: "Type of data", all: "All types", onlyRead: "Only winners with notes", bars: "What decided it, by number of winners. Choose one to filter.", found: "winners", none: "No winner matches these filters.", more: "Show more", clear: "Clear filters", mentions: "Mentions", post: "Write-up" },
  },
  id: {
    title: "Juara memakai alat yang sama dengan 20 besar lainnya",
    intro: `Setelah kompetisi di Kaggle, tim menjelaskan cara kerjanya. Kami membandingkan ${comparison.pairs} pasang laporan seperti itu: juara 1 melawan peringkat 5 sampai 20 di kompetisi yang sama. Kami memeriksa ${comparison.tags.length} alat dan trik. Tidak ada yang jelas lebih sering dipakai juara.`,
    intro2: "Jadi, alat membuatmu bisa ikut bersaing. Laporan mereka menunjukkan bahwa cara memakainya yang menentukan peringkatmu.",
    steps: ["Baca enam kebiasaan di bawah. Masing-masing diakhiri hal yang bisa kamu lakukan.", "Cari kompetisi yang mirip milikmu, menurut jenis datanya.", "Buka dua atau tiga laporan juara itu sebelum mulai."],
    gapTitle: "Seberapa sering juara lebih banyak menyebutnya",
    gapNote: "Titik adalah selisih yang kami ukur. Batang menunjukkan di mana selisih sebenarnya mungkin berada. Semua batang menyentuh nol atau hampir, jadi tidak ada alat yang menonjol. Untuk ahli: ini rentang 95%, dan tidak ada selisih yang bertahan setelah koreksi untuk pengujian sebanyak ini.",
    fewer: "lebih jarang", more: "lebih sering", all: `Semua ${comparison.tags.length} selisih`, name: "Teknik", first: "Juara 1", lower: "Peringkat 5-20", gap: "Selisih", range: "Rentang 95%",
    habits: "Enam kebiasaan untuk ditiru", habitsIntro: `Kami membuat catatan teliti dari ${read} laporan juara 1. Angkanya menunjukkan berapa laporan yang punya kebiasaan itu.`, of: "dari", next: "Di kompetisimu berikutnya", see: "Contoh",
    explorer: "Cari juara yang mirip kompetisimu", explorerIntro: "Pilih jenis datamu, atau cari kata seperti nama metrik.",
    trends: "Yang berubah dari tahun ke tahun", trendsIntro: "Berapa banyak dari 20 besar yang menyebut tiap alat di laporannya.",
    text: "Teks: LLM menggantikan DeBERTa", textNote: "Satu trik ikut naik: 47% laporan 2025-26 menyebut model besar yang mengajari model kecil. Namanya distilasi.",
    table: "Tabel: XGBoost kini punya teman", tableNote: "Jaringan saraf khusus tabel, seperti TabM dan RealMLP, berubah dari langka menjadi umum. Sebagian besar laporan terbaru berasal dari seri Playground Kaggle, yang memungkinkan pelatihan lama dan campuran besar.",
    moreTools: "Bandingkan alat lain", until: "s.d. 2019", period: "Tahun", posts: "Tulisan", share: "Porsi",
    method: "Dari mana kami tahu, dan apa yang belum",
    methodItems: [
      `Tautannya dari indeks publik solusi Kaggle, dan teksnya dari dataset forum milik Kaggle. Kami bisa mencocokkan dengan aman ${data.posts.toLocaleString("id")} tulisan dari ${data.competitions} kompetisi.`,
      "Alat ditemukan lewat kata kunci, tanpa menghitung kalimat yang menyebut kegagalan. Sebagian kecocokan pasti salah.",
      "Juara menulis lebih panjang, jadi perbandingan utama hanya memakai pasangan yang panjangnya mirip.",
      "Uji ini bisa melewatkan selisih kecil. Uji ini juga tidak berkata apa pun tentang peserta di luar 20 besar.",
      `Catatan tentang ${read} juara ditulis oleh Claude dari bagian penting tiap tulisan, bukan dari kodenya. Buka aslinya sebelum mengandalkan satu detail.`,
      "Tulisan solusi menunjukkan apa yang menurut juara penting. Itu bukan bukti bahwa hal itu penyebab kemenangannya.",
    ],
    sources: "Sumber", index: "Indeks solusi Kaggle (MIT)", meta: "Dataset Meta Kaggle (Apache 2.0)",
    kinds: { tabular: "Tabel", text: "Teks", image: "Gambar", audio: "Audio", time: "Deret waktu", other: "Gim, sains, dan lainnya" },
    labels: { search: "Cari juara", kind: "Jenis data", all: "Semua jenis", onlyRead: "Hanya juara yang punya catatan", bars: "Penentu kemenangan, menurut jumlah juara. Pilih satu untuk menyaring.", found: "juara", none: "Tidak ada juara yang cocok dengan saringan ini.", more: "Tampilkan lagi", clear: "Hapus saringan", mentions: "Menyebut", post: "Tulisan" },
  },
};

const points = (v: number, lang: Lang) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fixed(Math.abs(v * 100), 1, lang)}`;
const pct = (v: number) => `${Math.round(v * 100)}%`;

export default async function WinnersPage() {
  await requireSession();
  const lang = await getLang();
  const t = words[lang];
  const rows: Row[] = winners.map((w) => ({
    id: w.id, title: w.title, about: w.about, year: w.year, kind: w.kind, url: w.url, note: w.note?.[lang], why: w.why ?? [],
    tools: w.tags.filter((tag) => !HIDDEN.has(tag)).map((tag) => tools[tag]),
  }));
  const byId = new Map(winners.map((w) => [w.id, w]));
  const counts = data.practices as Record<string, number>;
  const list = Object.entries(practices).map(([code, label]) => ({ code, label: label[lang], count: counts[code] })).sort((a, b) => b.count - a.count);
  // The widest gaps in each direction, so the chart shows the strongest case against "no difference".
  const gaps = [...comparison.tags.slice(0, 5), ...comparison.tags.slice(-5)];
  const at = (v: number) => `${((v + 0.15) / 0.3) * 100}%`;
  const x = [t.until, ...data.periods.slice(1)];
  const h2 = "text-3xl font-medium md:text-4xl";
  const cell = "border-b border-hair py-2 pr-4 tabular-nums";
  const table = (head: string[], body: string[][]) => (
    <div className="overflow-x-auto">
      <table className="mt-3 w-full min-w-md text-left text-sm">
        <thead className="text-muted">
          <tr>{head.map((h) => (h ? <th key={h} className={`${cell} font-normal`}>{h}</th> : <td key={h} className={cell} />))}</tr>
        </thead>
        <tbody>
          {body.map((r) => (
            <tr key={r[0]}>{r.map((c, i) => <td key={i} className={`${cell} ${i ? "text-soft" : "text-ink"}`}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const trend = (part: { posts: number[]; share: Record<string, number[]> }, title: string, note: string, a: string, b: string, more: string[]) => (
    <div className="min-w-0 rounded-2xl bg-card p-5 md:p-7">
      <h3 className="mb-4 text-xl font-medium">{title}</h3>
      <LineChart lang={lang} x={x} even xLabel={t.period} yLabel={t.share} range={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} series={[{ name: tools[a], color: "#5b1f57", values: part.share[a] }, { name: tools[b], color: "#0f9488", values: part.share[b], dashed: true }]} />
      <p className="mt-4 leading-7 text-soft">{note}</p>
      <details className="mt-3">
        <summary className="cursor-pointer py-3.5 text-sm text-muted hover:text-ink">{t.moreTools}</summary>
        {table(["", ...x], [[t.posts, ...part.posts.map(String)], ...[a, b, ...more].map((k) => [tools[k], ...part.share[k].map(pct)])])}
      </details>
    </div>
  );

  return (
    <article className="mx-auto max-w-6xl space-y-24 px-5 pb-28 pt-10 md:space-y-32 md:px-8 lg:pt-16">
      <header className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div>
          <h1 className="text-4xl font-medium leading-[1.06] md:text-6xl">{t.title}</h1>
          <p className="mt-7 max-w-[60ch] text-lg leading-8 text-soft">{t.intro}</p>
          <p className="mt-5 max-w-[60ch] text-lg leading-8 text-ink">{t.intro2}</p>
          <WhatNow steps={t.steps} lang={lang} className="mt-8" />
        </div>
        <figure className="min-w-0 self-start rounded-2xl bg-card p-5 md:p-7">
          <figcaption className="text-lg font-medium">{t.gapTitle}</figcaption>
          <div className="mt-4 text-sm">
            {gaps.map((g) => (
              <div key={g.tag} className="grid h-9 grid-cols-[6.25rem_minmax(0,1fr)_2.5rem] items-center gap-3 sm:grid-cols-[11.5rem_minmax(0,1fr)_3rem]">
                <span className="leading-4 text-soft">{tools[g.tag]}</span>
                <span className="relative h-full" aria-hidden="true">
                  <span className="absolute inset-y-0 w-px bg-soft/60" style={{ left: "50%" }} />
                  <span className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink/20" style={{ left: at(g.low), right: `calc(100% - ${at(g.high)})` }} />
                  <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-group-a ring-2 ring-card" style={{ left: at(g.difference) }} />
                </span>
                <span className="text-right tabular-nums text-ink">{points(g.difference, lang)}</span>
              </div>
            ))}
            <div className="mt-2 flex justify-between pl-[7rem] text-muted sm:pl-[12.25rem] sm:pr-[3.75rem]">
              <span>{t.fewer}</span>
              <span>{t.more}</span>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">{t.gapNote}</p>
          <details className="mt-2">
            <summary className="cursor-pointer py-3.5 text-sm text-muted hover:text-ink">{t.all}</summary>
            {table([t.name, t.first, t.lower, t.gap, t.range], comparison.tags.map((g) => [tools[g.tag], pct(g.first), pct(g.lower), points(g.difference, lang), `${points(g.low, lang)} … ${points(g.high, lang)}`]))}
          </details>
        </figure>
      </header>

      <section>
        <h2 className={h2}>{t.habits}</h2>
        <p className="mt-4 max-w-[62ch] leading-7 text-soft">{t.habitsIntro}</p>
        <div className="mt-10">
          {habits.map((habit) => {
            const count = winners.filter((w) => w.why?.some((code) => habit.codes.includes(code))).length;
            return (
              <section key={habit.slug} id={habit.slug} className="scroll-mt-20 border-t border-hair py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
                <div>
                  <h3 className="text-2xl font-medium leading-8">{habit.title[lang]}</h3>
                  <p className="mt-2 text-sm font-semibold tabular-nums text-ink">{count} {t.of} {read}</p>
                  <p className="mt-4 max-w-[56ch] leading-7 text-soft">{habit.why[lang]}</p>
                  <p className="mt-5 text-sm text-muted">{t.next}</p>
                  <p className="mt-1 max-w-[56ch] leading-7">{habit.next[lang]}</p>
                </div>
                <div className="mt-8 lg:mt-1">
                  <p className="text-sm text-muted">{t.see}</p>
                  <ul className="mt-3 space-y-5">
                    {habit.examples.map((id) => {
                      const w = byId.get(id)!;
                      return (
                        <li key={id}>
                          <a href={w.url} target="_blank" rel="noreferrer" className="link">{w.title}</a>
                          <p className="mt-1 max-w-[60ch] leading-7 text-soft">{w.note![lang]}</p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <section id="explorer" className="scroll-mt-20">
        <h2 className={h2}>{t.explorer}</h2>
        <p className="mb-10 mt-4 max-w-[62ch] leading-7 text-soft">{t.explorerIntro}</p>
        <Explorer rows={rows} read={read} practices={list} kinds={t.kinds} labels={t.labels} />
      </section>

      <section>
        <h2 className={h2}>{t.trends}</h2>
        <p className="mt-4 max-w-[62ch] leading-7 text-soft">{t.trendsIntro}</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {trend(trends.text, t.text, t.textNote, "llm", "deberta", ["bert-family", "rnn", "distillation", "synthetic-data", "blend"])}
          {trend(trends.tabular, t.table, t.tableNote, "xgboost", "tabular-dl", ["lightgbm", "catboost", "linear", "hill-climbing", "target-encoding", "blend"])}
        </div>
      </section>

      <section className="max-w-3xl">
        <h2 className={h2}>{t.method}</h2>
        <ul className="mt-6 list-disc space-y-3 pl-5 leading-7 text-soft marker:text-muted">
          {t.methodItems.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="mt-8 text-sm leading-7 text-muted">
          {t.sources}:{" "}
          <a href="https://github.com/faridrashidi/kaggle-solutions" target="_blank" rel="noreferrer" className="link">{t.index}</a>,{" "}
          <a href="https://www.kaggle.com/datasets/kaggle/meta-kaggle" target="_blank" rel="noreferrer" className="link">{t.meta}</a>. research/winners
        </p>
      </section>
    </article>
  );
}
