import { bestCut, byCard, byKm, cards, champion, exam, expectedBest, FAR, flips, friends, guesses, known, lastDays, newParcels, oldParcels, piles, pileSize, pileTotal, placeOf, plantMiss, practice, randomHidden, recordings, rightOnes, someDays, throwers, wholeHidden, winnerAgain } from "@/lib/sim/see-validation";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const all = friends.length * recordings, both20 = practice.number.length + exam.number.length;
const wordCut = bestCut("words"), numberCut = bestCut("number");

export const validationSimple: Record<string, Simple> = {
  "k-fold": {
    question: l("Does the robot know cats, or only its own cards?", "Robotnya paham kucing, atau cuma hafal kartunya?"),
    story: [
      l("Dita teaches a small robot to tell cats from dogs. It learns from 20 photo cards.", "Dita mengajari robot kecil membedakan kucing dan anjing. Robotnya belajar dari 20 kartu foto."),
      l("Now Dita wants to know how good it is. There are no other cards in the house.", "Sekarang Dita ingin tahu seberapa pintar robotnya. Di rumah tidak ada kartu lain."),
      l("Luckily a robot can do something you cannot: forget everything and start again.", "Untungnya robot bisa melakukan hal yang tidak bisa kamu lakukan: lupa semuanya lalu mulai lagi."),
    ],
    steps: [
      both(() => `Here are the ${cards} cards. Each one shows a cat or a dog, and the answer is on the back.`, () => `Ini ${cards} kartunya. Tiap kartu berisi kucing atau anjing, dan jawabannya ada di belakang.`),
      both(() => `Learn from all of them, then test on the same cards. It gets ${cards} of ${cards}. That only shows it remembers the cards.`, () => `Belajar dari semuanya, lalu diuji dengan kartu yang sama. Hasilnya ${cards} dari ${cards}. Itu cuma bukti ia ingat kartunya.`),
      both(() => `So hide one pile of ${pileSize}. Learn from the other ${cards - pileSize}, then test on the hidden pile. It gets ${piles[0]} of ${pileSize}. Is it that bad?`, () => `Jadi sembunyikan satu tumpukan berisi ${pileSize}. Belajar dari ${cards - pileSize} sisanya, lalu uji di tumpukan itu. Hasilnya ${piles[0]} dari ${pileSize}. Separah itukah?`),
      both(() => `Forget everything and hide the next pile. Now it gets ${piles[1]} of ${pileSize}. One small pile is partly luck.`, () => `Lupakan semuanya dan sembunyikan tumpukan berikutnya. Sekarang ${piles[1]} dari ${pileSize}. Satu tumpukan kecil sebagian hanya keberuntungan.`),
      both((n) => `Give every pile one turn as the exam. Together that is ${pileTotal} of ${cards}, or ${n((pileTotal / cards) * 100)}%. Each pile is called a [[fold]].`, (n) => `Beri tiap tumpukan satu giliran menjadi ujian. Totalnya ${pileTotal} dari ${cards}, atau ${n((pileTotal / cards) * 100)}%. Tiap tumpukan namanya [[fold]].`),
    ],
    mission: {
      text: l("Look at the two numbers that say how far each method is off. Raise the training rows until five [[fold|folds]] are off by less than 4 points.", "Lihat dua angka yang menunjukkan seberapa jauh tiap cara meleset. Naikkan baris latih sampai lima [[fold]] meleset kurang dari 4 poin."),
      goal: { max: { five: 0.04 } },
      found: l("Done. More rows help both methods. But five turns were closer to the truth than one split at every size.", "Berhasil. Baris yang lebih banyak menolong kedua cara. Tapi lima giliran lebih dekat ke kenyataan daripada satu pembagian di semua ukuran."),
    },
    check: [
      q(l("Why not test the robot on the cards it learned from?", "Kenapa robot tidak diuji dengan kartu yang dipakai belajar?"), [l("It takes too long", "Terlalu lama"), l("It may only remember them", "Mungkin ia hanya mengingatnya"), l("The cards wear out", "Kartunya cepat rusak")], 1,
        l("Think of an exam with exactly the questions you practised.", "Bayangkan ujian yang soalnya persis sama dengan latihanmu."), l("Remembering is not understanding. Only cards it has never seen show the difference.", "Ingat belum tentu paham. Hanya kartu yang belum pernah dilihat yang menunjukkan bedanya.")),
      q(l("You use five piles. How often is each card in the exam?", "Kamu memakai lima tumpukan. Berapa kali tiap kartu masuk ujian?"), [l("Five times", "Lima kali"), l("Exactly once", "Tepat satu kali"), l("Never", "Tidak pernah")], 1,
        l("Every pile gets one turn.", "Tiap tumpukan mendapat satu giliran."), l("Each card is tested once and used for learning four times. No card is wasted.", "Tiap kartu diuji satu kali dan dipakai belajar empat kali. Tidak ada kartu yang terbuang.")),
      q(l("The five piles score 50, 100, 75, 100 and 75. What do you report?", "Lima tumpukan mendapat 50, 100, 75, 100, dan 75. Apa yang kamu laporkan?"), [l("100, the best one", "100, yang terbaik"), l("50, to be safe", "50, supaya aman"), l("80, the average", "80, rata-ratanya")], 2,
        l("Picking one pile means picking luck.", "Memilih satu tumpukan berarti memilih keberuntungan."), l("The average uses every card. The spread from 50 to 100 also tells you how shaky one pile is.", "Rata-rata memakai semua kartu. Sebaran 50 sampai 100 juga menunjukkan betapa goyahnya satu tumpukan.")),
    ],
    remember: [
      l("Never test on rows the model learned from.", "Jangan pernah menguji di baris yang dipakai belajar."),
      l("Cut the rows into piles and give each pile one turn as the exam.", "Bagi baris menjadi beberapa tumpukan, dan beri tiap tumpukan satu giliran menjadi ujian."),
      l("Trust the average, not the luckiest pile.", "Percaya pada rata-rata, bukan tumpukan paling beruntung."),
    ],
  },

  "group-folds": {
    question: l("Will the app still work for a friend it has never heard?", "Apakah aplikasinya tetap jalan untuk teman yang belum pernah didengar?"),
    story: [
      l("Some friends build an app. You say good morning, and it guesses whether you slept badly.", "Beberapa teman membuat aplikasi. Kamu bilang selamat pagi, lalu ia menebak apakah tidurmu kurang."),
      both(() => `${friends.join(", ")} each record their voice on ${recordings} mornings. The app learns from those recordings.`, () => `${friends.join(", ")} masing-masing merekam suara di ${recordings} pagi. Aplikasinya belajar dari rekaman itu.`),
      l("Next week the whole class will use it. Those are voices the app does not know.", "Minggu depan seluruh kelas akan memakainya. Itu suara-suara yang belum dikenal aplikasinya."),
    ],
    steps: [
      both(() => `Each row is one friend, with ${recordings} recordings. Every voice has its own shape, like a fingerprint.`, () => `Tiap baris adalah satu teman dengan ${recordings} rekaman. Tiap suara punya bentuk sendiri, seperti sidik jari.`),
      both(() => `Hide ${randomHidden.length} random recordings as the exam. The app learns from the other ${all - randomHidden.length}.`, () => `Sembunyikan ${randomHidden.length} rekaman acak sebagai ujian. Aplikasi belajar dari ${all - randomHidden.length} sisanya.`),
      both(() => `Now look closer. For ${known(randomHidden)} of the ${randomHidden.length} hidden ones, it already knows the voice. It can think: that is Budi, and Budi usually sleeps badly.`, () => `Sekarang lihat lebih dekat. Untuk ${known(randomHidden)} dari ${randomHidden.length} rekaman tersembunyi, ia sudah kenal suaranya. Ia bisa berpikir: itu Budi, dan Budi biasanya kurang tidur.`),
      l("Then Wulan from class tries it. The app has never heard Wulan, so that trick is worth nothing.", "Lalu Wulan dari kelas mencobanya. Aplikasi belum pernah mendengar Wulan, jadi trik itu tidak berguna."),
      both(() => `So hide a whole friend. Now it knows ${known(wholeHidden)} of the ${wholeHidden.length} hidden voices. The exam feels like meeting Wulan. Then every friend gets a turn as the hidden [[fold]].`, () => `Jadi sembunyikan satu teman utuh. Sekarang ia kenal ${known(wholeHidden)} dari ${wholeHidden.length} suara tersembunyi. Ujiannya terasa seperti bertemu Wulan. Lalu tiap teman bergiliran menjadi [[fold]] tersembunyi.`),
    ],
    mission: {
      text: l("Make the patients as easy to recognise as possible. Then show the [[fold|folds]] that keep whole patients together.", "Buat pasiennya semudah mungkin dikenali. Lalu tampilkan [[fold]] yang menjaga tiap pasien tetap utuh."),
      goal: { is: { differ: 4, whole: true } },
      found: l("Look at the chart. Random folds promise the most, just when new patients get the least. Whole patients stay close to the truth.", "Lihat grafiknya. Fold acak menjanjikan paling banyak justru saat pasien baru mendapat paling sedikit. Pasien utuh tetap dekat dengan kenyataan."),
    },
    check: [
      q(l("Your app will be used by new people. What do you hide for the exam?", "Aplikasimu akan dipakai orang baru. Apa yang kamu sembunyikan untuk ujian?"), [l("One recording of everybody", "Satu rekaman dari tiap orang"), l("All recordings of some people", "Semua rekaman dari beberapa orang"), l("The shortest recordings", "Rekaman yang paling pendek")], 1,
        l("In the exam, the app should meet somebody new.", "Saat ujian, aplikasi harus bertemu orang baru."), l("With whole people hidden, knowing a voice cannot help. That is just how it will be later.", "Kalau satu orang utuh disembunyikan, kenal suara tidak membantu. Persis seperti nanti.")),
      q(l("You change to hiding whole friends, and the score drops. What does that mean?", "Kamu beralih ke menyembunyikan teman utuh, dan skornya turun. Apa artinya?"), [l("The app got worse", "Aplikasinya memburuk"), l("The old score was too kind", "Skor lama terlalu baik hati"), l("You hid too little", "Yang disembunyikan terlalu sedikit")], 1,
        l("The app did not change. Only the exam did.", "Aplikasinya tidak berubah. Hanya ujiannya yang berubah."), l("The lower number is closer to what new people will get. It is bad news you want to hear early.", "Angka yang lebih rendah lebih dekat ke hasil untuk orang baru. Kabar buruk seperti ini lebih baik didengar lebih awal.")),
      q(l("Where do you need whole groups in a fold?", "Di mana kamu butuh kelompok utuh dalam satu fold?"), [l("Many photos of each house, and new houses in the exam", "Banyak foto dari tiap rumah, dan rumah baru saat ujian"), l("One photo of each house", "Satu foto dari tiap rumah"), l("Never, random is always fair", "Tidak pernah, acak selalu adil")], 0,
        l("Ask what could be recognised from one row to the next.", "Tanyakan apa yang bisa dikenali dari satu baris ke baris lain."), l("Photos of one house look alike. If some are used for learning, the others are no longer a surprise.", "Foto-foto satu rumah mirip. Kalau sebagian dipakai belajar, sisanya bukan kejutan lagi.")),
    ],
    remember: [
      l("Rows of the same person look alike.", "Baris dari orang yang sama saling mirip."),
      l("New people in the exam? Hide whole people.", "Ada orang baru saat ujian? Sembunyikan orangnya utuh."),
      l("A lower honest score beats a high false one.", "Skor jujur yang rendah lebih baik daripada skor palsu yang tinggi."),
    ],
  },

  "time-splits": {
    question: l("How tall will the bean plant be in three days?", "Tiga hari lagi, tinggi tanaman kacangnya berapa?"),
    story: [
      l("Your class grows a bean plant. Every day somebody measures it with a ruler.", "Kelasmu menanam kacang. Setiap hari ada yang mengukurnya dengan penggaris."),
      l("The next question is always about tomorrow and the days after. Nobody has measured those yet.", "Pertanyaannya selalu tentang besok dan hari-hari sesudahnya. Belum ada yang mengukurnya."),
      l("You have a simple way to guess: look at the nearest days you know.", "Kamu punya cara menebak yang sederhana: lihat hari terdekat yang kamu tahu."),
    ],
    steps: [
      l("Each dot is one day, and one [[row]] in your notes. The plant grows a bit every day.", "Setiap titik adalah satu hari, dan satu [[row]] di catatanmu. Tanamannya tumbuh sedikit setiap hari."),
      l("Test your way of guessing. Hide three days somewhere in the middle.", "Uji cara menebakmu. Sembunyikan tiga hari di tengah-tengah."),
      both((n) => `Easy. The day before and the day after are known, so you guess the height in between. You are off by ${n(plantMiss(someDays), 2)} cm.`, (n) => `Gampang. Hari sebelum dan sesudahnya diketahui, jadi tebak tinggi di antaranya. Melesetnya ${n(plantMiss(someDays), 2)} cm.`),
      l("But the real question is about the last days. Nothing comes after them. You can only copy the last height you know.", "Tapi pertanyaan aslinya tentang hari-hari terakhir. Tidak ada apa pun sesudahnya. Kamu hanya bisa meniru tinggi terakhir yang kamu tahu."),
      both((n) => `Now you are off by ${n(plantMiss(lastDays), 1)} cm, about ${n(plantMiss(lastDays) / plantMiss(someDays))} times as much. Only this exam warns you, because it looks like the real question.`, (n) => `Sekarang melesetnya ${n(plantMiss(lastDays), 1)} cm, sekitar ${n(plantMiss(lastDays) / plantMiss(someDays))} kali lipat. Hanya ujian ini yang memperingatkanmu, karena mirip pertanyaan aslinya.`),
    ],
    mission: {
      text: l("Let the level wander by 4 or more per day. Then choose the test that comes closest to the hidden month, and compare the three errors.", "Biarkan levelnya bergeser 4 atau lebih per hari. Lalu pilih ujian yang paling dekat dengan bulan tersembunyi, dan bandingkan ketiga kesalahannya."),
      goal: { min: { wander: 4 }, is: { how: "past" } },
      found: l("Right. Random days promise a small error. The last known month says a large one, and the hidden month agrees with it.", "Betul. Hari acak menjanjikan kesalahan kecil. Bulan terakhir yang diketahui bilang besar, dan bulan tersembunyi setuju."),
    },
    check: [
      q(l("Why is guessing a hidden Tuesday so easy?", "Kenapa menebak hari Selasa yang disembunyikan begitu gampang?"), [l("Tuesdays are always the same", "Hari Selasa selalu sama"), l("You know Monday and Wednesday", "Kamu tahu Senin dan Rabu"), l("It is a short day", "Harinya pendek")], 1,
        l("Look at what sits left and right of a hidden dot.", "Lihat apa yang ada di kiri dan kanan titik tersembunyi."), l("Neighbours on both sides nearly give the answer away. The future has a neighbour on one side only.", "Tetangga di kedua sisi hampir membocorkan jawabannya. Masa depan hanya punya tetangga di satu sisi.")),
      q(l("You must predict the next 28 days. Which days do you hide to test yourself?", "Kamu harus memprediksi 28 hari ke depan. Hari mana yang kamu sembunyikan untuk menguji diri?"), [l("28 random days", "28 hari acak"), l("The first 28 days", "28 hari pertama"), l("The last 28 days you know", "28 hari terakhir yang kamu tahu")], 2,
        l("Copy the real task as closely as you can.", "Tiru tugas aslinya sedekat mungkin."), l("Then the model also has to look 28 days ahead without help, just like the real thing.", "Dengan begitu model juga harus melihat 28 hari ke depan tanpa bantuan, persis seperti aslinya.")),
      q(l("What if nothing changes over time at all?", "Bagaimana kalau tidak ada yang berubah sama sekali seiring waktu?"), [l("Then random days are fine too", "Maka hari acak juga boleh"), l("Then you cannot test", "Maka kamu tidak bisa menguji"), l("Then the future is harder", "Maka masa depan lebih sulit")], 0,
        l("If every day is alike, does it matter which ones you hide?", "Kalau semua hari sama, apakah penting hari mana yang disembunyikan?"), l("The trouble comes from change. Without change, any hidden day is a fair one.", "Masalahnya datang dari perubahan. Tanpa perubahan, hari mana pun adil untuk disembunyikan.")),
    ],
    remember: [
      l("Learn from the past, test on what came after.", "Belajar dari masa lalu, uji di hari sesudahnya."),
      l("Random hidden days are too easy, because their neighbours tell.", "Hari acak terlalu mudah, karena tetangganya membocorkan."),
      l("Make your exam look like the real question.", "Buat ujianmu mirip dengan pertanyaan aslinya."),
    ],
  },

  leakage: {
    question: l("Which parcels will come late, and who told you?", "Paket mana yang bakal telat, dan siapa yang memberitahumu?"),
    story: [
      l("A post office wants to know in the morning which parcels will be late.", "Sebuah kantor pos ingin tahu sejak pagi paket mana yang akan telat."),
      l("There is a list of old parcels. It shows the distance, and whether a sorry card was sent.", "Ada daftar paket lama. Isinya jarak, dan apakah kartu maaf dikirim."),
      l("One of those two columns looks like magic. Be careful with magic.", "Salah satu dari dua kolom itu tampak ajaib. Hati-hati dengan yang ajaib."),
    ],
    steps: [
      both(() => `Here are ${oldParcels.length} old parcels. You see the distance, the sorry card, and what happened.`, () => `Ini ${oldParcels.length} paket lama. Ada jaraknya, kartu maafnya, dan apa yang terjadi.`),
      both(() => `Try this rule: a sorry card means late. It is right for ${rightOnes(oldParcels, byCard)} of ${oldParcels.length}. Perfect?`, () => `Coba aturan ini: ada kartu maaf berarti telat. Benar untuk ${rightOnes(oldParcels, byCard)} dari ${oldParcels.length}. Sempurna?`),
      both(() => `Now use it on this morning's parcels. Nobody has sent a card yet, because nothing is late yet. The rule says all on time and gets ${rightOnes(newParcels, byCard)} of ${newParcels.length}.`, () => `Sekarang pakai untuk paket pagi ini. Belum ada kartu, karena belum ada yang telat. Aturannya bilang semua tepat waktu dan benar ${rightOnes(newParcels, byCard)} dari ${newParcels.length}.`),
      both(() => `Go back and try the plain column: more than ${FAR} km means late. That is right for ${rightOnes(oldParcels, byKm)} of ${oldParcels.length}. It looks worse.`, () => `Kembali dan coba kolom biasa: lebih dari ${FAR} km berarti telat. Benar untuk ${rightOnes(oldParcels, byKm)} dari ${oldParcels.length}. Kelihatannya lebih buruk.`),
      both(() => `But this morning it still gets ${rightOnes(newParcels, byKm)} of ${newParcels.length}. The distance is known in the morning. The card came after the answer. That is a [[leak]].`, () => `Tapi pagi ini tetap benar ${rightOnes(newParcels, byKm)} dari ${newParcels.length}. Jarak sudah diketahui sejak pagi. Kartu datang setelah jawabannya. Itu namanya [[leak]].`),
    ],
    mission: {
      text: l("Switch the first mistake off. Then find the single one that makes the promise almost perfect, while new rows gain nothing.", "Matikan kesalahan yang menyala. Lalu cari satu kesalahan yang membuat janjinya hampir sempurna, padahal baris baru tidak mendapat apa-apa."),
      goal: { is: { on: "future" } },
      found: l("That is the sorry card again. A column filled in afterwards knows the answer, and on the real day it is empty.", "Itu kartu maaf lagi. Kolom yang diisi belakangan sudah tahu jawabannya, dan di hari sebenarnya kolom itu kosong."),
    },
    check: [
      q(l("Which question catches a leak?", "Pertanyaan mana yang menangkap kebocoran?"), [l("Is this column a number?", "Apakah kolom ini angka?"), l("Would I know this on the day I have to guess?", "Apakah aku sudah tahu ini saat harus menebak?"), l("Is this column long?", "Apakah kolom ini panjang?")], 1,
        l("Think of when the sorry card was sent.", "Ingat kapan kartu maaf dikirim."), l("If the value only appears after the answer, the model may not use it.", "Kalau nilainya baru muncul setelah jawabannya, model tidak boleh memakainya.")),
      q(l("You guess who has a cold. Which column is a leak?", "Kamu menebak siapa yang pilek. Kolom mana yang bocor?"), [l("Age", "Umur"), l("The weather yesterday", "Cuaca kemarin"), l("Got cold medicine from the doctor", "Dapat obat pilek dari dokter")], 2,
        l("Which one happens because of the cold?", "Mana yang terjadi karena pilek?"), l("The medicine comes after the doctor already knows. It repeats the answer.", "Obatnya datang setelah dokter tahu. Kolom itu hanya mengulang jawabannya.")),
      q(l("Your score jumps from 75% to 99% in one evening. What do you do first?", "Skormu melompat dari 75% ke 99% dalam satu malam. Apa yang kamu lakukan dulu?"), [l("Look for the column that knows too much", "Cari kolom yang tahu terlalu banyak"), l("Celebrate and send it in", "Rayakan dan kirim"), l("Add more columns", "Tambah kolom lagi")], 0,
        l("Remember how perfect the sorry card looked.", "Ingat betapa sempurnanya kartu maaf."), l("Real progress mostly comes in small steps. A giant step is a reason to check.", "Kemajuan sungguhan biasanya datang sedikit demi sedikit. Lompatan raksasa adalah alasan untuk memeriksa.")),
    ],
    remember: [
      l("Too good to be true is a warning, not a win.", "Terlalu bagus untuk jadi kenyataan adalah peringatan, bukan kemenangan."),
      l("Ask of every column: would I know this in time?", "Tanyakan untuk tiap kolom: apakah aku tahu ini tepat waktu?"),
      l("Rows and choices can leak too, not only columns.", "Baris dan pilihan juga bisa bocor, bukan hanya kolom."),
    ],
  },

  leaderboard: {
    question: l("Is the best thrower after ten throws really the best?", "Pelempar terbaik setelah sepuluh lemparan, apakah benar yang terbaik?"),
    story: [
      l("Five friends throw a ball at a basket. They are all about equally good.", "Lima teman melempar bola ke keranjang. Kemampuan mereka hampir sama."),
      l("After ten throws each, the names go on a board. The first name looks like a star.", "Setelah masing-masing sepuluh lemparan, nama mereka ditulis di papan. Nama teratas tampak seperti bintang."),
      l("But the prize is for the next hundred throws. Would you bet on the first name?", "Tapi hadiahnya untuk seratus lemparan berikutnya. Apakah kamu bertaruh pada nama teratas?"),
    ],
    steps: [
      both(() => `After ten throws, ${throwers[0].name} has ${throwers[0].few} baskets and ${throwers[4].name} has ${throwers[4].few}. That is the first board.`, () => `Setelah sepuluh lemparan, ${throwers[0].name} memasukkan ${throwers[0].few} dan ${throwers[4].name} memasukkan ${throwers[4].few}. Itu papan pertama.`),
      both(() => `Ten throws are very few. One lucky bounce is enough to trade places.`, () => `Sepuluh lemparan itu sangat sedikit. Satu pantulan beruntung sudah cukup untuk bertukar posisi.`),
      l("So everybody throws a hundred more. These throws decide the prize.", "Jadi semua melempar seratus kali lagi. Lemparan inilah yang menentukan hadiah."),
      both(() => `${throwers[0].name} gets ${throwers[0].many} of 100 and drops to place ${placeOf("many", 0)}. ${throwers[1].name} wins with ${throwers[1].many}. Everybody is close together now.`, () => `${throwers[0].name} mendapat ${throwers[0].many} dari 100 dan turun ke posisi ${placeOf("many", 0)}. ${throwers[1].name} menang dengan ${throwers[1].many}. Sekarang semuanya berdekatan.`),
      l("Contests work the same way. The [[board]] you see uses a small part of the exam. The large hidden part decides who wins.", "Kompetisi juga begitu. [[board|Papan peringkat]] yang kamu lihat memakai sebagian kecil ujian. Bagian besar yang tersembunyi menentukan pemenangnya."),
    ],
    mission: {
      text: l("Raise the rows behind the public [[score]] until a team typically moves 8 places or fewer.", "Naikkan jumlah baris di balik [[score]] publik sampai pergeseran umum sebuah tim 8 peringkat atau kurang."),
      goal: { max: { move: 8 } },
      found: l("It takes thousands of rows. With a few hundred, the order of equally good teams is mostly luck.", "Butuh ribuan baris. Dengan beberapa ratus saja, urutan tim yang sama bagusnya hampir hanya keberuntungan."),
    },
    check: [
      q(l("Why did the first name fall?", "Kenapa nama teratas turun?"), [l("It got tired", "Kelelahan"), l("Ten throws were too few to be sure", "Sepuluh lemparan terlalu sedikit untuk yakin"), l("The board was wrong", "Papannya salah")], 1,
        l("The friends are about equally good. What else decides ten throws?", "Kemampuan mereka hampir sama. Apa lagi yang menentukan sepuluh lemparan?"), l("With few throws, luck sorts the names. With many throws, luck evens out.", "Dengan sedikit lemparan, keberuntungan yang mengurutkan nama. Dengan banyak lemparan, keberuntungan saling meniadakan.")),
      q(l("Your own test has 5,000 rows, the public board 300. They disagree. Which do you trust more?", "Ujianmu sendiri punya 5.000 baris, papan publik 300. Keduanya berbeda. Mana yang lebih kamu percaya?"), [l("The board, it is official", "Papan, karena resmi"), l("Neither", "Tidak dua-duanya"), l("Your own test", "Ujian sendiri")], 2,
        l("Compare them with ten throws and a hundred throws.", "Bandingkan dengan sepuluh dan seratus lemparan."), l("The larger one shakes less. Just make sure your own test is a fair copy of the exam.", "Yang lebih besar lebih stabil. Pastikan saja ujianmu tiruan yang adil dari ujian asli.")),
      q(l("You send in fifty versions and keep the one with the best public score. What is the danger?", "Kamu mengirim lima puluh versi dan menyimpan yang skor publiknya terbaik. Apa bahayanya?"), [l("You may keep the luckiest, not the best", "Yang tersimpan bisa jadi yang paling beruntung, bukan terbaik"), l("The board gets full", "Papannya penuh"), l("There is no danger", "Tidak ada bahaya")], 0,
        l("Fifty versions are like fifty throwers.", "Lima puluh versi itu seperti lima puluh pelempar."), l("With many tries on a small exam, somebody always gets lucky.", "Dengan banyak percobaan di ujian kecil, selalu ada yang beruntung.")),
    ],
    remember: [
      l("A score on few rows is partly luck.", "Skor dari sedikit baris sebagian adalah keberuntungan."),
      l("The board you see is not the board that counts.", "Papan yang kamu lihat bukan papan yang menentukan."),
      l("Trust the test with the most rows, if it is a fair one.", "Percaya pada ujian dengan baris terbanyak, asalkan adil."),
    ],
  },

  "adversarial-validation": {
    question: l("Do your practice cards look like the exam?", "Apakah kartu latihanmu mirip dengan ujiannya?"),
    story: [
      l("You practise sums with cards. Tomorrow is the exam, and a teacher shows you ten exam cards without answers.", "Kamu berlatih hitungan dengan kartu. Besok ujian, dan guru menunjukkan sepuluh kartu ujian tanpa jawaban."),
      l("If both piles are alike, your practice score tells you how tomorrow will go.", "Kalau kedua tumpukan mirip, skor latihanmu menunjukkan bagaimana hasil besok."),
      l("Here is a clever check: mix the piles, and let a friend guess which pile each card came from.", "Ada pemeriksaan cerdik: campur kedua tumpukan, lalu minta teman menebak asal tiap kartu."),
    ],
    steps: [
      both(() => `Here are ${both20} cards. Circles are practice, crosses are exam. Further right means more words on the card.`, () => `Ini ${both20} kartu. Lingkaran adalah latihan, silang adalah ujian. Makin ke kanan makin banyak kata di kartunya.`),
      both(() => `Your friend may use one cut: left is practice, right is exam. The best cut gets ${wordCut.right} of ${both20}. That is hardly better than guessing, so the piles are alike here.`, () => `Temanmu boleh memakai satu potongan: kiri latihan, kanan ujian. Potongan terbaik benar ${wordCut.right} dari ${both20}. Hampir sama dengan asal tebak, jadi di sini kedua tumpukan mirip.`),
      l("Now sort the same cards by the biggest number on them. The crosses move to the right.", "Sekarang urutkan kartu yang sama menurut angka terbesarnya. Silangnya pindah ke kanan."),
      both(() => `One cut now gets ${numberCut.right} of ${both20}. Your friend can tell the piles apart. The exam has bigger numbers, so your practice score is too kind.`, () => `Satu potongan sekarang benar ${numberCut.right} dari ${both20}. Temanmu bisa membedakan tumpukannya. Angka di ujian lebih besar, jadi skor latihanmu terlalu baik hati.`),
      l("What now? Give the practice cards that look like the exam more [[weight]]. They tell you more about tomorrow.", "Lalu bagaimana? Beri [[weight]] lebih pada kartu latihan yang mirip ujian. Kartu itu lebih banyak bercerita tentang besok."),
    ],
    mission: {
      text: l("Move the test file until telling the files apart reaches 0.75. Then count the test-like training rows more, and watch the purple bars.", "Geser file test sampai kemampuan membedakan kedua file mencapai 0,75. Lalu hitung baris latih yang mirip test lebih besar, dan lihat batang ungunya."),
      goal: { min: { auc: 0.75 }, is: { weigh: true } },
      found: l("The purple bars moved towards the teal ones. Weights help where there are some test-like rows. They cannot invent rows that are missing.", "Batang ungunya bergerak ke arah yang toska. Bobot menolong kalau ada baris yang mirip test. Bobot tidak bisa menciptakan baris yang tidak ada."),
    },
    check: [
      q(l("Your friend cannot tell the piles apart. Is that good or bad news?", "Temanmu tidak bisa membedakan tumpukannya. Itu kabar baik atau buruk?"), [l("Good: practice looks like the exam", "Baik: latihannya mirip ujian"), l("Bad: your friend is not clever", "Buruk: temanmu kurang pintar"), l("It says nothing", "Tidak berarti apa-apa")], 0,
        l("What did it mean when the cut on words failed?", "Apa artinya saat potongan pada jumlah kata gagal?"), l("For once a failing model is what you hope for. Alike piles make your own test trustworthy.", "Kali ini model yang gagal justru yang kamu harapkan. Tumpukan yang mirip membuat ujianmu bisa dipercaya.")),
      q(l("The piles are easy to tell apart. What is the most useful thing to look at?", "Tumpukannya mudah dibedakan. Apa yang paling berguna untuk dilihat?"), [l("The colour of the cards", "Warna kartunya"), l("Which column gave it away", "Kolom mana yang membocorkannya"), l("How fast your friend was", "Seberapa cepat temanmu")], 1,
        l("Words did not help. Numbers did.", "Jumlah kata tidak membantu. Angkanya membantu."), l("The column tells you what changed. Sometimes it is only a card number, sometimes real news.", "Kolomnya memberitahu apa yang berubah. Kadang cuma nomor kartu, kadang kabar penting.")),
      q(l("Half your practice cards look like the exam. How do you test yourself?", "Separuh kartu latihanmu mirip ujian. Bagaimana kamu menguji diri?"), [l("Use only the easy cards", "Pakai kartu yang mudah saja"), l("Stop testing", "Berhenti menguji"), l("Let the exam-like cards count more", "Hitung kartu yang mirip ujian lebih besar")], 2,
        l("Which cards tell you about tomorrow?", "Kartu mana yang bercerita tentang besok?"), l("Then your score answers the real question: how will I do on cards like those?", "Maka skormu menjawab pertanyaan sebenarnya: bagaimana hasilku di kartu seperti itu?")),
    ],
    remember: [
      l("Try to tell practice rows and exam rows apart.", "Coba bedakan baris latihan dan baris ujian."),
      l("If you cannot, your own test is fair.", "Kalau tidak bisa, ujianmu sendiri adil."),
      l("If you can, find out which column gave it away.", "Kalau bisa, cari tahu kolom mana yang membocorkannya."),
    ],
  },

  "nested-validation": {
    question: l("Can somebody in class really predict a coin?", "Apakah ada anak di kelas yang benar-benar bisa menebak koin?"),
    story: [
      both(() => `Your teacher flips a coin ${flips} times. Before each flip, eight pupils write down heads or tails.`, () => `Gurumu melempar koin ${flips} kali. Sebelum tiap lemparan, delapan murid menulis gambar atau angka.`),
      l("One pupil is right far more often than the others. Everybody cheers.", "Satu murid benar jauh lebih sering dari yang lain. Semua bersorak."),
      l("Is that a talent, or did somebody have to be the luckiest?", "Apakah itu bakat, atau memang harus ada yang paling beruntung?"),
    ],
    steps: [
      both(() => `Each column is one pupil, and each filled coin is a right guess. Most have about ${flips / 2} of ${flips}, as you would expect.`, () => `Tiap kolom adalah satu murid, dan tiap koin terisi adalah tebakan benar. Kebanyakan sekitar ${flips / 2} dari ${flips}, seperti yang kamu duga.`),
      both(() => `Pupil ${champion + 1} has ${guesses[champion]} of ${flips}. We pick that pupil because the score is the highest.`, () => `Murid ${champion + 1} benar ${guesses[champion]} dari ${flips}. Kita memilih murid itu karena skornya tertinggi.`),
      both(() => `Now the same pupil guesses ${flips} new flips: ${winnerAgain} right. The talent is gone, because it was never there.`, () => `Sekarang murid yang sama menebak ${flips} lemparan baru: ${winnerAgain} benar. Bakatnya hilang, karena memang tidak pernah ada.`),
      both((n) => `The more people try, the better the luckiest one looks. One guesser gets about ${n(expectedBest(1))}. The best of 8 gets about ${n(expectedBest(8))}, the best of 100 about ${n(expectedBest(100))}.`, (n) => `Makin banyak yang mencoba, makin hebat yang paling beruntung. Satu penebak mendapat sekitar ${n(expectedBest(1))}. Yang terbaik dari 8 sekitar ${n(expectedBest(8))}, dari 100 sekitar ${n(expectedBest(100))}.`),
      l("So use two rounds. Round one chooses the winner. Round two gives the grade. Do the same when you try many [[setting|settings]] of a model.", "Jadi pakai dua ronde. Ronde pertama memilih pemenang. Ronde kedua memberi nilai. Lakukan juga saat mencoba banyak [[setting]] model."),
    ],
    mission: {
      text: l("Try as many [[setting|settings]] as the slider allows. Then compare the best local score with the same model on new rows.", "Coba [[setting]] sebanyak yang bisa diatur slidernya. Lalu bandingkan skor lokal terbaik dengan model yang sama di baris baru."),
      goal: { is: { tries: 300 } },
      found: l("The best local score kept climbing. On new rows the model hardly improved. The gap between them is the luck you picked.", "Skor lokal terbaiknya terus naik. Di baris baru modelnya hampir tidak membaik. Jarak di antaranya adalah keberuntungan yang kamu pilih."),
    },
    check: [
      q(l("Why did the winner only get half of the new flips right?", "Kenapa pemenangnya hanya benar separuh di lemparan baru?"), [l("The first result was mostly luck", "Hasil pertama hampir hanya keberuntungan"), l("The coin was changed", "Koinnya diganti"), l("The pupil stopped trying", "Muridnya berhenti berusaha")], 0,
        l("Can anybody know how a fair coin will land?", "Bisakah seseorang tahu jatuhnya koin yang adil?"), l("We chose the pupil because of the lucky score. New flips do not know about that choice.", "Kita memilih murid itu karena skornya beruntung. Lemparan baru tidak tahu soal pilihan itu.")),
      q(l("You try 200 settings on the same rows and keep the best score. What is that score?", "Kamu mencoba 200 setelan di baris yang sama dan menyimpan skor terbaik. Skor itu seperti apa?"), [l("Exactly right", "Tepat sekali"), l("A little too low", "Sedikit terlalu rendah"), l("Too high, because you picked the luckiest", "Terlalu tinggi, karena kamu memilih yang paling beruntung")], 2,
        l("Think of the best of 100 guessers.", "Ingat yang terbaik dari 100 penebak."), l("It is still fine for choosing. It is just not an honest grade.", "Skor itu tetap boleh dipakai untuk memilih. Hanya saja itu bukan nilai yang jujur.")),
      q(l("How do you get an honest grade after choosing?", "Bagaimana mendapat nilai jujur setelah memilih?"), [l("Look at the same rows again", "Lihat lagi baris yang sama"), l("Grade the winner on rows that did not help to choose", "Nilai pemenangnya di baris yang tidak ikut memilih"), l("Try more settings", "Coba lebih banyak setelan")], 1,
        l("What did the second round do?", "Apa gunanya ronde kedua?"), l("Choosing and grading need different rows. Nested validation does this in every fold.", "Memilih dan menilai butuh baris yang berbeda. Nested validation melakukannya di tiap fold.")),
    ],
    remember: [
      l("The best of many tries is partly the luckiest.", "Yang terbaik dari banyak percobaan sebagian adalah yang paling beruntung."),
      l("Choose with one set of rows, grade with another.", "Pilih dengan satu kelompok baris, nilai dengan kelompok lain."),
      l("The more you try, the less you should believe the top score.", "Makin banyak kamu mencoba, makin sedikit skor teratas bisa dipercaya."),
    ],
  },
};
