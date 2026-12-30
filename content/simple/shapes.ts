import { afterPrice, afterRidge, jugs, kids, longest, own, petBorder, pets, plantGuess, plantMean, plantMiss, plants, shadow, STRAY, sunCurve, tableMiss, things, trustThree, usual, waterCurve, widest } from "@/lib/sim/see-shapes";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const ridge = trustThree(0, 0.1), lasso = trustThree(0.12, 0), next = trustThree(0.12, 0, true), net = trustThree(0.2, 0.3), gone = things.filter((t) => afterPrice(t.use, 1) === 0).length;

export const shapesSimple: Record<string, Simple> = {
  lasso: {
    question: l("What do you leave at home when every item has a price?", "Apa yang kamu tinggalkan di rumah kalau tiap barang ada harganya?"),
    story: [
      l("Tomorrow is a hiking trip, and your backpack has to stay light.", "Besok ada perjalanan mendaki, dan ranselmu harus tetap ringan."),
      l("Water is very useful. A second hat is a little useful. If you pack everything a little useful, you cannot walk any more.", "Air minum sangat berguna. Topi kedua sedikit berguna. Kalau semua yang sedikit berguna dibawa, kamu tidak bisa berjalan lagi."),
      l("So you make a rule: each item must earn its place.", "Jadi kamu membuat aturan: tiap barang harus layak dibawa."),
    ],
    steps: [
      l("Here are five items. A higher bar means more useful.", "Ini lima barang. Batang lebih tinggi berarti lebih berguna."),
      l("Every item now costs the same price: 1 point. That price is the [[penalty]].", "Sekarang tiap barang punya harga yang sama: 1 poin. Harga itu adalah [[penalty]]."),
      both(() => `Take the price off each bar. ${gone} items were worth less than their price, so they drop to exactly zero and stay at home.`, () => `Kurangi harganya dari tiap batang. ${gone} barang nilainya di bawah harganya, jadi turun tepat ke nol dan tinggal di rumah.`),
      both((n) => `Ridge works differently. It makes every bar smaller by the same share, so the second hat still has ${n(afterRidge(0.5, 1), 2)}. Nothing is ever left out.`, (n) => `Ridge bekerja lain. Ia mengecilkan tiap batang dengan porsi yang sama, jadi topi kedua masih punya ${n(afterRidge(0.5, 1), 2)}. Tidak ada yang benar-benar ditinggal.`),
      l("Do not set the price too high. At 5 points only the water comes along, and you get lost without the map.", "Jangan pasang harga terlalu tinggi. Dengan 5 poin hanya air yang ikut, dan kamu tersesat tanpa peta."),
    ],
    mission: {
      text: l("Each bar under the chart is the [[weight]] of one column. Find the penalty with the smallest error on [[hidden]], and see which bars are gone.", "Tiap batang di bawah grafik adalah [[weight]] satu kolom. Cari penalti dengan kesalahan terkecil di [[hidden]], dan lihat batang mana yang hilang."),
      goal: { best: true },
      found: l("The best price is low here: some columns are thrown out, and the useful ones stay strong.", "Harga terbaik di sini rendah: beberapa kolom dibuang, dan yang berguna tetap kuat."),
    },
    check: [
      q(l("What can lasso do that ridge cannot?", "Apa yang bisa dilakukan lasso tapi tidak oleh ridge?"), [l("Make weights smaller", "Mengecilkan bobot"), l("Set a weight to exactly zero", "Membuat bobot tepat nol"), l("Use more columns", "Memakai lebih banyak kolom")], 1,
        l("What happened to the second hat in each picture?", "Apa yang terjadi pada topi kedua di tiap gambar?"), l("A column with weight zero is not used at all. You may throw it away.", "Kolom dengan bobot nol tidak dipakai sama sekali. Kamu boleh membuangnya.")),
      q(l("You raise the price. What happens?", "Kamu menaikkan harganya. Apa yang terjadi?"), [l("Fewer columns stay", "Lebih sedikit kolom yang tersisa"), l("More columns stay", "Lebih banyak kolom yang tersisa"), l("Nothing", "Tidak ada")], 0,
        l("Compare a price of 1 with a price of 5.", "Bandingkan harga 1 dengan harga 5."), l("Every column has to earn more to stay. In the end none is left.", "Tiap kolom harus lebih berguna untuk bertahan. Akhirnya tidak ada yang tersisa.")),
      q(l("When is lasso a good choice?", "Kapan lasso pilihan yang bagus?"), [l("When there is only one column", "Kalau hanya ada satu kolom"), l("When every column matters equally", "Kalau semua kolom sama pentingnya"), l("When you have many columns and few of them matter", "Kalau kolomnya banyak dan hanya sedikit yang penting")], 2,
        l("When does packing light help most?", "Kapan membawa sedikit barang paling menolong?"), l("It chooses while it learns. With hundreds of useless columns that saves the model.", "Ia memilih sambil belajar. Dengan ratusan kolom tak berguna, itu menyelamatkan model.")),
    ],
    remember: [
      l("Every column pays the same price.", "Tiap kolom membayar harga yang sama."),
      l("Columns that earn less than the price go to zero.", "Kolom yang nilainya di bawah harga menjadi nol."),
      l("Find the price that works best on hidden rows.", "Cari harga yang paling baik di baris tersembunyi."),
    ],
  },

  "elastic-net": {
    question: l("Two friends say the same thing. Which one do you keep?", "Dua teman mengatakan hal yang sama. Yang mana yang kamu dengar?"),
    story: [
      l("Remember Ana and Budi, who guess the sweets in a jar? They sit together and whisper, so their guesses are nearly equal.", "Ingat Ana dan Budi yang menebak isi stoples permen? Mereka duduk bersama dan berbisik, jadi tebakannya hampir sama."),
      l("Today Caca joins in. Caca does not look at the jar and just shouts a number.", "Hari ini Caca ikut. Caca tidak melihat stoplesnya dan asal menyebut angka."),
      l("You want to stop listening to Caca, but be fair to Ana and Budi. Can one rule do both?", "Kamu mau berhenti mendengarkan Caca, tapi tetap adil pada Ana dan Budi. Bisakah satu aturan melakukan keduanya?"),
    ],
    steps: [
      l("Three friends, eight jars. How much should you trust each of them? That is the [[weight]].", "Tiga teman, delapan stoples. Seberapa besar kamu percaya pada masing-masing? Itulah [[weight]]."),
      both((n) => `Ridge shares fairly: Ana ${n(ridge[0], 2)} and Budi ${n(ridge[1], 2)}. But it also keeps Caca at ${n(ridge[2], 2)}, who only guesses blindly.`, (n) => `Ridge membagi dengan adil: Ana ${n(ridge[0], 2)} dan Budi ${n(ridge[1], 2)}. Tapi Caca juga disimpan di ${n(ridge[2], 2)}, padahal cuma asal tebak.`),
      both((n) => `Lasso throws Caca out. Good. But it also throws out Budi and gives Ana ${n(lasso[0], 2)}. Two equal friends, and only one may stay.`, (n) => `Lasso mengeluarkan Caca. Bagus. Tapi Budi juga dikeluarkan dan Ana mendapat ${n(lasso[0], 2)}. Dua teman setara, dan hanya satu yang boleh tinggal.`),
      both((n) => `Try eight other jars. Now lasso picks Budi with ${n(next[1], 2)} and drops Ana. The choice hangs on tiny differences.`, (n) => `Coba delapan stoples lain. Sekarang lasso memilih Budi dengan ${n(next[1], 2)} dan membuang Ana. Pilihannya bergantung pada selisih kecil.`),
      both((n) => `Elastic net mixes both rules. Caca is out, and the pair stays together: Ana ${n(net[0], 2)}, Budi ${n(net[1], 2)}.`, (n) => `Elastic net mencampur kedua aturan. Caca keluar, dan pasangannya tetap bersama: Ana ${n(net[0], 2)}, Budi ${n(net[1], 2)}.`),
    ],
    mission: {
      text: l("Raise the [[penalty]] until at least 6 of the 10 bars are gone. Do the ones that stay still have company?", "Naikkan [[penalty]] sampai paling sedikit 6 dari 10 batang hilang. Apakah yang tersisa masih punya teman?"),
      goal: { min: { zeros: 6 } },
      found: l("Several bars share the work instead of one bar doing it all. Move the mix towards lasso to see the difference.", "Beberapa batang berbagi tugas, bukan satu batang yang mengerjakan semuanya. Geser campurannya ke arah lasso untuk melihat bedanya."),
    },
    check: [
      q(l("What does lasso do with two nearly equal columns?", "Apa yang dilakukan lasso pada dua kolom yang hampir sama?"), [l("Keeps one and drops the other", "Menyimpan satu dan membuang yang lain"), l("Shares fairly", "Membagi dengan adil"), l("Drops both", "Membuang keduanya")], 0,
        l("What happened to Budi, and then to Ana?", "Apa yang terjadi pada Budi, lalu pada Ana?"), l("And with other rows it may keep the other one. So do not read too much into its choice.", "Dan dengan baris lain mungkin yang satunya yang disimpan. Jadi jangan terlalu percaya pada pilihannya.")),
      q(l("What does elastic net take from lasso?", "Apa yang diambil elastic net dari lasso?"), [l("Its name", "Namanya"), l("Its slow speed", "Kelambatannya"), l("Useless columns can go to zero", "Kolom tak berguna bisa menjadi nol")], 2,
        l("Who was thrown out in the last picture?", "Siapa yang dikeluarkan di gambar terakhir?"), l("From ridge it takes the fair sharing. The mix setting says how much of each.", "Dari ridge ia mengambil pembagian yang adil. Setelan campuran menentukan porsinya.")),
      q(l("You have height in cm and height in inches. Which rule keeps both?", "Kamu punya tinggi dalam cm dan tinggi dalam inci. Aturan mana yang menyimpan keduanya?"), [l("Pure lasso", "Lasso murni"), l("Elastic net", "Elastic net"), l("None", "Tidak ada")], 1,
        l("They whisper to each other, like Ana and Budi.", "Mereka saling berbisik, seperti Ana dan Budi."), l("Similar columns are kept or dropped as a group.", "Kolom yang mirip disimpan atau dibuang sebagai kelompok.")),
    ],
    remember: [
      l("Lasso chooses, ridge shares, elastic net does both.", "Lasso memilih, ridge membagi, elastic net melakukan keduanya."),
      l("Columns that say the same stay together.", "Kolom yang mengatakan hal sama tetap bersama."),
      l("The mix is one more setting to try.", "Campurannya adalah satu setelan lagi untuk dicoba."),
    ],
  },

  svm: {
    question: l("Where would you build the widest road between two villages?", "Di mana kamu akan membangun jalan terlebar di antara dua desa?"),
    story: [
      l("Two villages want a road between them. It must be straight, and no house may be in the way.", "Dua desa ingin jalan di antara mereka. Jalannya harus lurus, dan tidak boleh ada rumah yang menghalangi."),
      l("There are many places for a narrow path. There is only one place for the widest road.", "Ada banyak tempat untuk jalan setapak. Hanya ada satu tempat untuk jalan terlebar."),
      l("And if somebody builds a new house tomorrow, a wide road leaves the most room.", "Dan kalau besok ada yang membangun rumah baru, jalan yang lebar memberi ruang paling banyak."),
    ],
    steps: [
      l("The circles are houses of one village, the crosses of the other. Each village is a [[class]].", "Lingkaran adalah rumah satu desa, silang rumah desa lain. Tiap desa adalah satu [[class]]."),
      l("These three paths all split the villages without a mistake. But some pass very close to a door.", "Ketiga jalan setapak ini memisahkan desa tanpa kesalahan. Tapi ada yang lewat sangat dekat pintu rumah."),
      l("This is the widest road that fits. Its middle line is the border: new houses on this side belong here, on that side there.", "Ini jalan terlebar yang muat. Garis tengahnya adalah batas: rumah baru di sisi ini masuk sini, di sisi sana masuk sana."),
      both(() => `Only ${widest.edge.length} houses touch the road. You could move all the others, and the road would not change.`, () => `Hanya ${widest.edge.length} rumah yang menyentuh jalan. Rumah lain boleh pindah, dan jalannya tidak berubah.`),
      l("What if one village lies around the other? Then no straight road fits. An SVM can bend its road, and draw a ring.", "Bagaimana kalau satu desa mengelilingi yang lain? Tidak ada jalan lurus yang muat. SVM bisa membengkokkan jalannya, dan menggambar cincin."),
    ],
    mission: {
      text: l("gamma says how short-sighted each house is. Push it all the way up, and compare its own rows with the [[hidden]].", "gamma menentukan seberapa rabun tiap rumah. Naikkan sampai ujung, dan bandingkan barisnya sendiri dengan [[hidden]]."),
      goal: { is: { gamma: 300 } },
      found: l("Every house now sees only itself, and gets its own little island. That is learning by heart again.", "Sekarang tiap rumah hanya melihat dirinya sendiri, dan mendapat pulau kecil sendiri. Itu menghafal lagi."),
    },
    check: [
      q(l("Why the widest road, and not just any?", "Kenapa jalan terlebar, bukan sembarang jalan?"), [l("It is cheaper", "Lebih murah"), l("New houses near the border still fall on the right side", "Rumah baru di dekat batas tetap jatuh di sisi yang benar"), l("It is shorter", "Lebih pendek")], 1,
        l("What if a new house stands a bit off its village?", "Bagaimana kalau rumah baru berdiri agak di luar desanya?"), l("Room on both sides means small differences do not change the answer.", "Ruang di kedua sisi berarti selisih kecil tidak mengubah jawabannya.")),
      q(l("Which houses decide where the road goes?", "Rumah mana yang menentukan letak jalannya?"), [l("All houses equally", "Semua rumah sama"), l("The oldest houses", "Rumah tertua"), l("The ones at the edge of the road", "Yang ada di tepi jalan")], 2,
        l("What happens if you move a house far behind?", "Apa yang terjadi kalau rumah yang jauh di belakang dipindah?"), l("They hold the road in place. Their name is support vectors.", "Merekalah yang menahan jalannya. Namanya support vector.")),
      q(l("One house stands in the middle of the other village. What should the road do?", "Satu rumah berdiri di tengah desa lain. Apa yang harus dilakukan jalannya?"), [l("Accept that one mistake and stay wide", "Terima satu kesalahan itu dan tetap lebar"), l("Bend around it at any price", "Melingkarinya dengan harga berapa pun"), l("Give up", "Menyerah")], 0,
        l("Is a single odd house worth a crazy border?", "Apakah satu rumah aneh sepadan dengan batas yang kacau?"), l("The setting C says how much such a mistake costs. A low C keeps the road calm.", "Setelan C menentukan harga kesalahan seperti itu. C yang rendah menjaga jalannya tetap tenang.")),
    ],
    remember: [
      l("Look for the border with the most room on both sides.", "Cari batas dengan ruang paling luas di kedua sisi."),
      l("Only the nearest rows decide where it lies.", "Hanya baris terdekat yang menentukan letaknya."),
      l("It can bend. Too much bending is learning by heart.", "Batasnya bisa menekuk. Terlalu banyak tekukan berarti menghafal."),
    ],
  },

  "lda-qda": {
    question: l("Something of 7.5 kg is behind the door. A cat or a dog?", "Ada sesuatu seberat 7,5 kg di balik pintu. Kucing atau anjing?"),
    story: [
      l("An animal doctor weighs every patient. Today the doctor sees only the number on the scale: 7.5 kg.", "Dokter hewan menimbang tiap pasien. Hari ini dokter hanya melihat angka di timbangan: 7,5 kg."),
      l("Cats are all about the same size. Dogs come in every size, from tiny to huge.", "Kucing ukurannya kurang lebih sama. Anjing ada segala ukuran, dari mungil sampai raksasa."),
      l("Does that difference matter for the guess? Very much.", "Apakah perbedaan itu penting untuk tebakannya? Sangat."),
    ],
    steps: [
      both(() => `${pets.cat.length} cats and ${pets.dog.length} dogs that were weighed before. The mark is the animal behind the door.`, () => `${pets.cat.length} kucing dan ${pets.dog.length} anjing yang pernah ditimbang. Tandanya adalah hewan di balik pintu.`),
      both((n) => `Describe each group with two numbers: a middle and a spread. Cats sit around ${n(usual.cat, 1)} kg, dogs around ${n(usual.dog, 1)} kg.`, (n) => `Gambarkan tiap kelompok dengan dua angka: nilai tengah dan sebaran. Kucing sekitar ${n(usual.cat, 1)} kg, anjing sekitar ${n(usual.dog, 1)} kg.`),
      both((n) => `LDA gives both groups the same spread. Two equal hills, so the border lies halfway, at ${n(petBorder(false), 1)} kg. It says: ${n(STRAY, 1)} kg is a cat.`, (n) => `LDA memberi kedua kelompok sebaran yang sama. Dua bukit sama lebar, jadi batasnya di tengah, di ${n(petBorder(false), 1)} kg. Katanya: ${n(STRAY, 1)} kg adalah kucing.`),
      both((n) => `QDA gives each group its own spread: ${n(own.cat, 1)} for cats, ${n(own.dog, 1)} for dogs. The cat hill is narrow and high, and the border moves to ${n(petBorder(true), 1)} kg.`, (n) => `QDA memberi tiap kelompok sebarannya sendiri: ${n(own.cat, 1)} untuk kucing, ${n(own.dog, 1)} untuk anjing. Bukit kucing sempit dan tinggi, dan batasnya pindah ke ${n(petBorder(true), 1)} kg.`),
      both((n) => `Now ${n(STRAY, 1)} kg is a dog. No cat here was ever that heavy, but small dogs are. For this [[class]] the own spread was the better idea.`, (n) => `Sekarang ${n(STRAY, 1)} kg adalah anjing. Tidak ada kucing di sini yang seberat itu, tapi anjing kecil ada. Untuk [[class]] ini, sebaran sendiri lebih tepat.`),
    ],
    mission: {
      text: l("Choose the pattern Rings, with one [[class]] around the other. Then pick the model that can handle it.", "Pilih pola Cincin, dengan satu [[class]] mengelilingi yang lain. Lalu pilih model yang sanggup."),
      goal: { shape: "rings", is: { own: 1 } },
      found: l("Both rings have the same middle, so LDA is lost. QDA sees that one is narrow and the other wide.", "Kedua cincin punya titik tengah yang sama, jadi LDA kebingungan. QDA melihat yang satu sempit dan yang lain lebar."),
    },
    check: [
      q(l("What does LDA assume that QDA does not?", "Apa anggapan LDA yang tidak dipakai QDA?"), [l("Both groups spread out equally", "Kedua kelompok menyebar sama lebar"), l("Cats are heavier than dogs", "Kucing lebih berat dari anjing"), l("There are only two animals", "Hewannya hanya dua")], 0,
        l("Compare the hills in the two pictures.", "Bandingkan bukit di kedua gambar."), l("With equal spread the border is a straight line. With own spreads it can curve.", "Dengan sebaran sama, batasnya garis lurus. Dengan sebaran sendiri, batasnya bisa melengkung.")),
      q(l("You only have three dogs. Is QDA a good idea?", "Kamu hanya punya tiga anjing. Apakah QDA ide bagus?"), [l("Yes, it is always better", "Ya, selalu lebih baik"), l("Risky, three dogs say little about the spread", "Berisiko, tiga anjing tidak banyak bercerita soal sebaran"), l("Yes, fewer dogs is easier", "Ya, lebih sedikit anjing lebih mudah")], 1,
        l("Could you tell from three dogs how different dogs are?", "Bisakah kamu tahu seberapa beragam anjing dari tiga ekor saja?"), l("LDA shares one spread, so it needs fewer rows. With many rows QDA can catch up.", "LDA memakai satu sebaran bersama, jadi butuh lebih sedikit baris. Dengan banyak baris QDA bisa menyusul.")),
      q(l("What do these models learn from the rows?", "Apa yang dipelajari model ini dari barisnya?"), [l("A list of questions", "Daftar pertanyaan"), l("All the rows by heart", "Semua baris di luar kepala"), l("A middle and a spread for each group", "Nilai tengah dan sebaran tiap kelompok")], 2,
        l("How did we describe the cats?", "Bagaimana kita menggambarkan kucing?"), l("That is very little, so they learn in an instant.", "Itu sangat sedikit, jadi mereka belajar dalam sekejap.")),
    ],
    remember: [
      l("Describe each group by its middle and its spread.", "Gambarkan tiap kelompok dengan nilai tengah dan sebarannya."),
      l("LDA shares one spread, QDA gives each group its own.", "LDA berbagi satu sebaran, QDA memberi tiap kelompok miliknya."),
      l("Few rows, take LDA. Many rows, try both.", "Baris sedikit, ambil LDA. Baris banyak, coba keduanya."),
    ],
  },

  gam: {
    question: l("How much water, and how much sun, does a plant want?", "Berapa banyak air, dan berapa banyak matahari, yang disukai tanaman?"),
    story: [
      l("Grandma has 25 plants. Each gets a different mix of water and sun.", "Nenek punya 25 tanaman. Masing-masing mendapat campuran air dan matahari yang berbeda."),
      l("More water helps, until the roots drown. So a straight line cannot tell the story.", "Lebih banyak air menolong, sampai akarnya tenggelam. Jadi garis lurus tidak bisa menceritakannya."),
      l("Grandma would like two simple drawings: one for water, one for sun.", "Nenek ingin dua gambar sederhana: satu untuk air, satu untuk matahari."),
    ],
    steps: [
      l("Every square is a plant, with the centimetres it grew. More water goes up, more sun goes right.", "Tiap kotak adalah satu tanaman, dengan pertumbuhannya dalam sentimeter. Makin ke atas makin banyak air, makin ke kanan makin banyak matahari."),
      both((n) => `Look at water only. Compared with the usual ${n(plantMean)} cm, little water costs ${n(-waterCurve[0])} cm, a medium amount adds ${n(waterCurve[2])}, and too much costs ${n(-waterCurve[4])}.`, (n) => `Lihat airnya saja. Dibanding biasanya ${n(plantMean)} cm, sedikit air mengurangi ${n(-waterCurve[0])} cm, jumlah sedang menambah ${n(waterCurve[2])}, dan terlalu banyak mengurangi ${n(-waterCurve[4])}.`),
      both((n) => `Now sun only. It has its own curve: from ${n(sunCurve[0])} in the shade up to +${n(sunCurve[4])} in full sun.`, (n) => `Sekarang mataharinya saja. Ia punya kurva sendiri: dari ${n(sunCurve[0])} di tempat teduh sampai +${n(sunCurve[4])} di bawah terik.`),
      both((n) => `To guess a plant, add up: usual ${n(plantMean, 1)}, water ${n(waterCurve[2], 1)}, sun ${n(sunCurve[3], 1)}. That makes ${n(plantGuess(2, 3), 1)}, and it really grew ${plants[2][3]} cm.`, (n) => `Untuk menebak satu tanaman, jumlahkan: biasanya ${n(plantMean, 1)}, air ${n(waterCurve[2], 1)}, matahari ${n(sunCurve[3], 1)}. Hasilnya ${n(plantGuess(2, 3), 1)}, dan aslinya tumbuh ${plants[2][3]} cm.`),
      both((n) => `One curve for each [[column]], and then add. All 25 guesses miss by ${n(plantMiss, 1)} cm on average, and Grandma can read the whole model from two drawings.`, (n) => `Satu kurva untuk tiap [[column]], lalu jumlahkan. Rata-rata ke-25 tebakan meleset ${n(plantMiss, 1)} cm, dan Nenek bisa membaca seluruh model dari dua gambar.`),
    ],
    mission: {
      text: l("The [[penalty]] here punishes sharp bends. Find the value with the smallest error on [[hidden]].", "[[penalty|Penalti]] di sini menghukum tekukan tajam. Cari nilai dengan kesalahan terkecil di [[hidden]]."),
      goal: { best: true },
      found: l("Too little and the curve trembles after each dot. Too much and it becomes a straight line. The best is in between.", "Terlalu kecil, kurvanya gemetar mengikuti tiap titik. Terlalu besar, menjadi garis lurus. Yang terbaik ada di tengah."),
    },
    check: [
      q(l("How does a GAM make a guess?", "Bagaimana GAM membuat tebakan?"), [l("It asks yes or no questions", "Bertanya ya atau tidak"), l("It reads one curve per column and adds them", "Membaca satu kurva per kolom lalu menjumlahkannya"), l("It copies the nearest plant", "Meniru tanaman terdekat")], 1,
        l("What did we do with usual, water and sun?", "Apa yang kita lakukan pada biasanya, air, dan matahari?"), l("That is why you can explain every guess with a small sum.", "Karena itu tiap tebakan bisa dijelaskan dengan penjumlahan kecil.")),
      q(l("A plant food works only in the sun. Can two separate curves show that?", "Sebuah pupuk hanya bekerja kalau ada matahari. Bisakah dua kurva terpisah menunjukkannya?"), [l("No, each curve looks at one column only", "Tidak, tiap kurva hanya melihat satu kolom"), l("Yes, always", "Ya, selalu"), l("Yes, if you draw them bigger", "Ya, kalau digambar lebih besar")], 0,
        l("Does the plant food curve know whether the sun shines?", "Apakah kurva pupuk tahu mataharinya bersinar?"), l("When two columns only work together, you must add a term for the pair, or use trees.", "Kalau dua kolom hanya bekerja bersama, kamu harus menambah kurva untuk pasangannya, atau memakai pohon.")),
      q(l("When is this model a good choice?", "Kapan model ini pilihan yang bagus?"), [l("For photos", "Untuk foto"), l("When nobody wants to know why", "Kalau tidak ada yang mau tahu alasannya"), l("When people must understand the reasons", "Kalau orang harus memahami alasannya")], 2,
        l("What did Grandma want?", "Apa yang diinginkan Nenek?"), l("Doctors and banks like it for this. Each curve can be checked by a person.", "Dokter dan bank menyukainya karena ini. Tiap kurva bisa diperiksa manusia.")),
    ],
    remember: [
      l("One smooth curve per column, added together.", "Satu kurva halus per kolom, lalu dijumlahkan."),
      l("You can read the whole model with your eyes.", "Seluruh modelnya bisa dibaca dengan mata."),
      l("It misses effects that need two columns together.", "Ia melewatkan efek yang butuh dua kolom sekaligus."),
    ],
  },

  pca: {
    question: l("From which side does a thing cast its longest shadow?", "Dari sisi mana sebuah benda membuat bayangan terpanjang?"),
    story: [
      l("Hold a pencil in front of a lamp. Pointed at the lamp, its shadow is a dot. Turned sideways, it is a long line.", "Pegang pensil di depan lampu. Kalau menghadap lampu, bayangannya cuma titik. Kalau dimiringkan, jadi garis panjang."),
      l("The long shadow tells you much more about the pencil.", "Bayangan panjang jauh lebih banyak bercerita tentang pensilnya."),
      l("Data has a best side too. If you find it, one number can do the work of two.", "Data juga punya sisi terbaik. Kalau ketemu, satu angka bisa menggantikan dua."),
    ],
    steps: [
      both(() => `${kids.length} children. To the right is their height, up is how wide their arms reach. Both [[column|columns]] say nearly the same: tall children have long arms.`, () => `${kids.length} anak. Ke kanan adalah tinggi badan, ke atas adalah rentang tangan. Kedua [[column]] hampir sama artinya: anak tinggi bertangan panjang.`),
      both((n) => `Let every dot cast a shadow on this line. The shadows bunch up. Only ${n(shadow(2.36) * 100)}% of the differences between the children is left.`, (n) => `Biarkan tiap titik membuat bayangan di garis ini. Bayangannya bertumpuk. Hanya ${n(shadow(2.36) * 100)}% dari perbedaan antar anak yang tersisa.`),
      both((n) => `Turn the line until the shadows spread as wide as possible. Now ${n(shadow(longest) * 100)}% is left. This is the first direction of PCA.`, (n) => `Putar garisnya sampai bayangannya menyebar selebar mungkin. Sekarang ${n(shadow(longest) * 100)}% tersisa. Inilah arah pertama PCA.`),
      l("Keep only the place on that line: one number per child instead of two. You could call it size.", "Simpan hanya tempat di garis itu: satu angka per anak, bukan dua. Bisa kamu sebut ukuran badan."),
      l("From the one number you can go back. The rebuilt dots lie on the line, and almost nothing is lost.", "Dari satu angka itu kamu bisa kembali. Titik yang dibangun ulang ada di garis, dan hampir tidak ada yang hilang."),
    ],
    mission: {
      text: l("Each picture has 64 numbers. How few do you need before you can read all four digits? Bring the error down to 0.11, then judge the [[part|building blocks]].", "Tiap gambar punya 64 angka. Berapa sedikit yang kamu butuhkan sampai keempat digit terbaca? Turunkan kesalahannya ke 0,11, lalu nilai [[part]]."),
      goal: { max: { error: 0.11 } },
      found: l("16 numbers instead of 64, and you can read them. The other 48 mostly held small wobbles of the pen.", "16 angka, bukan 64, dan digitnya terbaca. 48 lainnya kebanyakan berisi goyangan kecil pena."),
    },
    check: [
      q(l("What does PCA look for first?", "Apa yang pertama dicari PCA?"), [l("The direction in which the rows differ most", "Arah yang paling membedakan baris"), l("The column with the nicest name", "Kolom dengan nama terbagus"), l("The middle row", "Baris di tengah")], 0,
        l("Which shadow did we want?", "Bayangan mana yang kita mau?"), l("Where rows differ, there is something to tell. Where they are all equal, there is nothing.", "Di mana baris berbeda, ada yang bisa diceritakan. Di mana semuanya sama, tidak ada.")),
      q(l("When does squeezing two columns into one lose almost nothing?", "Kapan memeras dua kolom menjadi satu hampir tidak kehilangan apa-apa?"), [l("When they have nothing in common", "Kalau tidak ada kesamaannya"), l("When they are very short", "Kalau sangat pendek"), l("When they say nearly the same thing", "Kalau artinya hampir sama")], 2,
        l("Height and arm span, or height and birthday?", "Tinggi dan rentang tangan, atau tinggi dan tanggal lahir?"), l("Then the dots lie close to one line already, and the line is all you need.", "Titik-titiknya memang sudah dekat satu garis, dan garis itu saja sudah cukup.")),
      q(l("One column is in millimetres, the other in kilometres. What do you do first?", "Satu kolom dalam milimeter, yang lain dalam kilometer. Apa yang dilakukan dulu?"), [l("Nothing", "Tidak ada"), l("Put them on one scale", "Samakan skalanya"), l("Delete the kilometres", "Hapus kilometernya")], 1,
        l("Which column would have the longer shadow, just because of its unit?", "Kolom mana yang bayangannya lebih panjang, cuma karena satuannya?"), l("Otherwise the column with the biggest numbers wins, as in the lesson on scaling.", "Kalau tidak, kolom dengan angka terbesar yang menang, seperti di pelajaran penskalaan.")),
    ],
    remember: [
      l("Turn the data until its shadow is longest.", "Putar datanya sampai bayangannya paling panjang."),
      l("Columns that say the same melt into one.", "Kolom yang artinya sama melebur menjadi satu."),
      l("Put columns on one scale first.", "Samakan skala kolomnya dulu."),
    ],
  },

  svd: {
    question: l("How do you remember a big table with only a few numbers?", "Bagaimana mengingat tabel besar dengan sedikit angka saja?"),
    story: [
      l("Four friends rate five snacks, from 0 to 10. That makes a table of 20 numbers.", "Empat teman menilai lima camilan, dari 0 sampai 10. Jadinya tabel 20 angka."),
      l("But the table has a secret. Two of them love everything sweet, and one loves everything salty.", "Tapi tabelnya punya rahasia. Dua di antaranya suka semua yang manis, dan satu suka semua yang asin."),
      l("If you know that secret, you hardly need the table.", "Kalau kamu tahu rahasianya, kamu hampir tidak butuh tabelnya."),
    ],
    steps: [
      l("The table. Darker means they like it more. Can you see the pattern already?", "Ini tabelnya. Makin gelap berarti makin suka. Sudah kelihatan polanya?"),
      both((n) => `First pair of lists: how hungry each friend is, and how popular each snack is. Multiply the two, and you get a rough table. It misses by ${n(tableMiss(1), 1)} points.`, (n) => `Pasangan daftar pertama: seberapa lapar tiap teman, dan seberapa populer tiap camilan. Kalikan keduanya, dan jadilah tabel kasar. Melesetnya ${n(tableMiss(1), 1)} poin.`),
      l("Second pair of lists: sweet or salty. Donut and candy get a plus, chips and nuts a minus. The friends get a sign too. This is a [[part]].", "Pasangan daftar kedua: manis atau asin. Donat dan permen mendapat plus, keripik dan kacang minus. Teman-temannya juga mendapat tanda. Ini adalah [[part]]."),
      both((n) => `Add both tables. Now the miss is only ${n(tableMiss(2), 1)} points. Two simple ideas explain almost everything.`, (n) => `Jumlahkan kedua tabel. Sekarang melesetnya hanya ${n(tableMiss(2), 1)} poin. Dua ide sederhana menjelaskan hampir semuanya.`),
      l("Here that saves little. But 1,000 friends and 1,000 snacks make a million numbers. Two pairs of lists are only 4,000.", "Di sini hematnya sedikit. Tapi 1.000 teman dan 1.000 camilan berarti sejuta angka. Dua pasang daftar hanya 4.000."),
    ],
    mission: {
      text: l("Keep only 1 number per picture. Look at what the four rebuilt digits have in common. That is the first [[part]].", "Simpan hanya 1 angka per gambar. Lihat apa kesamaan keempat digit yang dibangun ulang. Itulah [[part]] pertama."),
      goal: { is: { kept: 1 } },
      found: l("All four show the same picture, only darker or lighter. One pair of lists can say how much, but not what.", "Keempatnya menampilkan gambar yang sama, hanya lebih gelap atau lebih terang. Satu pasang daftar bisa bilang seberapa banyak, tapi bukan apa."),
    },
    check: [
      q(l("How do you get one square of the table back from a pair of lists?", "Bagaimana mendapatkan satu kotak tabel dari sepasang daftar?"), [l("Multiply the friend's number by the snack's number", "Kalikan angka temannya dengan angka camilannya"), l("Take the bigger one", "Ambil yang lebih besar"), l("Guess", "Tebak")], 0,
        l("Hungry friend, popular snack: what rating?", "Teman lapar, camilan populer: nilainya berapa?"), l("With more pairs, do that for each pair and add the results.", "Kalau pasangannya lebih banyak, lakukan untuk tiap pasang lalu jumlahkan.")),
      q(l("What did the second pair stand for?", "Apa arti pasangan kedua?"), [l("The price", "Harga"), l("The alphabet", "Abjad"), l("Sweet against salty", "Manis lawan asin")], 2,
        l("Which snacks had a plus, which a minus?", "Camilan mana yang plus, mana yang minus?"), l("Nobody told the computer. It found this difference by itself, and we gave it a name.", "Tidak ada yang memberi tahu komputer. Ia menemukan perbedaan ini sendiri, dan kita yang memberi nama.")),
      q(l("Where is this trick useful?", "Di mana trik ini berguna?"), [l("For tables with three numbers", "Untuk tabel berisi tiga angka"), l("For huge tables, such as texts and words", "Untuk tabel raksasa, misalnya teks dan kata"), l("Only for snacks", "Hanya untuk camilan")], 1,
        l("Think of 1,000 times 1,000.", "Ingat 1.000 kali 1.000."), l("The larger the table and the simpler its patterns, the more you save.", "Makin besar tabelnya dan makin sederhana polanya, makin banyak yang dihemat.")),
    ],
    remember: [
      l("A big table can be a few pairs of short lists.", "Tabel besar bisa menjadi beberapa pasang daftar pendek."),
      l("The first pair catches the most, the next ones less.", "Pasangan pertama menangkap paling banyak, berikutnya makin sedikit."),
      l("What is left out is mostly noise.", "Yang ditinggalkan kebanyakan noise."),
    ],
  },

  nmf: {
    question: l("Which jugs did the juice bar use for all its smoothies?", "Teko apa saja yang dipakai kedai jus untuk semua smoothie-nya?"),
    story: [
      l("A juice bar sells five smoothies, from yellow to green. You look closely at what is in each glass.", "Kedai jus menjual lima smoothie, dari kuning sampai hijau. Kamu mengamati isi tiap gelas."),
      l("You suspect that nobody mixes five recipes. Behind the counter there are probably just two big jugs.", "Kamu curiga tidak ada yang meracik lima resep. Di balik meja mungkin hanya ada dua teko besar."),
      l("Can you find out what is in the jugs, just from the glasses?", "Bisakah kamu menebak isi tekonya, hanya dari gelas-gelasnya?"),
    ],
    steps: [
      l("Five glasses. Each has some spoons of banana, mango, spinach and cucumber.", "Lima gelas. Masing-masing berisi beberapa sendok pisang, mangga, bayam, dan timun."),
      both((n) => `The computer finds two jugs. One has about ${n(jugs.mix[0][0])} spoons of banana and ${n(jugs.mix[0][1])} of mango. The other has ${n(jugs.mix[1][2])} of spinach and ${n(jugs.mix[1][3])} of cucumber.`, (n) => `Komputer menemukan dua teko. Satu berisi sekitar ${n(jugs.mix[0][0])} sendok pisang dan ${n(jugs.mix[0][1])} mangga. Yang lain ${n(jugs.mix[1][2])} bayam dan ${n(jugs.mix[1][3])} timun.`),
      both((n) => `Every glass is a bit of each jug. The middle glass is ${n(jugs.share[2][0] * 100)}% of the yellow jug and ${n(jugs.share[2][1] * 100)}% of the green one.`, (n) => `Tiap gelas adalah sedikit dari masing-masing teko. Gelas tengah berisi ${n(jugs.share[2][0] * 100)}% teko kuning dan ${n(jugs.share[2][1] * 100)}% teko hijau.`),
      l("One rule makes this work: you can only pour in. Nobody can take spinach out of a glass again. So no minus numbers.", "Satu aturan membuat ini berhasil: kamu hanya bisa menuang. Tidak ada yang bisa mengambil bayam dari gelas lagi. Jadi tidak ada angka minus."),
      l("Because of that rule, each jug is a real thing you can name: a fruit jug and a vegetable jug. That is a [[part]] you can understand.", "Berkat aturan itu, tiap teko adalah hal nyata yang bisa diberi nama: teko buah dan teko sayur. Itulah [[part]] yang bisa dipahami."),
    ],
    mission: {
      text: l("Keep 32 numbers per picture. Then look at the eight small [[part|building blocks]]: is there any teal, the colour for taking ink away?", "Simpan 32 angka per gambar. Lalu lihat delapan [[part]] kecil: adakah warna toska, warna untuk menghapus tinta?"),
      goal: { is: { kept: 32 } },
      found: l("No teal at all. Each block is a stroke of a pen, and a digit is made by putting strokes together.", "Tidak ada toska sama sekali. Tiap bagian adalah goresan pena, dan sebuah digit dibuat dengan menggabungkan goresan."),
    },
    check: [
      q(l("What is the one rule of NMF?", "Apa satu-satunya aturan NMF?"), [l("Use as many jugs as possible", "Pakai teko sebanyak mungkin"), l("Only add, never take away", "Hanya menambah, tidak pernah mengurangi"), l("Yellow before green", "Kuning sebelum hijau")], 1,
        l("Can you get spinach out of a smoothie?", "Bisakah bayam dikeluarkan dari smoothie?"), l("The N stands for non-negative: no number below zero.", "N berarti non-negative: tidak ada angka di bawah nol.")),
      q(l("Why are its parts easier to name than those of PCA?", "Kenapa bagiannya lebih mudah diberi nama daripada bagian PCA?"), [l("They are real pieces, without plus and minus mixed", "Karena potongannya nyata, tanpa campuran plus dan minus"), l("They are bigger", "Karena lebih besar"), l("They come with labels", "Karena sudah ada labelnya")], 0,
        l("What would minus three spoons of mango look like?", "Seperti apa minus tiga sendok mangga?"), l("Parts that can cancel each other out are hard to imagine. Parts that only add up are not.", "Bagian yang saling menghapus sulit dibayangkan. Bagian yang hanya dijumlahkan tidak.")),
      q(l("Your table has temperatures below zero. Can you use NMF as it is?", "Tabelmu berisi suhu di bawah nol. Bisakah langsung memakai NMF?"), [l("Yes", "Ya"), l("Only in summer", "Hanya di musim panas"), l("No, it needs numbers from zero up", "Tidak, ia butuh angka mulai dari nol")], 2,
        l("Can you add up only positive things and get minus five?", "Bisakah menjumlahkan hal positif saja dan mendapat minus lima?"), l("Counts, prices and ink are fine. Numbers below zero are not.", "Jumlah, harga, dan tinta boleh. Angka di bawah nol tidak.")),
    ],
    remember: [
      l("Everything is a sum of a few simple parts.", "Semuanya adalah jumlah dari beberapa bagian sederhana."),
      l("Only adding makes the parts easy to name.", "Karena hanya menambah, bagiannya mudah diberi nama."),
      l("It needs numbers that are never below zero.", "Ia butuh angka yang tidak pernah di bawah nol."),
    ],
  },

  autoencoder: {
    question: l("Can a friend redraw your picture from just two numbers?", "Bisakah temanmu menggambar ulang gambarmu dari dua angka saja?"),
    story: [
      l("Dina draws a house. Raka sits in the next room with an empty sheet and cannot see it.", "Dina menggambar rumah. Raka duduk di ruang sebelah dengan kertas kosong dan tidak bisa melihatnya."),
      l("Dina may pass only two numbers through the door. From these, Raka must draw the same house.", "Dina hanya boleh memberikan dua angka lewat pintu. Dari situ, Raka harus menggambar rumah yang sama."),
      l("It goes badly at first. After many houses it goes surprisingly well.", "Awalnya kacau. Setelah banyak rumah, hasilnya mengejutkan."),
    ],
    steps: [
      l("Dina's drawing has hundreds of dots of ink. Too many to pass on one by one.", "Gambar Dina punya ratusan titik tinta. Terlalu banyak untuk disampaikan satu per satu."),
      l("Two numbers go through the door. Dina and Raka were never told what they should mean. They have to agree on a [[code]] by practice.", "Dua angka lewat pintu. Dina dan Raka tidak pernah diberi tahu artinya. Mereka harus menyepakati [[code]] lewat latihan."),
      l("After many houses they found a good one. The first number is how wide, the second how high the roof is. Everything else is the same in all houses.", "Setelah banyak rumah, mereka menemukan yang bagus. Angka pertama seberapa lebar, angka kedua setinggi apa atapnya. Selebihnya sama di semua rumah."),
      l("Another house, two other numbers. Raka draws it nearly right. The narrow door forced them to find what really matters.", "Rumah lain, dua angka lain. Raka menggambarnya hampir tepat. Pintu yang sempit memaksa mereka menemukan yang benar-benar penting."),
      l("Now Dina draws a fish. Raka draws a house again, because the code knows only houses. A bad copy is a sign: this one is strange.", "Sekarang Dina menggambar ikan. Raka menggambar rumah lagi, karena kodenya hanya kenal rumah. Salinan yang buruk adalah tanda: yang ini aneh."),
    ],
    mission: {
      text: l("Make the door very narrow: only 2 numbers for each picture. Can you still guess the digits from that [[code]]?", "Buat pintunya sangat sempit: hanya 2 angka untuk tiap gambar. Masih bisakah kamu menebak digitnya dari [[code]] itu?"),
      goal: { is: { kept: 2 } },
      found: l("Blurry, but far better than you would expect. With 2 numbers it beats PCA, because its code may bend.", "Buram, tapi jauh lebih baik dari dugaan. Dengan 2 angka ia mengalahkan PCA, karena kodenya boleh melengkung."),
    },
    check: [
      q(l("Why must the door be narrow?", "Kenapa pintunya harus sempit?"), [l("To save paper", "Untuk menghemat kertas"), l("So they have to find what really matters", "Supaya mereka harus menemukan yang penting"), l("Because numbers are heavy", "Karena angka itu berat")], 1,
        l("What if Dina could pass the whole drawing?", "Bagaimana kalau Dina boleh menyerahkan seluruh gambarnya?"), l("With a wide door they would simply copy and learn nothing.", "Dengan pintu lebar mereka cuma menyalin dan tidak belajar apa-apa.")),
      q(l("The network has only seen photos of good screws. One photo comes back badly drawn. What does it mean?", "Jaringannya hanya pernah melihat foto sekrup bagus. Satu foto kembali dengan gambar yang buruk. Apa artinya?"), [l("The screw is probably odd, look at it", "Sekrupnya mungkin aneh, periksa"), l("The screw is perfect", "Sekrupnya sempurna"), l("Nothing", "Tidak ada artinya")], 0,
        l("What happened to the fish?", "Apa yang terjadi pada ikannya?"), l("It has only learned good ones. What it cannot redraw is unlike anything it knows.", "Ia hanya belajar yang bagus. Yang tidak bisa digambar ulang berbeda dari semua yang dikenalnya.")),
      q(l("Who tells the network what the two numbers mean?", "Siapa yang memberi tahu jaringan arti kedua angkanya?"), [l("A teacher", "Seorang guru"), l("The user", "Penggunanya"), l("Nobody, it finds out by copying", "Tidak ada, ia menemukannya sambil menyalin")], 2,
        l("Did anybody explain the code to Raka?", "Apakah ada yang menjelaskan kodenya kepada Raka?"), l("The picture is its own right answer, so no labels are needed.", "Gambarnya sendiri adalah jawaban yang benar, jadi tidak butuh label.")),
    ],
    remember: [
      l("Squeeze a picture into a few numbers, then draw it again.", "Peras gambar menjadi beberapa angka, lalu gambar lagi."),
      l("The narrow door makes it learn what matters.", "Pintu sempit membuatnya belajar yang penting."),
      l("What it copies badly is probably strange.", "Yang disalinnya dengan buruk mungkin aneh."),
    ],
  },
};
