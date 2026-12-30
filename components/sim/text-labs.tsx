"use client";

import Link from "next/link";
import { useState } from "react";
import { changedWords, Marked } from "@/components/clean/marked";
import { textSteps } from "@/content/clean";
import { clean, keepWords, ORDER, type Keep, type StepKey } from "@/lib/sim/clean";
import { Facts } from "./image-labs";
import { LabFrame, Pick, Slider } from "./lab-ui";
import { grid, say, Switch, type LabProps } from "./prep-labs";

const field = "control mt-1 w-full p-3 text-base leading-7";
function StepLab({ lab, lang, steps, first, intro, link }: LabProps & { steps: StepKey[]; first: { en: string; id: string }; intro: string; link: string }) {
  const t = say(lang), [text, setText] = useState(first[lang]), [on, setOn] = useState<StepKey[]>(steps.filter((s) => s !== "stopwords" && s !== "endings")), runs = clean(text, on), after = runs.at(-1)?.after ?? text;
  return (
    <LabFrame lang={lang} intro={intro} tries={lab.tries} now={{ facts: Object.fromEntries(steps.map((k) => [k, on.includes(k)])) }}
      picture={<><label className="block text-sm text-soft">{t("Your text", "Teksmu")}<textarea value={text} rows={4} maxLength={600} spellCheck={false} onChange={(e) => setText(e.target.value)} className={field} /></label>
        <p aria-live="polite" className="mt-5 min-h-16 text-lg leading-8 [overflow-wrap:anywhere]"><Marked before={text} after={after} /></p>
        <p className="mt-4 text-sm"><Link href="/lab/cleaning" className="link inline-flex min-h-12 items-center">{link}</Link></p></>}
      controls={<fieldset><legend className="mb-1 text-sm text-soft">{t("Steps, always in this order", "Langkah, selalu dengan urutan ini")}</legend><div className="grid grid-cols-2">{steps.map((k) => { const r = runs.find((x) => x.key === k), n = r ? changedWords(r.before, r.after) : 0; return <Switch key={k} label={`${textSteps[k].name[lang]}${r ? ` (${n})` : ""}`} on={on.includes(k)} onChange={(v) => setOn(v ? [...on, k] : on.filter((x) => x !== k))} />; })}</div></fieldset>} />
  );
}
export function CleaningLab(props: LabProps) {
  const t = say(props.lang);
  return <StepLab {...props} steps={ORDER} first={{ en: "<p>Itâ€™s sooooo good 😍</p> not cheap, but thx &amp; see https://shop.example/r/88", id: "<p>Baguuuus bgt 😍</p> tidak murah, tapi thx &amp; lihat https://shop.example/r/88" }} link={t("Clean a whole list of reviews or a table", "Bersihkan daftar ulasan atau tabel")}
    intro={t("Struck through goes away, highlighted text comes in. The number behind a step is how many words it changed.", "Yang dicoret hilang, yang ditandai masuk. Angka di belakang langkah adalah jumlah kata yang diubahnya.")} />;
}
export function SlangLab(props: LabProps) {
  const t = say(props.lang);
  return <StepLab {...props} steps={["repeats", "slang", "typos"]} first={{ en: "Battrey is gr8, the scren is not. thx! My frend Hansel in Batang aggrees", id: "Kualtias bgs bgt, pengirman cepat. thx! Teman gw Hansel di Batang stuju" }} link={t("Open the full cleaning desk", "Buka meja pembersihan lengkap")}
    intro={t("A short list of slang and 100 known words, in English and Indonesian. A word one letter away from a known one is replaced.", "Daftar slang pendek dan 100 kata yang dikenal, dalam bahasa Inggris dan Indonesia. Kata yang berjarak satu huruf dari kata yang dikenal akan diganti.")} />;
}

const LONG = {
  en: "The strap broke on the second day. I ordered this watch for my daughter, who starts school in autumn and wanted something she could read without help. The box is nice and the manual is printed in nine languages. Setting the time took a minute. The light is weak but fine at night, and the numbers are large. We used it at the pool once and it kept running. The shop answered my message after a week and sent a new strap for free, which fits better than the first one. She has worn it every day since. In the end I would buy it again.",
  id: "Talinya putus di hari kedua. Saya memesan jam ini untuk anak saya, yang mulai sekolah tahun ini dan ingin jam yang bisa dibaca sendiri. Kotaknya bagus dan buku panduannya dicetak dalam sembilan bahasa. Mengatur waktunya hanya satu menit. Lampunya redup tapi cukup di malam hari, dan angkanya besar. Kami pernah memakainya di kolam renang dan jamnya tetap jalan. Toko membalas pesan saya setelah seminggu dan mengirim tali baru gratis, yang lebih pas dari yang pertama. Sejak itu dipakai setiap hari. Pada akhirnya saya akan membelinya lagi.",
};
export function CutLab({ lab, lang }: LabProps) {
  const t = say(lang), words = LONG[lang].split(" "), [room, setRoom] = useState(30), [how, setHow] = useState<Keep>("head"), [share, setShare] = useState(25), [at, setAt] = useState(0);
  const pieces = keepWords(words.length, room, how, share / 100), shown = how === "windows" ? [pieces[Math.min(at, pieces.length - 1)]] : pieces, inside = (i: number) => shown.some(([a, b]) => i >= a && i < b);
  return (
    <LabFrame lang={lang} intro={t("A review with a complaint at the start and a verdict at the end. The model has room for fewer words than that. Dark words are what it reads.", "Ulasan dengan keluhan di awal dan kesimpulan di akhir. Ruang model lebih kecil dari itu. Kata yang gelap adalah yang dibacanya.")} tries={lab.tries} now={{ facts: { how, room } }}
      picture={<p className="text-lg leading-8">{words.map((w, i) => <span key={i} className={inside(i) ? "text-ink" : "text-muted"}>{w} </span>)}</p>}
      controls={<><div className={grid}>
        <div className="col-span-2 grid"><Pick label={t("Keep", "Simpan")} value={how} options={[{ value: "head", label: t("The start", "Bagian awal") }, { value: "tail", label: t("The end", "Bagian akhir") }, { value: "ends", label: t("Start and end", "Awal dan akhir") }, { value: "windows", label: t("Everything, in overlapping windows", "Semuanya, dalam jendela bertumpuk") }]} onChange={setHow} /></div>
        <Slider id="lab-room" label={t("Room for words", "Ruang untuk kata")} shown={String(room)} min={10} max={words.length} value={room} onChange={setRoom} />
        {how === "ends" && <Slider id="lab-head" label={t("Share given to the start", "Porsi untuk bagian awal")} shown={`${share}%`} min={0} max={100} step={5} value={share} onChange={setShare} />}
        {how === "windows" && pieces.length > 1 && <Slider id="lab-piece" label={t("Window", "Jendela")} shown={`${Math.min(at, pieces.length - 1) + 1} / ${pieces.length}`} min={0} max={pieces.length - 1} value={Math.min(at, pieces.length - 1)} onChange={setAt} />}
      </div><Facts rows={[[t("Words in the review", "Kata di ulasan"), String(words.length)], [t("Words the model reads", "Kata yang dibaca model"), String(how === "windows" ? words.length : words.filter((_, i) => inside(i)).length)], [t("Runs per review", "Jalannya model per ulasan"), String(pieces.length)]]} /></>} />
  );
}
