import { fixed, type Lang, type Localized } from "@/lib/i18n";
import { bestLine, bestS, houses, jars, kicks, meanMiss, purple, sureDina, tea, trust, words } from "@/lib/sim/see";
import type { Simple } from "./types";

const l = (en: string, id: string): Localized => ({ en, id });
/** The same sentence in both languages around calculated numbers. */
const both = (en: (n: (value: number, digits?: number) => string) => string, id: (n: (value: number, digits?: number) => string) => string): Localized => {
  const n = (lang: Lang) => (value: number, digits = 0) => fixed(value, digits, lang).replace("-", "−");
  return l(en(n("en")), id(n("id")));
};
const q = (question: Localized, options: Localized[], answer: number, hint: Localized, why: Localized) => ({ question, options, answer, hint, why });

const line = bestLine(tea), flat = tea.reduce((s, p) => s + p.y, 0) / tea.length;
const curve = bestS(kicks), straight = bestLine(kicks);
export const TOMORROW = 29, NEW_JAR = { ana: 64, budi: 60 }, CALM = 1000, FROZEN = 300_000;
const guess = (penalty: number) => { const t = trust(penalty); return t.ana * NEW_JAR.ana + t.budi * NEW_JAR.budi; };
const free = trust(0), calm = trust(CALM), frozen = trust(FROZEN);
const note = sureDina(["haha", "ok"]), triple = sureDina(["haha", "haha", "haha", "ok"]);
const all = houses.length;

export const linearSimple: Record<string, Simple> = {
  "linear-regression": {
    question: l("How many cups of iced tea will we sell tomorrow?", "Besok es teh kita laku berapa gelas?"),
    story: [
      l("Sari sells iced tea in front of school. On hot days many people buy. On cool days few people do.", "Sari berjualan es teh di depan sekolah. Saat panas, banyak yang beli. Saat sejuk, sedikit yang beli."),
      l("Make too much tea and it goes to waste. Make too little and people leave thirsty. So every evening there is one question: how many cups for tomorrow?", "Kalau tehnya kebanyakan, sisanya terbuang. Kalau kurang, orang pulang kehausan. Jadi tiap malam ada satu pertanyaan: besok bikin berapa gelas?"),
      l("Sari wrote down the temperature and the cups sold on ten days. That is all we need.", "Sari mencatat suhu dan jumlah gelas yang terjual selama sepuluh hari. Itu saja yang kita butuhkan."),
    ],
    steps: [
      l("Each dot is one day. Further right means hotter. Higher up means more cups sold.", "Setiap titik adalah satu hari. Makin ke kanan makin panas. Makin ke atas makin banyak gelas terjual."),
      both((n) => `Start with a lazy guess: ${n(flat)} cups every day, hot or cool. That is a flat line.`, (n) => `Mulai dengan tebakan malas: ${n(flat)} gelas setiap hari, panas atau sejuk. Itu garis datar.`),
      both((n) => `Now measure the mistakes. Each stick shows how far the line is from the real day. On average it is wrong by ${n(meanMiss(tea, () => flat))} cups.`, (n) => `Sekarang ukur kesalahannya. Tiap batang menunjukkan jarak garis dari hari sebenarnya. Rata-rata melesetnya ${n(meanMiss(tea, () => flat))} gelas.`),
      both((n) => `Tilt the line until the sticks get short. Long sticks count extra, so the line tries hardest to fix those. Now it is wrong by about ${n(meanMiss(tea, line.at))} cups.`, (n) => `Miringkan garisnya sampai batang-batangnya pendek. Batang panjang dihitung lebih berat, jadi garis paling berusaha memperbaikinya. Sekarang melesetnya sekitar ${n(meanMiss(tea, line.at))} gelas.`),
      both((n) => `Tomorrow will be ${TOMORROW} degrees. Go up to the line, then left: about ${n(line.at(TOMORROW))} cups. Each extra degree adds about ${n(line.slope, 1)} cups. That number is the [[weight]].`, (n) => `Besok suhunya ${TOMORROW} derajat. Naik sampai garis, lalu ke kiri: sekitar ${n(line.at(TOMORROW))} gelas. Tiap tambahan satu derajat menambah sekitar ${n(line.slope, 1)} gelas. Angka itu namanya [[weight]].`),
    ],
    mission: {
      text: l("These dots make a wave, and one straight line cannot follow it. Raise the highest power until the error on [[hidden]] is the lowest.", "Titik-titik ini membentuk gelombang, dan satu garis lurus tidak bisa mengikutinya. Naikkan pangkat tertinggi sampai kesalahan di [[hidden]] paling rendah."),
      goal: { best: true, shape: "wave" },
      found: l("You found it. A few extra powers let the line bend. Too many, and it starts chasing single dots.", "Ketemu. Beberapa pangkat tambahan membuat garisnya bisa melengkung. Kalau terlalu banyak, garisnya mulai mengejar titik satu per satu."),
    },
    check: [
      q(l("What does the line do with the ten old days?", "Apa yang dilakukan garis dengan sepuluh hari yang lama?"), [l("It touches every dot", "Menyentuh semua titik"), l("It stays as close as it can to all the dots together", "Sedekat mungkin dengan semua titik sekaligus"), l("It connects the first and the last dot", "Menghubungkan titik pertama dan terakhir")], 1,
        l("Look at the sticks again. Did they all vanish, or did they get short?", "Lihat lagi batang-batangnya. Apakah semuanya hilang, atau hanya memendek?"), l("One straight line cannot touch every dot. It picks the place where the mistakes are smallest overall.", "Satu garis lurus tidak bisa menyentuh semua titik. Ia memilih tempat yang kesalahannya paling kecil secara keseluruhan.")),
      q(both((n) => `Each degree adds about ${n(line.slope, 1)} cups. Tomorrow is 2 degrees hotter than today. What changes?`, (n) => `Tiap derajat menambah sekitar ${n(line.slope, 1)} gelas. Besok 2 derajat lebih panas dari hari ini. Apa yang berubah?`), [both((n) => `About ${n(line.slope * 2)} more cups`, (n) => `Sekitar ${n(line.slope * 2)} gelas lebih banyak`), l("Twice as many cups", "Dua kali lipat gelas"), l("Nothing", "Tidak ada")], 0,
        l("Add the weight once for each degree.", "Tambahkan bobotnya satu kali untuk tiap derajat."), both((n) => `2 times ${n(line.slope, 1)} is about ${n(line.slope * 2)}. The guess goes up by the same step for every degree.`, (n) => `2 kali ${n(line.slope, 1)} sekitar ${n(line.slope * 2)}. Tebakannya naik dengan langkah yang sama untuk tiap derajat.`)),
      q(l("One day Sari typed 520 cups instead of 52. What happens to the line?", "Suatu hari Sari salah ketik 520 gelas, seharusnya 52. Apa yang terjadi pada garisnya?"), [l("It ignores the odd day", "Garis mengabaikan hari yang aneh itu"), l("It gets pulled up towards the odd day", "Garis tertarik ke atas menuju hari yang aneh itu"), l("It becomes a curve", "Garis menjadi lengkung")], 1,
        l("Long sticks count extra. How long would that stick be?", "Batang panjang dihitung lebih berat. Seberapa panjang batang itu?"), l("One huge mistake outweighs many small ones, so the line tilts to please it. Always look at the dots first.", "Satu kesalahan besar mengalahkan banyak kesalahan kecil, jadi garisnya ikut tertarik. Selalu lihat titiknya dulu.")),
    ],
    remember: [
      l("A straight line turns something you know into a guess.", "Garis lurus mengubah sesuatu yang kamu tahu menjadi tebakan."),
      l("The best line is the one with the smallest mistakes overall.", "Garis terbaik adalah yang kesalahannya paling kecil secara keseluruhan."),
      l("One wrong dot can tilt it, so draw your data first.", "Satu titik salah bisa memiringkannya, jadi gambar datamu dulu."),
    ],
  },

  "logistic-regression": {
    question: l("Will this penalty kick go in?", "Apakah tendangan ini akan gol?"),
    story: [
      l("Your class plays a game: kick the ball at the goal from any distance you like. From close by it is easy. From far away you mostly miss.", "Kelasmu main tendang bola ke gawang dari jarak bebas. Dari dekat gampang. Dari jauh lebih sering meleset."),
      l("This time the answer is not a number of cups. It is yes or no: goal or miss.", "Kali ini jawabannya bukan jumlah gelas. Jawabannya ya atau tidak: gol atau meleset."),
      l("Nobody can promise a goal. But you can say how likely it is.", "Tidak ada yang bisa menjanjikan gol. Tapi kamu bisa bilang seberapa besar kemungkinannya."),
    ],
    steps: [
      both(() => `Here are ${kicks.length} kicks. Goals sit at the top, misses at the bottom. Further right means further from the goal.`, () => `Ini ${kicks.length} tendangan. Gol ada di atas, meleset di bawah. Makin ke kanan makin jauh dari gawang.`),
      both((n) => `Try a straight line. At 20 metres it says ${n(straight.at(20) * 100)}%. A [[chance]] below zero makes no sense.`, (n) => `Coba garis lurus. Di 20 meter ia bilang ${n(straight.at(20) * 100)}%. [[chance|Peluang]] di bawah nol tidak masuk akal.`),
      l("So bend it into an S. It gets close to 100% and to 0%, and never crosses them.", "Jadi lengkungkan menjadi huruf S. Garisnya mendekati 100% dan 0%, tapi tidak pernah melewatinya."),
      both((n) => `Now you can read a chance. From 8 metres it is ${n(curve.at(8) * 100)}%. From 15 metres it is only ${n(curve.at(15) * 100)}%.`, (n) => `Sekarang kamu bisa membaca peluang. Dari 8 meter, ${n(curve.at(8) * 100)}%. Dari 15 meter, hanya ${n(curve.at(15) * 100)}%.`),
      both((n) => `Need a yes or a no? Cut at 50%, which is at ${n(curve.even, 1)} metres. Closer than that, say goal. Further away, say miss.`, (n) => `Butuh ya atau tidak? Potong di 50%, yaitu di ${n(curve.even, 1)} meter. Lebih dekat, bilang gol. Lebih jauh, bilang meleset.`),
    ],
    mission: {
      text: l("Choose the pattern Rings. One group sits inside the other, so one straight cut fails. Get above 80% on [[hidden]] by giving the [[model]] other columns.", "Pilih pola Cincin. Satu kelompok ada di dalam yang lain, jadi satu potongan lurus gagal. Dapatkan lebih dari 80% di [[hidden]] dengan memberi [[model]] kolom lain."),
      goal: { shape: "rings", cv: 0.8 },
      found: l("Yes. With the squares added, the model can measure how far a dot is from the middle. The model did not change, its columns did.", "Betul. Dengan tambahan kuadrat, model bisa mengukur jarak titik dari tengah. Modelnya tidak berubah, kolomnya yang berubah."),
    },
    check: [
      q(l("Why not use a straight line for goal or miss?", "Kenapa tidak pakai garis lurus untuk gol atau meleset?"), [l("It is too slow", "Terlalu lambat"), l("It can say less than 0% or more than 100%", "Ia bisa bilang kurang dari 0% atau lebih dari 100%"), l("It cannot use distance", "Ia tidak bisa memakai jarak")], 1,
        l("Think about what the straight line said at 20 metres.", "Ingat apa yang dikatakan garis lurus di 20 meter."), l("A chance has to stay between 0% and 100%. The S shape makes sure of that.", "Peluang harus tetap di antara 0% dan 100%. Bentuk S memastikannya.")),
      q(l("The model says 70% for a kick, and it misses. Was the model wrong?", "Model bilang 70% untuk satu tendangan, ternyata meleset. Apakah modelnya salah?"), [l("Yes, it should have said 0%", "Ya, seharusnya 0%"), l("Not necessarily: 70% also means 3 in 10 miss", "Belum tentu: 70% juga berarti 3 dari 10 meleset"), l("Yes, 70% means it always goes in", "Ya, 70% berarti selalu gol")], 1,
        l("Imagine ten kicks that all have a 70% chance.", "Bayangkan sepuluh tendangan yang semuanya berpeluang 70%."), l("You can only judge a chance over many kicks. If about 7 in 10 of them go in, the model is honest.", "Peluang hanya bisa dinilai dari banyak tendangan. Kalau sekitar 7 dari 10 masuk, modelnya jujur.")),
      q(l("You only want to say goal when you are very sure. What do you change?", "Kamu hanya mau bilang gol kalau sangat yakin. Apa yang kamu ubah?"), [l("Cut at 90% and not at 50%", "Potong di 90%, bukan di 50%"), l("Use a straight line", "Pakai garis lurus"), l("Remove the misses", "Buang tendangan yang meleset")], 0,
        l("The curve can stay the same. Where do you cut it?", "Kurvanya boleh tetap sama. Di mana kamu memotongnya?"), l("The model gives a chance. You decide how sure is sure enough.", "Model memberi peluang. Kamu yang menentukan seberapa yakin itu cukup.")),
    ],
    remember: [
      l("Use it when the answer is yes or no.", "Pakai saat jawabannya ya atau tidak."),
      l("The S shape keeps every chance between 0% and 100%.", "Bentuk S menjaga setiap peluang di antara 0% dan 100%."),
      l("The model gives the chance, and you choose where to cut.", "Model memberi peluang, dan kamu memilih di mana memotongnya."),
    ],
  },

  ridge: {
    question: l("How much should you trust two friends who always agree?", "Seberapa besar kamu percaya dua teman yang selalu sependapat?"),
    story: [
      l("There is a jar of sweets, and you must guess how many are inside. You may ask two friends, Ana and Budi.", "Ada stoples berisi permen, dan kamu harus menebak jumlahnya. Kamu boleh bertanya pada dua teman, Ana dan Budi."),
      l("They sit next to each other and whisper. So they nearly always say almost the same number.", "Mereka duduk bersebelahan dan berbisik. Jadi angka mereka hampir selalu mirip."),
      both(() => `You have seen their guesses for ${jars.length} old jars, with the true counts. How much should each friend count in your guess?`, () => `Kamu sudah melihat tebakan mereka untuk ${jars.length} stoples lama, lengkap dengan jumlah aslinya. Seberapa besar tiap teman dihitung dalam tebakanmu?`),
    ],
    steps: [
      both(() => `A new jar arrives. Ana says ${NEW_JAR.ana}, Budi says ${NEW_JAR.budi}. A good guess should land close to both.`, () => `Stoples baru datang. Ana bilang ${NEW_JAR.ana}, Budi bilang ${NEW_JAR.budi}. Tebakan yang bagus seharusnya dekat dengan keduanya.`),
      both((n) => `Plain linear regression looks at the ${jars.length} old jars and picks strange weights: ${n(free.ana, 1)} times Ana, and ${n(free.budi, 1)} times Budi. On the old jars that fits a tiny bit better.`, (n) => `Regresi linear biasa melihat ${jars.length} stoples lama dan memilih bobot aneh: ${n(free.ana, 1)} kali Ana, dan ${n(free.budi, 1)} kali Budi. Di stoples lama, itu sedikit lebih pas.`),
      both((n) => `On the new jar it goes wrong. The guess jumps to ${n(guess(0))}, far above what both friends said.`, (n) => `Di stoples baru, hasilnya kacau. Tebakannya melompat ke ${n(guess(0))}, jauh di atas angka kedua teman.`),
      both((n) => `Ridge adds a rule: big [[weight|weights]] cost points. That price is the [[penalty]]. Now both friends get about ${n((calm.ana + calm.budi) / 2, 1)}, and the guess is a calm ${n(guess(CALM))}.`, (n) => `Ridge menambah aturan: [[weight]] besar mengurangi poin. Harga itu namanya [[penalty]]. Sekarang tiap teman dapat sekitar ${n((calm.ana + calm.budi) / 2, 1)}, dan tebakannya tenang di ${n(guess(CALM))}.`),
      both((n) => `Do not overdo it. With a huge penalty each weight shrinks to ${n((frozen.ana + frozen.budi) / 2, 1)}. The guess drops to ${n(guess(FROZEN))}, because now you hardly listen to anyone.`, (n) => `Jangan berlebihan. Dengan penalti raksasa, tiap bobot mengecil jadi ${n((frozen.ana + frozen.budi) / 2, 1)}. Tebakannya turun ke ${n(guess(FROZEN))}, karena sekarang kamu hampir tidak mendengarkan siapa pun.`),
    ],
    mission: {
      text: l("This curve starts far too wild. Raise the [[penalty]] until the error on [[hidden]] is the lowest. Then go one step past it and see it get worse.", "Kurva ini awalnya terlalu liar. Naikkan [[penalty]] sampai kesalahan di [[hidden]] paling rendah. Lalu geser satu langkah lagi dan lihat hasilnya memburuk."),
      goal: { best: true },
      found: l("That is the sweet spot. Less penalty follows single dots. More penalty flattens the real pattern.", "Itu titik terbaiknya. Penalti lebih kecil mengejar titik satu per satu. Penalti lebih besar meratakan pola aslinya."),
    },
    check: [
      q(l("Why did the guess without a penalty jump so far?", "Kenapa tebakan tanpa penalti melompat jauh?"), [l("Ana and Budi are bad at guessing", "Ana dan Budi tidak pandai menebak"), l("Its big weights blew up a small difference between the friends", "Bobotnya yang besar melipatgandakan selisih kecil antara kedua teman"), l("There were too many sweets", "Permennya terlalu banyak")], 1,
        both(() => `Ana said ${NEW_JAR.ana} and Budi said ${NEW_JAR.budi}. What happens to that gap of ${NEW_JAR.ana - NEW_JAR.budi} when it is multiplied?`, () => `Ana bilang ${NEW_JAR.ana} dan Budi bilang ${NEW_JAR.budi}. Apa yang terjadi pada selisih ${NEW_JAR.ana - NEW_JAR.budi} itu kalau dikalikan?`), l("Plus a lot of one and minus a lot of the other turns a small gap into a big jump.", "Banyak plus dari satu dan banyak minus dari yang lain mengubah selisih kecil menjadi lompatan besar.")),
      q(l("What does ridge do when two columns say the same thing?", "Apa yang dilakukan ridge kalau dua kolom mengatakan hal yang sama?"), [l("It lets them share the weight", "Membagi bobotnya untuk keduanya"), l("It deletes one of them", "Menghapus salah satunya"), l("It gives both the biggest weight", "Memberi keduanya bobot terbesar")], 0,
        l("Look at the two bars after the penalty came in.", "Lihat dua batang setelah penalti masuk."), l("Two medium weights cost less than one huge plus and one huge minus. So sharing wins.", "Dua bobot sedang lebih murah daripada satu plus besar dan satu minus besar. Jadi berbagi yang menang.")),
      q(l("You set the penalty enormously high. What does the model do?", "Kamu memasang penalti yang sangat besar. Apa yang dilakukan model?"), [l("It becomes perfect", "Menjadi sempurna"), l("It almost ignores the columns", "Hampir mengabaikan kolom-kolomnya"), l("It copies the old answers", "Menyalin jawaban lama")], 1,
        l("Think of the last picture. How tall were the bars?", "Ingat gambar terakhir. Setinggi apa batangnya?"), l("Every weight is pushed towards zero, so the columns hardly matter. Too much calm is also a mistake.", "Semua bobot didorong ke nol, jadi kolomnya hampir tidak berpengaruh. Terlalu tenang juga salah.")),
    ],
    remember: [
      l("Big weights make a guess jumpy.", "Bobot besar membuat tebakan mudah melompat."),
      l("Ridge puts a price on them, so similar columns share.", "Ridge memberi harga pada bobot, jadi kolom yang mirip saling berbagi."),
      l("Test many penalties: too little is wild, too much is deaf.", "Uji banyak penalti: terlalu kecil jadi liar, terlalu besar jadi tuli."),
    ],
  },

  "naive-bayes": {
    question: l("Who wrote this secret note?", "Siapa yang menulis surat rahasia ini?"),
    story: [
      l("You find a note in your bag with no name on it. Only two people could have written it: Dina or Raka.", "Kamu menemukan surat tanpa nama di tasmu. Hanya dua orang yang mungkin menulisnya: Dina atau Raka."),
      l("You still have ten old notes from each of them. Dina writes “haha” a lot. Raka writes “ok” a lot.", "Kamu masih punya sepuluh surat lama dari masing-masing. Dina sering menulis “haha”. Raka sering menulis “ok”."),
      l("One word proves nothing. But you can count the clues and put them together.", "Satu kata tidak membuktikan apa-apa. Tapi kamu bisa menghitung petunjuknya dan menggabungkannya."),
    ],
    steps: [
      l("Here are the old notes: ten from Dina and ten from Raka. Both wrote the same number, so neither has a head start.", "Ini surat lamanya: sepuluh dari Dina dan sepuluh dari Raka. Jumlahnya sama, jadi tidak ada yang unggul lebih dulu."),
      both(() => `Count the notes with “haha”: ${words.haha.dina} of Dina's ten, and ${words.haha.raka} of Raka's ten.`, () => `Hitung surat yang berisi “haha”: ${words.haha.dina} dari sepuluh surat Dina, dan ${words.haha.raka} dari sepuluh surat Raka.`),
      both(() => `Now count “ok”: ${words.ok.dina} of Dina's ten, and ${words.ok.raka} of Raka's ten.`, () => `Sekarang hitung “ok”: ${words.ok.dina} dari sepuluh surat Dina, dan ${words.ok.raka} dari sepuluh surat Raka.`),
      both((n) => `The secret note says “haha ok”. Multiply the clues. Dina: ${n(0.8, 1)} × ${n(0.3, 1)} = ${n(note.dina, 2)}. Raka: ${n(0.2, 1)} × ${n(0.6, 1)} = ${n(note.raka, 2)}. Dina is twice as likely, so ${n(note.share * 100)}%.`, (n) => `Surat rahasianya berbunyi “haha ok”. Kalikan petunjuknya. Dina: ${n(0.8, 1)} × ${n(0.3, 1)} = ${n(note.dina, 2)}. Raka: ${n(0.2, 1)} × ${n(0.6, 1)} = ${n(note.raka, 2)}. Dina dua kali lebih mungkin, jadi ${n(note.share * 100)}%.`),
      both((n) => `Why is it called naive? If the same “haha” is listed three times, it counts as three clues. Now it says ${n(triple.share * 100)}%, although you learned nothing new.`, (n) => `Kenapa disebut naif? Kalau “haha” yang sama dicatat tiga kali, ia dihitung sebagai tiga petunjuk. Sekarang hasilnya ${n(triple.share * 100)}%, padahal kamu tidak tahu hal baru apa pun.`),
    ],
    mission: {
      text: l("This model has no setting to turn. So change the data: find a pattern and a [[noise]] level where it gets above 95% on [[hidden]].", "Model ini tidak punya setelan. Jadi ubah datanya: cari pola dan tingkat [[noise]] yang membuatnya di atas 95% di [[hidden]]."),
      goal: { cv: 0.95 },
      found: l("Clean clues make even a simple model good. Less noise helped more than any clever trick could.", "Petunjuk yang bersih membuat model sederhana pun bagus. Mengurangi noise lebih membantu daripada trik apa pun."),
    },
    check: [
      q(both(() => `“haha” is in ${words.haha.dina} of Dina's ten notes and ${words.haha.raka} of Raka's ten. A note says only “haha”. Who is more likely?`, () => `“haha” ada di ${words.haha.dina} dari sepuluh surat Dina dan ${words.haha.raka} dari sepuluh surat Raka. Sebuah surat hanya berisi “haha”. Siapa yang lebih mungkin?`), [l("Dina", "Dina"), l("Raka", "Raka"), l("Both the same", "Sama saja")], 0,
        l("Who uses the word more often?", "Siapa yang lebih sering memakai kata itu?"), both((n) => `Dina uses it four times as often, so the chance is ${n(sureDina(["haha"]).share * 100)}% for Dina.`, (n) => `Dina memakainya empat kali lebih sering, jadi peluangnya ${n(sureDina(["haha"]).share * 100)}% untuk Dina.`)),
      q(l("Raka never once wrote “bye” in ten old notes. The new note says “bye”. What goes wrong when you multiply?", "Raka tidak pernah menulis “dadah” di sepuluh surat lama. Surat baru berisi “dadah”. Apa yang salah saat dikalikan?"), [l("Nothing", "Tidak ada"), l("One zero wipes out all other clues for Raka", "Satu angka nol menghapus semua petunjuk lain untuk Raka"), l("Raka gets 100%", "Raka dapat 100%")], 1,
        l("What is 0 times anything?", "Berapa hasil 0 kali angka apa pun?"), l("Ten notes are few, so never does not mean impossible. The setting alpha adds a small count to every word to prevent this.", "Sepuluh surat itu sedikit, jadi belum pernah bukan berarti mustahil. Setelan alpha menambah hitungan kecil ke tiap kata untuk mencegahnya.")),
      q(l("When should you doubt a Naive Bayes that says 99%?", "Kapan kamu perlu ragu pada Naive Bayes yang bilang 99%?"), [l("When many clues say the same thing", "Saat banyak petunjuk mengatakan hal yang sama"), l("When the note is short", "Saat suratnya pendek"), l("Never", "Tidak pernah")], 0,
        l("What did listing “haha” three times do?", "Apa akibatnya saat “haha” dicatat tiga kali?"), l("Copies of one clue are counted again and again, so it becomes too sure. The winner is often right, the 99% often is not.", "Salinan satu petunjuk dihitung berulang-ulang, jadi ia terlalu yakin. Pemenangnya sering benar, angka 99%-nya sering tidak.")),
    ],
    remember: [
      l("Count how often each clue appears for each answer.", "Hitung seberapa sering tiap petunjuk muncul untuk tiap jawaban."),
      l("Multiply the clues, and the biggest result wins.", "Kalikan petunjuknya, dan hasil terbesar menang."),
      l("Trust who wins more than the exact percentage.", "Lebih percaya pada siapa yang menang daripada persen tepatnya."),
    ],
  },

  knn: {
    question: l("Which team does the new house cheer for?", "Rumah baru itu mendukung tim mana?"),
    story: [
      l("In this town every house cheers for one of two football teams: Purple or Teal. Families like to live near friends who cheer for the same team.", "Di kota ini tiap rumah mendukung satu dari dua tim bola: Ungu atau Toska. Keluarga suka tinggal dekat teman yang mendukung tim yang sama."),
      l("A new family moves in. You want to give them a flag, but you do not know their team.", "Sebuah keluarga baru pindah ke sini. Kamu mau memberi bendera, tapi tidak tahu tim mereka."),
      l("You could guess by looking at the houses next door.", "Kamu bisa menebak dengan melihat rumah-rumah di sebelahnya."),
    ],
    steps: [
      both(() => `This is the town. Round marks cheer for Purple, crosses cheer for Teal. There are ${purple(all)} purple houses and ${all - purple(all)} teal ones.`, () => `Ini kotanya. Tanda bulat mendukung Ungu, tanda silang mendukung Toska. Ada ${purple(all)} rumah ungu dan ${all - purple(all)} rumah toska.`),
      l("The new house is the one with the question mark. No sums, no line: just ask the neighbours.", "Rumah baru adalah yang bertanda tanya. Tanpa rumus, tanpa garis: tanya saja tetangganya."),
      l("Ask only the closest house. It says Teal. But that house is alone among purple ones, so this could be bad luck.", "Tanya hanya rumah terdekat. Jawabannya Toska. Tapi rumah itu sendirian di antara rumah ungu, jadi ini bisa saja kebetulan."),
      both(() => `Ask five neighbours. ${purple(5)} say Purple and ${5 - purple(5)} says Teal. One odd house can no longer decide alone. The number you ask is called [[k]].`, () => `Tanya lima tetangga. ${purple(5)} bilang Ungu dan ${5 - purple(5)} bilang Toska. Satu rumah aneh tidak bisa lagi menentukan sendirian. Jumlah yang kamu tanya namanya [[k]].`),
      both(() => `Ask all ${all} houses, and Teal wins ${all - purple(all)} to ${purple(all)}. It would win for every new house, wherever it stands. You stopped asking neighbours.`, () => `Tanya semua ${all} rumah, dan Toska menang ${all - purple(all)} lawan ${purple(all)}. Toska akan menang untuk setiap rumah baru, di mana pun letaknya. Kamu tidak lagi bertanya pada tetangga.`),
    ],
    mission: {
      text: l("Make the model cheat. Find a [[k]] that is 100% right on rows it has already seen, but below 90% on [[hidden]].", "Buat modelnya curang. Cari [[k]] yang 100% benar di baris yang sudah dilihatnya, tapi di bawah 90% di [[hidden]]."),
      goal: { train: 1, cvBelow: 0.9 },
      found: l("Caught. Each old house just asked itself. So never judge a model on rows it has already seen.", "Ketahuan. Tiap rumah lama hanya bertanya pada dirinya sendiri. Jadi jangan menilai model dari baris yang sudah dilihatnya."),
    },
    check: [
      q(l("Three of the five closest houses cheer for Teal, two for Purple. What does KNN say?", "Tiga dari lima rumah terdekat mendukung Toska, dua mendukung Ungu. Apa kata KNN?"), [l("Purple", "Ungu"), l("Teal", "Toska"), l("It cannot decide", "Tidak bisa memutuskan")], 1,
        l("Count the votes.", "Hitung suaranya."), l("Three votes against two. Every neighbour has one vote, and the most votes win.", "Tiga suara lawan dua. Tiap tetangga punya satu suara, dan suara terbanyak menang.")),
      q(l("Why is asking only one neighbour risky?", "Kenapa bertanya pada satu tetangga saja berisiko?"), [l("That one house may be odd", "Rumah itu bisa saja yang aneh"), l("It takes too long", "Terlalu lama"), l("One is not a real number of neighbours", "Satu bukan jumlah tetangga yang sah")], 0,
        l("What was special about the closest house in the picture?", "Apa yang istimewa dari rumah terdekat di gambar?"), l("With one vote, a single strange house decides everything. A few more votes make the answer steadier.", "Dengan satu suara, satu rumah aneh menentukan segalanya. Beberapa suara lagi membuat jawabannya lebih stabil.")),
      q(l("You compare people by age in years and height in millimetres. What decides who is close?", "Kamu membandingkan orang dari umur dalam tahun dan tinggi dalam milimeter. Apa yang menentukan siapa yang dekat?"), [l("Age", "Umur"), l("Height", "Tinggi"), l("Both the same", "Keduanya sama")], 1,
        l("Which numbers have the bigger gaps: 12 and 15, or 1,400 and 1,550?", "Angka mana yang selisihnya lebih besar: 12 dan 15, atau 1.400 dan 1.550?"), l("Millimetres make big gaps, so height drowns out age. Put both on one [[scale]] first.", "Milimeter membuat selisih besar, jadi tinggi menenggelamkan umur. Samakan dulu [[scale]] keduanya.")),
    ],
    remember: [
      l("To guess, ask the closest examples and let them vote.", "Untuk menebak, tanya contoh terdekat dan biarkan mereka memilih."),
      l("Asking one is shaky, asking everyone is useless.", "Bertanya pada satu itu goyah, bertanya pada semua itu percuma."),
      l("Close only means something when all columns share one scale.", "Dekat hanya berarti kalau semua kolom memakai skala yang sama."),
    ],
  },
};
