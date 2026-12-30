import { bath, books, choir, deaf, nudges, quizScores, solo } from "@/lib/sim/see-nets";
import { both, l, q } from "./make";
import type { Simple } from "./types";

export const netsSimple: Record<string, Simple> = {
  mlp: {
    question: l("How do two switches turn on one lamp on the stairs?", "Bagaimana dua sakelar menyalakan satu lampu tangga?"),
    story: [
      l("The lamp on the stairs has two switches, one below and one above.", "Lampu tangga punya dua sakelar, satu di bawah dan satu di atas."),
      l("Flip one, and the light comes on. Flip the other as well, and it goes off again.", "Tekan satu, lampunya menyala. Tekan yang lain juga, lampunya mati lagi."),
      l("So more switches do not mean more light. How would you explain that to a machine that can only add?", "Jadi lebih banyak sakelar bukan berarti lebih terang. Bagaimana menjelaskannya ke mesin yang hanya bisa menjumlah?"),
    ],
    steps: [
      l("All four cases. The light is on only when exactly one switch is up.", "Keempat kemungkinan. Lampu menyala hanya kalau tepat satu sakelar naik."),
      l("One helper adds the switches: 0, 1, 1, 2. For the last case that is far too much. No [[weight]] can repair it.", "Satu pembantu menjumlahkan sakelarnya: 0, 1, 1, 2. Untuk yang terakhir itu terlalu banyak. Tidak ada [[weight]] yang bisa memperbaikinya."),
      l("A second helper adds as well, but stays silent until both are up: 0, 0, 0, 1. This staying silent is the bend.", "Pembantu kedua juga menjumlah, tapi diam sampai keduanya naik: 0, 0, 0, 1. Sikap diam inilah tekukannya."),
      l("The boss takes the first helper and subtracts the second twice: 0, 1, 1, 0. Exactly the lamp.", "Bosnya mengambil pembantu pertama dan mengurangi pembantu kedua dua kali: 0, 1, 1, 0. Tepat seperti lampunya."),
      both((n) => `Nobody has to know these numbers. The network guesses, compares, and nudges its weights a little. After 40 nudges the error has gone from ${n(nudges[0].off, 2)} to ${n(nudges.at(-1)!.off, 2)}.`, (n) => `Tidak ada yang perlu tahu angka ini. Jaringannya menebak, membandingkan, dan menggeser bobotnya sedikit. Setelah 40 geseran kesalahannya turun dari ${n(nudges[0].off, 2)} ke ${n(nudges.at(-1)!.off, 2)}.`),
    ],
    mission: { text: l("One epoch means: look at all rows once. Let the network practise far too long, until it is right on 95% of its own rows. Watch [[hidden]].", "Satu epoch artinya melihat semua baris sekali. Biarkan jaringannya berlatih terlalu lama, sampai benar di 95% barisnya sendiri. Lihat [[hidden]]."), goal: { train: 0.95 },
      found: l("It has learned the noise by heart. On hidden rows it was better long before. So stop when hidden rows stop improving.", "Ia menghafal noise-nya. Di baris tersembunyi ia sudah lebih baik jauh sebelumnya. Jadi berhentilah saat baris tersembunyi tidak membaik lagi.") },
    check: [
      q(l("Why was one adding helper not enough?", "Kenapa satu pembantu yang menjumlah tidak cukup?"), [l("It was too slow", "Terlalu lambat"), l("Two switches always give more than one", "Dua sakelar selalu lebih besar dari satu"), l("The lamp was broken", "Lampunya rusak")], 1, l("What did it say for the last case?", "Apa katanya untuk kemungkinan terakhir?"), l("Sums only go up. The lamp goes up and down again.", "Jumlah hanya naik. Lampunya naik lalu turun lagi.")),
      q(l("What makes layers useful?", "Apa yang membuat lapisan berguna?"), [l("The bend between them", "Tekukan di antaranya"), l("Their names", "Namanya"), l("Their colour", "Warnanya")], 0, l("What did the second helper do for the first three cases?", "Apa yang dilakukan pembantu kedua di tiga kemungkinan pertama?"), l("Without the bend, many layers together are only one big sum.", "Tanpa tekukan, banyak lapisan hanyalah satu penjumlahan besar.")),
      q(l("Income is 40,000 and age is 30. What must you do first?", "Pendapatan 40.000 dan umur 30. Apa yang harus dilakukan dulu?"), [l("Nothing", "Tidak ada"), l("Delete the age", "Hapus umurnya"), l("Bring both to the same scale", "Samakan skalanya")], 2, l("Which number would shout louder in a sum?", "Angka mana yang berteriak lebih keras di penjumlahan?"), l("Networks need scaled columns. Trees do not care.", "Jaringan butuh kolom yang diskalakan. Pohon tidak peduli.")),
    ],
    remember: [l("Add, bend, add again.", "Jumlahkan, tekuk, jumlahkan lagi."), l("It learns by many small nudges.", "Ia belajar lewat banyak geseran kecil."), l("Scale the columns, and stop in time.", "Samakan skala kolomnya, dan berhenti tepat waktu.")],
  },

  embeddings: {
    question: l("What number is a town?", "Kota itu angka berapa?"),
    story: [
      l("You send parcels to nine towns. You want a computer to guess what each will order.", "Kamu mengirim paket ke sembilan kota. Kamu ingin komputer menebak pesanan tiap kota."),
      l("It only understands numbers. So you call them town 1, town 2, town 3.", "Ia hanya mengerti angka. Jadi kamu menyebutnya kota 1, kota 2, kota 3."),
      l("But is town 3 three times as much as town 1? Of course not. The numbers tell a lie.", "Tapi apakah kota 3 itu tiga kali kota 1? Tentu tidak. Angkanya berbohong."),
    ],
    steps: [
      l("Numbered in a row, town 4 looks close to town 3, though one lies at the sea and one in the mountains.", "Diberi nomor berurutan, kota 4 terlihat dekat dengan kota 3, padahal yang satu di pantai dan yang lain di gunung."),
      l("Better: give every town two numbers of its own. At first they are random, so the towns lie scattered on a map.", "Lebih baik: beri tiap kota dua angka sendiri. Awalnya acak, jadi kotanya tersebar di peta."),
      l("Now the network guesses sales. Each time it is wrong, it moves the town a little, so the next guess is better.", "Lalu jaringannya menebak penjualan. Tiap kali salah, ia menggeser kotanya sedikit, supaya tebakan berikutnya lebih baik."),
      l("In the end towns that buy the same things lie together: sea, mountains, city. Nobody told it those [[group|groups]].", "Akhirnya kota yang membeli barang sama berkumpul: pantai, gunung, kota besar. Tidak ada yang memberi tahu [[group]] itu."),
      l("But a town without any orders is never moved. It stays where chance has put it, and its numbers mean nothing.", "Tapi kota tanpa pesanan tidak pernah digeser. Ia tetap di tempat acaknya, dan angkanya tidak berarti apa-apa."),
    ],
    mission: { text: l("Let the network learn until every town's nearest [[neighbour]] on the map is of its own kind.", "Biarkan jaringannya belajar sampai [[neighbour]] terdekat tiap kota di peta sejenis dengannya."), goal: { min: { right: 9 } },
      found: l("The map has sorted itself. The places are not real places: only who is close to whom has a meaning.", "Petanya tersusun sendiri. Tempatnya bukan tempat sungguhan: yang berarti hanya siapa dekat dengan siapa.") },
    check: [
      q(l("What is wrong with town 1, 2, 3?", "Apa salahnya kota 1, 2, 3?"), [l("It pretends to an order that does not exist", "Seolah ada urutan yang sebenarnya tidak ada"), l("The numbers are too small", "Angkanya terlalu kecil"), l("Nothing", "Tidak ada")], 0, l("Is town 2 the middle of town 1 and town 3?", "Apakah kota 2 itu tengah-tengah kota 1 dan 3?"), l("A name is not an amount.", "Nama bukan jumlah.")),
      q(l("Where do the good numbers come from?", "Dari mana angka yang baik berasal?"), [l("From a list on the internet", "Dari daftar di internet"), l("You choose them", "Kamu memilihnya"), l("They are learned together with the task", "Dipelajari bersama tugasnya")], 2, l("What moved the towns?", "Apa yang menggeser kotanya?"), l("Each mistake pushes them a little.", "Tiap kesalahan mendorongnya sedikit.")),
      q(l("When is this worth it the most?", "Kapan ini paling berguna?"), [l("With two values, yes and no", "Dengan dua nilai, ya dan tidak"), l("With thousands of ids, each seen often", "Dengan ribuan id yang masing-masing sering muncul"), l("With no rows", "Tanpa baris")], 1, l("What happened to the town without orders?", "Apa yang terjadi pada kota tanpa pesanan?"), l("For a few values one-hot is just as good. For ids seen once, nothing can be learned.", "Untuk beberapa nilai one-hot sama baiknya. Untuk id yang muncul sekali, tidak ada yang bisa dipelajari.")),
    ],
    remember: [l("Give each name a small list of numbers.", "Beri tiap nama daftar angka kecil."), l("The numbers are learned, not chosen.", "Angkanya dipelajari, bukan dipilih."), l("Alike in behaviour means close on the map.", "Mirip perilakunya berarti dekat di peta.")],
  },

  tabm: {
    question: l("Can eight children share one schoolbook?", "Bisakah delapan anak berbagi satu buku pelajaran?"),
    story: [
      l("Eight children solve the same riddle, and in the end you take the average. That works better than asking one.", "Delapan anak memecahkan teka-teki yang sama, lalu kamu ambil rata-ratanya. Itu lebih baik daripada bertanya ke satu anak."),
      l("But eight thick schoolbooks are expensive and heavy.", "Tapi delapan buku pelajaran tebal itu mahal dan berat."),
      l("So they share one book. Each child only gets a few sticky notes of their own.", "Jadi mereka berbagi satu buku. Tiap anak hanya mendapat beberapa kertas tempel sendiri."),
    ],
    steps: [
      both((n) => `One network alone, on 26 noisy points. The pale line is the truth. It is off by ${n(solo.all, 2)}.`, (n) => `Satu jaringan sendirian, di 26 titik dengan noise. Garis pucat adalah kebenarannya. Melesetnya ${n(solo.all, 2)}.`),
      both((n) => `Eight separate networks would need ${n(books.apart, 0)} [[weight|weights]].`, (n) => `Delapan jaringan terpisah butuh ${n(books.apart, 0)} [[weight]].`),
      both((n) => `With one shared book and a few own notes each, ${n(books.shared, 0)} are enough. That is a third.`, (n) => `Dengan satu buku bersama dan beberapa catatan sendiri, ${n(books.shared, 0)} sudah cukup. Itu sepertiganya.`),
      l("The notes are few, but they are enough to make every member draw a slightly different curve.", "Catatannya sedikit, tapi cukup untuk membuat tiap anggota menggambar kurva yang sedikit berbeda."),
      both((n) => `One member is off by ${n(choir.each, 2)} on average, their average only by ${n(choir.all, 2)}. As in every good [[group]], the mistakes partly cancel out.`, (n) => `Satu anggota rata-rata meleset ${n(choir.each, 2)}, rata-ratanya hanya ${n(choir.all, 2)}. Seperti di tiap [[group]] yang baik, sebagian kesalahannya saling meniadakan.`),
    ],
    mission: { text: l("Raise the number of members to 16. Compare the total of [[weight|weights]] with that of separate networks.", "Naikkan jumlah anggota sampai 16. Bandingkan jumlah [[weight]] dengan jaringan terpisah."), goal: { is: { members: 16 } },
      found: l("A quarter of the weights, and the average beats its members. Draw new rows a few times: the gain is real, but small.", "Seperempat bobotnya, dan rata-ratanya mengalahkan anggotanya. Ambil baris baru beberapa kali: untungnya nyata, tapi kecil.") },
    check: [
      q(l("What do the members share?", "Apa yang dibagi para anggota?"), [l("Nothing", "Tidak ada"), l("Everything", "Semuanya"), l("The big weights", "Bobot yang besar")], 2, l("What was the schoolbook?", "Apa buku pelajarannya?"), l("Only a few multipliers belong to each member alone.", "Hanya beberapa pengali yang milik tiap anggota sendiri.")),
      q(l("What if all sticky notes were the same?", "Bagaimana kalau semua kertas tempelnya sama?"), [l("The average would not help", "Rata-ratanya tidak menolong"), l("It would be twice as good", "Jadi dua kali lebih baik"), l("The book would get thinner", "Bukunya jadi lebih tipis")], 0, l("What is the average of eight equal answers?", "Berapa rata-rata delapan jawaban yang sama?"), l("They must differ a little, or nothing cancels out.", "Mereka harus sedikit berbeda, kalau tidak, tidak ada yang saling meniadakan.")),
      q(l("Where does TabM stand today?", "Di mana posisi TabM sekarang?"), [l("It replaces every tree model", "Menggantikan semua model pohon"), l("A strong network for tables, next to boosted trees", "Jaringan kuat untuk tabel, di samping boosting"), l("It is only for pictures", "Hanya untuk gambar")], 1, l("What did other lessons say about mixing different models?", "Apa kata pelajaran lain tentang mencampur model yang berbeda?"), l("Try both, and mix them.", "Coba keduanya, lalu campur.")),
    ],
    remember: [l("Many members, one shared book.", "Banyak anggota, satu buku bersama."), l("A few own numbers make them different.", "Beberapa angka sendiri membuat mereka berbeda."), l("The average is calmer than each alone.", "Rata-ratanya lebih tenang dari masing-masing.")],
  },

  "ft-transformer": {
    question: l("Is 38 degrees warm or cold?", "38 derajat itu hangat atau dingin?"),
    story: [
      l("Somebody shouts through the house: it is at 38 degrees. Is that good?", "Seseorang berteriak di rumah: suhunya 38 derajat. Apakah itu bagus?"),
      l("You ask back: what is? The bath? Wonderful. The fridge? Terrible.", "Kamu bertanya balik: apanya? Bak mandi? Enak. Kulkas? Gawat."),
      l("One number alone means nothing. It must first ask around.", "Satu angka saja tidak berarti apa-apa. Ia harus bertanya dulu ke yang lain."),
    ],
    steps: [
      l("One row with four cells. Whether it is good hangs on two of them together.", "Satu baris dengan empat sel. Baik atau tidaknya bergantung pada dua di antaranya bersama-sama."),
      both((n) => `If every [[column]] is judged alone, the model is lost. Only ${n(deaf.score * 100, 0)}% right, no better than guessing.`, (n) => `Kalau tiap [[column]] dinilai sendiri, modelnya bingung. Hanya ${n(deaf.score * 100, 0)}% benar, tidak lebih baik dari menebak.`),
      both((n) => `Now the cells may look at each other. The temperature learns whom to listen to: ${n(bath.heard[1] * 100, 0)}% goes to the thing, hardly anything to day and colour. This is called attention.`, (n) => `Sekarang selnya boleh saling melihat. Suhu belajar siapa yang perlu didengar: ${n(bath.heard[1] * 100, 0)}% untuk bendanya, hampir tidak ada untuk hari dan warna. Ini disebut attention.`),
      both((n) => `The same 38 now means good next to bath, and bad next to fridge. ${n(bath.score * 100, 0)}% right.`, (n) => `Angka 38 yang sama sekarang berarti baik di sebelah bak mandi, dan buruk di sebelah kulkas. ${n(bath.score * 100, 0)}% benar.`),
      l("The price: everybody looks at everybody. 4 columns make 16 looks, 30 columns already 900.", "Harganya: semua melihat semua. 4 kolom berarti 16 lirikan, 30 kolom sudah 900."),
    ],
    mission: { text: l("The model judges each [[column]] alone and is lost. Let the columns talk to each other.", "Modelnya menilai tiap [[column]] sendiri-sendiri dan bingung. Biarkan kolomnya saling berbicara."), goal: { min: { score: 0.95 } },
      found: l("From guessing to nearly perfect. Now raise the number of columns and watch the looks explode.", "Dari menebak menjadi hampir sempurna. Sekarang tambah jumlah kolomnya dan lihat lirikannya meledak.") },
    check: [
      q(l("What does attention do here?", "Apa yang dilakukan attention di sini?"), [l("It makes the model pay attention to you", "Membuat model memperhatikanmu"), l("It lets each cell look at the others", "Membuat tiap sel melihat yang lain"), l("It deletes columns", "Menghapus kolom")], 1, l("What did the temperature need to know?", "Apa yang perlu diketahui suhu?"), l("Each cell decides how much to listen to every other.", "Tiap sel menentukan seberapa banyak mendengar yang lain.")),
      q(l("Twice as many columns. How many more looks?", "Kolomnya dua kali lipat. Berapa kali lebih banyak lirikannya?"), [l("The same", "Sama"), l("Twice as many", "Dua kali"), l("Four times as many", "Empat kali")], 2, l("4 columns: 16. And 8 columns?", "4 kolom: 16. Kalau 8 kolom?"), l("8 times 8 is 64. That is why it is slow on wide tables.", "8 kali 8 sama dengan 64. Karena itu ia lambat di tabel yang lebar.")),
      q(l("Trees can combine columns too. Why add this model?", "Pohon juga bisa menggabungkan kolom. Kenapa menambah model ini?"), [l("It makes other mistakes, good for mixing", "Kesalahannya lain, bagus untuk dicampur"), l("It is always better", "Selalu lebih baik"), l("It needs no rows", "Tidak butuh baris")], 0, l("What makes a good partner in a mix?", "Apa yang membuat pasangan yang baik di campuran?"), l("Alone it is rarely the best. In a team it adds variety.", "Sendirian jarang jadi yang terbaik. Di tim ia menambah variasi.")),
    ],
    remember: [l("One cell can change what another means.", "Satu sel bisa mengubah arti sel lain."), l("Attention: decide whom to listen to.", "Attention: menentukan siapa yang didengar."), l("Everybody looks at everybody, and that costs.", "Semua melihat semua, dan itu mahal.")],
  },

  tabpfn: {
    question: l("How can somebody solve a riddle at once, without practising?", "Bagaimana seseorang langsung memecahkan teka-teki tanpa berlatih?"),
    story: [
      l("Grandma has solved ten thousand riddles in her life.", "Nenek sudah memecahkan sepuluh ribu teka-teki seumur hidupnya."),
      l("You show her a new one. She looks at three hints and says: ah, one of those.", "Kamu menunjukkan yang baru. Nenek melihat tiga petunjuk dan berkata: oh, yang seperti ini."),
      l("She does not practise on your riddle. She remembers which old ones were like it.", "Nenek tidak berlatih di teka-tekimu. Nenek ingat teka-teki lama mana yang mirip."),
    ],
    steps: [
      l("A new riddle: three [[row|rows]] are known. Where does purple end and teal begin?", "Teka-teki baru: tiga [[row]] diketahui. Di mana ungu berakhir dan toska mulai?"),
      l("Before we came, the helper has studied made-up tables, each with its own border. Here are twelve of them.", "Sebelum kita datang, pembantunya sudah mempelajari tabel buatan, masing-masing dengan batasnya sendiri. Ini dua belas di antaranya."),
      l("It keeps those that agree with our three rows. The others fade.", "Ia menyimpan yang cocok dengan ketiga baris kita. Yang lain memudar."),
      l("All that fit vote together, from 3,000 tables here. Where they agree it is sure, where they quarrel it stays pale.", "Semua yang cocok memilih bersama, dari 3.000 tabel di sini. Di mana mereka sepakat ia yakin, di mana mereka berdebat warnanya pucat."),
      l("More rows, fewer old riddles fit, and the picture becomes clear. All that without training on your table.", "Makin banyak baris, makin sedikit teka-teki lama yang cocok, dan gambarnya makin jelas. Semua itu tanpa berlatih di tabelmu."),
    ],
    mission: { text: l("Your eight [[row|rows]] stay the same. Make the helper more experienced, until it is right on 85% of new places.", "Delapan [[row]]-mu tetap sama. Buat pembantunya lebih berpengalaman, sampai benar di 85% tempat baru."), goal: { is: { rows: 8 }, min: { score: 0.85 } },
      found: l("Same rows, better answer, just from experience. On average that beats copying the nearest row, though not on every draw.", "Barisnya sama, jawabannya lebih baik, hanya dari pengalaman. Rata-rata itu mengalahkan meniru baris terdekat, meski tidak di setiap undian.") },
    check: [
      q(l("What happens when you hand it your rows?", "Apa yang terjadi saat kamu memberinya barismu?"), [l("It trains for hours", "Berlatih berjam-jam"), l("It answers in one go", "Menjawab sekali jalan"), l("It sends them to Grandma", "Mengirimnya ke Nenek")], 1, l("Did Grandma practise?", "Apakah Nenek berlatih?"), l("All the learning happened before, on made-up tables.", "Semua belajarnya terjadi sebelumnya, di tabel buatan.")),
      q(l("When does it shine?", "Kapan ia paling unggul?"), [l("With few rows", "Kalau barisnya sedikit"), l("With pictures", "Kalau ada gambar"), l("With billions of rows", "Kalau ada miliaran baris")], 0, l("When does experience help the most?", "Kapan pengalaman paling menolong?"), l("With few rows of your own, what it has seen before counts the most.", "Kalau barismu sedikit, yang pernah dilihatnya paling berarti.")),
      q(l("Your table is unlike anything it has ever seen. Then what?", "Tabelmu tidak mirip apa pun yang pernah dilihatnya. Lalu?"), [l("It will manage anyway", "Tetap bisa"), l("It becomes faster", "Jadi lebih cepat"), l("Its experience can mislead it, so check on hidden rows", "Pengalamannya bisa menyesatkan, jadi periksa di baris tersembunyi")], 2, l("What if a riddle is of a wholly new kind?", "Bagaimana kalau teka-tekinya jenis yang sama sekali baru?"), l("Check it like every other model.", "Periksa seperti model lain.")),
    ],
    remember: [l("It learned from made-up tables, long before yours.", "Ia belajar dari tabel buatan, jauh sebelum tabelmu."), l("It reads your rows and answers at once.", "Ia membaca barismu dan langsung menjawab."), l("Strong with few rows, and different from trees.", "Kuat dengan sedikit baris, dan berbeda dari pohon.")],
  },

  tabnet: {
    question: l("Which three cards would you turn over?", "Tiga kartu mana yang akan kamu buka?"),
    story: [
      l("Eight cards lie face down. Behind each is a clue about a hidden treasure.", "Delapan kartu tertutup. Di balik tiap kartu ada petunjuk tentang harta tersembunyi."),
      l("Most clues are useless. Turning over all of them makes your head spin.", "Kebanyakan petunjuknya tidak berguna. Membuka semuanya bikin pusing."),
      l("So you turn over one, think, and then decide which one to look at next.", "Jadi kamu membuka satu, berpikir, lalu menentukan mana yang dilihat berikutnya."),
    ],
    steps: [
      l("Eight [[column|columns]], all covered. Three of them carry the answer.", "Delapan [[column]], semuanya tertutup. Tiga di antaranya memuat jawabannya."),
      both((n) => `First look: a mask opens only the most useful one. That already explains ${n(quizScores[0] * 100, 0)}% on new rows.`, (n) => `Lihatan pertama: sebuah topeng hanya membuka yang paling berguna. Itu sudah menjelaskan ${n(quizScores[0] * 100, 0)}% di baris baru.`),
      both((n) => `Second look: what is still unexplained? For that, another card helps most. Now ${n(quizScores[1] * 100, 0)}%.`, (n) => `Lihatan kedua: apa yang belum terjelaskan? Untuk itu kartu lain paling menolong. Sekarang ${n(quizScores[1] * 100, 0)}%.`),
      both((n) => `Third look, third card: ${n(quizScores[2] * 100, 0)}%. The rest is [[noise]].`, (n) => `Lihatan ketiga, kartu ketiga: ${n(quizScores[2] * 100, 0)}%. Sisanya [[noise]].`),
      l("Afterwards you can read which cards were opened. Five were never needed. That is the nice part of this model.", "Sesudahnya kamu bisa membaca kartu mana yang dibuka. Lima tidak pernah dibutuhkan. Itulah bagian yang enak dari model ini."),
    ],
    mission: { text: l("Explain at least 84% on new rows, but open no more than three [[column|columns]].", "Jelaskan minimal 84% di baris baru, tapi jangan buka lebih dari tiga [[column]]."), goal: { min: { score: 0.84 }, max: { open: 3 } },
      found: l("Three looks, three cards, and that is all there is to know. More looks only open useless ones.", "Tiga lihatan, tiga kartu, dan hanya itu yang perlu diketahui. Lihatan tambahan hanya membuka yang tidak berguna.") },
    check: [
      q(l("What does the mask do?", "Apa yang dilakukan topengnya?"), [l("It hides the answer", "Menyembunyikan jawabannya"), l("It deletes rows", "Menghapus baris"), l("It lets only a few columns through", "Hanya meloloskan beberapa kolom")], 2, l("What did you see at the first look?", "Apa yang terlihat di lihatan pertama?"), l("All others are exactly zero at that step.", "Semua yang lain tepat nol di langkah itu.")),
      q(l("What does the second look work on?", "Apa yang dikerjakan lihatan kedua?"), [l("What is still unexplained", "Yang belum terjelaskan"), l("The same again", "Hal yang sama lagi"), l("The first card", "Kartu pertama")], 0, l("Where have you met that idea? Think of boosting.", "Di mana kamu pernah bertemu ide ini? Ingat boosting."), l("Each look adds what the ones before have missed.", "Tiap lihatan menambah yang terlewat oleh sebelumnya.")),
      q(l("Is it your first choice today?", "Apakah ini pilihan pertamamu sekarang?"), [l("Yes, always", "Ya, selalu"), l("Rarely. Try boosted trees and TabM first", "Jarang. Coba boosting dan TabM dulu"), l("Only for three columns", "Hanya untuk tiga kolom")], 1, l("What do winners say about it?", "Apa kata para juara tentangnya?"), l("Its record is mixed, and it is slow to tune. The idea is still worth knowing.", "Catatannya beragam, dan lambat disetel. Idenya tetap layak diketahui.")),
    ],
    remember: [l("Look in steps, open a few columns each time.", "Lihat bertahap, buka beberapa kolom tiap kali."), l("The next look works on what is left.", "Lihatan berikutnya mengerjakan sisanya."), l("You can read which columns it used.", "Kamu bisa membaca kolom mana yang dipakainya.")],
  },
};
