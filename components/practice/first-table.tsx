"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Baku } from "@/components/map/baku";
import { Icon } from "@/components/ui/icons";
import { decimal, text, type Lang } from "@/lib/i18n";
import { setDone } from "@/lib/progress";

/** Real rows 0, 3, 59, 69, 130 and 135 of the UCI wine table, rounded. Bottle 7 is row 93, from grower B. */
const BOTTLES = [["14.2", "5.6", "A"], ["14.4", "7.8", "A"], ["12.4", "2.0", "B"], ["12.2", "2.9", "B"], ["12.9", "4.1", "C"], ["12.6", "7.1", "C"]];
const NEW = ["12.3", "2.2", "?"];
const GROWERS = ["A", "B", "C"];
const COLOUR = 1, ANSWER = 2;

const copy = {
  en: {
    bottle: "Bottle", columns: ["Alcohol", "Colour", "Grower"], caption: "Seven bottles of wine", step: (n: number) => `Step ${n} of 4`,
    ask: ["A row runs from left to right. Here, one row is one bottle. Tap a bottle.", "A column goes from top to bottom. It holds one fact about every bottle. Tap the column that says how dark the wine is.", "One column is the one we want to guess: who grew the wine? Tap it.", "Bottle 7 is new, and nobody wrote down its grower. Compare its numbers with the others. Which grower do you guess?"],
    right: [(n: string) => `Everything in this row belongs to bottle ${n}.`, () => "A higher number means a darker wine.", () => "The column you want to guess is called the target. The other columns are your clues.", () => "Bottles 3 and 4 have almost the same numbers, and both come from grower B."],
    hint: ["", "Read the names at the top. Which one is about how the wine looks?", "Which name at the top tells you about a person?", "Look for the bottles that are about as light as bottle 7."],
    start: "Blue boxes can be tapped. A wrong tap costs nothing.", next: "Next step", end: "You just did what a model does", endText: "You looked at rows with a known answer, and guessed the answer of a new one. In the full table, all 55 bottles with a colour below 3.5 come from grower B.", grower: "Grower", again: "Do it again",
  },
  id: {
    bottle: "Botol", columns: ["Alkohol", "Warna", "Petani"], caption: "Tujuh botol wine", step: (n: number) => `Langkah ${n} dari 4`,
    ask: ["Baris berjalan dari kiri ke kanan. Di sini satu baris adalah satu botol. Ketuk satu botol.", "Kolom berjalan dari atas ke bawah. Isinya satu fakta tentang semua botol. Ketuk kolom yang memberi tahu seberapa gelap wine-nya.", "Satu kolom adalah yang ingin kita tebak: siapa petaninya? Ketuk kolom itu.", "Botol 7 masih baru, dan tidak ada yang mencatat petaninya. Bandingkan angkanya dengan yang lain. Petani mana tebakanmu?"],
    right: [(n: string) => `Semua yang ada di baris ini milik botol ${n}.`, () => "Makin besar angkanya, makin gelap wine-nya.", () => "Kolom yang ingin kamu tebak disebut target. Kolom lainnya adalah petunjukmu.", () => "Angka botol 3 dan 4 hampir sama, dan keduanya dari petani B."],
    hint: ["", "Baca nama-nama di atas. Mana yang tentang penampilan wine-nya?", "Nama mana di bagian atas yang bercerita tentang orang?", "Cari botol yang kira-kira sama terangnya dengan botol 7."],
    start: "Kotak biru bisa diketuk. Salah ketuk tidak apa-apa.", next: "Langkah berikutnya", end: "Kamu baru saja melakukan yang dilakukan model", endText: "Kamu melihat baris yang jawabannya sudah diketahui, lalu menebak jawaban baris baru. Di tabel lengkapnya, semua 55 botol dengan warna di bawah 3,5 berasal dari petani B.", grower: "Petani", again: "Ulangi",
  },
};

/** The very first stop: what a row, a column and a target are, learned by tapping a real table. */
export function FirstTable({ stop, next, lang }: { stop: string; next?: { title: string; href: string }; lang: Lang }) {
  const t = copy[lang], m = text[lang].map;
  const [step, setStep] = useState(0), [picked, setPicked] = useState<number>(), [wrong, setWrong] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    const box = heading.current?.closest("[data-table]");
    if (box && box.getBoundingClientRect().top < 72) box.scrollIntoView({ block: "start" });
  }, [step]);

  const over = step === 4, solved = picked !== undefined;
  const good = (i: number) => step === 0 || i === [0, COLOUR, ANSWER, GROWERS.indexOf("B")][step];
  function tap(i: number) {
    if (solved || wrong.includes(i)) return;
    if (good(i)) setPicked(i);
    else setWrong([...wrong, i]);
  }
  function go(to: number) {
    moved.current = true;
    setStep(to);
    setPicked(undefined);
    setWrong([]);
    if (to === 4) setDone(stop, true);
  }
  const face = (i: number) => `flex min-h-12 w-full items-center gap-1 rounded-xl border-2 px-1 py-2 font-semibold leading-5 max-sm:flex-col max-sm:justify-center max-sm:gap-0 sm:px-3 ${picked === i ? "border-done bg-done-tint text-ink" : wrong.includes(i) ? "border-wrong bg-wrong-tint text-ink" : solved ? "border-hair text-soft" : "cursor-pointer border-press bg-card text-press transition-colors hover:bg-press-tint"}`;
  const mark = (i: number) => (picked === i ? <Icon name="check" className="size-4 shrink-0 text-done" /> : wrong.includes(i) ? <Icon name="cross" className="size-4 shrink-0 text-wrong" /> : null);
  const press = (i: number, label: ReactNode) => <button type="button" aria-disabled={solved || wrong.includes(i)} onClick={() => tap(i)} className={face(i)}><span className="min-w-0 sm:flex-1 sm:text-left">{label}</span>{mark(i)}</button>;
  const label = (r: number) => <><span className="max-sm:sr-only">{t.bottle} </span>{r + 1}</>;
  const lit = (row: number, column: number) => (step === 0 && picked === row) || ((step === 1 || step === 2) && picked === column) || (step === 3 && solved && (row === 2 || row === 3));
  const rows = step >= 3 ? [...BOTTLES, over ? [NEW[0], NEW[1], "B"] : NEW] : BOTTLES;

  return (
    <div data-table className="scroll-mt-20 rounded-3xl bg-card p-3 md:p-8">
      {over ? <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">{t.end}</h2> : (
        <>
          <p className="text-soft">{t.step(step + 1)}</p>
          <h2 ref={heading} tabIndex={-1} className="mt-1 max-w-[52ch] text-xl font-semibold leading-8 outline-none md:min-h-16">{t.ask[step]}</h2>
        </>
      )}
      {step === 3 && <div role="group" aria-label={t.ask[3]} className="mt-4 grid max-w-2xl grid-cols-3 gap-3">{GROWERS.map((g, i) => <div key={g}>{press(i, `${t.grower} ${g}`)}</div>)}</div>}
      {over ? (
        <div className="mt-5 flex flex-wrap items-center gap-5">
          <Baku pose="happy" className="w-24" />
          <div className="min-w-0 flex-1 basis-64">
            <p className="max-w-[60ch] text-lg leading-8">{t.endText}</p>
            <p className="mt-2 text-soft">{m.quizDone}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {next && <Link href={next.href} className="btn">{m.nextIs}: {next.title}</Link>}
              <Link href="/roadmap" className="btn-soft">{m.back}</Link>
              <button type="button" onClick={() => go(0)} className="btn-soft">{t.again}</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex min-h-24 flex-wrap items-center justify-between gap-x-4 gap-y-2 max-sm:min-h-36">
          <div aria-live="polite" className="flex min-h-20 flex-1 basis-56 items-center gap-4">
            <Baku pose={solved ? "happy" : wrong.length > 0 ? "think" : "point"} className="w-16" />
            <p className="max-w-[48ch] leading-7">{solved ? <><strong className="font-semibold text-done">{text[lang].right}</strong> {t.right[step](`${picked + 1}`)}</> : wrong.length > 0 ? <><strong className="font-semibold text-wrong">{text[lang].wrong}</strong> {t.hint[step]}</> : <span className="text-soft">{t.start}</span>}</p>
          </div>
          {solved && <button type="button" onClick={() => go(step + 1)} className="btn">{step < 3 ? t.next : text[lang].simple.finish}</button>}
        </div>
      )}
      <table className="mt-2 w-full max-w-2xl table-fixed border-separate border-spacing-1 text-left tabular-nums max-sm:text-[0.8125rem] sm:border-spacing-x-2">
        <caption className="sr-only">{t.caption}</caption>
        <thead><tr>
          <th scope="col" className="h-14 w-12 align-bottom font-medium sm:w-[27%]"><span className="block px-1 py-2 text-soft sm:px-3">{t.bottle}</span></th>
          {t.columns.map((name, i) => <th key={name} scope="col" className="h-14 align-bottom font-medium">{step === 1 || step === 2 ? press(i, name) : <span className="block px-1 py-2 text-soft sm:px-3">{name}</span>}</th>)}
        </tr></thead>
        <tbody>{rows.map((cells, r) => (
          <tr key={r}>
            <th scope="row" className={`h-12 rounded-lg font-medium ${lit(r, -1) ? "bg-done-tint" : ""}`}>{step === 0 ? press(r, label(r)) : <span className="block px-1 max-sm:text-center sm:px-3">{label(r)}</span>}</th>
            {cells.map((v, c) => <td key={c} className={`rounded-lg px-1.5 max-sm:text-base sm:px-3 ${lit(r, c) ? "bg-done-tint" : r === 6 ? "bg-well" : ""}`}>{c === ANSWER ? v : decimal(v, lang)}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
