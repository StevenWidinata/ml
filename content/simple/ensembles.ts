import { average, bagLine, bestMix, bus, captain, captainMiss, climbed, copycat, early, late, lineMiss, mixMiss, oneLine, quizzers, rain, readings, ropes, trusted } from "@/lib/sim/see-ensembles";
import { helper, recipes } from "@/lib/sim/robot";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const w = bestMix(early, late), leaky = helper(60, true, 3), clean = helper(60, false, 3), peek = trusted(captain.peek), fair = trusted(captain.honest);

export const ensemblesSimple: Record<string, Simple> = {
  voting: {
    question: l("Two friends say maybe, one is very sure. Whom do you believe?", "Dua teman bilang mungkin, satu sangat yakin. Siapa yang kamu percaya?"),
    story: [
      l("You want to play outside and ask three friends: will it rain?", "Kamu mau main di luar dan bertanya ke tiga teman: apakah akan hujan?"),
      l("Ana and Budi shrug: a little more yes than no. Caca has just looked at the sky from the roof and says: surely not.", "Ana dan Budi mengangkat bahu: sedikit lebih ya daripada tidak. Caca baru melihat langit dari atap dan berkata: pasti tidak."),
      l("Two against one. But is that really the best way to count?", "Dua lawan satu. Tapi apakah itu cara menghitung yang terbaik?"),
    ],
    steps: [
      both((n) => `Each friend gives a [[chance]] of rain. Ana says ${n(rain[0].p * 100, 0)}%, Budi ${n(rain[1].p * 100, 0)}% and Caca only ${n(rain[2].p * 100, 0)}%.`, (n) => `Tiap teman memberi [[chance]] hujan. Ana bilang ${n(rain[0].p * 100, 0)}%, Budi ${n(rain[1].p * 100, 0)}%, dan Caca hanya ${n(rain[2].p * 100, 0)}%.`),
      l("First way: everybody gets one vote. Above half counts as yes. Two yes, one no.", "Cara pertama: semua punya satu suara. Di atas setengah dihitung ya. Dua ya, satu tidak."),
      l("So the vote says: rain. That Ana and Budi were hardly sure has been thrown away.", "Jadi hasil suaranya: hujan. Bahwa Ana dan Budi hampir tidak yakin sudah terbuang."),
      both((n) => `Second way: take the average of the three numbers. That makes ${n(average * 100, 0)}%, so probably no rain.`, (n) => `Cara kedua: ambil rata-rata ketiga angka. Hasilnya ${n(average * 100, 0)}%, jadi mungkin tidak hujan.`),
      l("Same friends, other answer. Averaging listens to how sure somebody is. It is called soft voting.", "Temannya sama, jawabannya lain. Rata-rata mendengarkan seberapa yakin seseorang. Namanya soft voting."),
    ],
    mission: { text: l("The map shows what several models say together. Now it counts votes. Switch to averaging the [[chance|chances]].", "Petanya menunjukkan kata beberapa model bersama-sama. Sekarang ia menghitung suara. Ganti ke rata-rata [[chance]]."), goal: { is: { soft: 1 } },
      found: l("The hard steps are gone. Now you can see where the models are sure, and where they hesitate.", "Tangga kasarnya hilang. Sekarang terlihat di mana modelnya yakin, dan di mana mereka ragu.") },
    check: [
      q(l("What does counting votes throw away?", "Apa yang dibuang kalau kita menghitung suara?"), [l("Who voted", "Siapa yang memilih"), l("How sure everybody was", "Seberapa yakin masing-masing"), l("The weather", "Cuacanya")], 1, l("What was the difference between 55% and 95%?", "Apa bedanya 55% dan 95%?"), l("A shy yes and a certain yes both become one vote.", "Ya yang ragu dan ya yang yakin sama-sama menjadi satu suara.")),
      q(l("When do you have to count votes?", "Kapan kamu memang harus menghitung suara?"), [l("When you only get names, not chances", "Kalau yang ada hanya nama, bukan peluang"), l("When it rains", "Kalau hujan"), l("Always", "Selalu")], 0, l("What if the friends only say cat, dog or bird?", "Bagaimana kalau temanmu hanya bilang kucing, anjing, atau burung?"), l("You cannot average the words cat and dog. Then the most frequent answer wins.", "Kamu tidak bisa merata-ratakan kata kucing dan anjing. Jadi jawaban terbanyak yang menang.")),
      q(l("Your score depends on putting rows in the right order. Which way fits?", "Skormu bergantung pada urutan baris yang benar. Cara mana yang cocok?"), [l("Counting votes", "Menghitung suara"), l("Throwing dice", "Melempar dadu"), l("Averaging chances", "Merata-ratakan peluang")], 2, l("With three votes, how many different results are there?", "Dengan tiga suara, ada berapa hasil yang berbeda?"), l("Three voters give only four different results, so many rows end in a tie.", "Tiga pemilih hanya memberi empat hasil berbeda, jadi banyak baris seri.")),
    ],
    remember: [l("Ask several models, not just one.", "Tanya beberapa model, jangan cuma satu."), l("Averaging chances keeps how sure they are.", "Rata-rata peluang menyimpan seberapa yakin mereka."), l("Count votes only when there is nothing to average.", "Hitung suara hanya kalau tidak ada yang bisa dirata-ratakan.")],
  },

  bagging: {
    question: l("How do you read a thermometer with a shaky hand?", "Bagaimana membaca termometer dengan tangan yang gemetar?"),
    story: [
      l("You write down the temperature every hour, but the needle shakes. Some numbers are too high, some too low.", "Tiap jam kamu mencatat suhu, tapi jarumnya bergetar. Ada angka yang terlalu tinggi, ada yang terlalu rendah."),
      l("One friend believes every single number and draws a wild zigzag.", "Seorang teman percaya setiap angka dan menggambar garis zigzag yang liar."),
      l("What if fifty friends each draw one, and you take the average of all the drawings?", "Bagaimana kalau lima puluh teman masing-masing menggambar satu, lalu kamu ambil rata-rata semua gambarnya?"),
    ],
    steps: [
      both(() => `${readings.length} readings through one day. The pale line is the true temperature, which nobody knows.`, () => `${readings.length} catatan dalam sehari. Garis pucat adalah suhu sebenarnya, yang tidak diketahui siapa pun.`),
      both((n) => `One deep [[tree]] believes every reading, shaking and all. It is wrong by ${n(lineMiss(oneLine(-1)), 1)} degrees on average.`, (n) => `Satu [[tree]] yang dalam percaya semua catatan, termasuk getarannya. Rata-rata meleset ${n(lineMiss(oneLine(-1)), 1)} derajat.`),
      l("Now put all readings in a bag. Each friend draws 15 slips and puts every slip back. Some slips come twice, some never.", "Sekarang masukkan semua catatan ke kantong. Tiap teman mengambil 15 kertas dan selalu mengembalikannya. Ada yang terambil dua kali, ada yang tidak pernah."),
      l("Three friends, three different zigzags. Each is wrong, but each in its own places.", "Tiga teman, tiga zigzag berbeda. Semuanya salah, tapi di tempat yang berbeda-beda."),
      both((n) => `The average of 50 friends is much calmer. It is wrong by only ${n(lineMiss(bagLine(50)), 1)} degrees, because the mistakes cancel out.`, (n) => `Rata-rata 50 teman jauh lebih tenang. Melesetnya hanya ${n(lineMiss(bagLine(50)), 1)} derajat, karena kesalahannya saling meniadakan.`),
    ],
    mission: { text: l("One tree now paints thin strips around single rows. Add trees until the score on [[hidden]] is best.", "Satu pohon sekarang melukis garis tipis di sekitar baris tunggal. Tambah pohon sampai skor di [[hidden]] paling baik."), goal: { best: true },
      found: l("The strips are gone. After some 20 trees more of them hardly help, but they do no harm either.", "Garis tipisnya hilang. Setelah sekitar 20 pohon, tambahan pohon hampir tidak menolong, tapi juga tidak merugikan.") },
    check: [
      q(l("Why does each friend get different slips?", "Kenapa tiap teman mendapat kertas yang berbeda?"), [l("So their mistakes differ", "Supaya kesalahannya berbeda"), l("To save paper", "Untuk menghemat kertas"), l("Because they quarrel", "Karena mereka bertengkar")], 0, l("What would the average of fifty equal drawings look like?", "Seperti apa rata-rata lima puluh gambar yang sama?"), l("Equal mistakes stay in the average. Different mistakes cancel out.", "Kesalahan yang sama tetap ada di rata-rata. Kesalahan yang berbeda saling meniadakan.")),
      q(l("Which model gains the most?", "Model mana yang paling diuntungkan?"), [l("One that always says the same", "Yang selalu menjawab sama"), l("A calm straight line", "Garis lurus yang tenang"), l("A jumpy one, such as a deep tree", "Yang mudah berubah, seperti pohon dalam")], 2, l("Who had something to calm down?", "Siapa yang perlu ditenangkan?"), l("Averaging takes away the trembling. It cannot repair what everybody gets wrong.", "Rata-rata menghilangkan getaran. Ia tidak bisa memperbaiki kesalahan yang dibuat semuanya.")),
      q(l("Where does the name bagging come from?", "Dari mana nama bagging?"), [l("From shopping bags", "Dari kantong belanja"), l("From bootstrap aggregating: draw with putting back, then average", "Dari bootstrap aggregating: ambil dengan pengembalian, lalu rata-ratakan"), l("From a person called Bag", "Dari orang bernama Bag")], 1, l("What did the friends do with the slips?", "Apa yang dilakukan teman-teman dengan kertasnya?"), l("A random forest does the same, and also hides some columns.", "Random forest melakukan hal yang sama, dan juga menyembunyikan beberapa kolom.")),
    ],
    remember: [l("Draw rows with putting back, train, repeat.", "Ambil baris dengan pengembalian, latih, ulangi."), l("Different mistakes cancel out in the average.", "Kesalahan yang berbeda saling meniadakan di rata-rata."), l("It calms jumpy models. It does not fix wrong ones.", "Ia menenangkan model yang gelisah. Ia tidak memperbaiki yang salah.")],
  },

  blending: {
    question: l("One friend always says too early, one too late. What do you do?", "Satu teman selalu menebak terlalu cepat, satu terlalu lama. Kamu bagaimana?"),
    story: [
      l("When does the bus come? Ana always guesses too few minutes. Caca always guesses too many.", "Kapan busnya datang? Ana selalu menebak terlalu sedikit menit. Caca selalu terlalu banyak."),
      l("Budi guesses well too, but only copies Ana.", "Budi juga cukup pandai menebak, tapi hanya meniru Ana."),
      l("You may mix two of them. Which pair do you take, and how much of each?", "Kamu boleh mencampur dua di antaranya. Pasangan mana yang kamu ambil, dan berapa porsinya?"),
    ],
    steps: [
      both((n) => `${bus.length} mornings. Ana is off by ${n(mixMiss(early, late, 0), 1)} minutes on average, always too early.`, (n) => `${bus.length} pagi. Ana rata-rata meleset ${n(mixMiss(early, late, 0), 1)} menit, selalu terlalu cepat.`),
      both((n) => `Caca is worse: off by ${n(mixMiss(early, late, 1), 1)} minutes. But Caca is wrong in the other direction.`, (n) => `Caca lebih buruk: meleset ${n(mixMiss(early, late, 1), 1)} menit. Tapi salahnya ke arah sebaliknya.`),
      both((n) => `Mix them: ${n((1 - w) * 100, 0)}% Ana and ${n(w * 100, 0)}% Caca. The mistakes cancel, and only ${n(mixMiss(early, late, w), 1)} minutes are left.`, (n) => `Campur: ${n((1 - w) * 100, 0)}% Ana dan ${n(w * 100, 0)}% Caca. Kesalahannya saling meniadakan, dan tinggal ${n(mixMiss(early, late, w), 1)} menit.`),
      l("Try every [[weight]] from only Ana to only Caca. The curve has a low point somewhere in the middle.", "Coba setiap [[weight]] dari hanya Ana sampai hanya Caca. Kurvanya punya titik rendah di suatu tempat di tengah."),
      both((n) => `Now Ana with Budi. Budi alone is better than Caca, yet mixing brings nothing: ${n(mixMiss(early, copycat, 0), 1)} minutes is the best you get.`, (n) => `Sekarang Ana dengan Budi. Budi sendirian lebih baik dari Caca, tapi campurannya tidak menambah apa pun: ${n(mixMiss(early, copycat, 0), 1)} menit adalah yang terbaik.`),
    ],
    mission: { text: l("Slide the [[weight]] all the way to the logistic model alone. Is any mix clearly better than both ends?", "Geser [[weight]] sampai hanya model logistik. Apakah ada campuran yang jelas lebih baik dari kedua ujungnya?"), goal: { is: { weight: 1 } },
      found: l("Not here: the SVM alone is as good as the best mix. That happens. So always compare with the single model.", "Di sini tidak: SVM sendirian sama baiknya dengan campuran terbaik. Itu bisa terjadi. Jadi selalu bandingkan dengan satu model saja.") },
    check: [
      q(l("Which partner helps the most?", "Pasangan mana yang paling menolong?"), [l("One with the same mistakes", "Yang kesalahannya sama"), l("One that is good and wrong in other places", "Yang bagus dan salah di tempat lain"), l("The one with the longest name", "Yang namanya paling panjang")], 1, l("Why did Caca help and Budi not?", "Kenapa Caca menolong dan Budi tidak?"), l("Being different is worth more than being second best.", "Berbeda lebih berharga daripada nomor dua terbaik.")),
      q(l("Where do you choose the weights?", "Di mana kamu memilih bobotnya?"), [l("On the public leaderboard", "Di leaderboard publik"), l("By feeling", "Dengan perasaan"), l("On rows the models did not learn from", "Di baris yang tidak dipelajari model")], 2, l("Where do models look better than they are?", "Di mana model terlihat lebih baik dari sebenarnya?"), l("These are called out-of-fold predictions. Save them for every model.", "Namanya prediksi out-of-fold. Simpan untuk setiap model.")),
      q(l("The best weight for the partner is 0. What does it tell you?", "Bobot terbaik untuk pasangannya 0. Apa artinya?"), [l("The partner adds nothing here", "Pasangannya tidak menambah apa pun di sini"), l("Your computer is broken", "Komputermu rusak"), l("Give it more weight", "Beri bobot lebih banyak")], 0, l("What happened with Budi?", "Apa yang terjadi dengan Budi?"), l("Look for a model that sees the data differently.", "Cari model yang melihat datanya dengan cara lain.")),
    ],
    remember: [l("Mix guesses that are wrong in different ways.", "Campur tebakan yang salahnya berbeda."), l("A weaker but different partner can be the best one.", "Pasangan yang lebih lemah tapi berbeda bisa jadi yang terbaik."), l("Choose the weights on rows nobody learned from.", "Pilih bobotnya di baris yang tidak dipelajari siapa pun.")],
  },

  "hill-climbing": {
    question: l("How do you pick a quiz team, one player at a time?", "Bagaimana memilih tim kuis, satu pemain demi satu?"),
    story: [
      l("Five friends want to be in your team. The team's answer is always the average of all its players.", "Lima teman ingin masuk timmu. Jawaban tim selalu rata-rata semua pemainnya."),
      l("You could try every possible team, but there are so many.", "Kamu bisa mencoba semua tim yang mungkin, tapi jumlahnya banyak sekali."),
      l("So you go step by step, like somebody climbing a hill in the fog: always up, one step at a time.", "Jadi kamu maju selangkah demi selangkah, seperti mendaki bukit dalam kabut: selalu naik, satu langkah tiap kali."),
    ],
    steps: [
      l("How far off is each friend alone? The shorter the bar, the better.", "Seberapa meleset tiap teman kalau sendirian? Makin pendek batangnya, makin baik."),
      both((n) => `Start with the best one: ${quizzers[climbed.picks[0]].name}, off by ${n(climbed.path[0], 1)}.`, (n) => `Mulai dengan yang terbaik: ${quizzers[climbed.picks[0]].name}, meleset ${n(climbed.path[0], 1)}.`),
      both((n) => `Now try each friend as the second player. The best addition is ${quizzers[climbed.picks[1]].name}, the worst one alone. Together they are off by only ${n(climbed.path[1], 1)}.`, (n) => `Sekarang coba tiap teman sebagai pemain kedua. Tambahan terbaik adalah ${quizzers[climbed.picks[1]].name}, yang terburuk kalau sendirian. Bersama, melesetnya hanya ${n(climbed.path[1], 1)}.`),
      both((n) => `Once more. ${quizzers[climbed.picks[2]].name} brings it down to ${n(climbed.path[2], 1)}. The same friend may also be picked twice, which gives more [[weight]].`, (n) => `Sekali lagi. ${quizzers[climbed.picks[2]].name} menurunkannya ke ${n(climbed.path[2], 1)}. Teman yang sama juga boleh dipilih dua kali, itu memberi [[weight]] lebih.`),
      both((n) => `The best fourth player would make it worse: ${n(climbed.path[3], 1)}. So stop here.`, (n) => `Pemain keempat terbaik malah memperburuk: ${n(climbed.path[3], 1)}. Jadi berhenti di sini.`),
    ],
    mission: { text: l("Add models one by one. Stop where the score on [[hidden]] is best.", "Tambah model satu per satu. Berhenti saat skor di [[hidden]] paling baik."), goal: { best: true },
      found: l("Two picks are enough here. After that the score only wobbles.", "Dua pilihan sudah cukup di sini. Setelah itu skornya cuma naik turun sedikit.") },
    check: [
      q(l("Whom do you add next?", "Siapa yang kamu tambahkan berikutnya?"), [l("The second best alone", "Yang terbaik kedua kalau sendirian"), l("Whoever makes the team better the most", "Siapa pun yang paling memperbaiki tim"), l("Your best friend", "Sahabatmu")], 1, l("Who was the second player?", "Siapa pemain keduanya?"), l("What counts is the team, not the single player.", "Yang penting timnya, bukan pemain tunggalnya.")),
      q(l("A friend was picked 3 times out of 6. What does it mean?", "Seorang teman terpilih 3 dari 6 kali. Apa artinya?"), [l("Half of the weight", "Setengah dari bobotnya"), l("Three friends with one name", "Tiga teman bernama sama"), l("A mistake", "Kesalahan")], 0, l("What share is 3 of 6?", "Berapa porsi 3 dari 6?"), l("Every pick is one equal share of the average.", "Tiap pilihan adalah satu porsi yang sama di rata-rata.")),
      q(l("The score you climbed on is 0.92. What will new rows say?", "Skor tempat kamu mendaki 0,92. Bagaimana di baris baru?"), [l("Exactly 0.92", "Tepat 0,92"), l("Much more", "Jauh lebih tinggi"), l("Probably a little less", "Mungkin sedikit lebih rendah")], 2, l("You picked what looked best on exactly these rows.", "Kamu memilih yang terlihat terbaik tepat di baris ini."), l("Some of it was luck. So measure the final score on other rows.", "Sebagian adalah keberuntungan. Jadi ukur skor akhirnya di baris lain.")),
    ],
    remember: [l("Start with the best, add whoever helps the most.", "Mulai dengan yang terbaik, tambah siapa yang paling menolong."), l("The same model may be picked again.", "Model yang sama boleh dipilih lagi."), l("Stop when nobody helps any more.", "Berhenti kalau tidak ada lagi yang menolong.")],
  },

  stacking: {
    question: l("How does a captain learn whom to trust?", "Bagaimana seorang kapten belajar siapa yang bisa dipercaya?"),
    story: [
      l("Three friends guess the sweets in a jar. A captain hears all three and says one final number.", "Tiga teman menebak isi stoples permen. Seorang kapten mendengar ketiganya dan menyebut satu angka akhir."),
      l("First they practise. The captain watches who is right and learns whom to trust.", "Mereka berlatih dulu. Kapten melihat siapa yang benar dan belajar siapa yang bisa dipercaya."),
      l("But one of them has secretly looked into the practice jars.", "Tapi salah satu dari mereka diam-diam sudah melihat isi stoples latihan."),
    ],
    steps: [
      l("Three friends, one captain. The captain is a small [[model]] whose columns are the guesses of the others.", "Tiga teman, satu kapten. Kaptennya adalah [[model]] kecil yang kolomnya berisi tebakan yang lain."),
      both((n) => `Caca has peeked, so Caca is always right in practice. The captain learns: trust Caca ${n(peek[2] * 100, 0)}%, and the others not at all.`, (n) => `Caca sudah mengintip, jadi selalu benar saat latihan. Kapten belajar: percaya Caca ${n(peek[2] * 100, 0)}%, dan yang lain tidak sama sekali.`),
      both((n) => `Now come new jars that nobody has seen. Caca only guesses wildly, and the captain is off by ${n(captainMiss(captain.peek).later, 0)} sweets.`, (n) => `Lalu datang stoples baru yang belum dilihat siapa pun. Caca cuma asal menebak, dan kapten meleset ${n(captainMiss(captain.peek).later, 0)} permen.`),
      both((n) => `Do it fairly: everybody practises only on jars they have not seen. Now the trust is ${n(fair[0], 2)} for Ana, ${n(fair[1], 2)} for Budi and ${n(fair[2], 2)} for Caca.`, (n) => `Lakukan dengan adil: semua berlatih hanya di stoples yang belum pernah dilihat. Sekarang kepercayaannya ${n(fair[0], 2)} untuk Ana, ${n(fair[1], 2)} untuk Budi, dan ${n(fair[2], 2)} untuk Caca.`),
      both((n) => `On the new jars the fair captain is off by only ${n(captainMiss(captain.honest).later, 0)}. The peeking was a [[leak]].`, (n) => `Di stoples baru, kapten yang adil hanya meleset ${n(captainMiss(captain.honest).later, 0)}. Mengintip tadi adalah sebuah [[leak]].`),
    ],
    mission: { text: l("C says how much the captain may trust the models. Turn it down to 0.001, so trust hardly pays, and watch [[hidden]].", "C menentukan seberapa besar kapten boleh percaya pada model. Turunkan ke 0,001, sehingga percaya hampir tidak untung, dan lihat [[hidden]]."), goal: { is: { C: 0.001 } },
      found: l("The score drops. A captain who believes nobody is no use. One who believes too much learns by heart.", "Skornya turun. Kapten yang tidak percaya siapa pun tidak berguna. Yang terlalu percaya akan menghafal.") },
    check: [
      q(l("What are the columns of the model on top?", "Apa kolom dari model di atas?"), [l("The answers of the other models", "Jawaban model-model lain"), l("The names of the friends", "Nama teman-teman"), l("The jars", "Stoplesnya")], 0, l("What does the captain hear?", "Apa yang didengar kapten?"), l("One column for each model. The captain learns one weight for each.", "Satu kolom untuk tiap model. Kapten belajar satu bobot untuk masing-masing.")),
      q(l("Your models score 0.77, the stack 0.99. What happened?", "Modelmu mendapat 0,77, stack-nya 0,99. Apa yang terjadi?"), [l("The stack is a genius", "Stack-nya jenius"), l("You need more models", "Butuh lebih banyak model"), l("Somebody peeked", "Ada yang mengintip")], 2, l("Who was perfect in practice?", "Siapa yang sempurna saat latihan?"), l("Mixing brings small gains. A huge jump is nearly always a leak.", "Mencampur memberi kenaikan kecil. Lompatan besar hampir selalu kebocoran.")),
      q(l("How do you stop the peeking?", "Bagaimana mencegah mengintip?"), [l("Close your eyes", "Menutup mata"), l("Each guess comes from a model that did not see that row", "Tiap tebakan berasal dari model yang tidak melihat baris itu"), l("Use fewer jars", "Memakai lebih sedikit stoples")], 1, l("What did we do in the fair practice?", "Apa yang kita lakukan di latihan yang adil?"), l("These are the out-of-fold predictions again. Everything hangs on them.", "Ini lagi-lagi prediksi out-of-fold. Semuanya bergantung padanya.")),
    ],
    remember: [l("A small model learns whom to trust.", "Model kecil belajar siapa yang bisa dipercaya."), l("Only use guesses for rows a model has not seen.", "Pakai hanya tebakan untuk baris yang belum dilihat model."), l("Compare it with the plain average.", "Bandingkan dengan rata-rata biasa.")],
  },

  autogluon: {
    question: l("What if a robot tried all the recipes for you?", "Bagaimana kalau robot mencoba semua resep untukmu?"),
    story: [
      l("You get a kitchen robot. You say what you want to eat and how long it may take.", "Kamu mendapat robot dapur. Kamu bilang mau makan apa dan berapa lama waktunya."),
      l("It tries many recipes, tastes them, and mixes the best ones. You only wait.", "Ia mencoba banyak resep, mencicipinya, dan mencampur yang terbaik. Kamu tinggal menunggu."),
      l("Wonderful. But the robot does not notice when somebody has put salt in the sugar jar.", "Hebat. Tapi robotnya tidak sadar kalau ada yang menaruh garam di stoples gula."),
    ],
    steps: [
      both(() => `The helper knows ${recipes.length} models. You give it 60 seconds, and it trains one after another.`, () => `Pembantunya mengenal ${recipes.length} model. Kamu memberinya 60 detik, dan ia melatih satu per satu.`),
      l("It tastes each one fairly, on [[hidden]], and writes down the [[score]].", "Ia mencicipi masing-masing dengan adil, di [[hidden]], dan mencatat [[score|skornya]]."),
      both((n) => `Then it mixes the best by hill climbing. On new rows the mix is right ${n(clean.later * 100, 0)}% of the time. You did nothing for it.`, (n) => `Lalu ia mencampur yang terbaik dengan hill climbing. Di baris baru campurannya benar ${n(clean.later * 100, 0)}%. Kamu tidak berbuat apa-apa.`),
      both((n) => `Now a column that gives away the answer stays in the table. The helper is delighted and reports ${n(leaky.says * 100, 0)}%.`, (n) => `Sekarang ada kolom yang membocorkan jawaban tertinggal di tabel. Pembantunya senang sekali dan melaporkan ${n(leaky.says * 100, 0)}%.`),
      both((n) => `On new rows that column knows nothing. Only ${n(leaky.later * 100, 0)}% are right, as good as a coin. Finding the [[leak]] is your job.`, (n) => `Di baris baru kolom itu tidak tahu apa-apa. Hanya ${n(leaky.later * 100, 0)}% yang benar, sama seperti koin. Menemukan [[leak]] adalah tugasmu.`),
    ],
    mission: { text: l("Be a careless boss: leave the leaky column in. Compare the two scores.", "Jadilah bos yang ceroboh: biarkan kolom yang bocor. Bandingkan kedua skornya."), goal: { is: { leak: true } },
      found: l("The helper is proud, and wrong. In a competition you would see the second number only at the very end.", "Pembantunya bangga, dan salah. Di kompetisi, angka kedua baru kamu lihat di akhir sekali.") },
    check: [
      q(l("What does the helper do well?", "Apa yang dikerjakan pembantu dengan baik?"), [l("Understand your question", "Memahami pertanyaanmu"), l("Train and mix many models", "Melatih dan mencampur banyak model"), l("Find mistakes in the table", "Menemukan kesalahan di tabel")], 1, l("What did it do in the 60 seconds?", "Apa yang dilakukannya dalam 60 detik?"), l("That is hard work, but it is work without surprises.", "Itu kerja keras, tapi kerja tanpa kejutan.")),
      q(l("What remains your job?", "Apa yang tetap menjadi tugasmu?"), [l("Good columns, fair folds, no leaks", "Kolom bagus, fold adil, tanpa kebocoran"), l("Nothing", "Tidak ada"), l("Counting the seconds", "Menghitung detik")], 0, l("What did it not notice?", "Apa yang tidak disadarinya?"), l("That is where competitions are won.", "Di situlah kompetisi dimenangkan.")),
      q(l("How do you use it wisely?", "Bagaimana memakainya dengan bijak?"), [l("Hand in its result without looking", "Kirim hasilnya tanpa melihat"), l("Never use it", "Tidak pernah memakainya"), l("As a yardstick for your own model", "Sebagai pembanding untuk modelmu sendiri")], 2, l("What do you learn if it beats you?", "Apa yang kamu pelajari kalau ia mengalahkanmu?"), l("If it is far better than yours, you are missing something. That is good to know early.", "Kalau ia jauh lebih baik, ada yang kamu lewatkan. Bagus kalau tahu sejak awal.")),
    ],
    remember: [l("It trains, checks and mixes many models by itself.", "Ia melatih, memeriksa, dan mencampur banyak model sendiri."), l("It believes whatever is in the table.", "Ia percaya apa pun yang ada di tabel."), l("Use it as a yardstick.", "Pakai sebagai pembanding.")],
  },

  "gaussian-process": {
    question: l("How deep is the lake where you have not measured?", "Seberapa dalam danau di tempat yang belum kamu ukur?"),
    story: [
      l("You row across a lake with a stone on a rope. Where you let it down, you know how deep it is.", "Kamu mendayung melintasi danau dengan batu di tali. Di tempat batu diturunkan, kamu tahu kedalamannya."),
      l("In between you can only guess. Close to a measurement you are quite sure. Far away you are not.", "Di antaranya kamu hanya bisa menebak. Dekat dengan hasil ukur kamu cukup yakin. Kalau jauh, tidak."),
      l("This model does the same, and it draws how unsure it is.", "Model ini melakukan hal yang sama, dan menggambar seberapa ragu ia."),
    ],
    steps: [
      both(() => `${ropes.length} measurements with the rope. What does the bottom look like in between?`, () => `${ropes.length} hasil ukur dengan tali. Seperti apa dasarnya di antaranya?`),
      l("Many curves pass through all the points. Each could be the true bottom.", "Banyak kurva melewati semua titik. Masing-masing bisa saja dasar yang sebenarnya."),
      l("The model takes the middle of all smooth curves, and draws a band around it. The true bottom should be inside nine times out of ten.", "Modelnya mengambil tengah dari semua kurva yang halus, dan menggambar pita di sekitarnya. Dasar sebenarnya seharusnya di dalam sembilan dari sepuluh kali."),
      l("Next to a measurement the band is thin. In the big gap it is wide: here I am only guessing.", "Di dekat hasil ukur pitanya tipis. Di celah besar pitanya lebar: di sini aku cuma menebak."),
      l("So it also tells you where to measure next: at the widest place. One more rope there, and the band shrinks.", "Jadi ia juga memberi tahu di mana harus mengukur berikutnya: di tempat terlebar. Satu tali lagi di sana, dan pitanya menyempit."),
    ],
    mission: { text: l("The length scale says how far a point can be felt. Find the value with the smallest error on [[hidden]].", "Length scale menentukan sejauh mana sebuah titik terasa. Cari nilai dengan kesalahan terkecil di [[hidden]]."), goal: { best: true },
      found: l("Now slide it to 0.03 as well. The curve falls back to the average between the points, and the band blows up.", "Sekarang geser juga ke 0,03. Kurvanya jatuh kembali ke rata-rata di antara titik, dan pitanya melebar.") },
    check: [
      q(l("Where is the band widest?", "Di mana pitanya paling lebar?"), [l("Where many points are", "Di tempat banyak titik"), l("Far from every measurement", "Jauh dari semua hasil ukur"), l("At the start", "Di awal")], 1, l("Where would you be the least sure in the boat?", "Di mana kamu paling tidak yakin saat di perahu?"), l("The model says honestly: here I know little.", "Modelnya berkata jujur: di sini aku tahu sedikit.")),
      q(l("Every measurement costs a lot of money. How does the band help?", "Tiap pengukuran mahal. Bagaimana pitanya menolong?"), [l("It makes measuring cheaper", "Membuat pengukuran lebih murah"), l("It does not", "Tidak menolong"), l("It shows where measuring teaches the most", "Menunjukkan di mana mengukur paling banyak mengajari")], 2, l("Where did the fifth rope go?", "Ke mana tali kelima diturunkan?"), l("Search tools for model settings use this same trick.", "Alat pencari setelan model memakai trik yang sama.")),
      q(l("You have 100,000 rows. Is it a good choice?", "Kamu punya 100.000 baris. Apakah pilihan yang bagus?"), [l("No, it gets far too slow", "Tidak, jadinya terlalu lambat"), l("Yes, the more the better", "Ya, makin banyak makin baik"), l("Only at night", "Hanya malam hari")], 0, l("It compares every row with every other row.", "Ia membandingkan tiap baris dengan semua baris lain."), l("It shines with few, expensive and smooth measurements.", "Ia unggul untuk hasil ukur yang sedikit, mahal, dan halus.")),
    ],
    remember: [l("It gives a guess and how unsure it is.", "Ia memberi tebakan dan seberapa ragu ia."), l("Near data the band is thin, far away it is wide.", "Dekat data pitanya tipis, jauh dari data lebar."), l("Good for few and expensive rows.", "Bagus untuk baris yang sedikit dan mahal.")],
  },
};
