"use client";

import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { useStored } from "@/lib/stored";

type Entry = { file: string; public: number; private: number; at: number };
type Board = { list: Entry[]; ended: boolean };
const EMPTY: Board = { list: [], ended: false };
const isBoard = (v: unknown): v is Board => !!v && typeof v === "object" && Array.isArray((v as Board).list) && (v as Board).list.every((e) => e && typeof e.file === "string" && Number.isFinite(e.public) && Number.isFinite(e.private) && Number.isFinite(e.at));

const copy = {
  en: {
    title: "Submit your file", choose: "Choose a CSV file", drop: "or drop it here", sending: "Scoring", public: "Public", private: "Private", file: "File", hidden: "hidden", best: "best public",
    end: "End the practice and show private scores", again: "Clear my submissions", ended: "The private score decides the real ranking. If your best public file is not your best private one, you have just met the shake-up.",
    hint: "The public score uses about 30% of the test rows. The rest stays hidden until you end the practice.",
    errors: { empty: () => "The file is empty.", header: (d: string) => `The first line must contain ${d}.`, rows: (d: string) => `Wrong number of rows: ${d}. Keep every test row exactly once.`, unknown: (d: string) => `The id ${d} is not in the test file.`, twice: (d: string) => `The id ${d} appears twice.`, value: (d: string) => `Missing or invalid prediction at ${d}.`, size: () => "The file is larger than 3 MB.", session: () => "You are signed out. Sign in again, then resend.", missing: () => "This case does not exist.", failed: () => "Could not reach the server. Check your connection and try again." },
  },
  id: {
    title: "Kirim file-mu", choose: "Pilih file CSV", drop: "atau jatuhkan di sini", sending: "Menilai", public: "Publik", private: "Privat", file: "File", hidden: "tersembunyi", best: "publik terbaik",
    end: "Akhiri latihan dan lihat skor privat", again: "Hapus submission-ku", ended: "Skor privat menentukan peringkat sebenarnya. Kalau file publik terbaikmu bukan yang terbaik di privat, kamu baru saja bertemu shake-up.",
    hint: "Skor publik memakai sekitar 30% baris uji. Sisanya tersembunyi sampai kamu mengakhiri latihan.",
    errors: { empty: () => "File-nya kosong.", header: (d: string) => `Baris pertama harus berisi ${d}.`, rows: (d: string) => `Jumlah baris salah: ${d}. Simpan tiap baris uji tepat satu kali.`, unknown: (d: string) => `Id ${d} tidak ada di file test.`, twice: (d: string) => `Id ${d} muncul dua kali.`, value: (d: string) => `Prediksi kosong atau tidak valid di ${d}.`, size: () => "File lebih besar dari 3 MB.", session: () => "Kamu sudah keluar. Masuk lagi, lalu kirim ulang.", missing: () => "Kasus ini tidak ada.", failed: () => "Server tidak bisa dihubungi. Periksa koneksi, lalu coba lagi." },
  },
};

export function Submit({ slug, metric, higher, lang }: { slug: string; metric: string; higher: boolean; lang: Lang }) {
  const t = copy[lang];
  const [board, setBoard] = useStored<Board>(`ml:practice:${slug}`, EMPTY, isBoard);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function send(file: File | undefined) {
    if (!file || busy) return;
    setProblem("");
    if (file.size > 3_000_000) return setProblem(t.errors.size());
    setBusy(true);
    try {
      const response = await fetch(`/api/practice/${slug}/score`, { method: "POST", headers: { "Content-Type": "text/csv" }, body: await file.text() });
      const result = await response.json();
      if (response.ok) setBoard({ ...board, list: [{ file: file.name.slice(0, 60), public: result.public, private: result.private, at: Date.now() }, ...board.list].slice(0, 30) });
      else setProblem((t.errors[result.code as keyof typeof t.errors] ?? t.errors.failed)(result.detail ?? ""));
    } catch {
      setProblem(t.errors.failed());
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }
  const best = (key: "public" | "private") => (higher ? Math.max : Math.min)(...board.list.map((e) => e[key]));
  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }} className={`flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-lamp ${over ? "border-lamp bg-surface" : "border-white/25 hover:bg-panel"}`}>
        <input ref={input} type="file" accept=".csv,text/csv" disabled={busy} onChange={(e) => send(e.target.files?.[0])} className="sr-only" />
        <span className="font-medium text-lamp">{busy ? t.sending : t.choose}</span>
        <span className="mt-1 text-sm text-muted">{t.drop}</span>
      </label>
      <p role="alert" className="mt-3 min-h-6 text-refuse">{problem}</p>
      <p className="max-w-[62ch] text-sm leading-6 text-muted">{t.hint}</p>
      {board.list.length > 0 && (
        <>
          <table className="mt-6 w-full text-left text-sm tabular-nums">
            <thead className="text-muted"><tr><th className="py-2 font-normal">{t.file}</th><th className="text-right font-normal">{t.public} {metric}</th><th className="text-right font-normal">{t.private}</th></tr></thead>
            <tbody aria-live="polite">
              {board.list.map((e) => (
                <tr key={e.at} className="border-t border-hair">
                  <td className="max-w-40 truncate py-3 pr-3 text-soft">{e.file}</td>
                  <td className={`text-right ${e.public === best("public") ? "text-lamp" : ""}`}>{e.public.toFixed(4)}</td>
                  <td className={`text-right ${board.ended && e.private === best("private") ? "text-lamp" : ""}`}>{board.ended ? e.private.toFixed(4) : <span className="text-muted">{t.hidden}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {board.ended && <p className="mt-4 max-w-[62ch] leading-7 text-soft">{t.ended}</p>}
          <button type="button" onClick={() => setBoard(board.ended ? EMPTY : { ...board, ended: true })} className="mt-5 min-h-11 cursor-pointer rounded-lg bg-surface px-4 py-2 text-sm text-paper transition-colors hover:bg-[#2c241c]">{board.ended ? t.again : t.end}</button>
        </>
      )}
    </div>
  );
}
