"use client";

import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";

const copy = {
  en: { choose: "Choose a CSV file", drop: "or drop it here", sending: "Scoring", errors: { empty: () => "The file is empty.", header: (d: string) => `The first line must contain ${d}.`, rows: (d: string) => `Wrong number of rows: ${d}. Keep every test row exactly once.`, unknown: (d: string) => `The id ${d} is not in the test file.`, twice: (d: string) => `The id ${d} appears twice.`, value: (d: string) => `Missing or invalid prediction at ${d}.`, size: () => "The file is larger than 3 MB.", session: () => "You are signed out. Sign in again, then resend.", missing: () => "This case does not exist.", failed: () => "Could not reach the server. Check your connection and try again." } },
  id: { choose: "Pilih file CSV", drop: "atau jatuhkan di sini", sending: "Menilai", errors: { empty: () => "File-nya kosong.", header: (d: string) => `Baris pertama harus berisi ${d}.`, rows: (d: string) => `Jumlah baris salah: ${d}. Simpan tiap baris uji tepat satu kali.`, unknown: (d: string) => `Id ${d} tidak ada di file test.`, twice: (d: string) => `Id ${d} muncul dua kali.`, value: (d: string) => `Prediksi kosong atau tidak valid di ${d}.`, size: () => "File lebih besar dari 3 MB.", session: () => "Kamu sudah keluar. Masuk lagi, lalu kirim ulang.", missing: () => "Kasus ini tidak ada.", failed: () => "Server tidak bisa dihubungi. Periksa koneksi, lalu coba lagi." } },
};
const withSeal = {
  en: { seal: () => "These scores were sealed before the site login changed, so they cannot be opened. Send the files again." },
  id: { seal: () => "Skor ini disegel sebelum login situs diganti, jadi tidak bisa dibuka. Kirim ulang file-nya." },
};
export const problemText = (lang: Lang, code: unknown, detail = "") => {
  const all = { ...copy[lang].errors, ...withSeal[lang] };
  return (all[code as keyof typeof all] ?? all.failed)(detail);
};

export type Scored = { file: string; public: number; sealed: string; at: number };
/** Opens sealed private scores. Also returns what the other teams did, in the order of the page. */
export async function reveal(slug: string, sealed: string[]): Promise<{ mine: number[]; rivals: { private: number; did: Record<Lang, string> }[] } | { code: string }> {
  try {
    const response = await fetch(`/api/practice/${slug}/reveal`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sealed }) });
    const result = await response.json();
    // Anything unexpected must stay an error: a broken result would be saved over the run.
    if (!response.ok) return { code: typeof result?.code === "string" ? result.code : "failed" };
    return Array.isArray(result?.mine) && result.mine.length === sealed.length && Array.isArray(result.rivals) ? result : { code: "failed" };
  } catch {
    return { code: "failed" };
  }
}

/** Sends a submission file and hands back its public score and its sealed private one. */
export function Upload({ slug, lang, onScored, disabled = false }: { slug: string; lang: Lang; onScored: (entry: Scored) => void; disabled?: boolean }) {
  const t = copy[lang];
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function send(file: File | undefined) {
    if (!file || busy || disabled) return;
    setProblem("");
    if (file.size > 3_000_000) return setProblem(problemText(lang, "size"));
    setBusy(true);
    try {
      const response = await fetch(`/api/practice/${slug}/score`, { method: "POST", headers: { "Content-Type": "text/csv" }, body: await file.text() });
      const result = await response.json();
      if (response.ok) onScored({ file: file.name.slice(0, 60), public: result.public, sealed: result.sealed, at: Date.now() });
      else setProblem(problemText(lang, result.code, result.detail));
    } catch {
      setProblem(problemText(lang, "failed"));
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }
  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }} className={`flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${over ? "border-group-a bg-tint" : "border-white/25 hover:bg-card"}`}>
        <input ref={input} type="file" accept=".csv,text/csv" disabled={busy || disabled} onChange={(e) => send(e.target.files?.[0])} className="sr-only" />
        <span className="font-semibold text-press">{busy ? t.sending : t.choose}</span>
        <span className="mt-1 text-sm text-muted">{t.drop}</span>
      </label>
      <p role="alert" className="mt-3 min-h-6 text-wrong">{problem}</p>
    </div>
  );
}
