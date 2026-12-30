"use client";

import { useState } from "react";
import { fixed, type Lang } from "@/lib/i18n";
import { setDone } from "@/lib/progress";
import { useStored } from "@/lib/stored";
import { problemText, reveal, Upload } from "./upload";

/** Files sent before scores were sealed still carry their private score. */
type Entry = { file: string; public: number; private?: number; sealed?: string; at: number };
type Board = { list: Entry[]; ended: boolean };
const EMPTY: Board = { list: [], ended: false };
const isBoard = (v: unknown): v is Board => !!v && typeof v === "object" && Array.isArray((v as Board).list) && (v as Board).list.every((e) => e && typeof e.file === "string" && Number.isFinite(e.public) && (Number.isFinite(e.private) || typeof e.sealed === "string") && Number.isFinite(e.at));

const copy = {
  en: {
    title: "Submit your file", public: "Public", private: "Private", file: "File", hidden: "hidden", best: "best public",
    end: "End the practice and show private scores", again: "Clear my submissions", ended: "The private score decides the real ranking. If your best public file is not your best private one, you have just met the shake-up.",
    hint: "The public score uses about 30% of the test rows. The rest stays hidden until you end the practice.",
  },
  id: {
    title: "Kirim file-mu", public: "Publik", private: "Privat", file: "File", hidden: "tersembunyi", best: "publik terbaik",
    end: "Akhiri latihan dan lihat skor privat", again: "Hapus submission-ku", ended: "Skor privat menentukan peringkat sebenarnya. Kalau file publik terbaikmu bukan yang terbaik di privat, kamu baru saja bertemu shake-up.",
    hint: "Skor publik memakai sekitar 30% baris uji. Sisanya tersembunyi sampai kamu mengakhiri latihan.",
  },
};

export function Submit({ slug, metric, higher, lang }: { slug: string; metric: string; higher: boolean; lang: Lang }) {
  const t = copy[lang];
  const [board, setBoard] = useStored<Board>(`ml:practice:${slug}`, EMPTY, isBoard);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  async function end() {
    setBusy(true);
    setProblem("");
    const closed = board.list.filter((e) => e.private === undefined), result = await reveal(slug, closed.map((e) => e.sealed!));
    setBusy(false);
    if ("code" in result) return setProblem(problemText(lang, result.code));
    setBoard({ ended: true, list: board.list.map((e) => (closed.includes(e) ? { ...e, private: result.mine[closed.indexOf(e)] } : e)) });
  }
  const best = (key: "public" | "private") => (higher ? Math.max : Math.min)(...board.list.map((e) => e[key] ?? NaN));
  return (
    <div>
      <Upload slug={slug} lang={lang} onScored={(e) => { setBoard((b) => ({ list: [e, ...b.list].slice(0, 30), ended: false })); setDone(`stop:/practice/${slug}`, true); }} />
      <p className="max-w-[62ch] text-sm leading-6 text-muted">{t.hint}</p>
      {board.list.length > 0 && (
        <>
          <table className="mt-6 w-full text-left text-sm tabular-nums">
            <thead className="text-muted"><tr><th className="py-2 font-normal">{t.file}</th><th className="text-right font-normal">{t.public} {metric}</th><th className="text-right font-normal">{t.private}</th></tr></thead>
            <tbody aria-live="polite">
              {board.list.map((e) => (
                <tr key={e.at} className="border-t border-hair">
                  <td className="max-w-40 truncate py-3 pr-3 text-soft">{e.file}</td>
                  <td className={`text-right ${e.public === best("public") ? "font-semibold text-ink" : ""}`}>{fixed(e.public, 4, lang)}</td>
                  <td className={`text-right ${board.ended && e.private === best("private") ? "font-semibold text-ink" : ""}`}>{board.ended && e.private !== undefined ? fixed(e.private, 4, lang) : <span className="text-muted">{t.hidden}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {board.ended && <p className="mt-4 max-w-[62ch] leading-7 text-soft">{t.ended}</p>}
          <button type="button" disabled={busy} onClick={() => (board.ended ? setBoard(EMPTY) : end())} className="btn-soft mt-5">{board.ended ? t.again : t.end}</button>
          <p role="alert" className="mt-3 min-h-6 text-wrong">{problem}</p>
        </>
      )}
    </div>
  );
}
