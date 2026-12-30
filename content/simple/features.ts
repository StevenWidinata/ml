import { against, aside, average, badEggs, beliefs, blanks, EGGS, exam, EXTRA, filled, forms, fruits, luckyChance, MATCHES, middle, middleMinutes, newStall, numbered, oldStall, perfect, practised, rating, rightShare, runners, spreads, STREET, stuckIn, truth, typed, usual, withoutYou, wronglyAside } from "@/lib/sim/see-features";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const [dina, raka] = runners, twins = exam.filter((c) => c.twin), fresh = exam.filter((c) => !c.twin), next = perfect.reduce((s, b) => s + b.next, 0);

export const featuresSimple: Record<string, Simple> = {
  "missing-values": {
    question: l("What does an empty box on a form tell you?", "Apa arti kotak kosong di sebuah formulir?"),
    story: [
      l("Before the school concert, the music teacher hands out a form. How many minutes did you practise this week?", "Sebelum konser sekolah, guru musik membagikan formulir. Berapa menit kamu latihan minggu ini?"),
      both(() => `${forms.length} children hand it in. ${blanks.length} of them left the box empty.`, () => `${forms.length} anak mengumpulkannya. ${blanks.length} di antaranya membiarkan kotaknya kosong.`),
      l("The teacher wants to know who might get stuck on stage. What should happen with the empty boxes?", "Guru ingin tahu siapa yang mungkin macet di panggung. Kotak kosong itu harus diapakan?"),
    ],
    steps: [
      both(() => `These are the forms. ${filled.length} have a number and ${blanks.length} are blank.`, () => `Ini formulirnya. ${filled.length} berisi angka dan ${blanks.length} kosong.`),
      both(() => `Throw the blank ones away? Then ${blanks.length} children vanish, and you know nothing about them.`, () => `Buang yang kosong? Maka ${blanks.length} anak hilang, dan kamu tidak tahu apa-apa tentang mereka.`),
      both(() => `Better: write in the middle value, ${middleMinutes} minutes. Half of the others practised less, half more. Every [[row]] stays.`, () => `Lebih baik: isi dengan nilai tengah, ${middleMinutes} menit. Separuh yang lain latihan lebih sedikit, separuh lebih banyak. Semua [[row]] tetap ada.`),
      both(() => `Now look who got stuck at the concert: ${stuckIn(blanks)} of the ${blanks.length} blanks, but only ${stuckIn(filled)} of the ${filled.length} others. The blank was not an accident.`, () => `Sekarang lihat siapa yang macet di konser: ${stuckIn(blanks)} dari ${blanks.length} yang kosong, tapi hanya ${stuckIn(filled)} dari ${filled.length} lainnya. Kosongnya bukan kebetulan.`),
      l("So fill in the middle value, and add a new [[column]]: was it blank, yes or no? Now the model can use the gap itself.", "Jadi isi dengan nilai tengah, dan tambahkan [[column]] baru: apakah tadinya kosong, ya atau tidak? Sekarang model bisa memakai kekosongannya."),
    ],
    mission: {
      text: l("Some customers left their income empty. Find the way of filling it in that also keeps the news that it was empty. Watch the [[score]].", "Beberapa pelanggan mengosongkan penghasilannya. Cari cara mengisi yang juga menyimpan kabar bahwa tadinya kosong. Perhatikan [[score]]-nya."),
      goal: { is: { fill: "mark" } },
      found: l("The score jumps, because here people who later fail to pay leave the box empty more often.", "Skornya melonjak, karena di sini orang yang nanti gagal bayar lebih sering mengosongkan kotaknya."),
    },
    check: [
      q(l("Why did we add the column with yes or no?", "Kenapa kita menambah kolom ya atau tidak?"), [l("Because the gap itself was a clue", "Karena kekosongannya sendiri adalah petunjuk"), l("To make the table prettier", "Supaya tabelnya lebih bagus"), l("Because models need two columns", "Karena model butuh dua kolom")], 0,
        l("Who got stuck at the concert?", "Siapa yang macet di konser?"), l("With only the middle value filled in, the blank children look perfectly ordinary. The clue would be lost.", "Kalau hanya diisi nilai tengah, anak yang kosong terlihat biasa saja. Petunjuknya hilang.")),
      q(l("A sensor sometimes loses its signal, purely by chance. Does the gap tell you much?", "Sebuah sensor kadang kehilangan sinyal, murni kebetulan. Apakah kekosongannya memberi banyak informasi?"), [l("Yes, always", "Ya, selalu"), l("No, then filling in the middle is enough", "Tidak, mengisi nilai tengah sudah cukup"), l("Yes, throw the rows away", "Ya, buang barisnya")], 1,
        l("Is there a reason behind this gap?", "Apakah ada alasan di balik kekosongan ini?"), l("A gap is only a clue if it happens more often for one group than for another.", "Kekosongan hanya menjadi petunjuk kalau lebih sering terjadi di satu kelompok daripada yang lain.")),
      q(l("From which rows do you calculate the middle value?", "Dari baris mana kamu menghitung nilai tengahnya?"), [l("From all rows, the exam too", "Dari semua baris, termasuk ujian"), l("Only from the exam rows", "Hanya dari baris ujian"), l("Only from the rows used for learning", "Hanya dari baris yang dipakai belajar")], 2,
        l("Remember the leak: may you look at the exam?", "Ingat kebocoran: bolehkah melihat ujiannya?"), l("Every number you calculate is something learned. It has to come from the learning rows.", "Setiap angka yang kamu hitung adalah hasil belajar. Jadi harus berasal dari baris belajar.")),
    ],
    remember: [
      l("Ask why a box is empty before you fill it.", "Tanyakan kenapa sebuah kotak kosong sebelum mengisinya."),
      l("Fill in the middle value, so no row is lost.", "Isi dengan nilai tengah, supaya tidak ada baris yang hilang."),
      l("Add a yes or no column that remembers the gap.", "Tambah kolom ya atau tidak yang mengingat kekosongannya."),
    ],
  },

  outliers: {
    question: l("Is there really a child of 13 metres in your class?", "Benarkah ada anak setinggi 13 meter di kelasmu?"),
    story: [
      l("The class measures everybody and types the heights into a list.", "Satu kelas mengukur semua anak dan mengetik tingginya ke daftar."),
      l("One finger slips on the keyboard, and one child gets an extra zero.", "Satu jari terpeleset di papan ketik, dan satu anak mendapat tambahan nol."),
      l("One wrong cell out of nine. How much harm can that do?", "Satu sel salah dari sembilan. Seberapa besar kerusakannya?"),
    ],
    steps: [
      both((n) => `Nine heights in a row. Eight sit close together, and one is ${n(Math.max(...typed) / 100, 1)} metres tall.`, (n) => `Sembilan tinggi badan berjajar. Delapan berdekatan, dan satu setinggi ${n(Math.max(...typed) / 100, 1)} meter.`),
      both((n) => `Take the average: ${n(average(typed))} cm. That is taller than any child here, and taller than a door. One wrong cell pulled it away.`, (n) => `Ambil rata-ratanya: ${n(average(typed))} cm. Itu lebih tinggi dari semua anak di sini, dan lebih tinggi dari pintu. Satu sel salah menariknya jauh.`),
      both((n) => `Now stand in line and ask the one in the middle: ${n(middle(typed))} cm. Without the mistake it would be ${n(middle(truth))}. The middle hardly moves.`, (n) => `Sekarang berbaris dan tanya yang di tengah: ${n(middle(typed))} cm. Tanpa kesalahan nilainya ${n(middle(truth))}. Nilai tengah hampir tidak bergerak.`),
      both(() => `Better still: find out why. An extra zero explains it, so ${Math.max(...typed)} becomes ${Math.max(...typed) / 10}. The [[row]] is whole again.`, () => `Lebih baik lagi: cari tahu sebabnya. Kelebihan satu nol menjelaskannya, jadi ${Math.max(...typed)} menjadi ${Math.max(...typed) / 10}. [[row|Barisnya]] utuh lagi.`),
      l("But not everything strange is wrong. The teacher is 182 cm, and that is simply true. Real surprises stay in.", "Tapi tidak semua yang aneh itu salah. Gurunya 182 cm, dan itu memang benar. Kejutan yang nyata tetap disimpan."),
    ],
    mission: {
      text: l("A few houses got one zero too many. The dashed line is the truth. Choose the cure that repairs the cells and keeps every [[row]].", "Beberapa rumah kelebihan satu nol. Garis putus-putus adalah kenyataan. Pilih obat yang memperbaiki selnya dan menyimpan setiap [[row]]."),
      goal: { is: { cure: "repaired" }, min: { wrong: 1 } },
      found: l("The learned line lies on the truth again. You could only do this because you knew why the cells were wrong.", "Garis hasil belajar kembali tepat di kenyataan. Kamu hanya bisa begini karena tahu kenapa selnya salah."),
    },
    check: [
      q(l("Why does the average jump so far?", "Kenapa rata-ratanya melompat jauh?"), [l("It counts how far away each number is", "Karena menghitung seberapa jauh tiap angka"), l("There are too few children", "Anaknya terlalu sedikit"), l("Averages are always wrong", "Rata-rata selalu salah")], 0,
        l("Share 1,350 cm between nine people. How much does each get?", "Bagi 1.350 cm untuk sembilan orang. Masing-masing dapat berapa?"), l("One huge number is shared out over everybody. The middle only asks who stands where.", "Satu angka raksasa dibagi rata ke semuanya. Nilai tengah hanya bertanya siapa berdiri di mana.")),
      q(l("A shop sold 5 times as much on one day. It was a holiday. What do you do?", "Sebuah toko menjual 5 kali lebih banyak pada satu hari. Hari itu hari libur. Apa yang kamu lakukan?"), [l("Delete the day", "Hapus harinya"), l("Divide it by five", "Bagi lima"), l("Keep it, and add a holiday column", "Simpan, dan tambah kolom hari libur")], 2,
        l("Did it really happen?", "Apakah itu benar-benar terjadi?"), l("It is true and it will happen again. A column that explains it is worth more than a tidy chart.", "Itu benar dan akan terjadi lagi. Kolom yang menjelaskannya lebih berharga daripada grafik yang rapi.")),
      q(l("What is the first thing to do with a strange number?", "Apa yang pertama dilakukan pada angka yang aneh?"), [l("Delete it", "Hapus"), l("Ask how it got there", "Tanya bagaimana bisa ada di situ"), l("Hide it from the model", "Sembunyikan dari model")], 1,
        l("What did we know about the 1,350?", "Apa yang kita tahu tentang 1.350?"), l("A typing error can be repaired. A real surprise should stay.", "Salah ketik bisa diperbaiki. Kejutan yang nyata sebaiknya tetap ada.")),
    ],
    remember: [
      l("One wild number can drag the average far away.", "Satu angka liar bisa menarik rata-rata sangat jauh."),
      l("The middle value hardly notices it.", "Nilai tengah hampir tidak merasakannya."),
      l("Find the reason first. Then repair it or keep it.", "Cari alasannya dulu. Lalu perbaiki atau simpan."),
    ],
  },

  duplicates: {
    question: l("What if the exam has cards you already practised?", "Bagaimana kalau ujiannya berisi kartu yang sudah kamu latih?"),
    story: [
      l("You learn English words with cards. The question is on the front, the answer on the back.", "Kamu belajar kata bahasa Inggris dengan kartu. Pertanyaannya di depan, jawabannya di belakang."),
      l("Some cards were printed twice. Nobody noticed when the cards were split into practice and exam.", "Beberapa kartu tercetak dua kali. Tidak ada yang sadar waktu kartunya dibagi menjadi latihan dan ujian."),
      l("You do very well on the exam. Do you really know that much?", "Hasil ujianmu bagus sekali. Apa kamu benar-benar sepaham itu?"),
    ],
    steps: [
      both(() => `On the left your ${practised} practice cards. On the right the ${exam.length} exam cards.`, () => `Di kiri ${practised} kartu latihanmu. Di kanan ${exam.length} kartu ujian.`),
      both(() => `Look closer: ${twins.length} exam cards have a twin in the practice pile. You have already seen their answers.`, () => `Lihat lebih dekat: ${twins.length} kartu ujian punya kembaran di tumpukan latihan. Kamu sudah pernah melihat jawabannya.`),
      both((n) => `You get ${exam.filter((c) => c.right).length} of ${exam.length} right. That is ${n(rightShare(exam) * 100)}%, and it feels great.`, (n) => `Kamu benar ${exam.filter((c) => c.right).length} dari ${exam.length}. Itu ${n(rightShare(exam) * 100)}%, dan rasanya hebat.`),
      both((n) => `Now count only the new cards: ${fresh.filter((c) => c.right).length} of ${fresh.length}, so ${n(rightShare(fresh) * 100)}%. That is what you really know.`, (n) => `Sekarang hitung kartu yang baru saja: ${fresh.filter((c) => c.right).length} dari ${fresh.length}, jadi ${n(rightShare(fresh) * 100)}%. Itulah yang benar-benar kamu tahu.`),
      l("So look for twins first. Remove the extra ones, or keep both twins in the same [[fold]]. Then the exam is honest.", "Jadi cari kembarannya dulu. Buang yang berlebih, atau simpan kedua kembaran di [[fold]] yang sama. Barulah ujiannya jujur."),
    ],
    mission: {
      text: l("Paste more copies into the data, up to 50 per 100 rows. Which of the three lines starts to lie about [[hidden]]?", "Tempelkan lebih banyak salinan ke data, sampai 50 per 100 baris. Garis mana dari ketiganya yang mulai berbohong tentang [[hidden]]?"),
      goal: { is: { copies: 50 } },
      found: l("Random folds promise more and more, while new rows stay where they were. Keeping copies together tells the truth.", "Fold acak menjanjikan makin banyak, padahal baris baru tetap di tempatnya. Menyimpan salinan bersama-sama berkata jujur."),
    },
    check: [
      q(l("Why was the first exam score too high?", "Kenapa nilai ujian yang pertama terlalu tinggi?"), [l("The cards were easy", "Kartunya mudah"), l("Some answers were remembered, not understood", "Sebagian jawabannya diingat, bukan dipahami"), l("There were too many cards", "Kartunya terlalu banyak")], 1,
        l("What did the four twins have in common?", "Apa kesamaan keempat kembaran itu?"), l("A model does the same. It finds the twin and repeats its answer.", "Model juga begitu. Ia menemukan kembarannya dan mengulang jawabannya.")),
      q(l("Where should two copies of one row go?", "Ke mana dua salinan dari satu baris sebaiknya pergi?"), [l("Both in the same fold", "Dua-duanya di fold yang sama"), l("One in each fold", "Satu di tiap fold"), l("It does not matter", "Tidak masalah")], 0,
        l("One of them must not give away the other.", "Yang satu tidak boleh membocorkan yang lain."), l("Then they are studied together or tested together, never one of each.", "Jadi mereka dipelajari bersama atau diuji bersama, tidak pernah terpisah.")),
      q(l("Two people in a table have the same age and town. Is that a copy?", "Dua orang di tabel punya umur dan kota yang sama. Apakah itu salinan?"), [l("Yes, delete one", "Ya, hapus satu"), l("Yes, delete both", "Ya, hapus keduanya"), l("Not surely: they may be two real people", "Belum tentu: bisa jadi dua orang sungguhan")], 2,
        l("Could two different people look the same in two columns?", "Bisakah dua orang berbeda terlihat sama di dua kolom?"), l("With few columns, equal rows happen by themselves. Compare every column before you delete.", "Dengan sedikit kolom, baris yang sama bisa muncul sendiri. Bandingkan semua kolom sebelum menghapus.")),
    ],
    remember: [
      l("A twin in the practice pile makes the exam too easy.", "Kembaran di tumpukan latihan membuat ujian terlalu mudah."),
      l("Look for copies before you make folds.", "Cari salinan sebelum membuat fold."),
      l("Keep copies together, or keep only one.", "Simpan salinan bersama-sama, atau simpan satu saja."),
    ],
  },

  scaling: {
    question: l("Who is most like you: your cousin or your grandpa?", "Siapa yang paling mirip denganmu: sepupumu atau kakekmu?"),
    story: [
      l("You are 10 years old and get 20,000 rupiah of pocket money. Who in the family is most like you?", "Kamu berumur 10 tahun dan uang sakumu 20.000 rupiah. Siapa di keluarga yang paling mirip denganmu?"),
      l("Your cousin Tia is 11 and gets 23,000. Grandpa is 66 and keeps 20,500 in a pocket.", "Sepupumu Tia berumur 11 dan mendapat 23.000. Kakek berumur 66 dan menyimpan 20.500 di saku."),
      l("The answer seems clear. A computer that just subtracts sees it differently.", "Jawabannya tampak jelas. Komputer yang hanya mengurangkan melihatnya lain."),
    ],
    steps: [
      l("Six people, two facts each. Up is age, to the right is money. The dark dot is you.", "Enam orang, dua fakta masing-masing. Ke atas adalah umur, ke kanan adalah uang. Titik gelap adalah kamu."),
      l("Subtract, and compare. Grandpa differs by 56 years and 500 rupiah. Tia differs by 1 year and 3,000 rupiah.", "Kurangkan, lalu bandingkan. Kakek beda 56 tahun dan 500 rupiah. Tia beda 1 tahun dan 3.000 rupiah."),
      l("For the computer 3,000 is much more than 56. So it picks Grandpa. Rupiah come in big numbers, so age has no say.", "Bagi komputer 3.000 jauh lebih besar dari 56. Jadi ia memilih Kakek. Rupiah angkanya besar, jadi umur tidak didengar."),
      both((n) => `Make it fair. A usual difference is ${n(spreads.age)} years, or ${n(spreads.money)} rupiah. Count both in such steps. Now they have the same [[scale]].`, (n) => `Buat jadi adil. Beda yang biasa adalah ${n(spreads.age)} tahun, atau ${n(spreads.money)} rupiah. Hitung keduanya dalam langkah itu. Sekarang [[scale|skalanya]] sama.`),
      l("Grandpa is almost three steps away, Tia only a third of a step. Now the computer agrees with you.", "Kakek hampir tiga langkah jauhnya, Tia hanya sepertiga langkah. Sekarang komputer setuju denganmu."),
    ],
    mission: {
      text: l("Add the customer who earns 400,000. Then measure from lowest to highest. What happens to the say that income has on this [[scale]]?", "Tambahkan pelanggan berpenghasilan 400.000. Lalu ukur dari terendah ke tertinggi. Apa yang terjadi pada suara penghasilan di [[scale]] ini?"),
      goal: { is: { rich: true, ruler: "minmax" } },
      found: l("One giant stretches the ruler, and everybody else is squeezed into a corner. The ranks in the queue would not care.", "Satu raksasa merentangkan penggarisnya, dan yang lain terjepit di pojok. Peringkat dalam antrean tidak akan terpengaruh."),
    },
    check: [
      q(l("Why did the computer choose Grandpa?", "Kenapa komputer memilih Kakek?"), [l("Money is written in bigger numbers than age", "Uang ditulis dengan angka lebih besar daripada umur"), l("Grandpa is older", "Kakek lebih tua"), l("It made a calculation error", "Salah hitung")], 0,
        l("Compare 3,000 with 56.", "Bandingkan 3.000 dengan 56."), l("Bigger numbers shout louder. That says nothing about what matters.", "Angka yang lebih besar berteriak lebih keras. Itu tidak berarti lebih penting.")),
      q(l("Which model does not care about scale?", "Model mana yang tidak peduli skala?"), [l("The nearest neighbours", "Tetangga terdekat"), l("A straight line with a penalty", "Garis lurus dengan penalti"), l("A tree with yes or no questions", "Pohon dengan pertanyaan ya atau tidak")], 2,
        l("Is it hotter than 30? Does that change if you use other units?", "Apakah lebih panas dari 30? Apakah berubah kalau satuannya lain?"), l("A tree only asks who is above a line. Stretching the ruler changes nothing.", "Pohon hanya bertanya siapa yang di atas garis. Merentangkan penggaris tidak mengubah apa pun.")),
      q(l("Someone writes age in days instead of years. What happens without scaling?", "Seseorang menulis umur dalam hari, bukan tahun. Apa yang terjadi tanpa penskalaan?"), [l("Nothing", "Tidak ada"), l("Age suddenly counts much more", "Umur tiba-tiba jauh lebih berpengaruh"), l("Age counts less", "Umur jadi kurang berpengaruh")], 1,
        l("Ten years are 3,650 days.", "Sepuluh tahun adalah 3.650 hari."), l("The person did not change, only the unit. Scaling removes that accident.", "Orangnya tidak berubah, hanya satuannya. Penskalaan menghapus kebetulan itu.")),
    ],
    remember: [
      l("Without scaling, the column with the biggest numbers wins.", "Tanpa penskalaan, kolom dengan angka terbesar yang menang."),
      l("Measure each column in steps of its own usual difference.", "Ukur tiap kolom dengan langkah dari beda biasanya sendiri."),
      l("Trees do not need it. Neighbours and lines do.", "Pohon tidak membutuhkannya. Tetangga dan garis membutuhkannya."),
    ],
  },

  encoding: {
    question: l("Is a cherry three times an apple?", "Apakah ceri itu tiga kali apel?"),
    story: [
      l("A fruit seller wants a computer to guess prices. But a computer cannot calculate with the word “apple”.", "Penjual buah ingin komputer menebak harga. Tapi komputer tidak bisa menghitung dengan kata “apel”."),
      l("Easy, says a friend. Give them numbers. Apple is 1, banana is 2, cherry is 3.", "Gampang, kata seorang teman. Beri angka saja. Apel 1, pisang 2, ceri 3."),
      l("It works at once. And it quietly tells the computer something silly.", "Langsung bisa dipakai. Dan diam-diam memberi tahu komputer sesuatu yang konyol."),
    ],
    steps: [
      both(() => `Three fruits and their prices in thousand rupiah: ${fruits.map((f) => f.price).join(", ")}.`, () => `Tiga buah dan harganya dalam ribu rupiah: ${fruits.map((f) => f.price).join(", ")}.`),
      l("Now they are 1, 2 and 3. On a number line, banana sits exactly between apple and cherry. Cherry is three apples.", "Sekarang mereka 1, 2, dan 3. Di garis bilangan, pisang tepat di antara apel dan ceri. Ceri adalah tiga apel."),
      both((n) => `A straight line believes that order. It says the banana costs ${n(numbered[1], 1)}, but it really costs ${n(fruits[1].price)}.`, (n) => `Garis lurus percaya urutan itu. Katanya harga pisang ${n(numbered[1], 1)}, padahal aslinya ${n(fruits[1].price)}.`),
      l("Give every fruit its own yes or no [[column]] instead. Is it an apple? Is it a banana? Is it a cherry?", "Sebagai gantinya, beri tiap buah [[column]] ya atau tidak sendiri. Apakah ini apel? Apakah ini pisang? Apakah ini ceri?"),
      l("Now each fruit gets its own [[weight]], and every price is right. For S, M, L numbers are fine, because that order is real.", "Sekarang tiap buah punya [[weight]] sendiri, dan semua harganya benar. Untuk S, M, L angka boleh dipakai, karena urutannya nyata."),
    ],
    mission: {
      text: l("The city codes tell the model that Ubud is four times Jakarta. Choose the way that gives every city its own [[column]].", "Kode kota memberi tahu model bahwa Ubud empat kali Jakarta. Pilih cara yang memberi tiap kota [[column]] sendiri."),
      goal: { is: { how: "onehot" } },
      found: l("No false order any more. The price is one new column per city, so with 5,000 cities you need another way.", "Tidak ada lagi urutan palsu. Harganya satu kolom baru per kota, jadi untuk 5.000 kota kamu butuh cara lain."),
    },
    check: [
      q(l("What is wrong with apple 1, banana 2, cherry 3?", "Apa yang salah dengan apel 1, pisang 2, ceri 3?"), [l("The numbers are too small", "Angkanya terlalu kecil"), l("It invents an order that does not exist", "Menciptakan urutan yang tidak ada"), l("Computers dislike the number 2", "Komputer tidak suka angka 2")], 1,
        l("Is a banana between an apple and a cherry?", "Apakah pisang ada di antara apel dan ceri?"), l("The numbers are only names, but a line calculates with them.", "Angkanya cuma nama, tapi garis ikut menghitungnya.")),
      q(l("For which of these are the numbers 1, 2, 3 a good idea?", "Untuk yang mana angka 1, 2, 3 cocok?"), [l("Red, green, blue", "Merah, hijau, biru"), l("Cat, dog, fish", "Kucing, anjing, ikan"), l("Never, sometimes, often", "Tidak pernah, kadang, sering")], 2,
        l("Which of them has a natural order?", "Mana yang punya urutan alami?"), l("Often is more than sometimes. That order is true, so the numbers may say it.", "Sering lebih banyak dari kadang. Urutannya benar, jadi angkanya boleh mengatakannya.")),
      q(l("Your column has 10,000 different names. What is the problem with yes or no columns?", "Kolommu punya 10.000 nama berbeda. Apa masalahnya dengan kolom ya atau tidak?"), [l("You get 10,000 new columns, nearly all empty", "Kamu mendapat 10.000 kolom baru, hampir semuanya kosong"), l("There is none", "Tidak ada"), l("The names become too long", "Namanya jadi terlalu panjang")], 0,
        l("One name, one column.", "Satu nama, satu kolom."), l("Then you use how often a name occurs, or the average answer of its rows. That is the next lesson.", "Lalu kamu memakai seberapa sering sebuah nama muncul, atau rata-rata jawaban barisnya. Itu pelajaran berikutnya.")),
    ],
    remember: [
      l("Numbers for names invent an order.", "Angka untuk nama menciptakan urutan."),
      l("One yes or no column per name is honest.", "Satu kolom ya atau tidak per nama itu jujur."),
      l("If the order is real, like S, M, L, numbers are fine.", "Kalau urutannya nyata, seperti S, M, L, angka boleh dipakai."),
    ],
  },

  "target-encoding": {
    question: l("Is a stall with one happy visitor the best in town?", "Apakah warung dengan satu pengunjung puas itu yang terbaik?"),
    story: [
      l("Your street has hundreds of food stalls. A column for every stall would be far too many.", "Di jalanmu ada ratusan warung. Satu kolom untuk tiap warung terlalu banyak."),
      l("So you replace the name by one number: how many visitors liked it, out of a hundred.", "Jadi kamu mengganti namanya dengan satu angka: berapa pengunjung yang suka, dari seratus."),
      l("That is short and useful. But it has two traps.", "Itu singkat dan berguna. Tapi ada dua jebakan."),
    ],
    steps: [
      both(() => `The old stall had ${oldStall.all} visitors, and ${oldStall.liked} liked it. The new stall had ${newStall.all} visitor, who liked it.`, () => `Warung lama punya ${oldStall.all} pengunjung, dan ${oldStall.liked} suka. Warung baru punya ${newStall.all} pengunjung, dan orang itu suka.`),
      both((n) => `As plain shares: ${n(rating(oldStall, 0) * 100)}% for the old stall, ${n(rating(newStall, 0) * 100)}% for the new one. Does one visitor beat thirty?`, (n) => `Sebagai porsi biasa: ${n(rating(oldStall, 0) * 100)}% untuk warung lama, ${n(rating(newStall, 0) * 100)}% untuk yang baru. Apa satu pengunjung mengalahkan tiga puluh?`),
      both((n) => `First trap, too few visitors. Give both stalls ${EXTRA} imaginary visitors who are as happy as the whole street, ${n(STREET * 100)}%.`, (n) => `Jebakan pertama, pengunjungnya terlalu sedikit. Beri kedua warung ${EXTRA} pengunjung khayalan yang sama puasnya dengan seluruh jalan, ${n(STREET * 100)}%.`),
      both((n) => `Now the old stall has ${n(rating(oldStall, EXTRA) * 100)}% and the new one ${n(rating(newStall, EXTRA) * 100)}%. The old stall barely moves, and the new one has to prove itself.`, (n) => `Sekarang warung lama ${n(rating(oldStall, EXTRA) * 100)}% dan yang baru ${n(rating(newStall, EXTRA) * 100)}%. Yang lama hampir tidak bergeser, dan yang baru harus membuktikan diri.`),
      both((n) => `Second trap: that one visitor is you. Your own answer sits inside the number, and that is a [[leak]]. Leave yourself out, and the stall is back at ${n(withoutYou * 100)}%.`, (n) => `Jebakan kedua: satu pengunjung itu kamu. Jawabanmu sendiri ada di dalam angkanya, dan itu [[leak]]. Keluarkan dirimu, dan warungnya kembali ke ${n(withoutYou * 100)}%.`),
    ],
    mission: {
      text: l("The training rows promise far too much, because each row sees its own answer. Close the [[leak]].", "Baris latih menjanjikan terlalu banyak, karena tiap baris melihat jawabannya sendiri. Tutup [[leak|kebocorannya]]."),
      goal: { is: { safe: true } },
      found: l("Both lines now tell the same story. The new rows did not get worse, only the false promise is gone.", "Sekarang kedua garis bercerita sama. Baris barunya tidak memburuk, hanya janji palsunya yang hilang."),
    },
    check: [
      q(l("What do the ten imaginary visitors do?", "Apa gunanya sepuluh pengunjung khayalan?"), [l("They pull small stalls towards the average", "Menarik warung kecil ke arah rata-rata"), l("They make every stall better", "Membuat semua warung lebih baik"), l("They pay for the food", "Membayar makanannya")], 0,
        l("Which of the two stalls moved most?", "Warung mana yang paling banyak bergeser?"), l("Ten extra visitors matter a lot next to one, and little next to forty.", "Sepuluh pengunjung tambahan berarti besar di sebelah satu, dan kecil di sebelah empat puluh.")),
      q(l("Why must a row not count in its own average?", "Kenapa sebuah baris tidak boleh ikut dihitung di rata-ratanya sendiri?"), [l("It would be too slow", "Akan terlalu lambat"), l("The average would give away its answer", "Rata-ratanya akan membocorkan jawabannya"), l("Averages need even numbers", "Rata-rata butuh angka genap")], 1,
        l("Think of the stall with one visitor.", "Ingat warung dengan satu pengunjung."), l("The model would learn to trust the column too much. For new rows that help is gone.", "Model jadi terlalu percaya pada kolom itu. Untuk baris baru, bantuan itu tidak ada.")),
      q(l("The exam has a stall that you have never seen. What number does it get?", "Di ujian ada warung yang belum pernah kamu lihat. Angka apa yang dipakai?"), [l("Zero", "Nol"), l("A hundred", "Seratus"), l("The average of the whole street", "Rata-rata seluruh jalan")], 2,
        l("Only the imaginary visitors are there.", "Yang ada hanya pengunjung khayalan."), l("Knowing nothing, the street average is the fairest guess.", "Kalau tidak tahu apa-apa, rata-rata jalan adalah tebakan paling adil.")),
    ],
    remember: [
      l("Replace a name by the average answer of its rows.", "Ganti nama dengan rata-rata jawaban barisnya."),
      l("Pull rare names towards the overall average.", "Tarik nama yang jarang ke arah rata-rata keseluruhan."),
      l("A row never counts in its own number.", "Baris tidak pernah dihitung di angkanya sendiri."),
    ],
  },

  "group-statistics": {
    question: l("Who had the better day: the faster runner or the slower one?", "Siapa yang harinya lebih bagus: pelari yang cepat atau yang lambat?"),
    story: [
      l("Dina and Raka run one lap every day. Their coach writes down the seconds.", "Dina dan Raka lari satu putaran setiap hari. Pelatih mencatat detiknya."),
      both(() => `Today Dina needed ${dina.today} seconds and Raka ${raka.today}. The coach hugs Raka and asks Dina if everything is all right.`, () => `Hari ini Dina butuh ${dina.today} detik dan Raka ${raka.today}. Pelatih memeluk Raka dan bertanya apakah Dina baik-baik saja.`),
      l("But Dina was faster. What does the coach know?", "Padahal Dina lebih cepat. Apa yang diketahui pelatih?"),
    ],
    steps: [
      both(() => `Today's laps. Fewer seconds is better, so Dina wins: ${dina.today} against ${raka.today}.`, () => `Putaran hari ini. Makin sedikit detik makin baik, jadi Dina menang: ${dina.today} lawan ${raka.today}.`),
      l("Now add the last five days. Each runner has a very own usual time.", "Sekarang tambahkan lima hari terakhir. Tiap pelari punya waktu biasanya sendiri."),
      both((n) => `Take the middle of the earlier days: ${n(usual(dina))} seconds for Dina, ${n(usual(raka))} for Raka. That is one new [[column]], made from the runner's own group.`, (n) => `Ambil nilai tengah hari-hari sebelumnya: ${n(usual(dina))} detik untuk Dina, ${n(usual(raka))} untuk Raka. Itu satu [[column]] baru, dibuat dari kelompok pelari itu sendiri.`),
      both((n) => `Subtract it from today. Dina was ${n(against(dina))} seconds slower than usual. Raka was ${n(-against(raka))} seconds faster.`, (n) => `Kurangkan dari hari ini. Dina ${n(against(dina))} detik lebih lambat dari biasanya. Raka ${n(-against(raka))} detik lebih cepat.`),
      l("Now you see what the coach sees: a great day for Raka, and maybe a sick Dina. The plain seconds hid it.", "Sekarang kamu melihat yang dilihat pelatih: hari hebat untuk Raka, dan mungkin Dina sakit. Detik biasa menyembunyikannya."),
    ],
    mission: {
      text: l("Make the patients as different as you can. Then find the switch that makes this [[column]] useful again.", "Buat pasiennya seberbeda mungkin. Lalu cari tombol yang membuat [[column]] ini berguna lagi."),
      goal: { is: { own: true }, min: { differ: 20 } },
      found: l("Against each patient's own usual, the purple dots move to the right again. It no longer matters how different the people are.", "Dibanding kebiasaan tiap pasien, titik ungunya kembali bergeser ke kanan. Tidak penting lagi seberapa berbeda orangnya."),
    },
    check: [
      q(l("A pulse of 80. Is that high?", "Detak jantung 80. Apakah itu tinggi?"), [l("Yes", "Ya"), l("No", "Tidak"), l("It depends on that person's usual pulse", "Tergantung detak biasa orang itu")], 2,
        l("Would 80 surprise somebody who always has 50?", "Apakah 80 mengejutkan bagi orang yang biasanya 50?"), l("The same number can be calm for one person and an alarm for another.", "Angka yang sama bisa tenang untuk satu orang dan alarm untuk orang lain.")),
      q(l("Which new column helped the coach?", "Kolom baru mana yang menolong pelatih?"), [l("Today minus the runner's usual", "Hari ini dikurangi kebiasaan pelari"), l("The runner's name", "Nama pelarinya"), l("The day of the week", "Hari dalam seminggu")], 0,
        l("What did we subtract?", "Apa yang kita kurangkan?"), l("Comparing with the own group is one of the most useful tricks in contests.", "Membandingkan dengan kelompok sendiri adalah salah satu trik paling berguna di kompetisi.")),
      q(l("You calculate the usual time. May you include days that come later?", "Kamu menghitung waktu biasanya. Bolehkah memakai hari yang datang kemudian?"), [l("Yes, more days are better", "Ya, makin banyak hari makin baik"), l("No, today you could not know them", "Tidak, hari ini kamu belum bisa tahu"), l("Only on Mondays", "Hanya hari Senin")], 1,
        l("What does the coach have in the notebook this morning?", "Apa yang ada di buku catatan pelatih pagi ini?"), l("If you guess the future, use only what was known before. Otherwise it leaks.", "Kalau menebak masa depan, pakai hanya yang sudah diketahui sebelumnya. Kalau tidak, bocor.")),
    ],
    remember: [
      l("A number means more next to its group's usual value.", "Sebuah angka lebih berarti di samping nilai biasa kelompoknya."),
      l("Make two columns: the usual, and the difference.", "Buat dua kolom: yang biasa, dan selisihnya."),
      l("Use only what you could know at that moment.", "Pakai hanya yang bisa kamu tahu saat itu."),
    ],
  },

  dates: {
    question: l("How far is 11 at night from midnight?", "Seberapa jauh jam 11 malam dari tengah malam?"),
    story: [
      l("A night guard writes down every noise in the zoo. One at 23:00, the next at 0:00.", "Seorang penjaga malam mencatat tiap suara di kebun binatang. Satu jam 23.00, berikutnya jam 0.00."),
      l("Only one hour lies between them. You know that, because you know clocks.", "Jaraknya hanya satu jam. Kamu tahu itu, karena kamu paham jam."),
      l("A computer sees the numbers 23 and 0, and thinks they are as far apart as possible.", "Komputer melihat angka 23 dan 0, dan mengira keduanya sejauh mungkin."),
    ],
    steps: [
      l("Put the hours on a ruler. 0 is at the left end, 23 at the right end.", "Taruh jam-jam di penggaris. 0 di ujung kiri, 23 di ujung kanan."),
      l("On the ruler the two noises are 23 steps apart. In the zoo it was one hour.", "Di penggaris kedua suara itu berjarak 23 langkah. Di kebun binatang hanya satu jam."),
      l("So bend the ruler into a circle. Now 23 and 0 are neighbours, as they should be.", "Jadi bengkokkan penggarisnya menjadi lingkaran. Sekarang 23 dan 0 bertetangga, seperti seharusnya."),
      l("Every place on the circle has two numbers: how far right, and how far up. The hour becomes two [[column|columns]].", "Tiap tempat di lingkaran punya dua angka: seberapa ke kanan, dan seberapa ke atas. Jam menjadi dua [[column]]."),
      l("A date hides even more. 17 August 2026 is a Monday, a holiday, and not a weekend. Write each fact in its own column.", "Tanggal menyembunyikan lebih banyak lagi. 17 Agustus 2026 adalah Senin, hari libur, dan bukan akhir pekan. Tulis tiap fakta di kolomnya sendiri."),
    ],
    mission: {
      text: l("Bikes are rented most in the morning and in the evening. One circle has one hill only. Choose the [[column|columns]] with three circles.", "Sepeda paling banyak disewa pagi dan sore. Satu lingkaran hanya punya satu bukit. Pilih [[column]] dengan tiga lingkaran."),
      goal: { is: { how: "waves" } },
      found: l("A slow, a middle and a quick circle together can draw both hills. And 23:00 flows smoothly into 0:00.", "Lingkaran lambat, sedang, dan cepat bersama-sama bisa menggambar kedua bukit. Dan 23.00 mengalir mulus ke 0.00."),
    },
    check: [
      q(l("Which of these also belongs on a circle?", "Mana yang juga cocok di lingkaran?"), [l("Your height", "Tinggi badanmu"), l("The month of the year", "Bulan dalam setahun"), l("The price of rice", "Harga beras")], 1,
        l("What comes after the last one?", "Apa yang datang setelah yang terakhir?"), l("After December comes January. Anything that starts again belongs on a circle.", "Setelah Desember datang Januari. Apa pun yang berulang cocok di lingkaran.")),
      q(l("Why do we need two numbers for one hour?", "Kenapa butuh dua angka untuk satu jam?"), [l("One number would give two hours the same place", "Satu angka akan memberi dua jam tempat yang sama"), l("Two is a nicer number", "Dua angka yang lebih bagus"), l("One is for minutes", "Satu untuk menit")], 0,
        l("Look at 3:00 and 21:00. Are they not equally high?", "Lihat jam 3.00 dan 21.00. Bukankah sama tingginya?"), l("Up alone cannot tell left from right. Both numbers together name one place.", "Ke atas saja tidak bisa membedakan kiri dan kanan. Kedua angka bersama menunjuk satu tempat.")),
      q(l("An ice cream shop sells most on days off. Which column helps?", "Toko es krim paling laku di hari libur. Kolom mana yang menolong?"), [l("Seconds since 1970", "Detik sejak 1970"), l("The date as text", "Tanggal sebagai teks"), l("Is it a weekend or holiday?", "Apakah akhir pekan atau hari libur?")], 2,
        l("What does the shop owner look at in the calendar?", "Apa yang dilihat pemilik toko di kalender?"), l("Tell the model the fact that matters. It cannot look at a calendar by itself.", "Beri tahu model fakta yang penting. Ia tidak bisa melihat kalender sendiri.")),
    ],
    remember: [
      l("Hours, weekdays and months start again, so bend them into a circle.", "Jam, hari, dan bulan berulang, jadi bengkokkan menjadi lingkaran."),
      l("A place on a circle needs two numbers.", "Tempat di lingkaran butuh dua angka."),
      l("Give weekend and holiday their own columns.", "Beri akhir pekan dan hari libur kolom sendiri."),
    ],
  },

  "feature-selection": {
    question: l("Do your lucky socks really help the team?", "Apakah kaus kaki keberuntunganmu benar-benar menolong tim?"),
    story: [
      l("Before every match, fans look for signs. Red socks. A black cat. Rice with egg for breakfast.", "Sebelum tiap pertandingan, penggemar mencari tanda. Kaus kaki merah. Kucing hitam. Sarapan nasi telur."),
      both(() => `You collect ${beliefs.length} of these signs, and check them on ${MATCHES} matches.`, () => `Kamu mengumpulkan ${beliefs.length} tanda seperti itu, dan mengeceknya di ${MATCHES} pertandingan.`),
      l("Some signs were right every single time. Have you found magic?", "Beberapa tanda selalu tepat. Apakah kamu menemukan sihir?"),
    ],
    steps: [
      both(() => `We made up ${beliefs.length} signs. Each one just throws a coin before a match: win or lose. None of them knows anything.`, () => `Kita mengarang ${beliefs.length} tanda. Masing-masing cuma melempar koin sebelum pertandingan: menang atau kalah. Tidak ada yang tahu apa pun.`),
      both(() => `Count how often each was right in ${MATCHES} matches. Most are right about ${MATCHES / 2} times, as you would expect.`, () => `Hitung seberapa sering masing-masing tepat di ${MATCHES} pertandingan. Kebanyakan sekitar ${MATCHES / 2} kali, seperti dugaanmu.`),
      both((n) => `But ${perfect.length} signs were right ${MATCHES} out of ${MATCHES}. With ${beliefs.length} signs, the [[chance]] that this happens at least once is ${n(luckyChance(100) * 100)}%.`, (n) => `Tapi ${perfect.length} tanda tepat ${MATCHES} dari ${MATCHES}. Dengan ${beliefs.length} tanda, [[chance]] ini terjadi paling tidak sekali adalah ${n(luckyChance(100) * 100)}%.`),
      both(() => `Follow these ${perfect.length} for the next ${MATCHES} matches. Together they are right ${next} out of ${perfect.length * MATCHES} times. The magic is gone.`, () => `Ikuti ${perfect.length} tanda ini di ${MATCHES} pertandingan berikutnya. Bersama-sama tepat ${next} dari ${perfect.length * MATCHES} kali. Sihirnya hilang.`),
      l("Columns work the same way. If you try enough of them, some fit by luck. Choose on one part of the rows, and check on [[hidden]].", "Kolom juga begitu. Kalau kamu mencoba cukup banyak, ada yang cocok karena beruntung. Pilih di sebagian baris, dan cek di [[hidden]]."),
    ],
    mission: {
      text: l("The answers here are thrown with a coin, so the honest [[score]] is 0.5. Offer 1,000 random columns and look at both lines.", "Jawaban di sini dari lemparan koin, jadi [[score]] yang jujur adalah 0,5. Sediakan 1.000 kolom acak dan lihat kedua garisnya."),
      goal: { min: { columns: 1000 } },
      found: l("Choosing on all rows makes pure luck look like skill. Choosing inside each fold stays at 0.5.", "Memilih di semua baris membuat keberuntungan tampak seperti kepandaian. Memilih di dalam tiap fold tetap di 0,5."),
    },
    check: [
      q(l("Why did some signs look perfect?", "Kenapa beberapa tanda tampak sempurna?"), [l("They knew the team", "Mereka kenal timnya"), l("We tried so many that luck had to hit", "Kita mencoba begitu banyak sampai pasti ada yang beruntung"), l("Socks matter", "Kaus kaki itu penting")], 1,
        l("How many signs did we test?", "Berapa tanda yang kita uji?"), l("Throw enough coins and somebody gets six heads in a row.", "Lempar cukup banyak koin, dan pasti ada yang dapat enam gambar berturut-turut.")),
      q(l("How do you find out if a chosen column is real?", "Bagaimana tahu apakah kolom yang dipilih itu nyata?"), [l("Test it on rows that did not help choose it", "Uji di baris yang tidak ikut memilihnya"), l("Look at it for longer", "Lihat lebih lama"), l("Ask how it feels", "Tanya perasaanmu")], 0,
        l("What happened in the next six matches?", "Apa yang terjadi di enam pertandingan berikutnya?"), l("Luck does not repeat itself. A real column does.", "Keberuntungan tidak berulang. Kolom yang nyata berulang.")),
      q(l("When do you choose the columns?", "Kapan kamu memilih kolomnya?"), [l("Once, before making folds", "Sekali, sebelum membuat fold"), l("After the contest", "Setelah kompetisi"), l("Again inside each fold", "Lagi di dalam tiap fold")], 2,
        l("Which of the two lines stayed honest?", "Garis mana dari keduanya yang tetap jujur?"), l("Choosing is part of learning. So it may only look at the learning part of each fold.", "Memilih adalah bagian dari belajar. Jadi hanya boleh melihat bagian belajar dari tiap fold.")),
    ],
    remember: [
      l("Try enough columns and some will look good by luck.", "Coba cukup banyak kolom, dan ada yang tampak bagus karena beruntung."),
      l("Choose inside the fold, never before it.", "Pilih di dalam fold, jangan sebelumnya."),
      l("Keep a column only if hidden rows get better.", "Simpan kolom hanya kalau baris tersembunyi membaik."),
    ],
  },

  "class-imbalance": {
    question: l("Is a helper who is right 97 times out of 100 a good helper?", "Apakah penolong yang benar 97 dari 100 kali itu penolong yang baik?"),
    story: [
      both(() => `A farm packs ${EGGS} eggs. ${badEggs.length} of them are bad, but from outside you can hardly tell.`, () => `Sebuah peternakan mengemas ${EGGS} telur. ${badEggs.length} di antaranya busuk, tapi dari luar hampir tidak kelihatan.`),
      both(() => `A helper offers to check them and promises to be right for ${EGGS - badEggs.length} eggs.`, () => `Seorang penolong menawarkan diri memeriksa dan berjanji benar untuk ${EGGS - badEggs.length} telur.`),
      l("Sounds like a fine offer. Until you ask how it is done.", "Tawaran yang bagus kedengarannya. Sampai kamu bertanya caranya."),
    ],
    steps: [
      both(() => `Here are all ${EGGS} eggs. The ${badEggs.length} crosses are the bad ones.`, () => `Ini semua ${EGGS} telurnya. ${badEggs.length} silang adalah yang busuk.`),
      both(() => `The lazy helper looks at nothing and says good, good, good. That is right for ${EGGS - badEggs.length} of ${EGGS}. Promise kept.`, () => `Penolong malas tidak melihat apa pun dan bilang bagus, bagus, bagus. Itu benar untuk ${EGGS - badEggs.length} dari ${EGGS}. Janjinya ditepati.`),
      both(() => `But count the bad eggs that were found: 0 of ${badEggs.length}. That was the whole job. The [[score]] looked in the wrong place.`, () => `Tapi hitung telur busuk yang ditemukan: 0 dari ${badEggs.length}. Padahal itu tugasnya. [[score|Skornya]] melihat ke tempat yang salah.`),
      both(() => `A careful helper puts ${aside.length} eggs aside. All ${badEggs.length} bad ones are among them, and ${wronglyAside} good ones too. Right for only ${EGGS - wronglyAside} of ${EGGS}, but far more useful.`, () => `Penolong teliti menyisihkan ${aside.length} telur. Semua ${badEggs.length} yang busuk ada di situ, dan ${wronglyAside} yang bagus juga. Hanya benar ${EGGS - wronglyAside} dari ${EGGS}, tapi jauh lebih berguna.`),
      l("So do not ask for yes or no. Ask for a [[chance]], line the eggs up, and decide yourself how many to check. That depends on what a mistake costs.", "Jadi jangan minta ya atau tidak. Minta [[chance]], urutkan telurnya, dan putuskan sendiri berapa yang diperiksa. Itu tergantung harga sebuah kesalahan."),
    ],
    mission: {
      text: l("20 of 1,000 payments are fraud. Leave the class weight at 1, and lower the [[chance]] for the alarm until at least 17 are caught.", "20 dari 1.000 pembayaran adalah penipuan. Biarkan bobot kelas di 1, dan turunkan [[chance]] untuk alarm sampai paling sedikit 17 tertangkap."),
      goal: { is: { weight: 1 }, min: { caught: 17 } },
      found: l("You caught more, and you also stopped more honest people. Nothing was trained again. You only moved the line.", "Kamu menangkap lebih banyak, dan juga menghentikan lebih banyak orang jujur. Tidak ada yang dilatih ulang. Kamu hanya menggeser batasnya."),
    },
    check: [
      q(l("Why is 97% right not good here?", "Kenapa 97% benar tidak bagus di sini?"), [l("You get it by always saying good", "Karena bisa didapat dengan selalu bilang bagus"), l("It should be 98%", "Seharusnya 98%"), l("There are too few eggs", "Telurnya terlalu sedikit")], 0,
        l("What did the lazy helper do?", "Apa yang dilakukan penolong malas?"), l("Always compare with the laziest answer. If you do not beat it, you learned nothing.", "Selalu bandingkan dengan jawaban paling malas. Kalau tidak mengalahkannya, kamu tidak belajar apa-apa.")),
      q(l("What do you count when the rare thing matters?", "Apa yang kamu hitung kalau yang langka itu penting?"), [l("All right answers", "Semua jawaban benar"), l("How many rare ones you found, and how many false alarms", "Berapa yang langka ditemukan, dan berapa alarm palsu"), l("How fast it was", "Seberapa cepat")], 1,
        l("What did we count for the careful helper?", "Apa yang kita hitung untuk penolong teliti?"), l("These two pull against each other. That is why you choose the line yourself.", "Keduanya saling tarik-menarik. Karena itu kamu sendiri yang memilih batasnya.")),
      q(l("Missing a bad egg makes somebody ill. What do you do with the line?", "Telur busuk yang lolos membuat orang sakit. Apa yang kamu lakukan pada batasnya?"), [l("Raise it, fewer alarms", "Naikkan, alarmnya lebih sedikit"), l("Leave it at 50%", "Biarkan di 50%"), l("Lower it, check more eggs", "Turunkan, periksa lebih banyak telur")], 2,
        l("Which mistake is worse here?", "Kesalahan mana yang lebih parah di sini?"), l("Checking a good egg costs a minute. Missing a bad one costs much more.", "Memeriksa telur bagus hanya makan waktu semenit. Melewatkan yang busuk jauh lebih mahal.")),
    ],
    remember: [
      l("With rare things, being right most of the time means little.", "Untuk hal yang langka, sering benar itu tidak berarti banyak."),
      l("Count what you found, and count the false alarms.", "Hitung yang kamu temukan, dan hitung alarm palsunya."),
      l("Ask for chances, then choose the line yourself.", "Minta peluang, lalu pilih batasnya sendiri."),
    ],
  },
};
