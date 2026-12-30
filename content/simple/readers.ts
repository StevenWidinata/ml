import { judged, long, memory, practice, thin, torn } from "@/lib/sim/see-text";
import { both, l, q } from "./make";
import type { Simple } from "./types";

export const readersSimple: Record<string, Simple> = {
  rnn: {
    question: l("How do you still know the first word at the end of a long story?", "Bagaimana kamu masih ingat kata pertama di akhir cerita panjang?"),
    story: [
      l("Mum sends you to the shop. The only thing you must bring is milk.", "Ibu menyuruhmu ke warung. Yang harus dibeli hanya susu."),
      l("On the way you meet a dog, a friend, a parade. Each one pushes a little into your head.", "Di jalan kamu bertemu anjing, teman, lalu pawai. Masing-masing masuk sedikit ke kepalamu."),
      l("At the shop you stand there. What was it again?", "Di warung kamu berdiri bingung. Tadi disuruh beli apa, ya?"),
    ],
    steps: [
      l("This network reads one thing at a time, from left to right. It carries one small memory along.", "Jaringan ini membaca satu hal setiap kali, dari kiri ke kanan. Ia membawa satu ingatan kecil."),
      l("At every step the memory is mixed: most of the old, a little of the new. So the first word slowly fades.", "Di tiap langkah ingatannya dicampur: sebagian besar yang lama, sedikit yang baru. Jadi kata pertama pelan-pelan memudar."),
      both((n) => `After eight more words almost nothing of it is left. It then gives the right answer only ${n(memory[3].plain * 100, 0)}% of the time, nearly a coin toss.`, (n) => `Setelah delapan kata lagi hampir tidak ada yang tersisa. Jawabannya hanya benar ${n(memory[3].plain * 100, 0)}%, hampir seperti melempar koin.`),
      l("So the memory gets a door, called a gate. It opens for what matters and stays nearly shut for chatter.", "Jadi ingatannya diberi pintu, disebut gate. Ia terbuka untuk yang penting dan hampir tertutup untuk obrolan."),
      both((n) => `Even 20 words later it is right ${n(memory[5].gates * 100, 0)}% of the time. A real network learns by itself when to open. Its two famous kinds are LSTM and GRU.`, (n) => `Bahkan 20 kata kemudian jawabannya ${n(memory[5].gates * 100, 0)}% benar. Jaringan sungguhan belajar sendiri kapan harus membuka. Dua jenis terkenalnya adalah LSTM dan GRU.`),
    ],
    mission: { text: l("Twelve words of [[noise]] come after the clue, and the network has forgotten it. Give its memory a gate.", "Dua belas kata [[noise]] datang setelah petunjuknya, dan jaringannya sudah lupa. Beri ingatannya sebuah gate."), goal: { min: { score: 0.95, distance: 12 } },
      found: l("The door keeps the chatter out. The clue is still there at the end.", "Pintunya menahan obrolan di luar. Petunjuknya masih ada sampai akhir.") },
    check: [
      q(l("How does this network read?", "Bagaimana jaringan ini membaca?"), [l("Everything at once", "Semuanya sekaligus"), l("From the end", "Dari belakang"), l("One step after the other, with a memory", "Selangkah demi selangkah, dengan ingatan")], 2, l("What does it carry along?", "Apa yang dibawanya?"), l("That makes it a natural fit for series: sounds, sensors, prices.", "Karena itu ia cocok untuk deret: bunyi, sensor, harga.")),
      q(l("Why did the first word fade?", "Kenapa kata pertama memudar?"), [l("Every new word took some room", "Tiap kata baru mengambil sebagian tempat"), l("It was too short", "Terlalu pendek"), l("It was wrong", "Kata itu salah")], 0, l("What happened at each step?", "Apa yang terjadi di tiap langkah?"), l("80% of 80% of 80% soon becomes very little.", "80% dari 80% dari 80% cepat menjadi sangat sedikit.")),
      q(l("What does a gate do?", "Apa yang dilakukan gate?"), [l("It makes reading faster", "Mempercepat membaca"), l("It decides what to keep and what to let in", "Menentukan apa yang disimpan dan apa yang masuk"), l("It ends the sentence", "Mengakhiri kalimat")], 1, l("What stayed outside?", "Apa yang tetap di luar?"), l("Keep, let in, let out: that is learned too.", "Simpan, masukkan, keluarkan: itu pun dipelajari.")),
    ],
    remember: [l("It reads step by step and carries a memory.", "Ia membaca selangkah demi selangkah sambil membawa ingatan."), l("Without gates old things fade.", "Tanpa gate, hal lama memudar."), l("Today mostly for sensors and other series.", "Sekarang terutama untuk sensor dan deret lain.")],
  },

  bert: {
    question: l("Can you read a letter with a hole in it?", "Bisakah kamu membaca surat yang berlubang?"),
    story: [
      l("A letter arrives. A mouse has eaten a hole in it.", "Sepucuk surat datang. Seekor tikus menggigit satu lubang di kertasnya."),
      l("\"The strap is ... comfortable, I would not buy it again.\" You know at once what was there.", "\"Talinya ... nyaman, aku tidak akan beli lagi.\" Kamu langsung tahu apa yang tadinya di sana."),
      l("How? The words before and after the hole told you.", "Kok bisa? Kata sebelum dan sesudah lubangnya yang memberi tahu."),
    ],
    steps: [
      l("A sentence from a review. We cover one word, and the network must guess it.", "Sebuah kalimat dari ulasan. Kita tutup satu kata, dan jaringannya harus menebak."),
      both((n) => `It looks to the left and to the right. Here only one word fits: \"not\", with ${n(torn.sure[0][1] * 100, 0)}%.`, (n) => `Ia melihat ke kiri dan ke kanan. Di sini hanya satu kata yang cocok: \"not\", dengan ${n(torn.sure[0][1] * 100, 0)}%.`),
      both((n) => `Another hole: many things can be uncomfortable. \"${torn.open[0][0]}\" gets only ${n(torn.open[0][1] * 100, 0)}%. It is not wrong, it is honestly unsure.`, (n) => `Lubang lain: banyak hal bisa tidak nyaman. \"${torn.open[0][0]}\" hanya mendapat ${n(torn.open[0][1] * 100, 0)}%. Ia tidak salah, ia jujur bahwa ia ragu.`),
      l("Nobody has to write answers for this game. Every text already holds them. So it can read whole libraries.", "Tidak ada yang perlu menulis jawaban untuk permainan ini. Tiap teks sudah memuatnya. Jadi ia bisa membaca seisi perpustakaan."),
      l("Afterwards it knows a lot about language. Now a few hundred of your own [[row|rows]] teach it your question, like: is this review happy?", "Sesudahnya ia tahu banyak tentang bahasa. Sekarang beberapa ratus [[row]]-mu mengajarinya pertanyaanmu, misalnya: apakah ulasan ini senang?"),
    ],
    mission: { text: l("Right now it knows the hidden word for sure. Find a word where its best guess gets less than 20% [[chance]].", "Sekarang ia tahu pasti kata yang disembunyikan. Temukan kata yang tebakan terbaiknya mendapat [[chance]] di bawah 20%."), goal: { max: { sure: 0.2 } },
      found: l("Here many words would fit. Small words are easy, the ones that carry the message are hard.", "Di sini banyak kata cocok. Kata kecil mudah, yang membawa pesan itu sulit.") },
    check: [
      q(l("Where does it look to fill a hole?", "Ke mana ia melihat untuk mengisi lubang?"), [l("Only to the left", "Hanya ke kiri"), l("To both sides", "Ke kedua sisi"), l("Into a dictionary", "Ke kamus")], 1, l("What helped you with the letter?", "Apa yang menolongmu dengan surat tadi?"), l("Before and after, both at once.", "Sebelum dan sesudah, sekaligus.")),
      q(l("Who writes the answers for the hole game?", "Siapa yang menulis jawaban permainan lubang?"), [l("Nobody, the text has them", "Tidak ada, teksnya sudah punya"), l("A thousand helpers", "Seribu pembantu"), l("You", "Kamu")], 0, l("What was under the cover?", "Apa yang ada di bawah penutupnya?"), l("That is why it can practise on so much text.", "Karena itu ia bisa berlatih di begitu banyak teks.")),
      q(l("You have 800 reviews with labels. What do you do?", "Kamu punya 800 ulasan berlabel. Apa yang kamu lakukan?"), [l("Teach a new network from zero", "Mengajari jaringan baru dari nol"), l("Give up", "Menyerah"), l("Take one that can already read, and train it a little more", "Ambil yang sudah bisa membaca, lalu latih sedikit lagi")], 2, l("What takes the longest to learn?", "Apa yang paling lama dipelajari?"), l("This is called fine-tuning.", "Ini disebut fine-tuning.")),
    ],
    remember: [l("It learned language by filling holes.", "Ia belajar bahasa dengan mengisi lubang."), l("It looks to both sides at once.", "Ia melihat ke kedua sisi sekaligus."), l("Then a little training on your own task.", "Lalu sedikit latihan di tugasmu sendiri.")],
  },

  roberta: {
    question: l("Same child, same school. Who learns more?", "Anak yang sama, sekolah yang sama. Siapa belajar lebih banyak?"),
    story: [
      l("Two children practise with gap texts. The first gets the same sheet every day, with the same gaps.", "Dua anak berlatih dengan teks rumpang. Yang pertama mendapat lembar yang sama tiap hari, dengan lubang yang sama."),
      l("Soon the gaps are easy. But the child only knows those few words.", "Tak lama lubangnya jadi mudah. Tapi anak itu hanya tahu kata-kata itu."),
      l("The second child gets new gaps every day, and many more books.", "Anak kedua mendapat lubang baru tiap hari, dan jauh lebih banyak buku."),
    ],
    steps: [
      l("Four sentences, one gap in each. That is a lesson for the reader.", "Empat kalimat, satu lubang di masing-masing. Itulah pelajaran untuk si pembaca."),
      l("If the gaps stay where they are, the second and third time teach nothing new.", "Kalau lubangnya tetap di tempatnya, kali kedua dan ketiga tidak mengajarkan hal baru."),
      l("With new gaps each time, every word becomes a question once.", "Dengan lubang baru tiap kali, tiap kata pernah menjadi pertanyaan."),
      both((n) => `Counted with a tiny reader and 100 sentences: ${n(practice.en[2].same * 100, 0)}% right with fixed gaps, ${n(practice.en[2].fresh * 100, 0)}% with new ones.`, (n) => `Dihitung dengan pembaca mungil dan 100 kalimat: ${n(practice.id[2].same * 100, 0)}% benar dengan lubang tetap, ${n(practice.id[2].fresh * 100, 0)}% dengan lubang baru.`),
      l("RoBERTa is built like BERT. It just read ten times as much, for longer, with new gaps. Its sister XLM-R read a hundred languages, Indonesian too.", "RoBERTa dibangun seperti BERT. Ia hanya membaca sepuluh kali lebih banyak, lebih lama, dengan lubang baru. Saudaranya XLM-R membaca seratus bahasa, termasuk bahasa Indonesia."),
    ],
    mission: { text: l("It has 100 sentences and gets fewer than half of the gaps right. Bring its [[score]] above 65% without a single new sentence.", "Ia punya 100 kalimat dan kurang dari separuh lubangnya benar. Bawa [[score]]-nya ke atas 65% tanpa satu kalimat baru."), goal: { is: { read: 100 }, min: { score: 0.65 } },
      found: l("The same text, used better. With 3,000 sentences the difference is gone: then there are gaps enough.", "Teks yang sama, dipakai lebih baik. Dengan 3.000 kalimat bedanya hilang: lubangnya sudah cukup banyak.") },
    check: [
      q(l("What is different in RoBERTa?", "Apa yang berbeda di RoBERTa?"), [l("The way it was trained", "Cara melatihnya"), l("It has no layers", "Tidak punya lapisan"), l("It cannot read", "Tidak bisa membaca")], 0, l("Were the two children different?", "Apakah kedua anaknya berbeda?"), l("The build is the same, the practice was better.", "Bangunannya sama, latihannya lebih baik.")),
      q(l("Your texts are in Indonesian. Which one do you try?", "Teksmu berbahasa Indonesia. Mana yang kamu coba?"), [l("The English RoBERTa", "RoBERTa bahasa Inggris"), l("None", "Tidak ada"), l("XLM-R, or a model made for Indonesian", "XLM-R, atau model khusus bahasa Indonesia")], 2, l("Who has read Indonesian books?", "Siapa yang pernah membaca buku berbahasa Indonesia?"), l("A reader only knows the languages it has read.", "Pembaca hanya tahu bahasa yang pernah dibacanya.")),
      q(l("What does this teach you about your own model?", "Apa pelajarannya untuk modelmu sendiri?"), [l("Always build something new", "Selalu buat yang baru"), l("Better training can beat a new design", "Latihan yang lebih baik bisa mengalahkan rancangan baru"), l("Train for as short as possible", "Latih sesingkat mungkin")], 1, l("What did the second child change?", "Apa yang diubah anak kedua?"), l("First train the simple thing properly.", "Latih dulu yang sederhana dengan benar.")),
    ],
    remember: [l("BERT's build, trained better.", "Bangunan BERT, dilatih lebih baik."), l("New gaps every time, much more text.", "Lubang baru tiap kali, jauh lebih banyak teks."), l("XLM-R for many languages.", "XLM-R untuk banyak bahasa.")],
  },

  deberta: {
    question: l("Who bit whom?", "Siapa menggigit siapa?"),
    story: [
      l("\"The dog bites the postman.\" Oh dear, that hurts.", "\"Anjing menggigit tukang pos.\" Aduh, sakit."),
      l("\"The postman bites the dog.\" The very same words. Now it is in the newspaper.", "\"Tukang pos menggigit anjing.\" Kata-katanya persis sama. Sekarang masuk koran."),
      l("So it matters what a word is, and also where it stands.", "Jadi penting kata apa itu, dan juga di mana letaknya."),
    ],
    steps: [
      l("Two opinions in one sentence. We only want to know: is the food good?", "Dua pendapat dalam satu kalimat. Kita hanya ingin tahu: apakah makanannya enak?"),
      both((n) => `Throw all words into a bag, and it is a mess. The \"not\" could belong to either. Only ${n(judged.bag * 100, 0)}% right.`, (n) => `Masukkan semua kata ke tas, dan jadi berantakan. Kata \"tidak\" bisa milik keduanya. Hanya ${n(judged.bag * 100, 0)}% benar.`),
      l("Now every word also wears a sign: how many steps away from \"food\", and on which side?", "Sekarang tiap kata juga memakai tanda: berapa langkah dari \"makanannya\", dan di sisi mana?"),
      both((n) => `The reader learns: listen to what comes right after \"food\". Now it is right ${n(judged.placed * 100, 0)}% of the time. What and where are kept as two separate things.`, (n) => `Pembacanya belajar: dengarkan yang tepat setelah \"makanannya\". Sekarang ${n(judged.placed * 100, 0)}% benar. Apa dan di mana disimpan sebagai dua hal terpisah.`),
      l("A second trick for practice: somebody swaps a word, and it has to find the fake. So every word teaches something, not only the gaps.", "Trik kedua untuk berlatih: seseorang menukar satu kata, dan ia harus menemukan yang palsu. Jadi tiap kata mengajarkan sesuatu, bukan cuma lubangnya."),
    ],
    mission: { text: l("The reader has all words in one bag. Let it know where each word stands. Watch new sentences, the [[hidden|hidden]] test.", "Semua katanya ada di satu tas. Biarkan pembacanya tahu letak tiap kata. Lihat kalimat baru, ujian [[hidden|tersembunyi]]-nya."), goal: { min: { score: 0.95 } },
      found: l("The words are the same. Only the places were added, and the mess is gone.", "Katanya sama. Hanya letaknya yang ditambahkan, dan kekacauannya hilang.") },
    check: [
      q(l("What does a bag of words forget?", "Apa yang dilupakan tas kata?"), [l("The order", "Urutannya"), l("The words", "Katanya"), l("The language", "Bahasanya")], 0, l("Who bit whom?", "Siapa menggigit siapa?"), l("Same words, other order, other meaning.", "Kata sama, urutan lain, arti lain.")),
      q(l("What does DeBERTa keep apart?", "Apa yang dipisahkan DeBERTa?"), [l("Good and bad words", "Kata baik dan buruk"), l("Long and short sentences", "Kalimat panjang dan pendek"), l("What a word is, and where it stands", "Kata apa itu, dan di mana letaknya")], 2, l("Which signs did the words wear?", "Tanda apa yang dipakai katanya?"), l("It compares both when words look at each other.", "Ia membandingkan keduanya saat kata saling melihat.")),
      q(l("When do you reach for it?", "Kapan kamu memakainya?"), [l("For pictures", "Untuk gambar"), l("When the score on text is what counts", "Kalau skor di teks yang terpenting"), l("When it must run on a watch", "Kalau harus jalan di jam tangan")], 1, l("What do winners of text contests use?", "Apa yang dipakai juara lomba teks?"), l("It is slower than its brothers, but for years a favourite in text contests.", "Ia lebih lambat dari saudaranya, tapi bertahun-tahun jadi favorit di lomba teks.")),
    ],
    remember: [l("What and where, kept as two things.", "Apa dan di mana, disimpan sebagai dua hal."), l("Distance between words counts, not page and line.", "Yang dihitung jarak antar kata, bukan halaman dan baris."), l("Finding the fake teaches from every word.", "Mencari yang palsu belajar dari tiap kata.")],
  },

  modernbert: {
    question: l("What if the most important sentence is on page four?", "Bagaimana kalau kalimat terpenting ada di halaman empat?"),
    story: [
      l("Grandpa writes a long letter. First the weather, then the garden, then his knee.", "Kakek menulis surat panjang. Dulu cuaca, lalu kebun, lalu lututnya."),
      l("On page four it says: I am coming to visit on Sunday.", "Di halaman empat tertulis: hari Minggu Kakek datang berkunjung."),
      l("You had stopped after page one. On Sunday the bell rings.", "Kamu berhenti setelah halaman satu. Hari Minggu bel berbunyi."),
    ],
    steps: [
      l("A long text, 2,048 [[part|pieces]]. The star is the sentence that matters.", "Teks panjang, 2.048 [[part]]. Bintangnya adalah kalimat yang penting."),
      both((n) => `Older readers have room for 512 pieces. The rest is cut off. If the star can be anywhere, they see it only ${n(long.slot.found * 100, 0)}% of the time.`, (n) => `Pembaca lama punya tempat untuk 512 potongan. Sisanya dipotong. Kalau bintangnya bisa di mana saja, mereka melihatnya hanya ${n(long.slot.found * 100, 0)}% dari waktu.`),
      both((n) => `More room, then? But every piece looks at every other one. Four times the text means 16 times the looks: ${n(long.all.looks / 1e6, 0)} million.`, (n) => `Kalau begitu, tambah tempat? Tapi tiap potongan melihat semua yang lain. Teks empat kali lipat berarti lirikan 16 kali lipat: ${n(long.all.looks / 1e6, 0)} juta.`),
      both((n) => `The trick: in most layers a piece looks only at its neighbours. In every third layer it looks across everything. Now ${n(long.near.looks / 1e6, 0)} million are enough.`, (n) => `Triknya: di kebanyakan lapisan, potongan hanya melihat tetangganya. Di tiap lapisan ketiga ia melihat semuanya. Sekarang ${n(long.near.looks / 1e6, 0)} juta sudah cukup.`),
      l("ModernBERT has room for 8,192 pieces. For short comments you do not need that. So first measure how long your texts are.", "ModernBERT punya tempat untuk 8.192 potongan. Untuk komentar pendek itu tidak perlu. Jadi ukur dulu panjang teksmu."),
    ],
    mission: { text: l("Read the whole text of 2,048 [[part|pieces]], but with fewer than 20 million looks.", "Baca seluruh teks 2.048 [[part]], tapi dengan kurang dari 20 juta lirikan."), goal: { min: { words: 2048, found: 1 }, max: { looks: 2e7 } },
      found: l("Room for everything, and mostly looking nearby. Two small ideas, and page four is read.", "Tempat untuk semuanya, dan kebanyakan hanya melihat yang dekat. Dua ide kecil, dan halaman empat terbaca.") },
    check: [
      q(l("Your texts have 60 words. Do you need 8,192 places?", "Teksmu 60 kata. Perlukah 8.192 tempat?"), [l("Yes, more is better", "Ya, lebih banyak lebih baik"), l("No, 512 is plenty", "Tidak, 512 sudah cukup"), l("Only on Sundays", "Hanya hari Minggu")], 1, l("How much is cut off?", "Berapa banyak yang terpotong?"), l("Nothing is cut, so there is nothing to win.", "Tidak ada yang terpotong, jadi tidak ada untungnya.")),
      q(l("Twice the text, everybody looks at everybody. How many more looks?", "Teks dua kali lipat, semua melihat semua. Berapa kali lebih banyak lirikannya?"), [l("Twice", "Dua kali"), l("Three times", "Tiga kali"), l("Four times", "Empat kali")], 2, l("Four times the text was 16 times.", "Empat kali teks tadi menjadi 16 kali."), l("2 times 2 is 4.", "2 kali 2 sama dengan 4.")),
      q(l("How does it save looks?", "Bagaimana ia menghemat lirikan?"), [l("Mostly it looks nearby", "Kebanyakan melihat yang dekat"), l("It skips every second word", "Melewati setiap kata kedua"), l("It reads faster", "Membaca lebih cepat")], 0, l("What do most layers do?", "Apa yang dilakukan kebanyakan lapisan?"), l("A few layers still look across the whole text.", "Beberapa lapisan tetap melihat seluruh teks.")),
    ],
    remember: [l("Room for 8,192 pieces instead of 512.", "Tempat untuk 8.192 potongan, bukan 512."), l("Mostly nearby looks, sometimes all.", "Kebanyakan lirikan dekat, kadang semuanya."), l("First measure how long your texts are.", "Ukur dulu panjang teksmu.")],
  },

  "sentence-embeddings": {
    question: l("How do you find a note when you do not know its words?", "Bagaimana menemukan catatan kalau kamu tidak tahu katanya?"),
    story: [
      l("Notes hang on a board. You have hay for the rabbit and look for an animal that wants it.", "Catatan tergantung di papan. Kamu punya rumput untuk kelinci dan mencari hewan yang mau."),
      l("A helper compares the words and brings you: a ticket for the tram.", "Seorang pembantu membandingkan katanya dan membawakan: tiket untuk trem."),
      l("Why? Because both say \"for\". You sigh.", "Kenapa? Karena di keduanya ada kata \"untuk\". Kamu menghela napas."),
    ],
    steps: [
      l("The question, and four notes. Which one belongs to it?", "Pertanyaannya, dan empat catatan. Mana yang cocok?"),
      l("Counting shared words puts the ticket on top. The goat does not win, although it eats hay too.", "Menghitung kata yang sama menaruh tiket di atas. Kambing tidak menang, padahal ia juga makan rumput."),
      l("Better: every text becomes a row of numbers. Rabbit and goat were met in the same kind of sentences, so their rows look alike.", "Lebih baik: tiap teks menjadi sederet angka. Kelinci dan kambing muncul di jenis kalimat yang sama, jadi deretannya mirip."),
      l("Now we look for the closest row. The goat is on top, without one important word in common.", "Sekarang kita cari deretan terdekat. Kambing di atas, tanpa satu pun kata penting yang sama."),
      l("In big searches this is only the first round. It fetches a few [[neighbour|neighbours]] quickly. Then a slow, careful reader puts those in order.", "Di pencarian besar ini baru babak pertama. Ia cepat mengambil beberapa [[neighbour]]. Lalu pembaca yang lambat dan teliti mengurutkannya."),
    ],
    mission: { text: l("The search only counts shared words and brings a ticket for the tram. Let it look for the nearest [[neighbour]] in meaning.", "Pencariannya hanya menghitung kata yang sama dan membawa tiket trem. Biarkan ia mencari [[neighbour]] terdekat menurut arti."), goal: { min: { right: 1 } },
      found: l("Hay belongs to the goat. Try the other two questions, and see what happens when it has read very little.", "Rumput cocok untuk kambing. Coba dua pertanyaan lain, dan lihat apa yang terjadi kalau ia baru membaca sedikit.") },
    check: [
      q(l("What does a text become here?", "Teks menjadi apa di sini?"), [l("A picture", "Gambar"), l("One row of numbers", "Sederet angka"), l("A shorter text", "Teks yang lebih pendek")], 1, l("What did we compare in the third picture?", "Apa yang kita bandingkan di gambar ketiga?"), l("Texts alike in meaning get rows that are alike.", "Teks yang mirip artinya mendapat deretan yang mirip.")),
      q(l("Why did the tram ticket win at first?", "Kenapa tiket trem menang di awal?"), [l("It shared small words", "Ada kata kecil yang sama"), l("It was cheap", "Murah"), l("It was the longest", "Paling panjang")], 0, l("What did both notes say?", "Kata apa yang ada di keduanya?"), l("Shared words are not shared meaning.", "Kata yang sama bukan arti yang sama.")),
      q(l("A million texts. Why two rounds?", "Sejuta teks. Kenapa dua babak?"), [l("It looks more important", "Terlihat lebih penting"), l("The first round is always wrong", "Babak pertama selalu salah"), l("The careful reader is too slow for all of them", "Pembaca telitinya terlalu lambat untuk semuanya")], 2, l("Who reads slowly?", "Siapa yang membaca lambat?"), l("Quickly fetch a hundred, then carefully order the hundred.", "Cepat ambil seratus, lalu urutkan seratus itu dengan teliti.")),
    ],
    remember: [l("One text, one row of numbers.", "Satu teks, sederet angka."), l("Close rows mean similar texts.", "Deretan yang dekat berarti teks yang mirip."), l("Fetch quickly first, then order carefully.", "Ambil cepat dulu, lalu urutkan teliti.")],
  },

  llm: {
    question: l("How do you teach a giant one small new thing?", "Bagaimana mengajari raksasa satu hal kecil yang baru?"),
    story: [
      l("A cook knows ten thousand recipes. In your kitchen people like it a little spicier.", "Seorang juru masak tahu sepuluh ribu resep. Di dapurmu orang suka sedikit lebih pedas."),
      l("Would you rewrite the whole thick cookbook for that?", "Apakah kamu akan menulis ulang seluruh buku resepnya?"),
      l("No. You put a thin sheet inside: with us, more chilli.", "Tidak. Kamu selipkan selembar kertas tipis: di sini, tambah cabai."),
    ],
    steps: [
      l("A big chat model does one thing again and again: it reads what is there, and guesses the next [[part|piece]].", "Model obrolan besar melakukan satu hal berulang kali: membaca yang sudah ada, lalu menebak [[part]] berikutnya."),
      both(() => `Inside are tables of [[weight|weights]]. To learn your task, each of them would have to change a little. Here is a small one: ${thin.one.all} numbers.`, () => `Di dalamnya ada tabel-tabel [[weight]]. Untuk belajar tugasmu, semuanya harus berubah sedikit. Ini tabel kecil: ${thin.one.all} angka.`),
      both((n) => `But such a change often has a simple pattern. One tall strip times one wide strip already gives ${n(thin.one.learned * 100, 0)}% of it, with ${thin.one.weights} numbers.`, (n) => `Tapi perubahan seperti itu sering punya pola sederhana. Satu lajur tegak kali satu lajur datar sudah memberi ${n(thin.one.learned * 100, 0)}%, dengan ${thin.one.weights} angka.`),
      both((n) => `Three strips give ${n(thin.three.learned * 100, 0)}%, with ${thin.three.weights} instead of ${thin.three.all} numbers. The cookbook stays untouched. This is called LoRA.`, (n) => `Tiga lajur memberi ${n(thin.three.learned * 100, 0)}%, dengan ${thin.three.weights} alih-alih ${thin.three.all} angka. Buku resepnya tidak disentuh. Ini disebut LoRA.`),
      both((n) => `The bigger the table, the more it saves. For a table of 4,096 by 4,096, sixteen strips are only ${n(thin.big.learn / thin.big.all * 100, 1)}% of the numbers.`, (n) => `Makin besar tabelnya, makin hemat. Untuk tabel 4.096 kali 4.096, enam belas lajur hanya ${n(thin.big.learn / thin.big.all * 100, 1)}% dari angkanya.`),
    ],
    mission: { text: l("Learn at least 90% of the change, but with no more than 200 [[weight|weights]] of your own.", "Pelajari minimal 90% perubahannya, tapi dengan paling banyak 200 [[weight]] sendiri."), goal: { min: { learned: 0.9 }, max: { weights: 200 } },
      found: l("Three strips are nearly the whole pattern. All strips after that mostly copy noise.", "Tiga lajur hampir seluruh polanya. Lajur sesudahnya kebanyakan hanya meniru noise.") },
    check: [
      q(l("What does a chat model do over and over?", "Apa yang dilakukan model obrolan berulang kali?"), [l("Look things up", "Mencari di buku"), l("Ask a person", "Bertanya ke orang"), l("Guess the next piece", "Menebak potongan berikutnya")], 2, l("Think of the first picture.", "Ingat gambar pertama."), l("So it can sound right and still be wrong. Check it.", "Jadi ia bisa terdengar benar tapi salah. Periksa.")),
      q(l("What happens to the big tables with LoRA?", "Apa yang terjadi pada tabel besar dengan LoRA?"), [l("They stay as they are", "Tetap seperti semula"), l("They are deleted", "Dihapus"), l("They get bigger", "Jadi lebih besar")], 0, l("Did you rewrite the cookbook?", "Apakah kamu menulis ulang buku resepnya?"), l("Only the thin strips are learned.", "Hanya lajur tipisnya yang dipelajari.")),
      q(l("Your task is: happy or unhappy review? What do you try first?", "Tugasmu: ulasan senang atau tidak? Apa yang kamu coba dulu?"), [l("The biggest model there is", "Model terbesar yang ada"), l("Word counting, then a small reader", "Hitungan kata, lalu pembaca kecil"), l("Nothing", "Tidak ada")], 1, l("What is quick and cheap?", "Apa yang cepat dan murah?"), l("Giants are slow and costly. Go up only if the score needs it.", "Raksasa itu lambat dan mahal. Naik hanya kalau skornya perlu.")),
    ],
    remember: [l("It guesses the next piece, again and again.", "Ia menebak potongan berikutnya, berulang kali."), l("LoRA: leave the giant, learn a few thin strips.", "LoRA: biarkan raksasanya, pelajari beberapa lajur tipis."), l("Start small, go big only if it pays.", "Mulai kecil, naik hanya kalau sepadan.")],
  },
};
