import { cones, filled, lastWeek, learned, listScore, memory, shopMiss, smooth, stars, swingMiss, tastes, today, umbrellas, weekMean, yesterday } from "@/lib/sim/see-time";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, games = learned(600).totals, path = learned(300).path.length - 1;


export const timeSimple: Record<string, Simple> = {
  "lag-features": {
    question: l("How many ice creams will you sell on Friday?", "Berapa es krim yang akan terjual hari Jumat?"),
    story: [
      l("You run an ice cream stall and write down every evening how many you sold.", "Kamu punya gerobak es krim dan tiap malam mencatat berapa yang terjual."),
      l("Tomorrow is Friday. How many should you make?", "Besok hari Jumat. Berapa yang harus dibuat?"),
      l("You would look back: what about yesterday? What about last Friday? A model can only do that if you put those numbers into its table.", "Kamu akan melihat ke belakang: kemarin bagaimana? Jumat lalu bagaimana? Model hanya bisa begitu kalau kamu menaruh angka itu di tabelnya."),
    ],
    steps: [
      l("Two weeks of sales. The weekend is always higher.", "Penjualan dua minggu. Akhir pekan selalu lebih tinggi."),
      l("We want to know Friday. A model looks at one [[row]] only. It does not see the days before.", "Kita ingin tahu hari Jumat. Model hanya melihat satu [[row]]. Ia tidak melihat hari-hari sebelumnya."),
      both((n) => `So we give the row new [[column|columns]]: yesterday ${n(yesterday, 0)}, last Friday ${n(lastWeek, 0)}, and the average of the last seven days, ${n(weekMean, 0)}.`, (n) => `Jadi kita beri barisnya [[column]] baru: kemarin ${n(yesterday, 0)}, Jumat lalu ${n(lastWeek, 0)}, dan rata-rata tujuh hari terakhir, ${n(weekMean, 0)}.`),
      both((n) => `On that Friday ${n(cones[today], 0)} were sold. Last Friday was the best hint. Such a look back is called a lag.`, (n) => `Hari Jumat itu terjual ${n(cones[today], 0)}. Jumat lalu adalah petunjuk terbaik. Melihat ke belakang seperti ini disebut lag.`),
      l("Careful: if you must say it a week ahead, you do not know yesterday yet. Then only days from a week ago or earlier are allowed.", "Hati-hati: kalau kamu harus menebak seminggu sebelumnya, kamu belum tahu angka kemarin. Jadi hanya hari dari seminggu lalu atau sebelumnya yang boleh."),
    ],
    mission: { text: l("The lab forecasts four weeks. With a short lag it must build on its own guesses. Set a lag that never needs a guess, not even for the last day.", "Lab meramal empat minggu. Dengan lag pendek ia harus memakai tebakannya sendiri. Pilih lag yang tidak pernah butuh tebakan, bahkan untuk hari terakhir."), goal: { is: { value: 28 } },
      found: l("28 days: every number it looks at has really been sold. The error is about the same here, and nothing is made up.", "28 hari: semua angka yang dilihatnya benar-benar pernah terjual. Kesalahannya kira-kira sama di sini, dan tidak ada yang dikarang.") },
    check: [
      q(l("What is a lag feature?", "Apa itu fitur lag?"), [l("An older value written into today's row", "Nilai lama yang ditulis di baris hari ini"), l("A slow computer", "Komputer yang lambat"), l("Tomorrow's sales", "Penjualan besok")], 0, l("What did we write next to Friday?", "Apa yang kita tulis di samping hari Jumat?"), l("Yesterday, a week ago, the average of last week: all of them are lags.", "Kemarin, seminggu lalu, rata-rata minggu lalu: semuanya lag.")),
      q(l("You must forecast two weeks ahead. Which hint may you use?", "Kamu harus meramal dua minggu ke depan. Petunjuk mana yang boleh?"), [l("The day before", "Sehari sebelumnya"), l("Three days before", "Tiga hari sebelumnya"), l("Two weeks before", "Dua minggu sebelumnya")], 2, l("Which of these do you already know today?", "Mana yang sudah kamu tahu hari ini?"), l("Only use what is really known on the day you make the forecast.", "Pakai hanya yang benar-benar diketahui saat kamu meramal.")),
      q(l("The average of the last 7 days also counts today. What is wrong?", "Rata-rata 7 hari terakhir ikut menghitung hari ini. Apa salahnya?"), [l("Nothing", "Tidak ada"), l("The answer is hidden inside", "Jawabannya tersembunyi di dalamnya"), l("Seven is unlucky", "Tujuh itu sial")], 1, l("What do we want to guess?", "Apa yang ingin kita tebak?"), l("That is a leak. End every average one day before.", "Itu kebocoran. Akhiri setiap rata-rata satu hari sebelumnya.")),
    ],
    remember: [l("Write the past into the row.", "Tulis masa lalu ke dalam barisnya."), l("Yesterday, a week ago, and an average are good starts.", "Kemarin, seminggu lalu, dan rata-rata adalah awal yang bagus."), l("Only use days you really know by then.", "Pakai hanya hari yang memang sudah kamu tahu saat itu.")],
  },

  "exponential-smoothing": {
    question: l("How fast should you forget yesterday?", "Seberapa cepat kamu harus melupakan kemarin?"),
    story: [
      l("You sell umbrellas, about ten a day. One day a school class comes by, and you sell 24.", "Kamu menjual payung, kira-kira sepuluh sehari. Suatu hari satu kelas sekolah lewat, dan terjual 24."),
      l("Do you now order 24 for tomorrow? Of course not.", "Apakah kamu sekarang memesan 24 untuk besok? Tentu tidak."),
      l("But when the rains begin, ten is suddenly too few. How do you tell the two apart?", "Tapi saat musim hujan mulai, sepuluh tiba-tiba terlalu sedikit. Bagaimana membedakannya?"),
    ],
    steps: [
      l("Twenty days of umbrellas. One lonely spike, and later a real change.", "Dua puluh hari penjualan payung. Satu lonjakan sendirian, lalu perubahan yang sungguhan."),
      l("We keep one number: what a normal day is like. Every evening we move it a little towards today.", "Kita menyimpan satu angka: seperti apa hari yang biasa. Tiap malam angkanya digeser sedikit ke arah hari ini."),
      both((n) => `Move it by only a twentieth, and the spike hardly matters. But when the rains come, it is too slow: ${n(smooth(0.05).at(-1)!, 0)} instead of ${n(umbrellas.at(-1)!, 0)}.`, (n) => `Geser hanya seperdua puluh, dan lonjakannya hampir tidak berpengaruh. Tapi saat hujan datang, ia terlalu lambat: ${n(smooth(0.05).at(-1)!, 0)}, padahal ${n(umbrellas.at(-1)!, 0)}.`),
      both((n) => `Move it by nine tenths, and it learns fast. But it also believes the spike: ${n(smooth(0.9)[7], 0)}.`, (n) => `Geser sembilan per sepuluh, dan ia cepat belajar. Tapi ia juga percaya lonjakan itu: ${n(smooth(0.9)[7], 0)}.`),
      both((n) => `How far it moves is called alpha. With 0.3 today gets a [[weight]] of ${n(memory(0.3)[0], 2)}, yesterday ${n(memory(0.3)[1], 2)}, the day before ${n(memory(0.3)[2], 2)}. The past fades.`, (n) => `Seberapa jauh ia bergeser disebut alpha. Dengan 0,3, hari ini mendapat [[weight]] ${n(memory(0.3)[0], 2)}, kemarin ${n(memory(0.3)[1], 2)}, dua hari lalu ${n(memory(0.3)[2], 2)}. Masa lalu memudar.`),
    ],
    mission: { text: l("Let the trend turn before the forecast. Then raise alpha until the typical error is below 10.", "Buat trennya berbalik sebelum ramalan. Lalu naikkan alpha sampai kesalahan umumnya di bawah 10."), goal: { is: { turn: 1 }, max: { miss: 10 } },
      found: l("After a real turn, forgetting fast helps. On calm days the same alpha would chase every bit of [[noise]].", "Setelah perubahan sungguhan, melupakan dengan cepat menolong. Di hari tenang, alpha yang sama akan mengejar setiap [[noise]].") },
    check: [
      q(l("Alpha is close to 0. What happens?", "Alpha mendekati 0. Apa yang terjadi?"), [l("Only today counts", "Hanya hari ini yang dihitung"), l("It changes slowly and stays calm", "Ia berubah pelan dan tetap tenang"), l("It stops working", "Ia berhenti bekerja")], 1, l("Did the slow line follow the spike?", "Apakah garis yang lambat mengikuti lonjakan?"), l("Calm, but late when something really changes.", "Tenang, tapi terlambat saat ada perubahan sungguhan.")),
      q(l("Which day counts the most?", "Hari mana yang paling diperhitungkan?"), [l("The newest", "Yang terbaru"), l("The oldest", "Yang tertua"), l("All the same", "Semua sama")], 0, l("Look at the fading bars.", "Lihat batang yang memudar."), l("Every step into the past counts a little less.", "Tiap langkah ke masa lalu dihitung sedikit lebih kecil.")),
      q(l("Why is this simple method still used?", "Kenapa cara sederhana ini masih dipakai?"), [l("It is new", "Karena baru"), l("It is always the best", "Karena selalu terbaik"), l("It needs few days and is hard to beat on calm series", "Butuh sedikit hari dan sulit dikalahkan di deret yang tenang")], 2, l("How many numbers did we have to keep?", "Berapa angka yang harus kita simpan?"), l("Try it first. A big model should beat it before you trust the big model.", "Coba ini dulu. Model besar harus mengalahkannya sebelum kamu percaya.")),
    ],
    remember: [l("Keep one number and move it towards today.", "Simpan satu angka dan geser ke arah hari ini."), l("Slow is calm, fast is nervous.", "Lambat itu tenang, cepat itu gelisah."), l("Real change needs faster forgetting.", "Perubahan sungguhan butuh melupakan lebih cepat.")],
  },

  arima: {
    question: l("Where will the swing be next?", "Di mana ayunannya sebentar lagi?"),
    story: [
      l("A child swings and nobody pushes any more. Each swing is a little lower than the last.", "Seorang anak berayun dan tidak ada yang mendorong lagi. Tiap ayunan sedikit lebih rendah."),
      l("Close your eyes for a second. You still know where the swing is.", "Tutup matamu sebentar. Kamu tetap tahu di mana ayunannya."),
      l("How? You have seen the last moments, and you know the rule that connects them with the next.", "Kok bisa? Kamu melihat saat-saat terakhir, dan kamu tahu aturan yang menghubungkannya dengan yang berikutnya."),
    ],
    steps: [
      l("We measure how far the swing is from the middle, again and again. We stop at the line.", "Kita mengukur seberapa jauh ayunan dari tengah, berulang kali. Kita berhenti di garis."),
      l("With one look back you know where it is, but not whether it is coming or going.", "Dengan satu kali melihat ke belakang kamu tahu di mana ayunannya, tapi tidak tahu apakah ia datang atau pergi."),
      both((n) => `So the [[model]] just slides slowly to the average. It is off by ${n(swingMiss(14, 1), 0)} on average.`, (n) => `Jadi [[model]]nya hanya meluncur pelan ke rata-rata. Rata-rata meleset ${n(swingMiss(14, 1), 0)}.`),
      l("With two looks back it also knows the direction. It finds the rule: a part of the last one, minus a part of the one before.", "Dengan dua kali melihat ke belakang ia juga tahu arahnya. Ia menemukan aturannya: sebagian dari yang terakhir, dikurangi sebagian dari yang sebelumnya."),
      both(() => "Now it goes on by itself, each guess built on the guesses before. Here it fits perfectly, because this swing has no [[noise]]. Real life always has some.", () => "Sekarang ia melanjutkan sendiri, tiap tebakan dibangun dari tebakan sebelumnya. Di sini pas sempurna, karena ayunan ini tanpa [[noise]]. Di dunia nyata selalu ada."),
    ],
    mission: { text: l("Shop sales repeat every week. How many past days must the [[model]] see before the weekly ups and downs appear? Raise p.", "Penjualan toko berulang tiap minggu. Berapa hari ke belakang yang harus dilihat [[model]] sebelum naik turun mingguannya muncul? Naikkan p."), goal: { min: { value: 7 }, max: { miss: 6 } },
      found: l("With seven days it can see the same weekday of last week. Before that the forecast was nearly flat.", "Dengan tujuh hari ia bisa melihat hari yang sama minggu lalu. Sebelumnya ramalannya hampir datar.") },
    check: [
      q(l("What does the model learn?", "Apa yang dipelajari modelnya?"), [l("How the next value follows from the last ones", "Bagaimana nilai berikutnya mengikuti nilai-nilai terakhir"), l("The name of the child", "Nama anaknya"), l("The weather", "Cuaca")], 0, l("What did we need to know with closed eyes?", "Apa yang perlu kita tahu dengan mata tertutup?"), l("The letter p says how many values it looks back.", "Huruf p menunjukkan berapa nilai yang dilihat ke belakang.")),
      q(l("Why was one look back not enough for the swing?", "Kenapa satu kali melihat tidak cukup untuk ayunan?"), [l("The swing was too fast", "Ayunannya terlalu cepat"), l("One number does not show the direction", "Satu angka tidak menunjukkan arah"), l("One is an odd number", "Satu itu bilangan ganjil")], 1, l("In a photo, can you see whether the swing goes up or down?", "Di sebuah foto, bisakah kamu melihat ayunannya naik atau turun?"), l("Two photos show the direction.", "Dua foto menunjukkan arahnya.")),
      q(l("Sales rise every year. What do you do first?", "Penjualan naik tiap tahun. Apa yang dilakukan dulu?"), [l("Give up", "Menyerah"), l("Look only at one day", "Melihat satu hari saja"), l("Work with the change from day to day", "Memakai perubahan dari hari ke hari")], 2, l("What stays about the same when something climbs steadily?", "Apa yang kira-kira tetap sama kalau sesuatu naik terus?"), l("Then the series stays around one level. That is the I in ARIMA.", "Dengan begitu deretnya tetap di sekitar satu tingkat. Itulah huruf I di ARIMA.")),
    ],
    remember: [l("The next value follows from the last ones.", "Nilai berikutnya mengikuti nilai-nilai terakhir."), l("Look back far enough to see the pattern once.", "Lihat cukup jauh ke belakang untuk melihat polanya sekali."), l("Far ahead it builds on its own guesses.", "Jauh ke depan ia memakai tebakannya sendiri.")],
  },

  prophet: {
    question: l("Can you take a wiggly line apart?", "Bisakah garis yang berliku dibongkar?"),
    story: [
      l("A song is a voice, a guitar and a drum. If you listen well, you hear each one alone.", "Sebuah lagu terdiri dari suara, gitar, dan drum. Kalau kamu mendengar baik-baik, tiap bagian terdengar sendiri."),
      l("The sales of a shop are like that too: a slow melody, and a beat that repeats every week.", "Penjualan toko juga begitu: melodi yang pelan, dan ketukan yang berulang tiap minggu."),
      l("Take them apart, let each go on by itself, and put them together again.", "Bongkar, biarkan masing-masing berlanjut sendiri, lalu gabungkan lagi."),
    ],
    steps: [
      l("Twelve weeks of sales. It looks restless.", "Penjualan dua belas minggu. Kelihatannya gelisah."),
      l("Part one: the beat of the week. Every Saturday is high, every Tuesday low.", "Bagian satu: ketukan mingguan. Tiap Sabtu tinggi, tiap Selasa rendah."),
      l("Take the beat away, and the slow melody remains: up, and near the end down.", "Hilangkan ketukannya, dan melodi pelannya tersisa: naik, lalu turun menjelang akhir."),
      both((n) => `Part two: the trend. One straight line only knows up. Its forecast is off by ${n(shopMiss(0), 0)}.`, (n) => `Bagian dua: tren. Satu garis lurus hanya tahu naik. Ramalannya meleset ${n(shopMiss(0), 0)}.`),
      both((n) => `Let the line bend in a few places. Now it sees that the rise is over, and is off by ${n(shopMiss(4), 0)}. A [[penalty]] keeps it from bending without need.`, (n) => `Biarkan garisnya menekuk di beberapa tempat. Sekarang ia melihat kenaikannya sudah berhenti, dan meleset ${n(shopMiss(4), 0)}. Sebuah [[penalty]] mencegahnya menekuk tanpa perlu.`),
    ],
    mission: { text: l("Let the trend turn before the forecast. Then allow bends until the typical error is below 15.5.", "Buat trennya berbalik sebelum ramalan. Lalu izinkan tekukan sampai kesalahan umumnya di bawah 15,5."), goal: { is: { turn: 1 }, max: { miss: 15.5 } },
      found: l("The line bends now. But look at the second number: simply copying last week is even better here. Always compare.", "Garisnya menekuk sekarang. Tapi lihat angka kedua: menyalin minggu lalu saja masih lebih baik di sini. Selalu bandingkan.") },
    check: [
      q(l("Into which parts does it split a series?", "Deretnya dibongkar menjadi bagian apa?"), [l("Good and bad days", "Hari baik dan buruk"), l("Trend, repeating beat, special days", "Tren, ketukan berulang, hari khusus"), l("Left and right", "Kiri dan kanan")], 1, l("What did we hear in the song?", "Apa yang kita dengar di lagu?"), l("The parts are added up again for the forecast.", "Bagian-bagiannya dijumlahkan lagi untuk ramalan.")),
      q(l("Why let the trend bend?", "Kenapa trennya boleh menekuk?"), [l("Because growth can change", "Karena pertumbuhan bisa berubah"), l("It looks nicer", "Supaya lebih indah"), l("Straight lines are forbidden", "Garis lurus dilarang")], 0, l("What did the straight line miss?", "Apa yang dilewatkan garis lurus?"), l("But too many bends follow the noise and shoot off at the end.", "Tapi terlalu banyak tekukan mengikuti noise dan melenceng di akhir.")),
      q(l("When is it a poor choice?", "Kapan ini pilihan yang kurang baik?"), [l("With a clear weekly beat", "Dengan ketukan mingguan yang jelas"), l("With many holidays", "Dengan banyak hari libur"), l("When the last days matter most", "Kalau hari-hari terakhir paling menentukan")], 2, l("Does it look at yesterday at all?", "Apakah ia melihat hari kemarin?"), l("It draws lines through the whole past. It has no special eye for yesterday.", "Ia menarik garis lewat seluruh masa lalu. Ia tidak khusus melihat kemarin.")),
    ],
    remember: [l("Split it: slow line plus repeating beat.", "Bongkar: garis pelan ditambah ketukan berulang."), l("Let the line bend, but not too often.", "Biarkan garisnya menekuk, tapi jangan terlalu sering."), l("Compare with copying last week.", "Bandingkan dengan menyalin minggu lalu.")],
  },

  ranking: {
    question: l("Which book goes on top of the pile?", "Buku mana yang ditaruh paling atas?"),
    story: [
      l("A child comes into your library and says: I like dragons.", "Seorang anak masuk ke perpustakaanmu dan berkata: aku suka naga."),
      l("You have a thousand books. But children only look at the first few.", "Kamu punya seribu buku. Tapi anak-anak hanya melihat beberapa yang pertama."),
      l("So it matters less how many stars a book gets. It matters which one comes first.", "Jadi berapa bintang sebuah buku tidak terlalu penting. Yang penting mana yang pertama."),
    ],
    steps: [
      l("A thousand books are too many to study one by one. A quick look picks six that may fit.", "Seribu buku terlalu banyak untuk diperiksa satu per satu. Pandangan cepat memilih enam yang mungkin cocok."),
      l("The child would love three of the six. Now a careful [[model]] puts them in order.", "Anak itu akan suka tiga dari enam. Sekarang sebuah [[model]] yang teliti mengurutkannya."),
      both((n) => `All three on top: that is a perfect list. Its [[score]] is ${n(listScore(1), 2)}.`, (n) => `Ketiganya di atas: itu daftar yang sempurna. [[score|Skornya]] ${n(listScore(1), 2)}.`),
      both((n) => `The same three books at the bottom: only ${n(listScore(2), 2)}. Every place further down counts less.`, (n) => `Tiga buku yang sama di bawah: hanya ${n(listScore(2), 2)}. Makin ke bawah, makin kecil nilainya.`),
      l("And if the quick look forgets a dragon book, the careful model can never put it on top. So let enough books through.", "Dan kalau pandangan cepat melupakan satu buku naga, model yang teliti tidak bisa menaruhnya di atas. Jadi loloskan cukup banyak buku."),
    ],
    mission: { text: l("Three items are wanted. Bring one of them to the very top and watch all four [[score|scores]].", "Tiga barang diinginkan. Bawa salah satunya ke paling atas dan lihat keempat [[score|skornya]]."), goal: { is: { first: 1 } },
      found: l("Two small moves at the top raised the scores a lot. Try the same two moves at the bottom: hardly anything happens.", "Dua gerakan kecil di atas menaikkan skornya banyak. Coba dua gerakan yang sama di bawah: hampir tidak ada yang berubah.") },
    check: [
      q(l("Which mistake costs the most?", "Kesalahan mana yang paling mahal?"), [l("A wrong item in place 1", "Barang yang salah di tempat 1"), l("A wrong item in place 50", "Barang yang salah di tempat 50"), l("Both the same", "Sama saja")], 0, l("What do people look at?", "Apa yang dilihat orang?"), l("Ranking scores give the top the most weight.", "Skor peringkat memberi bobot terbesar pada bagian atas.")),
      q(l("Why two steps, first quick and then careful?", "Kenapa dua tahap, cepat dulu lalu teliti?"), [l("Two is a nice number", "Dua itu angka bagus"), l("To confuse people", "Supaya orang bingung"), l("The careful model is too slow for a thousand books", "Model yang teliti terlalu lambat untuk seribu buku")], 2, l("Could you read a thousand books for every child?", "Bisakah kamu membaca seribu buku untuk tiap anak?"), l("Shops with millions of things work like this.", "Toko dengan jutaan barang bekerja seperti ini.")),
      q(l("The quick step lets only 5 of 10 good books through. How good can the list become?", "Tahap cepat hanya meloloskan 5 dari 10 buku bagus. Sebagus apa daftarnya bisa menjadi?"), [l("Perfect", "Sempurna"), l("At most those 5 can appear", "Paling banyak 5 itu yang muncul"), l("Ten will appear", "Sepuluh akan muncul")], 1, l("Can you put a book on the list that you never picked up?", "Bisakah menaruh buku yang tidak pernah kamu ambil?"), l("The first step sets the ceiling. Measure it on its own.", "Tahap pertama menentukan batas atasnya. Ukur sendiri.")),
    ],
    remember: [l("The order matters, most of all at the top.", "Urutannya penting, terutama di atas."), l("First pick candidates quickly, then order them with care.", "Pilih kandidat dengan cepat, lalu urutkan dengan teliti."), l("What the first step drops is lost.", "Yang dibuang tahap pertama hilang.")],
  },

  "matrix-factorisation": {
    question: l("How do you know that a friend will like a film nobody showed them?", "Bagaimana tahu temanmu akan suka film yang belum pernah ditontonnya?"),
    story: [
      l("Five children give stars to four films. Some boxes are empty: that film was not watched yet.", "Lima anak memberi bintang untuk empat film. Ada kotak kosong: filmnya belum ditonton."),
      l("You notice: some love animal films, others love robots.", "Kamu menyadari: ada yang suka film hewan, ada yang suka robot."),
      l("Nobody told you that. You read it from the stars.", "Tidak ada yang memberi tahu. Kamu membacanya dari bintangnya."),
    ],
    steps: [
      both(() => `${stars.length} children, ${stars[0].length} films, three empty boxes.`, () => `${stars.length} anak, ${stars[0].length} film, tiga kotak kosong.`),
      l("Give every child one secret number: high means animals, low means robots. The table itself tells us these numbers.", "Beri tiap anak satu angka rahasia: tinggi berarti hewan, rendah berarti robot. Tabelnya sendiri yang memberi tahu angka ini."),
      l("Every film gets a number too, with the same meaning: high for animals, low for robots. It is like one new [[column]].", "Tiap film juga mendapat angka. Artinya sama: tinggi untuk hewan, rendah untuk robot. Seperti satu [[column]] baru."),
      both((n) => `Child times film, plus the average of ${n(tastes.mean, 1)}. If both are high or both are low, many stars come out.`, (n) => `Anak dikali film, ditambah rata-rata ${n(tastes.mean, 1)}. Kalau keduanya tinggi atau keduanya rendah, bintangnya banyak.`),
      both((n) => `Now the empty boxes can be filled. For child D and film 2 the guess is ${n(filled[3][1], 1)} stars.`, (n) => `Sekarang kotak kosongnya bisa diisi. Untuk anak D dan film 2 tebakannya ${n(filled[3][1], 1)} bintang.`),
    ],
    mission: { text: l("One secret number is not enough in this table. Give every person and film two, and watch the four [[hidden]] ratings.", "Satu angka rahasia tidak cukup di tabel ini. Beri tiap orang dan film dua angka, dan lihat empat nilai yang [[hidden]]."), goal: { is: { size: 2 } },
      found: l("Now the hidden ratings are guessed very well. With three or more numbers it starts to learn by heart: try it.", "Sekarang nilai tersembunyi ditebak dengan sangat baik. Dengan tiga atau lebih ia mulai menghafal: coba saja.") },
    check: [
      q(l("Who decides what the secret number means?", "Siapa yang menentukan arti angka rahasianya?"), [l("You do, before the start", "Kamu, sebelum mulai"), l("Nobody. It comes out of the ratings", "Tidak ada. Ia muncul dari nilainya"), l("The film maker", "Pembuat film")], 1, l("Where did we read animals and robots from?", "Dari mana kita membaca hewan dan robot?"), l("The model only finds numbers that fit. We give them a name later.", "Modelnya hanya menemukan angka yang cocok. Kita memberinya nama belakangan.")),
      q(l("Child +1 and film -1 are multiplied. What comes out?", "Anak +1 dan film -1 dikalikan. Hasilnya?"), [l("Fewer stars than average", "Bintang di bawah rata-rata"), l("Five stars", "Lima bintang"), l("Always zero", "Selalu nol")], 0, l("What is plus times minus?", "Plus kali minus berapa?"), l("Somebody who loves animals does not like the robot film much.", "Pencinta hewan tidak terlalu suka film robot.")),
      q(l("A new film comes out, without any rating. What can the model say?", "Ada film baru, belum ada nilainya. Apa kata modelnya?"), [l("Everything", "Semuanya"), l("The number of tickets", "Jumlah tiketnya"), l("Nothing special, it has no number yet", "Tidak ada yang khusus, belum punya angka")], 2, l("What does it learn the film's number from?", "Dari apa ia belajar angka filmnya?"), l("This is called a cold start. Then you need facts about the film.", "Ini disebut cold start. Kamu butuh keterangan tentang filmnya.")),
    ],
    remember: [l("A few secret numbers per person and per thing.", "Beberapa angka rahasia per orang dan per barang."), l("Multiply them to fill the empty boxes.", "Kalikan untuk mengisi kotak kosong."), l("Too many numbers learn by heart.", "Terlalu banyak angka akan menghafal.")],
  },

  "graph-networks": {
    question: l("What can your friends tell about you?", "Apa yang bisa diceritakan teman-temanmu tentang kamu?"),
    story: [
      l("New school. Eight children in the yard. Only two wear a badge: one football, one chess.", "Sekolah baru. Delapan anak di halaman. Hanya dua yang memakai lencana: satu sepak bola, satu catur."),
      l("You want to guess what the others like. You know nothing about them.", "Kamu ingin menebak kesukaan yang lain. Kamu tidak tahu apa-apa tentang mereka."),
      l("But you can see who plays with whom.", "Tapi kamu bisa melihat siapa bermain dengan siapa."),
    ],
    steps: [
      l("Dots are children, lines join friends. Two badges are known.", "Titik adalah anak, garis menghubungkan teman. Dua lencana diketahui."),
      l("Round one: everybody asks their friends. Whoever stands next to a badge takes it over.", "Putaran satu: semua bertanya ke temannya. Yang berdiri di sebelah lencana ikut mengambilnya."),
      l("Round two: ask again. Now the news comes from friends of friends.", "Putaran dua: tanya lagi. Sekarang kabarnya datang dari teman dari teman."),
      both((n) => `Round three: the two in the middle hear both sides. One is now ${n(33, 0)}% chess, the other ${n(67, 0)}%.`, (n) => `Putaran tiga: dua anak di tengah mendengar kedua pihak. Yang satu sekarang ${n(33, 0)}% catur, yang lain ${n(67, 0)}%.`),
      l("Keep asking, and everybody hears everybody. The colours mix, and the [[group|groups]] become harder to tell apart. So stop early.", "Terus bertanya, dan semua mendengar semua. Warnanya bercampur, dan [[group]]-nya makin sulit dibedakan. Jadi berhentilah lebih awal."),
    ],
    mission: { text: l("Only a few papers start with a known field. Let the news travel until every paper has been reached by its [[neighbour|neighbours]].", "Hanya beberapa makalah yang bidangnya diketahui. Biarkan kabarnya menyebar sampai semua makalah terjangkau [[neighbour|tetangganya]]."), goal: { max: { left: 0 } },
      found: l("Three rounds reach them all. More rounds do not make it better, and in the end a little worse.", "Tiga putaran menjangkau semuanya. Putaran lebih banyak tidak membuatnya lebih baik, malah sedikit lebih buruk.") },
    check: [
      q(l("After two rounds, how far has the news travelled?", "Setelah dua putaran, sejauh mana kabarnya menyebar?"), [l("To everybody", "Ke semua orang"), l("To friends of friends", "Sampai teman dari teman"), l("Nowhere", "Tidak ke mana-mana")], 1, l("One round is one line far.", "Satu putaran sejauh satu garis."), l("Each layer of a graph network is one such round.", "Tiap lapisan jaringan graf adalah satu putaran seperti ini.")),
      q(l("When do friends help the guess?", "Kapan teman menolong tebakannya?"), [l("When friends are alike", "Kalau teman saling mirip"), l("When nobody has friends", "Kalau tidak ada yang punya teman"), l("Always", "Selalu")], 0, l("What if chess players only played with footballers?", "Bagaimana kalau pemain catur hanya bermain dengan pemain bola?"), l("Check it first: how often do two joined dots have the same label?", "Periksa dulu: seberapa sering dua titik yang terhubung punya label sama?")),
      q(l("Why not take thirty rounds?", "Kenapa tidak tiga puluh putaran?"), [l("The children get tired", "Anak-anaknya lelah"), l("It is forbidden", "Itu dilarang"), l("Then everybody looks the same", "Nanti semuanya terlihat sama")], 2, l("What happened to the colours at the end?", "Apa yang terjadi pada warnanya di akhir?"), l("Two or three rounds are usually enough.", "Dua atau tiga putaran biasanya cukup.")),
    ],
    remember: [l("Links carry information.", "Hubungan membawa informasi."), l("Each round reaches one step further.", "Tiap putaran menjangkau satu langkah lebih jauh."), l("Too many rounds mix everything.", "Terlalu banyak putaran mencampur semuanya.")],
  },

  "reinforcement-learning": {
    question: l("How does a puppy find the way when nobody shows it?", "Bagaimana anak anjing menemukan jalan kalau tidak ada yang menunjukkan?"),
    story: [
      l("A puppy sits in a garden maze. Somewhere there is a bone. Somewhere there is cold mud.", "Seekor anak anjing duduk di labirin kebun. Di suatu tempat ada tulang. Di tempat lain ada lumpur dingin."),
      l("Nobody explains the way. It can only walk, and notice: that was good, that was bad.", "Tidak ada yang menjelaskan jalannya. Ia hanya bisa berjalan dan merasakan: itu enak, itu tidak."),
      l("It may play again and again.", "Ia boleh bermain berkali-kali."),
    ],
    steps: [
      l("The rules: the bone gives 50 points, the mud costs 50, and every step costs 1. So short ways are better.", "Aturannya: tulang memberi 50 poin, lumpur mengurangi 50, dan tiap langkah mengurangi 1. Jadi jalan pendek lebih baik."),
      l("After one game it knows hardly anything. It has only noticed that walking costs points.", "Setelah satu permainan ia hampir tidak tahu apa-apa. Ia hanya sadar bahwa berjalan mengurangi poin."),
      l("After 20 games it knows the places near the bone. The good news travels backwards, one square at a time.", "Setelah 20 permainan ia mengenal tempat di dekat tulang. Kabar baiknya merambat mundur, satu kotak tiap kali."),
      both((n) => `After 40 games the news has reached the start. Now the arrows lead to the bone in ${n(path, 0)} steps.`, (n) => `Setelah 40 permainan kabarnya sampai ke awal. Sekarang panahnya menuntun ke tulang dalam ${n(path, 0)} langkah.`),
      both((n) => `In the first 20 games it got ${n(mean(games.slice(0, 20)), 0)} points on average, in the last 20 of 600 games ${n(mean(games.slice(-20)), 0)}. One move in five stays a random try, a kind of [[noise]], so it keeps discovering.`, (n) => `Di 20 permainan pertama rata-rata ${n(mean(games.slice(0, 20)), 0)} poin, di 20 terakhir dari 600 permainan ${n(mean(games.slice(-20)), 0)}. Satu dari lima gerakan tetap acak, semacam [[noise]], supaya ia terus menemukan hal baru.`),
    ],
    mission: { text: l("Let the agent play until its best path finds the goal. How many games does this [[model]] need?", "Biarkan agennya bermain sampai jalur terbaiknya menemukan tujuan. Berapa permainan yang dibutuhkan [[model]] ini?"), goal: { is: { reached: true } },
      found: l("It learned the way from points alone. That is a lot of games for a tiny maze, and that is typical.", "Ia belajar jalannya hanya dari poin. Itu banyak permainan untuk labirin kecil, dan memang begitulah biasanya.") },
    check: [
      q(l("What does the learner get instead of right answers?", "Apa yang didapat pelajar ini sebagai ganti jawaban benar?"), [l("A map", "Peta"), l("Points, good or bad", "Poin, baik atau buruk"), l("A teacher who explains", "Guru yang menjelaskan")], 1, l("What did the puppy notice?", "Apa yang dirasakan anak anjing itu?"), l("These points are called the reward.", "Poin ini disebut reward.")),
      q(l("Why does it sometimes move at random?", "Kenapa kadang ia bergerak acak?"), [l("To find better ways", "Supaya menemukan jalan yang lebih baik"), l("It is tired", "Ia lelah"), l("By mistake", "Tidak sengaja")], 0, l("What if the first way it finds is a long one?", "Bagaimana kalau jalan pertama yang ditemukan panjang?"), l("Trying new things and using what you know: you need both.", "Mencoba hal baru dan memakai yang sudah diketahui: keduanya perlu.")),
      q(l("You reward a cleaning robot for every bit of dirt it picks up. What may it do?", "Kamu memberi hadiah robot pembersih untuk tiap kotoran yang diambil. Apa yang mungkin dilakukannya?"), [l("Sleep", "Tidur"), l("Cook", "Memasak"), l("Pour the dirt out and pick it up again", "Menumpahkan kotoran lalu mengambilnya lagi")], 2, l("What gives the most points?", "Apa yang memberi poin paling banyak?"), l("It does what earns points, not what you meant. Choose the reward with care.", "Ia melakukan yang memberi poin, bukan yang kamu maksud. Pilih hadiahnya dengan hati-hati.")),
    ],
    remember: [l("It learns from points, by trying.", "Ia belajar dari poin, dengan mencoba."), l("Good news travels back from the goal.", "Kabar baik merambat mundur dari tujuan."), l("You get what you reward, so think twice.", "Yang kamu beri hadiah itulah yang kamu dapat, jadi pikirkan baik-baik.")],
  },
};

