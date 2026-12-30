import { alone, attention, boosted, boxCuts, BRAKE, BINS, children, copied, correction, crowd, days, everyCut, fromBefore, mondayEarns, oneCut, PART, PRICE, PUMPKIN, questions, queue, randomCuts, rightAfter, rightWith, saturday, saturdayEarns, spelling, stallMean, teaMiss, typicalMiss, voice, wrongRounds } from "@/lib/sim/see-trees";
import { tea } from "@/lib/sim/see";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const [warm, wet] = questions, order = queue.map((_, i) => i), flat = boosted(0)(0);
const miss = (rounds: number) => teaMiss(boosted(rounds)), share = attention(1), monday = { days: 1, more: 6 };

export const treesSimple: Record<string, Simple> = {
  "decision-tree": {
    question: l("Will the class play outside today?", "Hari ini kelas main di luar atau tidak?"),
    story: [
      l("Some days the class plays outside. Some days everybody stays in. Nobody wrote down the rule.", "Kadang kelas main di luar. Kadang semua di dalam. Tidak ada yang menulis aturannya."),
      l("You know the game twenty questions. You may only ask yes or no, and good questions get you there fast.", "Kamu tahu permainan dua puluh pertanyaan. Kamu cuma boleh bertanya ya atau tidak, dan pertanyaan bagus cepat sampai."),
      both(() => `Let us play it with ${days.length} old days. We know the temperature, the rain, and what happened.`, () => `Ayo mainkan dengan ${days.length} hari yang lalu. Kita tahu suhunya, hujannya, dan apa yang terjadi.`),
    ],
    steps: [
      both(() => `Circles are days outside, crosses are days inside. Without any question you can only say inside, and be right on ${rightAfter(0)} of ${days.length} days.`, () => `Lingkaran adalah hari di luar, silang adalah hari di dalam. Tanpa pertanyaan kamu hanya bisa bilang di dalam, dan benar di ${rightAfter(0)} dari ${days.length} hari.`),
      both((n) => `First question: is it hotter than ${n(warm.at, 1)} degrees? Everything on the right is a cross. Now ${rightAfter(1)} days are right.`, (n) => `Pertanyaan pertama: apakah lebih panas dari ${n(warm.at, 1)} derajat? Semua di kanan adalah silang. Sekarang ${rightAfter(1)} hari benar.`),
      both((n) => `The left box is still mixed, so ask again there: more than ${n(wet.at)} mm of rain? Now ${rightAfter(2)} are right.`, (n) => `Kotak kiri masih campur, jadi tanya lagi di sana: apakah hujannya lebih dari ${n(wet.at)} mm? Sekarang ${rightAfter(2)} benar.`),
      l("Written down, the questions look like a [[tree]] standing on its head. You start at the top and follow yes or no.", "Kalau ditulis, pertanyaannya mirip [[tree]] yang terbalik. Kamu mulai dari atas lalu mengikuti ya atau tidak."),
      both(() => `One more question makes all ${rightAfter(3)} right. But it builds a box for a single odd day. Maybe the ball was just lost that day.`, () => `Satu pertanyaan lagi membuat ${rightAfter(3)} hari benar semua. Tapi itu membuat kotak untuk satu hari yang aneh. Mungkin hari itu bolanya hilang saja.`),
    ],
    mission: {
      text: l("Let the [[tree]] ask more and more questions, until it is 100% right on its own rows. Then look at the score on [[hidden]].", "Biarkan [[tree]] bertanya terus sampai 100% benar di barisnya sendiri. Lalu lihat skornya di [[hidden]]."),
      goal: { train: 1 },
      found: l("It knows every dot by heart now, and that made it worse on hidden rows. Fewer questions were better.", "Sekarang ia hafal setiap titik, dan itu membuatnya lebih buruk di baris tersembunyi. Pertanyaan yang lebih sedikit lebih baik."),
    },
    check: [
      q(l("How does the tree choose its first question?", "Bagaimana pohon memilih pertanyaan pertamanya?"), [l("It takes the first column", "Memakai kolom pertama"), l("It picks one by chance", "Memilih acak"), l("It takes the one that separates the answers best", "Memakai yang paling baik memisahkan jawabannya")], 2,
        l("What was special about the right side after the first question?", "Apa yang istimewa dari sisi kanan setelah pertanyaan pertama?"), l("It tries every cut in every column and keeps the one that leaves the boxes least mixed.", "Ia mencoba tiap potongan di tiap kolom dan menyimpan yang kotaknya paling tidak campur.")),
      q(l("A tree is right on every old day. Is that good?", "Sebuah pohon benar untuk semua hari lama. Apakah itu bagus?"), [l("Not by itself: it may have learned the odd days by heart", "Belum tentu: mungkin ia menghafal hari-hari yang aneh"), l("Yes, it cannot get better", "Ya, tidak bisa lebih baik lagi"), l("Yes, it will be right tomorrow too", "Ya, besok juga pasti benar")], 0,
        l("Think of the box with only one day in it.", "Ingat kotak yang isinya hanya satu hari."), l("A rule made for one odd day helps nobody. Hidden rows show which rules are real.", "Aturan untuk satu hari aneh tidak berguna. Baris tersembunyi menunjukkan aturan mana yang nyata.")),
      q(l("Why are all borders in the picture straight up or straight across?", "Kenapa semua batas di gambar tegak lurus atau mendatar?"), [l("It looks tidy", "Supaya rapi"), l("Each question uses only one column", "Tiap pertanyaan hanya memakai satu kolom"), l("The days are in order", "Harinya berurutan")], 1,
        l("Is it hotter than 30? Which way does that border run?", "Apakah lebih panas dari 30? Ke arah mana batasnya?"), l("One question looks at temperature or at rain, never at both at once.", "Satu pertanyaan melihat suhu atau hujan, tidak pernah keduanya sekaligus.")),
    ],
    remember: [
      l("A tree is a list of yes or no questions.", "Pohon adalah daftar pertanyaan ya atau tidak."),
      l("Each question tries to make the boxes less mixed.", "Tiap pertanyaan berusaha membuat kotaknya tidak terlalu campur."),
      l("Too many questions, and it learns odd days by heart.", "Terlalu banyak pertanyaan, dan ia menghafal hari yang aneh."),
    ],
  },

  "random-forest": {
    question: l("How can a whole class guess better than one clever pupil?", "Kok bisa satu kelas menebak lebih baik daripada satu murid pintar?"),
    story: [
      l("There is a giant pumpkin at the school fair. Whoever guesses its weight may take it home.", "Ada labu raksasa di bazar sekolah. Yang menebak beratnya boleh membawanya pulang."),
      l("Nine friends each look at it in their own way. One lifts it. One knocks on it. One compares it with a bicycle.", "Sembilan teman melihatnya dengan cara masing-masing. Ada yang mengangkat. Ada yang mengetuk. Ada yang membandingkannya dengan sepeda."),
      l("Nobody is very good at this. Together they are.", "Tidak ada yang sangat jago. Bersama-sama mereka jago."),
    ],
    steps: [
      both(() => `Here are the nine guesses, from ${alone[0]} to ${alone.at(-1)} kg. The real weight is ${PUMPKIN} kg, but nobody knows that yet.`, () => `Ini sembilan tebakannya, dari ${alone[0]} sampai ${alone.at(-1)} kg. Berat aslinya ${PUMPKIN} kg, tapi belum ada yang tahu.`),
      both((n) => `Each guess misses. Some are too low, some too high. A typical friend is off by ${n(typicalMiss(alone))} kg.`, (n) => `Tiap tebakan meleset. Ada yang terlalu rendah, ada yang terlalu tinggi. Satu teman biasanya meleset ${n(typicalMiss(alone))} kg.`),
      both((n) => `Now take the average: ${n(crowd(alone))} kg. It is off by only ${n(crowd(alone) - PUMPKIN)} kg, because high and low cancel out.`, (n) => `Sekarang ambil rata-ratanya: ${n(crowd(alone))} kg. Melesetnya hanya ${n(crowd(alone) - PUMPKIN)} kg, karena yang tinggi dan rendah saling meniadakan.`),
      both((n) => `But what if one loud voice shouts 63 first? Everybody copies it. Now the average is ${n(crowd(copied))} kg, and nothing cancels out.`, (n) => `Tapi bagaimana kalau ada suara keras yang duluan teriak 63? Semua menirunya. Sekarang rata-ratanya ${n(crowd(copied))} kg, dan tidak ada yang saling meniadakan.`),
      l("A forest is a class full of [[tree|trees]]. Each tree learns from its own mix of [[row|rows]], and each question may use only a few [[column|columns]]. So they cannot copy each other.", "Forest adalah satu kelas penuh [[tree]]. Tiap pohon belajar dari campuran [[row]] sendiri, dan tiap pertanyaan hanya boleh memakai beberapa [[column]]. Jadi mereka tidak bisa saling meniru."),
    ],
    mission: {
      text: l("These rows are full of [[noise]]. A [[leaf]] is a box at the end of a tree. Find the smallest leaf size with the best score on [[hidden]].", "Baris-baris ini penuh [[noise]]. [[leaf|Daun]] adalah kotak di ujung pohon. Cari ukuran daun terkecil dengan skor terbaik di [[hidden]]."),
      goal: { best: true },
      found: l("Bigger leaves stop each tree from chasing single odd dots. With noisy rows that helps, up to a point.", "Daun yang lebih besar mencegah tiap pohon mengejar satu titik aneh. Untuk baris yang berisik itu menolong, sampai batas tertentu."),
    },
    check: [
      q(l("Why was the average better than most friends?", "Kenapa rata-ratanya lebih baik dari kebanyakan teman?"), [l("Too high and too low cancel out", "Yang terlalu tinggi dan terlalu rendah saling meniadakan"), l("The best friend decides", "Teman terbaik yang menentukan"), l("Nine is a lucky number", "Sembilan angka keberuntungan")], 0,
        l("Look at the sticks on both sides of the real weight.", "Lihat batang di kedua sisi berat aslinya."), l("Mistakes in different directions eat each other up. What is left is close to the truth.", "Kesalahan ke arah berbeda saling menghapus. Sisanya dekat dengan kenyataan.")),
      q(l("When does asking more friends not help?", "Kapan bertanya ke lebih banyak teman tidak menolong?"), [l("When they are not experts", "Kalau mereka bukan ahli"), l("When they all copy the same friend", "Kalau semuanya meniru teman yang sama"), l("When there are more than nine", "Kalau lebih dari sembilan")], 1,
        l("What did the loud voice do?", "Apa akibat suara keras tadi?"), l("Copies share the same mistake. A hundred copies are still one opinion.", "Tiruan punya kesalahan yang sama. Seratus tiruan tetap satu pendapat.")),
      q(l("How does a forest keep its trees different?", "Bagaimana forest menjaga pohonnya tetap berbeda?"), [l("It gives each tree other rows and columns", "Memberi tiap pohon baris dan kolom yang berbeda"), l("It paints them", "Mengecatnya"), l("It lets them talk to each other", "Membiarkan mereka mengobrol")], 0,
        l("Think of lifting, knocking and comparing.", "Ingat mengangkat, mengetuk, dan membandingkan."), l("Different clues lead to different mistakes, and those can cancel out.", "Petunjuk yang berbeda membuat kesalahan yang berbeda, dan itu bisa saling meniadakan.")),
    ],
    remember: [
      l("Many different guesses, averaged, beat most single guesses.", "Banyak tebakan berbeda, kalau dirata-rata, mengalahkan kebanyakan tebakan tunggal."),
      l("It only works if the guesses make different mistakes.", "Ini hanya berhasil kalau kesalahannya berbeda-beda."),
      l("A forest is many trees that saw different rows and columns.", "Forest adalah banyak pohon yang melihat baris dan kolom berbeda."),
    ],
  },

  "gradient-boosting": {
    question: l("What if each helper only fixes what is still wrong?", "Bagaimana kalau tiap penolong hanya memperbaiki yang masih salah?"),
    story: [
      l("Remember Sari and the iced tea? Sari needs to guess how many cups will sell on a day.", "Ingat Sari dan es tehnya? Sari harus menebak berapa gelas yang terjual pada suatu hari."),
      l("This time no straight line. A queue of small helpers does the job, one after the other.", "Kali ini tanpa garis lurus. Sebaris penolong kecil mengerjakannya, satu demi satu."),
      l("Each helper looks only at what the ones before got wrong, and repairs a part of it.", "Tiap penolong hanya melihat apa yang salah dari penolong sebelumnya, lalu memperbaiki sebagian."),
    ],
    steps: [
      both((n) => `Start simple: guess ${n(flat)} cups every day. That is wrong by ${n(miss(0))} cups on average.`, (n) => `Mulai sederhana: tebak ${n(flat)} gelas setiap hari. Rata-rata melesetnya ${n(miss(0))} gelas.`),
      l("Measure what is left over for each day. Those sticks are the only thing the first helper gets to see.", "Ukur sisanya untuk tiap hari. Batang-batang itulah satu-satunya yang dilihat penolong pertama."),
      both((n) => `The first helper is a tiny [[tree]] with one question: hot or cool? We add only ${n(PART * 100)}% of its advice, to be careful. The miss drops to ${n(miss(1), 1)}.`, (n) => `Penolong pertama adalah [[tree]] mungil dengan satu pertanyaan: panas atau sejuk? Kita hanya menambahkan ${n(PART * 100)}% dari sarannya, supaya hati-hati. Melesetnya turun menjadi ${n(miss(1), 1)}.`),
      both((n) => `The next helper looks at the new leftovers, and so on. After five [[round|rounds]] the miss is ${n(miss(5), 1)}. The steps already look like the real pattern.`, (n) => `Penolong berikutnya melihat sisa yang baru, dan seterusnya. Setelah lima [[round]] melesetnya ${n(miss(5), 1)}. Tangganya sudah mirip pola aslinya.`),
      both((n) => `After 200 rounds the miss is only ${n(miss(200), 1)}. Look at the zigzag: now it copies the luck of each single day. Stop earlier.`, (n) => `Setelah 200 putaran melesetnya hanya ${n(miss(200), 1)}. Lihat zigzagnya: sekarang ia meniru keberuntungan tiap hari. Berhentilah lebih awal.`),
    ],
    mission: {
      text: l("Be greedy: set the learning rate to 1 and use 400 trees. Compare its own rows with the [[hidden]].", "Jadilah serakah: atur learning rate ke 1 dan pakai 400 pohon. Bandingkan barisnya sendiri dengan [[hidden]]."),
      goal: { is: { rate: 1, trees: 400 } },
      found: l("Perfect on its own rows, and falling behind on hidden ones. Big steps and no brake end in learning by heart.", "Sempurna di barisnya sendiri, tapi tertinggal di baris tersembunyi. Langkah besar tanpa rem berakhir dengan menghafal."),
    },
    check: [
      q(l("What does helper number five try to predict?", "Apa yang coba ditebak penolong nomor lima?"), [l("The number of cups, from zero", "Jumlah gelas, mulai dari nol"), l("What the first four still got wrong", "Yang masih salah dari empat penolong pertama"), l("What helper one said", "Kata penolong pertama")], 1,
        l("What did the sticks show?", "Apa yang ditunjukkan batang-batangnya?"), l("Each helper gets only the leftovers. That is why the guesses are added up, not averaged.", "Tiap penolong hanya mendapat sisanya. Karena itu tebakannya dijumlahkan, bukan dirata-rata.")),
      q(l("Why add only a part of each helper's advice?", "Kenapa hanya menambahkan sebagian saran tiap penolong?"), [l("Small steps are easier to correct later", "Langkah kecil lebih mudah diperbaiki nanti"), l("It is faster", "Supaya lebih cepat"), l("The helpers are paid less", "Bayaran penolongnya lebih sedikit")], 0,
        l("One helper may be fooled by an odd day.", "Satu penolong bisa tertipu oleh hari yang aneh."), l("With small steps no single helper can spoil the result. You need more of them, though.", "Dengan langkah kecil, tidak ada satu penolong yang bisa merusak hasilnya. Tapi kamu butuh lebih banyak penolong.")),
      q(l("The miss on your own days keeps falling. When do you stop?", "Kesalahan di hari-harimu sendiri terus turun. Kapan kamu berhenti?"), [l("Never", "Tidak pernah"), l("When it reaches zero", "Saat mencapai nol"), l("When hidden rows stop getting better", "Saat baris tersembunyi berhenti membaik")], 2,
        l("Think of the zigzag at the end.", "Ingat zigzag di akhir."), l("From that point on it only learns luck. This is called early stopping.", "Mulai titik itu ia hanya belajar keberuntungan. Ini namanya early stopping.")),
    ],
    remember: [
      l("Each small tree repairs what is still wrong.", "Tiap pohon kecil memperbaiki yang masih salah."),
      l("Small steps and more trees usually end better.", "Langkah kecil dan lebih banyak pohon biasanya berakhir lebih baik."),
      l("Stop when hidden rows no longer improve.", "Berhenti saat baris tersembunyi tidak lagi membaik."),
    ],
  },

  lightgbm: {
    question: l("How do you find a good cut without trying every place?", "Bagaimana menemukan potongan bagus tanpa mencoba semua tempat?"),
    story: [
      both(() => `Which children can reach the top shelf? ${children.length} children stand in line, from short to tall.`, () => `Anak mana yang bisa meraih rak teratas? ${children.length} anak berbaris dari yang pendek ke yang tinggi.`),
      l("You look for one height that separates yes from no. You could test every gap in the line.", "Kamu mencari satu tinggi yang memisahkan ya dan tidak. Kamu bisa menguji setiap celah di barisan."),
      l("With forty children that is fine. With ten million it takes all day.", "Untuk empat puluh anak tidak masalah. Untuk sepuluh juta, bisa seharian."),
    ],
    steps: [
      l("Each mark is one child. A circle can reach the shelf, a cross cannot.", "Tiap tanda adalah satu anak. Lingkaran bisa meraih raknya, silang tidak bisa."),
      both(() => `The slow way tries all ${everyCut.length} gaps. The best one gets ${rightWith(everyCut)} of ${children.length} children right.`, () => `Cara lambat mencoba semua ${everyCut.length} celah. Yang terbaik benar untuk ${rightWith(everyCut)} dari ${children.length} anak.`),
      both(() => `The fast way first puts neighbours into ${BINS} boxes. Now only the ${boxCuts.length} borders between boxes are left to try.`, () => `Cara cepat lebih dulu memasukkan tetangga ke ${BINS} kotak. Sekarang hanya ${boxCuts.length} batas antar kotak yang perlu dicoba.`),
      both(() => `The best border gets ${rightWith(boxCuts)} of ${children.length}. That is almost as good, for a fraction of the work.`, () => `Batas terbaiknya benar ${rightWith(boxCuts)} dari ${children.length}. Hampir sama bagusnya, dengan jauh lebih sedikit kerja.`),
      l("LightGBM saves work a second time. It always splits the [[leaf]] that helps most next, and leaves the tidy ones alone. So its trees grow crooked.", "LightGBM berhemat sekali lagi. Ia selalu memecah [[leaf|daun]] yang paling menolong, dan membiarkan yang sudah rapi. Jadi pohonnya tumbuh miring."),
    ],
    mission: {
      text: l("num_leaves says how many [[leaf|leaves]] each tree may have. Find the number with the best score on [[hidden]].", "num_leaves menentukan berapa [[leaf|daun]] yang boleh dimiliki tiap pohon. Cari jumlah dengan skor terbaik di [[hidden]]."),
      goal: { best: true },
      found: l("Very few leaves win here, because there are only 160 rows. Trees that chase the best leaf run wild quickly on small data.", "Di sini daun yang sangat sedikit menang, karena barisnya hanya 160. Pohon yang mengejar daun terbaik cepat menjadi liar di data kecil."),
    },
    check: [
      q(l("Why put the children into boxes first?", "Kenapa anak-anaknya dimasukkan ke kotak dulu?"), [l("Far fewer places to try", "Jauh lebih sedikit tempat yang dicoba"), l("It looks nicer", "Lebih enak dilihat"), l("To make them taller", "Supaya mereka lebih tinggi")], 0,
        both(() => `Compare ${everyCut.length} gaps with ${boxCuts.length} borders.`, () => `Bandingkan ${everyCut.length} celah dengan ${boxCuts.length} batas.`), l("The number of boxes stays the same, even with ten million rows. That is why it is so fast.", "Jumlah kotaknya tetap sama, bahkan untuk sepuluh juta baris. Karena itu ia sangat cepat.")),
      q(l("What do you lose with boxes?", "Apa yang hilang kalau memakai kotak?"), [l("Half of the children", "Separuh anaknya"), l("Everything", "Semuanya"), l("A little precision, because you cannot cut inside a box", "Sedikit ketelitian, karena tidak bisa memotong di dalam kotak")], 2,
        both(() => `${rightWith(everyCut)} right against ${rightWith(boxCuts)} right.`, () => `${rightWith(everyCut)} benar dibanding ${rightWith(boxCuts)} benar.`), l("The best place was just inside a box. The nearest border was nearly as good.", "Tempat terbaiknya ada di dalam sebuah kotak. Batas terdekatnya hampir sama bagus.")),
      q(l("A tree always splits its most useful leaf. What is the danger with few rows?", "Pohon selalu memecah daun yang paling berguna. Apa bahayanya kalau barisnya sedikit?"), [l("It becomes slow", "Menjadi lambat"), l("It keeps digging in one corner and learns odd rows by heart", "Ia terus menggali di satu sudut dan menghafal baris aneh"), l("It stops too early", "Berhenti terlalu cepat")], 1,
        l("Crooked trees can get very deep on one side.", "Pohon miring bisa sangat dalam di satu sisi."), l("Allow fewer leaves, or ask for more rows in each leaf.", "Izinkan lebih sedikit daun, atau minta lebih banyak baris di tiap daun.")),
    ],
    remember: [
      l("Boxes turn millions of possible cuts into a few hundred.", "Kotak mengubah jutaan potongan menjadi beberapa ratus saja."),
      l("It always splits the most useful leaf next.", "Ia selalu memecah daun yang paling berguna berikutnya."),
      l("On small data, allow only a few leaves.", "Di data kecil, izinkan sedikit daun saja."),
    ],
  },

  xgboost: {
    question: l("Is one good Monday enough for a Monday rule?", "Apakah satu Senin yang ramai cukup untuk membuat aturan Senin?"),
    story: [
      both(() => `Sari has notes from 50 days at the tea stand. On ${saturday.days} Saturdays the stand sold about 6 cups more than usual.`, () => `Sari punya catatan 50 hari di kedai teh. Pada ${saturday.days} hari Sabtu, terjual sekitar 6 gelas lebih banyak dari biasanya.`),
      l("There is only one Monday in the notes. That Monday also sold 6 cups more.", "Hanya ada satu Senin di catatan. Senin itu juga terjual 6 gelas lebih banyak."),
      l("Should Sari believe both rules equally? You already feel that something is off.", "Apakah Sari harus percaya kedua aturan sama besarnya? Kamu pasti sudah merasa ada yang janggal."),
    ],
    steps: [
      both(() => `Two groups of days, both with 6 cups extra on average. One group has ${saturday.days} days, the other has one.`, () => `Dua kelompok hari, keduanya rata-rata 6 gelas lebih banyak. Satu kelompok berisi ${saturday.days} hari, yang lain satu.`),
      both((n) => `Gradient boosting with no brake believes both fully: plus ${n(correction(saturday, 0))} on Saturdays, plus ${n(correction(monday, 0))} on Mondays.`, (n) => `Gradient boosting tanpa rem percaya penuh pada keduanya: tambah ${n(correction(saturday, 0))} di hari Sabtu, tambah ${n(correction(monday, 0))} di hari Senin.`),
      both((n) => `XGBoost adds a brake. It pretends each group has ${BRAKE} extra day with nothing special. Saturday keeps ${n(correction(saturday, BRAKE), 1)}, Monday drops to ${n(correction(monday, BRAKE))}. That brake is a [[penalty]].`, (n) => `XGBoost menambah rem. Ia berpura-pura tiap kelompok punya ${BRAKE} hari tambahan yang biasa saja. Sabtu tetap ${n(correction(saturday, BRAKE), 1)}, Senin turun menjadi ${n(correction(monday, BRAKE))}. Rem itu adalah [[penalty]].`),
      both((n) => `A second brake: every new rule has a price, say ${PRICE} points. The Saturday rule earns ${n(saturdayEarns)} points. The Monday rule earns only ${n(mondayEarns)}.`, (n) => `Rem kedua: tiap aturan baru punya harga, misalnya ${PRICE} poin. Aturan Sabtu menghasilkan ${n(saturdayEarns)} poin. Aturan Senin hanya ${n(mondayEarns)}.`),
      l("So the Saturday rule stays and the Monday rule is thrown out. If more busy Mondays come, it can earn its place later.", "Jadi aturan Sabtu dipertahankan dan aturan Senin dibuang. Kalau Senin lain juga ramai, aturan itu bisa layak nanti."),
    ],
    mission: {
      text: l("Release one brake: raise max_depth to 10. Then pull another one: set the smallest [[leaf]] to 10 rows.", "Lepas satu rem: naikkan max_depth ke 10. Lalu tarik rem yang lain: atur [[leaf|daun]] terkecil ke 10 baris."),
      goal: { is: { depth: 10, minLeaf: 10 } },
      found: l("The second brake wins back part of what the depth had spoiled. Tiny groups like the single Monday no longer get a rule.", "Rem kedua memulihkan sebagian yang dirusak kedalaman. Kelompok mungil seperti satu Senin itu tidak lagi mendapat aturan."),
    },
    check: [
      q(l("Why does the brake hit Monday harder than Saturday?", "Kenapa remnya lebih terasa di Senin daripada Sabtu?"), [l("Mondays are less fun", "Senin kurang menyenangkan"), l("One extra day matters a lot next to one, and little next to nine", "Satu hari tambahan berarti besar di sebelah satu, dan kecil di sebelah sembilan"), l("Saturday comes later", "Sabtu datang belakangan")], 1,
        l("Share 6 cups over 2 days. Then share 54 cups over 10 days.", "Bagi 6 gelas untuk 2 hari. Lalu bagi 54 gelas untuk 10 hari."), l("Small groups are pulled strongly towards nothing special. Large groups can prove their case.", "Kelompok kecil ditarik kuat ke arah biasa saja. Kelompok besar bisa membuktikan diri.")),
      q(both(() => `A new rule earns 30 points and the price is ${PRICE}. What happens?`, () => `Aturan baru menghasilkan 30 poin dan harganya ${PRICE}. Apa yang terjadi?`), [l("It is kept", "Dipertahankan"), l("It is counted twice", "Dihitung dua kali"), l("It is thrown out", "Dibuang")], 2,
        l("Does it earn more than it costs?", "Apakah hasilnya lebih besar dari harganya?"), l("A rule has to pay for itself. That keeps the trees small.", "Aturan harus membayar dirinya sendiri. Itu menjaga pohonnya tetap kecil.")),
      q(l("Your model is perfect on its own rows and poor on hidden ones. What do you do?", "Modelmu sempurna di barisnya sendiri dan buruk di baris tersembunyi. Apa yang kamu lakukan?"), [l("Pull the brakes harder", "Tarik remnya lebih kuat"), l("Make the trees deeper", "Buat pohonnya lebih dalam"), l("Remove the hidden rows", "Buang baris tersembunyinya")], 0,
        l("It made too many rules for single rows.", "Ia membuat terlalu banyak aturan untuk satu baris."), l("Less depth, bigger leaves or a higher penalty all say: prove it first.", "Kedalaman lebih kecil, daun lebih besar, atau penalti lebih tinggi semuanya berkata: buktikan dulu.")),
    ],
    remember: [
      l("Few days are weak proof, even if the number looks big.", "Sedikit hari adalah bukti lemah, walau angkanya tampak besar."),
      l("XGBoost shrinks the advice of small groups.", "XGBoost mengecilkan saran dari kelompok kecil."),
      l("A new rule must earn more than it costs.", "Aturan baru harus menghasilkan lebih dari harganya."),
    ],
  },

  catboost: {
    question: l("How good is a food stall that had only one visitor?", "Seberapa enak warung yang baru punya satu pengunjung?"),
    story: [
      l("There are three food stalls: A, B and C. A model cannot calculate with letters, so each stall needs a number.", "Ada tiga warung: A, B, dan C. Model tidak bisa menghitung dengan huruf, jadi tiap warung butuh angka."),
      l("A good number is the share of visitors who liked it. We have eight visitors, standing in a queue.", "Angka yang bagus adalah porsi pengunjung yang suka. Kita punya delapan pengunjung yang mengantre."),
      l("But there is a trap: your own answer hides inside that number.", "Tapi ada jebakan: jawabanmu sendiri bersembunyi di dalam angka itu."),
    ],
    steps: [
      l("Here is the queue. Each visitor went to one stall. A tick means they liked it, a cross means they did not.", "Ini antreannya. Tiap pengunjung pergi ke satu warung. Centang berarti suka, silang berarti tidak."),
      both((n) => `Replace each letter by its share of happy visitors. A gets ${n(stallMean("A") * 100)}%, B gets ${n(stallMean("B") * 100)}% and C gets ${n(stallMean("C") * 100)}%.`, (n) => `Ganti tiap huruf dengan porsi pengunjung yang senang. A mendapat ${n(stallMean("A") * 100)}%, B ${n(stallMean("B") * 100)}%, dan C ${n(stallMean("C") * 100)}%.`),
      l("Look at C. Only one person went there, so the number is simply that person's answer. The model can peek. That is a [[leak]].", "Lihat C. Hanya satu orang yang ke sana, jadi angkanya persis jawaban orang itu. Modelnya bisa mengintip. Itu [[leak]]."),
      both((n) => `CatBoost lets you look only at people in front of you. The first visitor sees nobody, so it gets a neutral ${n(fromBefore(order, 0) * 100)}%. The fifth sees two happy visitors of A, and gets ${n(fromBefore(order, 4) * 100)}%.`, (n) => `CatBoost hanya mengizinkanmu melihat orang di depanmu. Pengunjung pertama tidak melihat siapa pun, jadi mendapat angka netral ${n(fromBefore(order, 0) * 100)}%. Yang kelima melihat dua pengunjung A yang senang, dan mendapat ${n(fromBefore(order, 4) * 100)}%.`),
      l("The people in front see very little. So shuffle the queue and do it again with other orders. Nobody ever sees their own answer.", "Orang di depan hanya melihat sedikit. Jadi acak antreannya dan ulangi dengan urutan lain. Tidak ada yang pernah melihat jawabannya sendiri."),
    ],
    mission: {
      text: l("In this lab the shops mean nothing at all, so the honest [[score]] is 0.5. Choose the way of counting that stays honest.", "Di lab ini tokonya tidak berarti apa-apa, jadi [[score]] yang jujur adalah 0,5. Pilih cara menghitung yang tetap jujur."),
      goal: { is: { how: "before" } },
      found: l("With everybody counted, the training rows promise a lot from pure luck. With only the rows before, the promise falls to about 0.5.", "Kalau semua dihitung, baris latih menjanjikan banyak dari keberuntungan saja. Kalau hanya baris sebelumnya, janjinya turun ke sekitar 0,5."),
    },
    check: [
      q(l("Why is 100% for stall C suspicious?", "Kenapa 100% untuk warung C mencurigakan?"), [l("C is too expensive", "C terlalu mahal"), l("It is one visitor's own answer, repeated", "Itu jawaban satu pengunjung sendiri, diulang"), l("It should be 50%", "Seharusnya 50%")], 1,
        l("How many visitors did C have?", "Berapa pengunjung C?"), l("For that row the column gives the answer away. For a new visitor it says nearly nothing.", "Untuk baris itu, kolomnya membocorkan jawaban. Untuk pengunjung baru, hampir tidak berarti apa-apa.")),
      q(l("What may a visitor look at in CatBoost?", "Apa yang boleh dilihat pengunjung di CatBoost?"), [l("Only visitors earlier in the queue", "Hanya pengunjung yang lebih dulu di antrean"), l("The whole queue", "Seluruh antrean"), l("Only their own answer", "Hanya jawabannya sendiri")], 0,
        l("Where is your own answer? Not in front of you.", "Di mana jawabanmu sendiri? Bukan di depanmu."), l("Your answer comes after you looked. So it can never slip into your own number.", "Jawabanmu datang setelah kamu melihat. Jadi tidak bisa menyelinap ke angkamu sendiri.")),
      q(l("When is this trick most useful?", "Kapan trik ini paling berguna?"), [l("When all columns are numbers", "Kalau semua kolomnya angka"), l("When there is one stall", "Kalau hanya ada satu warung"), l("When a column has many names with few rows each", "Kalau sebuah kolom punya banyak nama dengan sedikit baris")], 2,
        l("Which stall caused the trouble?", "Warung mana yang bermasalah?"), l("Cities, shops, brands: the rarer a name, the more its average is just one answer.", "Kota, toko, merek: makin jarang sebuah nama, makin rata-ratanya cuma satu jawaban.")),
    ],
    remember: [
      l("A name can become a number: how often it went well.", "Nama bisa menjadi angka: seberapa sering hasilnya baik."),
      l("Never let a row see its own answer.", "Jangan biarkan baris melihat jawabannya sendiri."),
      l("CatBoost only looks at the rows before, in a shuffled order.", "CatBoost hanya melihat baris sebelumnya, dalam urutan acak."),
    ],
  },

  "extra-trees": {
    question: l("Can many careless cuts make a smooth slope?", "Bisakah banyak potongan asal-asalan membuat lereng yang halus?"),
    story: [
      l("Back to the tea stand: hotter days, more cups. We want to turn temperature into a guess.", "Kembali ke kedai teh: makin panas, makin banyak gelas. Kita mau mengubah suhu menjadi tebakan."),
      l("One careful helper measures for a long time and makes one perfect cut between cool and hot.", "Satu penolong teliti mengukur lama sekali dan membuat satu potongan sempurna antara sejuk dan panas."),
      l("Many quick helpers just cut anywhere. That sounds silly. Watch what happens.", "Banyak penolong cepat memotong di mana saja. Kedengarannya konyol. Lihat apa yang terjadi."),
    ],
    steps: [
      both(() => `These are the ${tea.length} days again. Further right is hotter, higher up is more cups.`, () => `Ini lagi ${tea.length} hari tadi. Makin ke kanan makin panas, makin ke atas makin banyak gelas.`),
      both((n) => `The careful helper finds the best single cut. The guess is one big step, off by ${n(teaMiss(oneCut()), 1)} cups on average.`, (n) => `Penolong teliti menemukan satu potongan terbaik. Tebakannya satu anak tangga besar, rata-rata meleset ${n(teaMiss(oneCut()), 1)} gelas.`),
      both((n) => `One quick helper cuts at a random place. That is worse: off by ${n(teaMiss(randomCuts(1)), 1)}.`, (n) => `Satu penolong cepat memotong di tempat acak. Hasilnya lebih buruk: meleset ${n(teaMiss(randomCuts(1)), 1)}.`),
      both((n) => `Average five quick helpers. Their steps sit in different places, so the stairs get finer: ${n(teaMiss(randomCuts(5)), 1)}.`, (n) => `Rata-ratakan lima penolong cepat. Anak tangganya ada di tempat berbeda, jadi tangganya lebih halus: ${n(teaMiss(randomCuts(5)), 1)}.`),
      both((n) => `Average 200 of them. The stairs turn into a slope, off by ${n(teaMiss(randomCuts(200)), 1)}. As good as the careful helper, smoother, and nobody had to search. That is a forest of extra random [[tree|trees]].`, (n) => `Rata-ratakan 200 penolong. Tangganya menjadi lereng, meleset ${n(teaMiss(randomCuts(200)), 1)}. Sebagus penolong teliti, lebih halus, dan tidak ada yang perlu mencari. Itulah hutan [[tree]] yang ekstra acak.`),
    ],
    mission: {
      text: l("Choose the pattern Rings, then use 40 [[tree|trees]] or more. Watch the edge of the inner circle.", "Pilih pola Cincin, lalu pakai 40 [[tree]] atau lebih. Perhatikan tepi lingkaran dalamnya."),
      goal: { shape: "rings", min: { trees: 40 } },
      found: l("A single tree only draws boxes. Forty random ones together draw something nearly round.", "Satu pohon hanya menggambar kotak. Empat puluh pohon acak bersama-sama menggambar sesuatu yang hampir bulat."),
    },
    check: [
      q(l("One random cut is worse than the best cut. Why use it?", "Satu potongan acak lebih buruk dari potongan terbaik. Kenapa dipakai?"), [l("Many different cuts average out to something smooth", "Banyak potongan berbeda kalau dirata-rata menjadi halus"), l("Random is always better", "Acak selalu lebih baik"), l("It uses fewer rows", "Memakai lebih sedikit baris")], 0,
        l("Look at the picture with 200 helpers.", "Lihat gambar dengan 200 penolong."), l("Each one is weak, but they are weak in different places.", "Masing-masing lemah, tapi lemahnya di tempat berbeda.")),
      q(l("Why are extra trees quick to train?", "Kenapa extra trees cepat dilatih?"), [l("They have no leaves", "Tidak punya daun"), l("They skip the search for the best cut", "Melewati pencarian potongan terbaik"), l("They look at one row only", "Hanya melihat satu baris")], 1,
        l("What did the careful helper spend time on?", "Apa yang membuat penolong teliti lama?"), l("Real extra trees draw one random cut per column and keep the best of those few.", "Extra trees yang asli mengundi satu potongan acak per kolom dan menyimpan yang terbaik dari yang sedikit itu.")),
      q(l("Is it always better than a random forest?", "Apakah selalu lebih baik dari random forest?"), [l("Yes, always", "Ya, selalu"), l("No, never", "Tidak pernah"), l("No, so try both", "Tidak, jadi coba keduanya")], 2,
        l("In our tests each of them won once.", "Di pengujian kami masing-masing pernah menang."), l("It costs little to try both. They also make different mistakes, which is useful when you mix models.", "Mencoba keduanya murah. Kesalahannya juga berbeda, dan itu berguna saat mencampur model.")),
    ],
    remember: [
      l("One random cut is poor. Hundreds together are smooth.", "Satu potongan acak itu buruk. Ratusan bersama-sama menjadi halus."),
      l("No search for the best cut, so it is fast.", "Tidak mencari potongan terbaik, jadi cepat."),
      l("Try it next to a random forest, and keep the better one.", "Coba di samping random forest, dan simpan yang lebih baik."),
    ],
  },

  adaboost: {
    question: l("Which words should you practise again tonight?", "Kata mana yang harus kamu latih lagi malam ini?"),
    story: [
      both(() => `Tomorrow is a spelling test with ${spelling} words. You do not have much time.`, () => `Besok ada tes mengeja dengan ${spelling} kata. Waktumu tidak banyak.`),
      l("You could practise all words again and again. Or you could spend more time on the ones you got wrong.", "Kamu bisa mengulang semua kata terus-menerus. Atau kamu bisa lebih lama melatih yang salah."),
      l("AdaBoost does the second, and it never forgets who was a good helper.", "AdaBoost memilih yang kedua, dan ia selalu ingat siapa penolong yang bagus."),
    ],
    steps: [
      both(() => `At first every word gets the same attention: one part in ${spelling}.`, () => `Awalnya tiap kata mendapat perhatian yang sama: satu bagian dari ${spelling}.`),
      both((n) => `The first helper tests you. ${wrongRounds[0].length} of ${spelling} words are wrong. That is ${n((wrongRounds[0].length / spelling) * 100)}% of the attention.`, (n) => `Penolong pertama mengujimu. ${wrongRounds[0].length} dari ${spelling} kata salah. Itu ${n((wrongRounds[0].length / spelling) * 100)}% dari perhatian.`),
      both((n) => `Now the wrong words grow. Each gets ${n(share[2] * 100)}% of the attention, the others only ${n(share[0] * 100)}%. The two hard words now fill half the evening.`, (n) => `Sekarang kata yang salah membesar. Masing-masing mendapat ${n(share[2] * 100)}% perhatian, yang lain hanya ${n(share[0] * 100)}%. Dua kata sulit itu kini mengisi separuh malam.`),
      l("The second helper gets both hard words right, and misses one easy one. Its [[round]] went better, because it lost less attention.", "Penolong kedua benar di kedua kata sulit, dan salah di satu kata mudah. [[round|Putarannya]] lebih baik, karena kehilangan lebih sedikit perhatian."),
      both((n) => `In the end all helpers vote. Better helpers speak louder: the first with ${n(voice(0), 1)}, the second with ${n(voice(1), 1)}.`, (n) => `Di akhir semua penolong memberi suara. Penolong yang lebih baik bersuara lebih keras: yang pertama ${n(voice(0), 1)}, yang kedua ${n(voice(1), 1)}.`),
    ],
    mission: {
      text: l("Go on for 200 [[round|rounds]]. Watch what the extra rounds do to its own rows, and to the [[hidden]].", "Lanjutkan sampai 200 [[round]]. Lihat akibat putaran tambahan itu di barisnya sendiri, dan di [[hidden]]."),
      goal: { is: { trees: 200 } },
      found: l("Its own rows look better and better, hidden rows do not. It keeps studying rows that are only odd.", "Barisnya sendiri terlihat makin bagus, baris tersembunyi tidak. Ia terus mempelajari baris yang sebenarnya cuma aneh."),
    },
    check: [
      q(l("What happens to a word you spelled wrong?", "Apa yang terjadi pada kata yang salah kamu eja?"), [l("It is removed", "Dibuang"), l("Nothing", "Tidak ada"), l("It gets more attention in the next round", "Mendapat lebih banyak perhatian di putaran berikutnya")], 2,
        l("Which bars grew in the picture?", "Batang mana yang membesar di gambar?"), l("The next helper is judged mostly on the hard words, so it learns those.", "Penolong berikutnya terutama dinilai dari kata sulit, jadi ia mempelajarinya.")),
      q(l("One word on the list is printed wrong. What does AdaBoost do with it?", "Satu kata di daftar salah cetak. Apa yang dilakukan AdaBoost?"), [l("It studies that word more and more", "Mempelajari kata itu makin lama makin banyak"), l("It ignores the word", "Mengabaikan kata itu"), l("It repairs the word", "Memperbaiki kata itu")], 0,
        l("You can never get a misprint right. What happens to wrong words?", "Salah cetak tidak akan pernah benar. Apa yang terjadi pada kata yang salah?"), l("Wrong answers in the data pull all attention to themselves. This is its biggest weakness.", "Jawaban yang salah di data menarik semua perhatian. Itulah kelemahan terbesarnya.")),
      q(l("Who speaks loudest in the final vote?", "Siapa yang suaranya paling keras di akhir?"), [l("The first helper", "Penolong pertama"), l("The helper that made the fewest mistakes on what mattered", "Penolong dengan kesalahan paling sedikit pada yang penting"), l("All the same", "Semua sama")], 1,
        both((n) => `Compare ${n(voice(0), 1)} with ${n(voice(1), 1)}.`, (n) => `Bandingkan ${n(voice(0), 1)} dengan ${n(voice(1), 1)}.`), l("A helper that is right half of the time gets no voice at all.", "Penolong yang hanya benar separuh waktu tidak mendapat suara sama sekali.")),
    ],
    remember: [
      l("Wrong rows get more attention in the next round.", "Baris yang salah mendapat lebih banyak perhatian di putaran berikutnya."),
      l("Better helpers get a louder vote.", "Penolong yang lebih baik suaranya lebih keras."),
      l("Wrong labels in the data can fool it badly.", "Label yang salah di data bisa sangat menipunya."),
    ],
  },
};
