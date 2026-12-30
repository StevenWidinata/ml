import { rare } from "@/lib/sim/see-senses";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const en = rare("en"), id = rare("id");

export const sensesSimple: Record<string, Simple> = {
  "text-cleanup": {
    question: l("What do you wash off a carrot, and what do you keep?", "Apa yang kamu cuci dari wortel, dan apa yang kamu simpan?"),
    story: [
      l("You pull a carrot out of the garden. There is earth on it, a leaf and a small stone.", "Kamu mencabut wortel dari kebun. Ada tanah, daun, dan kerikil kecil."),
      l("You wash it. But you do not scrub until half of the carrot is gone.", "Kamu mencucinya. Tapi kamu tidak menggosok sampai setengah wortelnya hilang."),
      l("Texts from the internet are like that: bits of web page stick to them. How much washing is right?", "Teks dari internet juga begitu: sisa-sisa halaman web menempel. Seberapa banyak mencuci yang pas?"),
    ],
    steps: [
      l("A review, just as it arrives. A computer reads every one of these signs.", "Sebuah ulasan, apa adanya. Komputer membaca semua tanda ini."),
      l("First the earth: web page tags, broken letters and links. Nobody wrote those on purpose. Removing them is safe.", "Pertama tanahnya: tag halaman web, huruf rusak, dan tautan. Tidak ada yang sengaja menulisnya. Aman untuk dibuang."),
      l("The face means something. So we do not throw it away, we turn it into a word: good.", "Wajah itu punya arti. Jadi tidak dibuang, tapi diubah menjadi kata: good."),
      l("Then we write the same things the same way. Capital letters, stretched words and short forms become ordinary words.", "Lalu hal yang sama ditulis dengan cara sama. Huruf besar, kata yang dipanjangkan, dan singkatan menjadi kata biasa."),
      l("Now we scrub too hard and remove all small words. The word “not” is gone as well. The review says the opposite, and a [[model]] learns something wrong.", "Sekarang kita menggosok terlalu keras dan membuang semua kata kecil. Kata “tidak” ikut hilang. Ulasannya berarti sebaliknya, dan [[model]] belajar hal yang salah."),
    ],
    mission: { text: l("Scrub too hard on purpose: remove the stop words. Find the word whose loss turns the meaning around for a [[model]].", "Sengaja gosok terlalu keras: buang stop words. Cari kata yang hilangnya membalik arti bagi [[model]]."), goal: { is: { stopwords: true } },
      found: l("Not cheap became cheap. Switch it off again, and the meaning comes back.", "Tidak murah menjadi murah. Matikan lagi, dan artinya kembali.") },
    check: [
      q(l("Which of these can always go?", "Mana yang selalu boleh dibuang?"), [l("Leftover web page tags", "Sisa tag halaman web"), l("The word “not”", "Kata “tidak”"), l("All short words", "Semua kata pendek")], 0, l("Which one did no person write?", "Mana yang tidak ditulis orang?"), l("It repeats in every text and says nothing about any of them.", "Ia berulang di semua teks dan tidak berkata apa-apa.")),
      q(l("What do you do with a smiling face?", "Apa yang kamu lakukan dengan wajah tersenyum?"), [l("Delete it", "Menghapusnya"), l("Copy it ten times", "Menyalinnya sepuluh kali"), l("Turn it into a word", "Mengubahnya menjadi kata")], 2, l("Does it tell you how the writer felt?", "Apakah ia menunjukkan perasaan penulisnya?"), l("The mood stays, in a form the model can count.", "Suasananya tetap ada, dalam bentuk yang bisa dihitung model.")),
      q(l("You wash the training texts. What about the test texts?", "Kamu mencuci teks latihan. Bagaimana dengan teks test?"), [l("Leave them dirty", "Biarkan kotor"), l("Wash them in exactly the same way", "Cuci dengan cara yang persis sama"), l("Wash them twice", "Cuci dua kali")], 1, l("What would the model think of signs it has never seen?", "Apa kata model tentang tanda yang belum pernah dilihatnya?"), l("Put all steps into one function and use it for both.", "Taruh semua langkah di satu fungsi dan pakai untuk keduanya.")),
    ],
    remember: [l("Remove what nobody meant to write.", "Buang yang tidak sengaja ditulis."), l("Write the same thing the same way.", "Tulis hal yang sama dengan cara sama."), l("Stop before the meaning changes.", "Berhenti sebelum artinya berubah.")],
  },

  tfidf: {
    question: l("Which word tells you the most about a text?", "Kata mana yang paling banyak bercerita tentang sebuah teks?"),
    story: [
      l("A kite shop gets hundreds of short letters. You want to sort them quickly.", "Toko layang-layang mendapat ratusan surat pendek. Kamu ingin memilahnya dengan cepat."),
      l("You see the word “the” on every letter. That does not help you at all.", "Kamu melihat kata “ini” di setiap surat. Itu sama sekali tidak menolong."),
      l("But one letter has the word “torn”. You know at once what it is about.", "Tapi satu surat berisi kata “robek”. Kamu langsung tahu isinya."),
    ],
    steps: [
      l("Four short letters. We look closely at the first one.", "Empat surat pendek. Kita perhatikan yang pertama."),
      l("Count its words. Each stands there once, so counting alone makes them all equal.", "Hitung katanya. Masing-masing muncul sekali, jadi kalau hanya dihitung, semuanya sama."),
      both(() => `Now look at the other letters. The word “${en[0].word}” is in all four. The word “torn” is in one only.`, () => `Sekarang lihat surat yang lain. Kata “${id[1].word}” ada di keempatnya. Kata “robek” hanya ada di satu.`),
      both((n) => `The fewer letters have a word, the more [[weight]] it gets. “Torn” gets ${n(en[3].weight, 2)}, “the” gets ${n(en[0].weight, 2)}.`, (n) => `Makin sedikit surat yang memuat sebuah kata, makin besar [[weight]]-nya. “Robek” mendapat ${n(id[2].weight, 2)}, “ini” mendapat ${n(id[1].weight, 2)}.`),
      l("One thing gets lost: the order. These two letters mean the opposite, but have exactly the same bars.", "Ada satu hal yang hilang: urutannya. Dua surat ini berlawanan artinya, tapi batangnya persis sama."),
    ],
    mission: { text: l("Whole words break when somebody makes a typing mistake. Cut the text into three-letter pieces instead and look at the largest [[weight|weights]].", "Kata utuh rusak kalau orang salah ketik. Potong teksnya menjadi potongan tiga huruf dan lihat [[weight]] terbesarnya."), goal: { is: { by: "characters" } },
      found: l("Now write battery with a missing letter. Most of its pieces still match.", "Sekarang tulis battery dengan satu huruf hilang. Sebagian besar potongannya masih cocok.") },
    check: [
      q(l("A word stands in every text. What is its weight?", "Sebuah kata ada di semua teks. Seberapa besar bobotnya?"), [l("Large", "Besar"), l("Small", "Kecil"), l("It becomes the title", "Ia menjadi judul")], 1, l("Did the word “the” help you sort?", "Apakah kata “ini” menolongmu memilah?"), l("What everybody says tells nothing about one of them.", "Yang dikatakan semua tidak bercerita tentang salah satunya.")),
      q(l("What does this method forget?", "Apa yang dilupakan cara ini?"), [l("The words", "Kata-katanya"), l("The numbers", "Angkanya"), l("The order of the words", "Urutan katanya")], 2, l("What was different in the last two letters?", "Apa bedanya dua surat terakhir?"), l("Counting pairs of words, such as not good, brings some of it back.", "Menghitung pasangan kata, seperti tidak bagus, mengembalikan sebagian.")),
      q(l("Why is it still a good first try?", "Kenapa ini tetap percobaan pertama yang bagus?"), [l("It takes seconds and is hard to beat by much", "Hanya butuh detik dan sulit dikalahkan jauh"), l("It understands jokes", "Ia mengerti lelucon"), l("It is the newest", "Karena paling baru")], 0, l("How much work was the counting?", "Seberapa berat menghitungnya?"), l("A simple score to beat tells you whether a big model is worth it.", "Skor sederhana sebagai pembanding menunjukkan apakah model besar sepadan.")),
    ],
    remember: [l("Count the words in each text.", "Hitung kata di tiap teks."), l("Trust the rare ones more.", "Lebih percaya pada yang jarang."), l("The order is forgotten.", "Urutannya terlupakan.")],
  },

  "typos-and-slang": {
    question: l("How many ways are there to write one word?", "Ada berapa cara menulis satu kata?"),
    story: [
      l("Five friends write shopping lists. All of them want a battery.", "Lima teman menulis daftar belanja. Semuanya mau baterai, atau battery."),
      l("One writes battrey, one batery, one in a hurry something else. You understand them all.", "Satu menulis battrey, satu batery, satu lagi terburu-buru. Kamu mengerti semuanya."),
      l("A computer that counts words sees five different things.", "Komputer yang menghitung kata melihat lima hal yang berbeda."),
    ],
    steps: [
      l("Five spellings, five [[column|columns]], each with a count of one. No single word looks important.", "Lima ejaan, lima [[column]], masing-masing dihitung satu. Tidak ada kata yang terlihat penting."),
      l("First cure: a small list of short forms. It says that gr8 means great, and thx means thanks.", "Obat pertama: daftar singkatan. Isinya bgt berarti banget, dan thx berarti thanks."),
      l("Second cure: look for the nearest known word. Only one letter wrong, missing, extra or swapped is allowed.", "Obat kedua: cari kata terdekat yang dikenal. Hanya boleh satu huruf salah, hilang, lebih, atau tertukar."),
      l("Now all five land in one column. The count is five, and the word becomes important.", "Sekarang kelimanya masuk ke satu kolom. Hitungannya lima, dan katanya menjadi penting."),
      l("But careful: Batang is a real place in Java. The list only knows barang, which means things, and repairs a word that was right.", "Tapi hati-hati: Batang adalah nama tempat di Jawa. Daftarnya hanya kenal barang, lalu memperbaiki kata yang sudah benar."),
    ],
    mission: { text: l("The text names a real town, Batang. One step ruins it. Find that step and switch it off, before a [[model]] reads it.", "Teksnya menyebut kota Batang. Satu langkah merusaknya. Cari langkah itu dan matikan, sebelum dibaca [[model]]."), goal: { is: { typos: false } },
      found: l("The town is safe, but the typing mistakes are back. Every repair has a price, so look at a sample.", "Kotanya selamat, tapi salah ketiknya kembali. Tiap perbaikan ada harganya, jadi lihat contohnya dulu.") },
    check: [
      q(l("Why do typing mistakes hurt a model that counts words?", "Kenapa salah ketik merugikan model yang menghitung kata?"), [l("It gets angry", "Ia marah"), l("One word is spread over many columns", "Satu kata tersebar di banyak kolom"), l("The text gets longer", "Teksnya jadi lebih panjang")], 1, l("How large was each count in the beginning?", "Berapa hitungan masing-masing di awal?"), l("Each spelling looks rare, though the word is common.", "Tiap ejaan terlihat jarang, padahal katanya umum.")),
      q(l("Which words does a corrector ruin most often?", "Kata mana yang paling sering dirusak korektor?"), [l("Names and places", "Nama orang dan tempat"), l("Long words", "Kata panjang"), l("Numbers", "Angka")], 0, l("What happened to Batang?", "Apa yang terjadi pada Batang?"), l("Build the list from your own texts, then common names are on it.", "Buat daftarnya dari teksmu sendiri, supaya nama yang umum ada di sana.")),
      q(l("Your model already works with pieces of words. Do you still need this?", "Modelmu sudah memakai potongan kata. Masih perlu ini?"), [l("Yes, more than ever", "Ya, lebih dari sebelumnya"), l("Only on Sundays", "Hanya hari Minggu"), l("Rarely, most pieces still match", "Jarang, kebanyakan potongan masih cocok")], 2, l("How many letters are wrong in batery?", "Berapa huruf yang salah di batery?"), l("Try without first. Often it changes nothing.", "Coba tanpa ini dulu. Sering tidak ada bedanya.")),
    ],
    remember: [l("One word, one column.", "Satu kata, satu kolom."), l("A list for short forms, the nearest word for mistakes.", "Daftar untuk singkatan, kata terdekat untuk salah ketik."), l("Look at what the repair breaks.", "Lihat apa yang dirusak perbaikannya.")],
  },

  truncation: {
    question: l("The letter is too long for the postcard. What do you leave out?", "Suratnya terlalu panjang untuk kartu pos. Apa yang kamu hilangkan?"),
    story: [
      l("You got a long letter and want to tell a friend what it says. But only ten words fit on the card.", "Kamu mendapat surat panjang dan ingin menceritakannya ke teman. Tapi di kartunya hanya muat sepuluh kata."),
      l("Do you copy the beginning? The end? A bit of both?", "Kamu salin awalnya? Akhirnya? Atau sedikit dari keduanya?"),
      l("Models have such a card too. They read a fixed number of words, and the rest is simply cut off.", "Model juga punya kartu seperti itu. Mereka membaca jumlah kata tertentu, dan sisanya dipotong begitu saja."),
    ],
    steps: [
      l("The whole letter. First sad, in the end happy.", "Seluruh suratnya. Awalnya sedih, akhirnya senang."),
      l("Keep the first ten words, as most tools do without telling you. The [[model]] thinks: a sad letter.", "Simpan sepuluh kata pertama, seperti kebanyakan alat tanpa memberi tahu. [[model|Modelnya]] mengira: surat sedih."),
      l("Keep the last ten. Now it knows how it ended, but not that anything ever broke.", "Simpan sepuluh terakhir. Sekarang ia tahu akhirnya, tapi tidak tahu ada yang pernah rusak."),
      l("Five from the start and five from the end. That often keeps the most important things.", "Lima dari awal dan lima dari akhir. Itu sering menyimpan hal terpenting."),
      l("Or read everything, in several windows that overlap, and put the answers together. That is complete, but costs several runs.", "Atau baca semuanya, dalam beberapa jendela yang tumpang tindih, lalu gabungkan jawabannya. Itu lengkap, tapi modelnya harus jalan beberapa kali."),
    ],
    mission: { text: l("The review starts with a complaint and ends with a verdict. Let the [[model]] read both, without running it several times.", "Ulasannya dimulai dengan keluhan dan diakhiri kesimpulan. Biarkan [[model]] membaca keduanya, tanpa dijalankan berkali-kali."), goal: { is: { how: "ends" } },
      found: l("Both ends are dark now. What stands in the middle is lost, and you have decided that yourself.", "Kedua ujungnya sekarang gelap. Yang di tengah hilang, dan kamu sendiri yang memutuskannya.") },
    check: [
      q(l("What do most tools do with a text that is too long?", "Apa yang dilakukan kebanyakan alat pada teks yang terlalu panjang?"), [l("They warn you loudly", "Memperingatkanmu dengan keras"), l("They write it shorter", "Meringkasnya"), l("They keep the start and drop the rest", "Menyimpan awalnya dan membuang sisanya")], 2, l("What did the model believe in step two?", "Apa yang dikira model di langkah dua?"), l("Quietly. So count first how many texts are too long.", "Diam-diam. Jadi hitung dulu berapa teks yang terlalu panjang.")),
      q(l("The answer can be anywhere in the text. What do you do?", "Jawabannya bisa di mana saja. Kamu bagaimana?"), [l("Read it in overlapping windows", "Baca dengan jendela yang tumpang tindih"), l("Keep the start", "Simpan awalnya"), l("Pick ten words by chance", "Ambil sepuluh kata secara acak")], 0, l("Which way read every word?", "Cara mana yang membaca semua kata?"), l("The windows overlap so that nothing is cut in half at a border.", "Jendelanya tumpang tindih supaya tidak ada yang terpotong di batasnya.")),
      q(l("Why not always give the model a giant card?", "Kenapa tidak selalu memberi model kartu raksasa?"), [l("It would be ugly", "Jelek"), l("Reading more costs time and memory", "Membaca lebih banyak butuh waktu dan memori"), l("Models dislike long texts", "Model tidak suka teks panjang")], 1, l("What is a computer short of?", "Apa yang terbatas di komputer?"), l("If a longer model fits on your machine, just read it all.", "Kalau model yang lebih panjang muat di mesinmu, baca saja semuanya.")),
    ],
    remember: [l("Know how many texts get cut.", "Ketahui berapa teks yang terpotong."), l("Start and end together often say the most.", "Awal dan akhir bersama sering paling berarti."), l("Windows read everything, but cost more.", "Jendela membaca semuanya, tapi lebih mahal.")],
  },

  "word-vectors": {
    question: l("How do you learn a new word without a dictionary?", "Bagaimana kamu belajar kata baru tanpa kamus?"),
    story: [
      l("You read: the wug sleeps in the sun, the wug has soft fur, we feed the wug.", "Kamu membaca: wug tidur di bawah matahari, wug punya bulu lembut, kami memberi makan wug."),
      l("Nobody told you what a wug is. Still you know: some kind of animal.", "Tidak ada yang memberi tahu apa itu wug. Tapi kamu tahu: semacam hewan."),
      l("You learned it from the words standing around it. A computer can do that too, by counting.", "Kamu belajar dari kata-kata di sekitarnya. Komputer juga bisa, dengan menghitung."),
    ],
    steps: [
      l("Which words fit into the gap? Those that fit into the same gaps are alike.", "Kata mana yang cocok di tempat kosong? Yang cocok di tempat yang sama itu mirip."),
      l("So we count in 160 sentences: how often does each word stand together with sleeps, feed or ticket?", "Jadi kita hitung di 160 kalimat: seberapa sering tiap kata muncul bersama tidur, lapar, atau tiket?"),
      l("Every word is now a [[row]] of numbers. That row is called its vector.", "Tiap kata sekarang adalah [[row]] berisi angka. Baris itu disebut vektornya."),
      l("Put words with similar numbers close together. Animals, food and vehicles sort themselves, and nobody named the [[group|groups]].", "Taruh kata dengan angka mirip berdekatan. Hewan, makanan, dan kendaraan mengelompok sendiri, dan tidak ada yang menamai [[group]]-nya."),
      l("One problem remains: a word with two meanings gets only one place. A bat that flies and a bat for baseball share the same numbers.", "Ada satu masalah: kata dengan dua arti hanya mendapat satu tempat. “Bisa” yang berarti mampu dan “bisa” ular memakai angka yang sama."),
    ],
    mission: { text: l("The computer has read only 10 sentences. Let it read more, until the three [[neighbour|neighbours]] of the first animal are all animals.", "Komputernya baru membaca 10 kalimat. Biarkan ia membaca lebih banyak, sampai ketiga [[neighbour]] hewan pertama semuanya hewan."), goal: { min: { right: 3 } },
      found: l("It has understood what belongs together, just from counting. Real word vectors have read billions of words.", "Ia mengerti apa yang sejenis, hanya dari menghitung. Vektor kata sungguhan sudah membaca miliaran kata.") },
    check: [
      q(l("When do two words get similar numbers?", "Kapan dua kata mendapat angka yang mirip?"), [l("When they sound alike", "Kalau bunyinya mirip"), l("When they have the same length", "Kalau panjangnya sama"), l("When they stand among the same words", "Kalau muncul di antara kata yang sama")], 2, l("How did you find out about the wug?", "Bagaimana kamu tahu tentang wug?"), l("You know a word by the company it keeps.", "Sebuah kata dikenal dari teman-temannya.")),
      q(l("Good and bad often stand in the same sentences. What happens?", "Bagus dan jelek sering muncul di kalimat serupa. Apa akibatnya?"), [l("They end up close together", "Keduanya jadi berdekatan"), l("They vanish", "Keduanya hilang"), l("They get different places far apart", "Keduanya terpisah jauh")], 0, l("The food was good. The food was bad.", "Makanannya bagus. Makanannya jelek."), l("Close means used in the same way, not meaning the same.", "Dekat berarti dipakai dengan cara sama, bukan artinya sama.")),
      q(l("A shop has lists of what people bought together. Can this help?", "Sebuah toko punya daftar barang yang dibeli bersama. Bisakah cara ini menolong?"), [l("No, only words work", "Tidak, hanya untuk kata"), l("Yes, treat every basket like a sentence", "Ya, anggap tiap keranjang sebagai kalimat"), l("Only for books", "Hanya untuk buku")], 1, l("What stands next to what in a basket?", "Apa yang berdampingan di keranjang?"), l("Things bought in similar baskets get similar numbers.", "Barang di keranjang yang mirip mendapat angka yang mirip.")),
    ],
    remember: [l("A word is known by its neighbours.", "Sebuah kata dikenal dari tetangganya."), l("Similar numbers mean similar use.", "Angka yang mirip berarti pemakaian yang mirip."), l("One word, one place, even with two meanings.", "Satu kata, satu tempat, meski artinya dua.")],
  },

  cnn: {
    question: l("How do you find a shape by looking through a tiny window?", "Bagaimana menemukan bentuk lewat jendela kecil?"),
    story: [
      l("Take a card and cut a tiny hole in it. Put it on a picture. You see only a small piece.", "Ambil kartu dan buat lubang kecil. Taruh di atas gambar. Kamu hanya melihat sepotong kecil."),
      l("Slide the card along and ask at each place: is there an edge here?", "Geser kartunya dan tanya di tiap tempat: apakah ada tepi di sini?"),
      l("At the end you know where all the edges are, and from the edges you can guess the shape.", "Pada akhirnya kamu tahu di mana semua tepinya, dan dari tepi itu kamu bisa menebak bentuknya."),
    ],
    steps: [
      l("A picture is a table of numbers. Here a small house of 12 by 12 dots.", "Gambar adalah tabel berisi angka. Ini rumah kecil dari 12 kali 12 titik."),
      l("The window is 3 by 3. It carries nine [[weight|weights]], multiplies them with the nine dots below, and adds everything up.", "Jendelanya 3 kali 3. Ia membawa sembilan [[weight]], mengalikannya dengan sembilan titik di bawahnya, lalu menjumlahkan semuanya."),
      l("These nine numbers light up at upright edges. Purple where it gets darker to the right, teal where it gets lighter.", "Sembilan angka ini menyala di tepi tegak. Ungu kalau ke kanan makin gelap, toska kalau makin terang."),
      l("Nine other numbers, and the level edges light up: the roof and the floor.", "Sembilan angka lain, dan tepi mendatar yang menyala: atap dan lantainya."),
      l("Then the result is halved in size: of four dots only the strongest stays. The next window sees more at once. So edges become corners, and corners become things.", "Lalu hasilnya diperkecil setengah: dari empat titik hanya yang terkuat tinggal. Jendela berikutnya melihat lebih luas. Jadi tepi menjadi sudut, dan sudut menjadi benda."),
    ],
    mission: { text: l("Now upright edges light up. Choose nine other [[weight|weights]], so that the level sides of the square light up.", "Sekarang tepi tegak yang menyala. Pilih sembilan [[weight]] lain, supaya sisi mendatar persegi yang menyala."), goal: { is: { shape: 3, preset: 1 } },
      found: l("Same picture, other question. A real network finds its own nine numbers, and uses hundreds of such windows.", "Gambarnya sama, pertanyaannya lain. Jaringan sungguhan mencari sendiri sembilan angkanya, dan memakai ratusan jendela seperti ini.") },
    check: [
      q(l("The house moves to another corner. Must the window learn again?", "Rumahnya pindah ke pojok lain. Apakah jendelanya harus belajar lagi?"), [l("No, the same window slides everywhere", "Tidak, jendela yang sama bergeser ke mana-mana"), l("Yes, from the beginning", "Ya, dari awal"), l("Only at night", "Hanya malam hari")], 0, l("Where does the card go?", "Ke mana saja kartunya bergeser?"), l("That saves an enormous amount of learning.", "Itu menghemat banyak sekali belajar.")),
      q(l("Who chooses the nine numbers in a real network?", "Siapa yang memilih sembilan angkanya di jaringan sungguhan?"), [l("You, by hand", "Kamu, dengan tangan"), l("The camera", "Kameranya"), l("The network, while it learns from examples", "Jaringannya, saat belajar dari contoh")], 2, l("What does learning mean for a model?", "Apa arti belajar bagi sebuah model?"), l("We only decide how many windows there are.", "Kita hanya menentukan berapa jendelanya.")),
      q(l("Would this work on a table with age, city and price?", "Apakah ini cocok untuk tabel berisi umur, kota, dan harga?"), [l("Yes, very well", "Ya, sangat cocok"), l("No, neighbouring columns have nothing in common", "Tidak, kolom yang berdampingan tidak saling terkait"), l("Only with three rows", "Hanya dengan tiga baris")], 1, l("Do dots next to each other belong together? Do columns?", "Titik yang berdampingan saling terkait. Kolom juga?"), l("It fits where neighbours belong together: pictures, sound, sensors.", "Ia cocok kalau tetangganya saling terkait: gambar, suara, sensor.")),
    ],
    remember: [l("A small window slides over the picture.", "Jendela kecil bergeser di atas gambar."), l("Nine numbers decide what it notices.", "Sembilan angka menentukan apa yang diperhatikannya."), l("Layer by layer: edges, corners, things.", "Lapis demi lapis: tepi, sudut, benda.")],
  },

  augmentation: {
    question: l("Is a cat still a cat when it stands on the other side?", "Apakah kucing tetap kucing kalau berdiri di sisi lain?"),
    story: [
      l("You show a small child one photo of a cat, always the same one, cat on the left.", "Kamu menunjukkan satu foto kucing ke anak kecil, selalu foto yang sama, kucingnya di kiri."),
      l("The next cat sits on the right. The child is not sure any more.", "Kucing berikutnya duduk di kanan. Anak itu jadi ragu."),
      l("You could take a thousand photos. Or change the one you have a little, again and again.", "Kamu bisa memotret seribu kali. Atau mengubah sedikit foto yang kamu punya, berulang kali."),
    ],
    steps: [
      l("One written three. It is our only example, and beside it stands the [[class]]: 3.", "Satu angka tiga tulisan tangan. Ini satu-satunya contoh, dan di sampingnya tertulis [[class]]-nya: 3."),
      l("Move it one dot, or sprinkle a little [[noise]] on it. Every person still reads a three.", "Geser satu titik, atau taburi sedikit [[noise]]. Semua orang tetap membacanya sebagai tiga."),
      l("So one example becomes four, and all have the right name. The model learns that the place does not matter.", "Jadi satu contoh menjadi empat, dan semuanya bernama benar. Model belajar bahwa tempatnya tidak penting."),
      l("Mirror it, and it is no three any more. But the name still says 3. Now you teach something wrong.", "Cerminkan, dan itu bukan tiga lagi. Tapi namanya masih 3. Sekarang kamu mengajarkan hal yang salah."),
      l("It gets worse with a six. Turned upside down it is a nine.", "Dengan angka enam lebih parah. Kalau diputar terbalik ia menjadi sembilan."),
    ],
    mission: { text: l("Make a wrong example on purpose. Take the digit 6 and change it until its look-alikes are of another [[class]]: 9.", "Sengaja buat contoh yang salah. Ambil angka 6 dan ubah sampai yang mirip dengannya punya [[class]] lain: 9."), goal: { is: { digit: 6, looks: 9 } },
      found: l("The name still says 6, the picture says 9. Ask before every change: would I still give it the same name?", "Namanya masih 6, gambarnya 9. Tanya sebelum tiap perubahan: apakah aku tetap memberinya nama yang sama?") },
    check: [
      q(l("You mirror photos of cats. Allowed?", "Kamu mencerminkan foto kucing. Boleh?"), [l("No, never", "Tidak, jangan pernah"), l("Yes, it is still a cat", "Ya, tetap kucing"), l("Only black cats", "Hanya kucing hitam")], 1, l("What would you call the mirrored animal?", "Kamu menyebut hewan yang dicerminkan itu apa?"), l("The name stays right, so it is a good change.", "Namanya tetap benar, jadi perubahan yang bagus.")),
      q(l("You mirror photos of street signs. Allowed?", "Kamu mencerminkan foto rambu jalan. Boleh?"), [l("Always", "Selalu"), l("Yes, signs are round", "Ya, rambu itu bulat"), l("No, turn left becomes turn right", "Tidak, belok kiri menjadi belok kanan")], 2, l("What does the arrow say afterwards?", "Panahnya menunjuk ke mana sesudahnya?"), l("Whether a change is safe depends on the question.", "Aman atau tidaknya sebuah perubahan bergantung pada pertanyaannya.")),
      q(l("When do you make the changed copies?", "Kapan kamu membuat salinan yang diubah?"), [l("After splitting, only for the training part", "Setelah membagi data, hanya untuk bagian latihan"), l("Before splitting", "Sebelum membagi data"), l("For the test only", "Hanya untuk test")], 0, l("What if two copies of one photo land on both sides?", "Bagaimana kalau dua salinan satu foto ada di kedua sisi?"), l("Otherwise the exam contains photos the model has practised with.", "Kalau tidak, ujiannya berisi foto yang sudah dilatih model.")),
    ],
    remember: [l("Change the picture, never the meaning.", "Ubah gambarnya, jangan artinya."), l("One example becomes many.", "Satu contoh menjadi banyak."), l("Look at the results with your own eyes.", "Lihat hasilnya dengan matamu sendiri.")],
  },

  spectrograms: {
    question: l("Can you draw a bird's song?", "Bisakah kamu menggambar kicau burung?"),
    story: [
      l("A bird sings, and the tone climbs higher and higher.", "Seekor burung berkicau, dan nadanya makin lama makin tinggi."),
      l("In sheet music you see it at a glance: time runs to the right, high notes stand further up.", "Di not balok kamu langsung melihatnya: waktu berjalan ke kanan, nada tinggi ada di atas."),
      l("A computer can write such sheet music by itself, for every sound.", "Komputer bisa menulis not seperti itu sendiri, untuk suara apa pun."),
    ],
    steps: [
      l("This is how sound is stored: the air pushes and pulls, thousands of numbers one after another. You cannot see the tone in it.", "Beginilah suara disimpan: udara mendorong dan menarik, ribuan angka berturut-turut. Nadanya tidak terlihat."),
      l("Cut out a short window and ask: how much of each pitch is in here?", "Ambil jendela pendek dan tanya: seberapa banyak tiap nada ada di sini?"),
      l("The answer is one [[column]]: dark where a pitch is loud, pale where it is silent.", "Jawabannya satu [[column]]: gelap kalau nadanya keras, pucat kalau tidak ada."),
      l("Slide the window along and put the columns side by side. There is the song, climbing up.", "Geser jendelanya dan jajarkan kolomnya. Itu dia kicauannya, menanjak ke atas."),
      l("How long should the window be? With a short one, two close tones melt into one stripe. A long one tells them apart, but blurs when things happen.", "Seberapa panjang jendelanya? Dengan yang pendek, dua nada berdekatan melebur jadi satu garis. Yang panjang memisahkannya, tapi mengaburkan kapan terjadinya."),
    ],
    mission: { text: l("Two close tones sound together. Make the window longer until you see two stripes instead of one, in spite of the [[noise]].", "Dua nada berdekatan berbunyi bersama. Panjangkan jendelanya sampai terlihat dua garis, bukan satu, meskipun ada [[noise]]."), goal: { is: { kind: "tones" }, min: { window: 128 } },
      found: l("Two stripes. Now pick the two clicks and see how a long window smears them together.", "Dua garis. Sekarang pilih dua klik dan lihat bagaimana jendela panjang meleburnya.") },
    check: [
      q(l("What do you see from left to right?", "Apa yang kamu lihat dari kiri ke kanan?"), [l("The pitch", "Tinggi nada"), l("The loudness", "Kerasnya suara"), l("The time", "Waktu")], 2, l("How do you read sheet music?", "Bagaimana kamu membaca not balok?"), l("Pitch goes upwards, darkness shows loudness.", "Nada ke atas, gelapnya menunjukkan kerasnya suara.")),
      q(l("Why turn sound into a picture at all?", "Kenapa suara diubah menjadi gambar?"), [l("It is prettier", "Lebih cantik"), l("Models for pictures are then able to read it", "Model gambar jadi bisa membacanya"), l("Sound cannot be stored", "Suara tidak bisa disimpan")], 1, l("What do you already know from the lesson on pictures?", "Apa yang sudah kamu tahu dari pelajaran gambar?"), l("Many winners for bird songs did exactly this.", "Banyak juara lomba kicau burung melakukan ini.")),
      q(l("You mirror the picture upside down to get more examples. Good idea?", "Kamu membalik gambarnya atas bawah supaya contohnya banyak. Ide bagus?"), [l("No, high becomes low: that is another sound", "Tidak, tinggi menjadi rendah: itu suara lain"), l("Yes, always", "Ya, selalu"), l("Yes, but only twice", "Ya, tapi hanya dua kali")], 0, l("Would it still be the same bird?", "Apakah masih burung yang sama?"), l("It looks like a photo, but up and down mean something here.", "Terlihat seperti foto, tapi di sini atas dan bawah punya arti.")),
    ],
    remember: [l("Time to the right, pitch upwards.", "Waktu ke kanan, nada ke atas."), l("Long window: exact pitch. Short window: exact moment.", "Jendela panjang: nada tepat. Jendela pendek: saat tepat."), l("Then use a model for pictures.", "Lalu pakai model untuk gambar.")],
  },
};
