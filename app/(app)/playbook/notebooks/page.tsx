import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyCode } from "@/components/lesson/parts";
import { notebooks } from "@/content/playbook/notebooks";
import { findCase } from "@/content/practice/cases";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { toNotebook } from "@/lib/notebook";

export const metadata: Metadata = { title: "Notebook templates" };
const copy = {
  en: { intro: "Each notebook runs as it is on a practice case. Download it, put the case files next to it, run all cells, then change it for your own competition. The notes inside follow the language of this site.", download: "Download", change: "What to change", needs: "Needs", works: "Set up for", show: "Read the code here" },
  id: { intro: "Tiap notebook langsung jalan di satu kasus latihan. Unduh, taruh file kasusnya di folder yang sama, jalankan semua sel, lalu ubah untuk kompetisimu sendiri. Catatan di dalamnya mengikuti bahasa situs ini.", download: "Unduh", change: "Yang perlu diubah", needs: "Butuh", works: "Disiapkan untuk", show: "Baca kodenya di sini" },
};

export default async function NotebooksPage() {
  await requireSession();
  const lang = await getLang(), t = copy[lang];
  const list = await Promise.all(notebooks.map(async (n) => {
    const { cells } = toNotebook(await readFile(path.join(process.cwd(), "data", "notebooks", `${n.slug}.py`), "utf8"), lang);
    return { ...n, code: cells.filter((c) => c.cell_type === "code").map((c) => c.source.join("")).join("\n\n") };
  }));
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 lg:pt-20">
      <h1 className="text-5xl font-medium leading-none md:text-6xl">{text[lang].notebooks}</h1>
      <p className="mb-12 mt-6 max-w-[62ch] leading-7 text-soft">{t.intro}</p>
      {list.map((n) => {
        const c = findCase(n.practice)!;
        return (
          <section key={n.slug} id={n.slug} className="grid scroll-mt-24 gap-5 border-t border-hair py-10 leading-7 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
            <div>
              <h2 className="text-2xl font-medium">{n.name[lang]}</h2>
              <a href={`/api/notebooks/${n.slug}.ipynb`} download className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-surface px-4 text-sm font-medium text-lamp transition-colors hover:bg-[#2c241c]">{t.download}<span className="sr-only"> {n.name[lang]}</span></a>
            </div>
            <div className="min-w-0">
              <p className="max-w-[62ch]">{n.does[lang]}</p>
              <dl className="mt-4 space-y-1 text-soft">
                <div><dt className="inline text-muted">{t.change}: </dt><dd className="inline">{n.change[lang]}</dd></div>
                <div><dt className="inline text-muted">{t.needs}: </dt><dd className="inline">{n.needs[lang]}</dd></div>
                <div><dt className="inline text-muted">{t.works}: </dt><dd className="inline"><Link href={`/practice/${c.slug}`} className="text-lamp underline decoration-lamp/50 underline-offset-4 hover:decoration-lamp">{c.name[lang]}</Link></dd></div>
              </dl>
              <details className="mt-4">
                <summary className="flex min-h-11 w-fit cursor-pointer items-center text-soft underline underline-offset-4 hover:text-paper">{t.show}</summary>
                <div className="mt-3"><CopyCode code={n.code} lang={lang} /><pre tabIndex={0} aria-label={`${n.name[lang]}, Python`} className="mt-2 max-h-[70vh] overflow-auto rounded-xl bg-field p-5 text-sm leading-6"><code>{n.code}</code></pre></div>
              </details>
            </div>
          </section>
        );
      })}
    </div>
  );
}
