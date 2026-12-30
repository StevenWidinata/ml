import type { Localized } from "@/lib/i18n";
import type { StepKey } from "@/lib/sim/clean";
import type { TableStep } from "@/lib/table";

const l = (en: string, id: string): Localized => ({ en, id });
type Step = { name: Localized; note: Localized };
export const textSteps: Record<StepKey, Step> = {
  encoding: { name: l("Repair broken letters", "Perbaiki huruf rusak"), note: l("Text read with the wrong encoding. Always worth it.", "Teks yang dibaca dengan encoding salah. Selalu layak.") },
  html: { name: l("Remove HTML tags", "Buang tag HTML"), note: l("Leftovers of the web page.", "Sisa dari halaman web.") },
  links: { name: l("Remove links and addresses", "Buang tautan dan alamat"), note: l("Nearly every link is unique, so it teaches nothing.", "Hampir tiap tautan unik, jadi tidak mengajarkan apa pun.") },
  emoji: { name: l("Turn faces into words", "Ubah emoji menjadi kata"), note: l("Faces carry the mood. Dropping them loses it.", "Emoji membawa suasana hati. Membuangnya berarti kehilangan itu.") },
  lowercase: { name: l("Lowercase", "Huruf kecil"), note: l("Good for word counts. Skip it for cased transformers, and when shouting matters.", "Bagus untuk hitungan kata. Lewati untuk transformer yang membedakan huruf besar, dan saat teriakan berarti.") },
  repeats: { name: l("Shorten repeated letters", "Ringkas huruf berulang"), note: l("Soooo and sooo become one word.", "Baguuuus dan baguuus menjadi satu kata.") },
  slang: { name: l("Expand slang", "Uraikan slang"), note: l("Needs a list for your language. This one is short.", "Butuh daftar untuk bahasamu. Yang ini pendek.") },
  typos: { name: l("Repair typing mistakes", "Perbaiki salah ketik"), note: l("Can turn a rare correct word into a wrong one. Check a sample.", "Bisa mengubah kata langka yang benar menjadi salah. Periksa contohnya.") },
  stopwords: { name: l("Remove stop words", "Buang stop words"), note: l("Takes the word \"not\" with it. Usually a loss.", "Ikut membuang kata \"tidak\". Biasanya rugi.") },
  endings: { name: l("Cut word endings", "Potong akhiran kata"), note: l("Crude stemming. Pieces of words do this better.", "Stemming kasar. Potongan kata melakukannya lebih baik.") },
};
export const presets: { name: Localized; steps: StepKey[] }[] = [
  { name: l("For TF-IDF", "Untuk TF-IDF"), steps: ["encoding", "html", "links", "emoji", "lowercase", "repeats", "slang", "typos"] },
  { name: l("For a transformer", "Untuk transformer"), steps: ["encoding", "html", "links"] },
];
export const messyText = `<p>I LOVE this phone!!!</p> Itâ€™s sooooo good 😍😍
Battrey is gr8 but the scren broke after 2 weeks 😡 see https://shop.example/r/8812
Brgnya bgs bgt, pengirman cepat &amp; aman. thx!!
not bad, not good. dont recomend tbh...
<br/>Kualtias jelek, layar rusak. Mau refund tp gk dibalas 😭 cs@shop.example`;

export const tableSteps: Record<TableStep, Step> = {
  spaces: { name: l("Trim spaces", "Rapikan spasi"), note: l("\"Bandung \" and \"Bandung\" are two values to a computer.", "\"Bandung \" dan \"Bandung\" adalah dua nilai bagi komputer.") },
  empties: { name: l("One way to say empty", "Satu cara menulis kosong"), note: l("A dash, a question mark and \"unknown\" all become an empty cell.", "Strip, tanda tanya, dan \"unknown\" semuanya menjadi sel kosong.") },
  numbers: { name: l("Read numbers written as text", "Baca angka yang ditulis sebagai teks"), note: l("Currency, units and thousands separators.", "Mata uang, satuan, dan pemisah ribuan.") },
  spelling: { name: l("Join spellings of one value", "Satukan ejaan satu nilai"), note: l("Ignores capitals, dashes and spaces. The most common form wins.", "Mengabaikan huruf besar, strip, dan spasi. Bentuk tersering menang.") },
  copies: { name: l("Remove copied rows", "Buang baris salinan"), note: l("Only rows that are equal in every cell, the id included.", "Hanya baris yang sama di semua sel, termasuk id.") },
  flat: { name: l("Remove constant columns", "Buang kolom konstan"), note: l("One value everywhere says nothing.", "Satu nilai di mana-mana tidak berarti apa pun.") },
  outliers: { name: l("Empty impossible values", "Kosongkan nilai mustahil"), note: l("Beyond three box widths. Look before you do this: a real extreme may be the answer.", "Di luar tiga kali lebar kotak. Lihat dulu: nilai ekstrem yang nyata bisa jadi jawabannya.") },
  fill: { name: l("Fill gaps and mark them", "Isi celah dan tandai"), note: l("With the median. In a competition, compute it on the training part only.", "Dengan median. Di kompetisi, hitung hanya di bagian latih.") },
};
export const messyTable = `id,brand,price,battery_pct,city,screen_cm,source
1,Samsung,"Rp 2.400.000",88,Bandung ,16.3,web
2,samsung,"2,150,000",91,bandung,16.1,web
3,Oppo,1850000,?,Jakarta,15.8,web
3,Oppo,1850000,?,Jakarta,15.8,web
4,OPPO,"1,790,000",79,jakarta,-,web
5,Xiaomi,1600000,84,Surabaya,16.6,web
6,xiaomi,1550000,unknown,Surabaya,166,web
7,Samsung,"Rp 23.000.000",90,Bandung,16.2,web
8,Xiaomi,1700000,86,SURABAYA,16.5,web
9,Oppo,"1,900,000",81,Jakarta,15.9,web
10,Samsung,2250000,87,Bandung,16.4,web`;
