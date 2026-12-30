import type { Lang, Localized } from "@/lib/i18n";
import type { Clue } from "@/lib/secrets";

const l = (en: string, id: string): Localized => ({ en, id });

/** One card you can tap: a row of a table, or a column with a few of its values. */
export type Card = { title: Localized; lines: Localized[] };
export type Round = { ask: Localized; cards: Card[]; /** More than one when a row and its copy are both right. */ answer: number[]; why: Localized };
export type Game =
  | { kind: "find"; rounds: Round[] }
  /** Guess first, then read what a first-place team did. `winner` is an id in content/winners/data.json. */
  | { kind: "trick"; ask: Localized; options: Localized[]; answer: number; why: Localized; winner: string }
  | { kind: "boats" | "animals" | "lantern" | "coins" | "votes" };
export type Secret = {
  title: Localized;
  clue: Localized;
  /** Places in the picture of the area, in its own units: 240 wide and 120 high. The first one hides the stop. */
  spots: { x: number; y: number; name: Localized }[];
  story: Localized;
  game: Game;
  shows: Localized;
  /** Where to read on. */
  read: string;
};

const same = (value: string) => l(value, value);
const flower = (en: string, id: string, ...lines: Localized[]): Card => ({ title: l(en, id), lines });
const petals = (n: number) => l(`${n} petals`, `${n} kelopak`);

/** One hidden stop for each area of the map, found by solving its clue. */
export const secrets: Record<string, Secret> = {
  foundations: {
    title: l("Three bad flowers", "Tiga bunga yang salah"),
    clue: l("The flowers before me are shorter. The flowers after me are shorter too.", "Bunga sebelum aku lebih pendek. Bunga sesudah aku juga lebih pendek."),
    spots: [
      { x: 108, y: 60, name: l("The flower in the middle", "Bunga di tengah") },
      { x: 42, y: 88, name: l("The first flower", "Bunga pertama") },
      { x: 174, y: 88, name: l("The last flower", "Bunga terakhir") },
      { x: 200, y: 34, name: l("The sun", "Matahari") },
    ],
    story: l("Baku measured flowers in the meadow and wrote them down. On each page one row is wrong. Find it before a model learns from it. The numbers are made up for this game.", "Baku mengukur bunga di padang dan mencatatnya. Di tiap halaman ada satu baris yang salah. Temukan sebelum model belajar darinya. Angkanya dibuat untuk permainan ini."),
    game: {
      kind: "find",
      rounds: [
        {
          ask: l("Which row is impossible?", "Baris mana yang mustahil?"),
          cards: [flower("Lily", "Lili", same("90 cm"), petals(6)), flower("Tulip", "Tulip", same("−38 cm"), petals(6)), flower("Poppy", "Popi", same("55 cm"), petals(4)), flower("Buttercup", "Buttercup", same("40 cm"), petals(5))],
          answer: [1],
          why: l("No flower is shorter than zero. A minus sign slipped in.", "Tidak ada bunga yang lebih pendek dari nol. Ada tanda minus yang terselip."),
        },
        {
          ask: l("One row was measured in another unit. Which one?", "Satu baris diukur dengan satuan lain. Yang mana?"),
          cards: [flower("Lily", "Lili", same("90 cm")), flower("Tulip", "Tulip", same("38 cm")), flower("Buttercup", "Buttercup", same("40 cm")), flower("Poppy", "Popi", same("550 cm"))],
          answer: [3],
          why: l("A poppy of 550 cm would be taller than two doors. Somebody wrote millimetres, so it is 55 cm.", "Popi setinggi 550 cm lebih tinggi dari dua pintu. Seseorang menulis milimeter, jadi tingginya 55 cm."),
        },
        {
          ask: l("One row was written twice. Tap one of the two.", "Satu baris tertulis dua kali. Ketuk salah satunya."),
          cards: [flower("Tulip", "Tulip", l("Monday", "Senin"), same("38 cm")), flower("Lily", "Lili", l("Monday", "Senin"), same("90 cm")), flower("Tulip", "Tulip", l("Tuesday", "Selasa"), same("39 cm")), flower("Lily", "Lili", l("Monday", "Senin"), same("90 cm")), flower("Lily", "Lili", l("Tuesday", "Selasa"), same("91 cm"))],
          answer: [1, 3],
          why: l("Same flower, same day, same height. A model would count it twice.", "Bunga sama, hari sama, tinggi sama. Model akan menghitungnya dua kali."),
        },
      ],
    },
    shows: l("Look for impossible numbers, mixed units and copies first. No model can repair them for you.", "Cari dulu angka mustahil, satuan yang tercampur, dan salinan. Model tidak bisa memperbaikinya untukmu."),
    read: "/learn/duplicates",
  },
  "first-submission": {
    title: l("One number for five boats", "Satu angka untuk lima perahu"),
    clue: l("I leave the pier with a guess. I come back with a score.", "Aku berangkat dari dermaga membawa tebakan. Aku pulang membawa skor."),
    spots: [
      { x: 168, y: 78, name: l("The boat", "Perahu") },
      { x: 102, y: 62, name: l("The post at the end of the pier", "Tiang di ujung dermaga") },
      { x: 36, y: 90, name: l("The start of the pier", "Pangkal dermaga") },
      { x: 212, y: 44, name: l("The far hill", "Bukit di kejauhan") },
    ],
    story: l("Five boats come home with fish. You must guess each catch, but you may use only one number for all five. Which number is best?", "Lima perahu pulang membawa ikan. Kamu harus menebak tiap tangkapan, tetapi hanya boleh memakai satu angka untuk semuanya. Angka mana yang terbaik?"),
    game: { kind: "boats" },
    shows: l("The way of scoring decides which guess is best. The best single number is also a fine first submission: every model must beat it.", "Cara menilai menentukan tebakan terbaik. Satu angka terbaik juga cocok jadi submission pertama: setiap model harus mengalahkannya."),
    read: "/playbook/metrics",
  },
  validation: {
    title: l("The column that knows too much", "Kolom yang tahu terlalu banyak"),
    clue: l("Four of us carry the road. I stand higher, because today I am the exam.", "Empat dari kami menopang jalan. Aku berdiri lebih tinggi, karena hari ini akulah ujiannya."),
    spots: [
      { x: 160, y: 58, name: l("The raised arch", "Lengkung yang terangkat") },
      { x: 40, y: 72, name: l("The first arch", "Lengkung pertama") },
      { x: 100, y: 98, name: l("The water", "Air") },
      { x: 218, y: 98, name: l("The far bank", "Tepi seberang") },
    ],
    story: l("A model may only use what you know at the moment of the guess. In each table one column comes from later. Find it. The tables are made up for this game.", "Model hanya boleh memakai hal yang kamu tahu saat menebak. Di tiap tabel ada satu kolom yang berasal dari masa depan. Temukan. Tabelnya dibuat untuk permainan ini."),
    game: {
      kind: "find",
      rounds: [
        {
          ask: l("We guess who is ill, before the doctor looks. Which column comes from later?", "Kita menebak siapa yang sakit, sebelum dokter memeriksa. Kolom mana yang berasal dari nanti?"),
          cards: [{ title: l("Age", "Umur"), lines: [same("34"), same("61"), same("8")] }, { title: l("Temperature", "Suhu"), lines: [same("36.8"), same("39.1"), same("38.7")] }, { title: l("Medicine", "Obat"), lines: [l("none", "tidak ada"), l("antibiotic", "antibiotik"), l("antibiotic", "antibiotik")] }],
          answer: [2],
          why: l("The medicine is given after the doctor knows the answer. On the day of the guess it is still empty.", "Obat diberikan setelah dokter tahu jawabannya. Saat kita menebak, kolom itu masih kosong."),
        },
        {
          ask: l("We guess who will leave a film club next month. Which column comes from later?", "Kita menebak siapa yang keluar dari klub film bulan depan. Kolom mana yang berasal dari nanti?"),
          cards: [{ title: l("Reason for leaving", "Alasan keluar"), lines: [same("-"), l("too expensive", "terlalu mahal"), same("-")] }, { title: l("Films last month", "Film bulan lalu"), lines: [same("9"), same("0"), same("4")] }, { title: l("Months as a member", "Bulan menjadi anggota"), lines: [same("26"), same("3"), same("11")] }],
          answer: [0],
          why: l("Only people who left have a reason. The column gives the answer away.", "Hanya orang yang keluar yang punya alasan. Kolom itu membocorkan jawabannya."),
        },
        {
          ask: l("It is half time. We guess who wins the match. Which column comes from later?", "Sekarang jeda babak pertama. Kita menebak siapa yang menang. Kolom mana yang berasal dari nanti?"),
          cards: [{ title: l("Goals at half time", "Gol saat jeda"), lines: [same("1"), same("0"), same("2")] }, { title: l("Shots in the match", "Tembakan sepanjang laga"), lines: [same("14"), same("6"), same("17")] }, { title: l("Shots in the first half", "Tembakan di babak pertama"), lines: [same("7"), same("4"), same("8")] }],
          answer: [1],
          why: l("The whole match is not over at half time. This leak is hard to see, because the name looks harmless.", "Saat jeda, pertandingan belum selesai. Kebocoran ini sulit terlihat karena namanya tampak biasa."),
        },
      ],
    },
    shows: l("Ask one question about every column: do I have this at the moment of the guess?", "Tanyakan satu hal pada tiap kolom: apakah aku sudah punya ini saat menebak?"),
    read: "/learn/leakage",
  },
  "trees-and-boosting": {
    title: l("Eight animals, three questions", "Delapan hewan, tiga pertanyaan"),
    clue: l("Many trees grow here. I grew the most.", "Banyak pohon tumbuh di sini. Akulah yang tumbuh paling besar."),
    spots: [
      { x: 150, y: 62, name: l("The third tree", "Pohon ketiga") },
      { x: 88, y: 70, name: l("The second tree", "Pohon kedua") },
      { x: 36, y: 74, name: l("The first tree", "Pohon pertama") },
      { x: 206, y: 74, name: l("The fourth tree", "Pohon keempat") },
    ],
    story: l("Find one animal out of eight with yes or no questions. Baku always keeps the bigger group, so luck cannot help you. Can you do it in three?", "Temukan satu hewan dari delapan dengan pertanyaan ya atau tidak. Baku selalu menyimpan kelompok yang lebih besar, jadi keberuntungan tidak menolong. Bisakah dalam tiga pertanyaan?"),
    game: { kind: "animals" },
    shows: l("A good question cuts the group in half: eight, four, two, one. A decision tree looks for good cuts in the same way, and twenty of them can tell a million things apart.", "Pertanyaan yang baik membelah kelompok menjadi dua: delapan, empat, dua, satu. Pohon keputusan mencari belahan bagus dengan cara yang sama, dan dua puluh belahan bisa membedakan sejuta hal."),
    read: "/learn/decision-tree",
  },
  features: {
    title: l("The people behind the payments", "Orang di balik pembayaran"),
    clue: l("When I turn, my little neighbour turns too.", "Kalau aku berputar, tetangga kecilku ikut berputar."),
    spots: [
      { x: 168, y: 78, name: l("The big gear", "Roda gigi besar") },
      { x: 75, y: 86, name: l("The door", "Pintu") },
      { x: 106, y: 40, name: l("The roof", "Atap") },
      { x: 212, y: 96, name: l("The bench", "Meja kerja") },
    ],
    story: l("A contest in 2019 asked which online payments were fraud. The first-place team saw something that is easy to miss.", "Sebuah kompetisi tahun 2019 bertanya pembayaran daring mana yang merupakan penipuan. Tim juara 1 melihat sesuatu yang mudah terlewat."),
    game: {
      kind: "trick",
      ask: l("What do you think they looked for?", "Menurutmu, apa yang mereka cari?"),
      options: [l("Payments with a strange amount", "Pembayaran dengan jumlah yang aneh"), l("The clients behind the payments", "Klien di balik pembayaran"), l("The busiest hour of the day", "Jam paling sibuk dalam sehari")],
      answer: 1,
      why: l("The question was really about cheating clients, not single payments. So they worked out which payments belonged to the same client.", "Pertanyaannya sebenarnya tentang klien yang menipu, bukan satu pembayaran. Jadi mereka mencari tahu pembayaran mana yang milik klien yang sama."),
      winner: "343",
    },
    shows: l("Ask who or what the rows belong to. A new column about that group can help more than a new model.", "Tanyakan baris itu milik siapa atau apa. Kolom baru tentang kelompok itu bisa lebih membantu daripada model baru."),
    read: "/learn/group-statistics",
  },
  track: {
    title: l("The table that became text", "Tabel yang menjadi teks"),
    clue: l("I know every road, but I never walk one.", "Aku tahu semua jalan, tetapi tidak pernah berjalan."),
    spots: [
      { x: 120, y: 66, name: l("The signpost", "Papan penunjuk jalan") },
      { x: 36, y: 80, name: l("The road to the left", "Jalan ke kiri") },
      { x: 204, y: 84, name: l("The road to the right", "Jalan ke kanan") },
      { x: 60, y: 30, name: l("The sky", "Langit") },
    ],
    story: l("Tables, text, pictures and time look like separate roads. In 2026 a contest gave everybody a table, and the winner took a road that few expect.", "Tabel, teks, gambar, dan waktu tampak seperti jalan yang terpisah. Pada 2026 sebuah kompetisi memberi semua orang tabel, dan juaranya mengambil jalan yang jarang disangka."),
    game: {
      kind: "trick",
      ask: l("What did the winner turn each row into?", "Sang juara mengubah tiap baris menjadi apa?"),
      options: [l("A picture", "Gambar"), l("A sound", "Suara"), l("A piece of text", "Sepotong teks")],
      answer: 2,
      why: l("Each row became text, and a small language model learned from it. One such model did as well as a mix of 245 others.", "Tiap baris menjadi teks, lalu model bahasa kecil belajar darinya. Satu model seperti itu sebaik campuran 245 model lain."),
      winner: "724",
    },
    shows: l("The kind of data you get is not always the kind you must use. Changing its form can show a model something new.", "Jenis data yang kamu terima tidak selalu jenis yang harus kamu pakai. Mengubah bentuknya bisa menunjukkan hal baru pada model."),
    read: "/learn/llm",
  },
  "neural-networks": {
    title: l("One lantern is not enough", "Satu lentera tidak cukup"),
    clue: l("The question comes in on one side, and the answer goes out on the other. We are hidden between them.", "Pertanyaan masuk dari satu sisi, dan jawaban keluar di sisi lain. Kami tersembunyi di antaranya."),
    spots: [
      { x: 120, y: 57, name: l("The lanterns in the middle", "Lentera di tengah") },
      { x: 64, y: 58, name: l("The lanterns on the left", "Lentera di kiri") },
      { x: 176, y: 58, name: l("The lanterns on the right", "Lentera di kanan") },
    ],
    story: l("One lantern of a network adds up what it hears. It lights when the total reaches a limit. Set the three sliders so that it lights at the right time.", "Satu lentera dalam jaringan menjumlahkan yang didengarnya. Ia menyala kalau jumlahnya mencapai batas. Atur tiga penggeser supaya ia menyala di saat yang tepat."),
    game: { kind: "lantern" },
    shows: l("One lantern can only draw one straight line. A hidden lantern between the question and the answer makes more possible. That is why networks have hidden layers.", "Satu lentera hanya bisa membuat satu garis lurus. Lentera tersembunyi di antara pertanyaan dan jawaban membuat lebih banyak hal mungkin. Karena itu jaringan punya lapisan tersembunyi."),
    read: "/learn/mlp",
  },
  tuning: {
    title: l("The lucky player", "Pemain yang beruntung"),
    clue: l("The same star looks different every night. So I look many times before I believe it.", "Bintang yang sama tampak berbeda tiap malam. Jadi aku melihat berkali-kali sebelum percaya."),
    spots: [
      { x: 148, y: 34, name: l("The telescope", "Teleskop") },
      { x: 34, y: 34, name: l("The big star", "Bintang besar") },
      { x: 119, y: 84, name: l("The door", "Pintu") },
      { x: 208, y: 32, name: l("The star on the right", "Bintang di kanan") },
    ],
    story: l("Twenty players flip a coin ten times. The one with the most heads wins the title of best flipper. Then everybody flips again. Play it three times.", "Dua puluh pemain melempar koin sepuluh kali. Yang paling banyak mendapat gambar disebut pelempar terbaik. Lalu semua melempar lagi. Mainkan tiga kali."),
    game: { kind: "coins" },
    shows: l("Nobody can be good at flipping coins, yet somebody is always best. When you try many settings, the best score is partly luck too. Repeat it before you believe it.", "Tidak ada yang bisa jago melempar koin, tetapi selalu ada yang terbaik. Saat kamu mencoba banyak setelan, skor terbaik juga sebagian keberuntungan. Ulangi sebelum percaya."),
    read: "/lab",
  },
  ensembling: {
    title: l("Choose three helpers", "Pilih tiga penolong"),
    clue: l("Three small ones come in. From here on they are one.", "Tiga yang kecil datang. Mulai dari sini mereka menjadi satu."),
    spots: [
      { x: 122, y: 78, name: l("The place where the streams meet", "Tempat aliran bertemu") },
      { x: 40, y: 28, name: l("The left stream", "Aliran kiri") },
      { x: 204, y: 28, name: l("The right stream", "Aliran kanan") },
      { x: 200, y: 84, name: l("The tree by the river", "Pohon di tepi sungai") },
    ],
    story: l("Five models answered the same eight questions. Choose three of them. For each question the answer that most of them give wins. Can your team get all eight right?", "Lima model menjawab delapan pertanyaan yang sama. Pilih tiga di antaranya. Untuk tiap pertanyaan, jawaban terbanyak yang menang. Bisakah timmu benar di kedelapannya?"),
    game: { kind: "votes" },
    shows: l("The two weakest models are both in the best team. Their mistakes are in different places, so the others can correct them.", "Dua model terlemah justru ada di tim terbaik. Kesalahannya ada di tempat berbeda, jadi yang lain bisa memperbaikinya."),
    read: "/learn/voting",
  },
  "full-competition": {
    title: l("The board that was too small", "Papan yang terlalu kecil"),
    clue: l("Everybody climbs towards me. I wave when you arrive.", "Semua orang mendaki ke arahku. Aku melambai saat kamu tiba."),
    spots: [
      { x: 132, y: 24, name: l("The flag at the top", "Bendera di puncak") },
      { x: 48, y: 74, name: l("The left mountain", "Gunung kiri") },
      { x: 198, y: 80, name: l("The right mountain", "Gunung kanan") },
      { x: 120, y: 98, name: l("The start of the path", "Awal jalan setapak") },
    ],
    story: l("In a contest you see two scores. One is your own test on 5,407 rows. The other is the leaderboard, which uses only 721 rows. One day they disagree.", "Di sebuah kompetisi kamu melihat dua skor. Satu adalah ujianmu sendiri pada 5.407 baris. Satu lagi papan peringkat, yang hanya memakai 721 baris. Suatu hari keduanya berbeda."),
    game: {
      kind: "trick",
      ask: l("Which one did the winner follow?", "Mana yang diikuti sang juara?"),
      options: [l("Their own test", "Ujiannya sendiri"), l("The leaderboard", "Papan peringkat"), l("The one that looked better", "Yang terlihat lebih bagus")],
      answer: 0,
      why: l("More rows mean less luck in the score. The winner improved the own score and ignored the board.", "Makin banyak baris, makin kecil peran keberuntungan. Sang juara memperbaiki skornya sendiri dan mengabaikan papan."),
      winner: "539",
    },
    shows: l("Trust your own test when it is bigger and built like the hidden one. If the hidden rows are different, for example from a later year, first copy that difference.", "Percayai ujianmu sendiri kalau lebih besar dan dibuat mirip ujian tersembunyi. Kalau baris tersembunyinya berbeda, misalnya dari tahun berikutnya, tiru dulu perbedaan itu."),
    read: "/learn/leaderboard",
  },
};

/** What the map needs: the clues, not the games. */
export const clues = (lang: Lang): Clue[] =>
  Object.entries(secrets).map(([area, s]) => ({ area, title: s.title[lang], clue: s.clue[lang], spots: s.spots.map((p) => ({ ...p, name: p.name[lang] })) }));
