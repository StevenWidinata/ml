import { field, learnt, market, nets, news, station, works } from "@/lib/sim/see-image";
import { both, l, q } from "./make";
import type { Simple } from "./types";

export const lookersSimple: Record<string, Simple> = {
  resnet: {
    question: l("Why does a message get lost when thirty children whisper it on?", "Kenapa pesan hilang kalau dibisikkan lewat tiga puluh anak?"),
    story: [
      l("Thirty children stand in a line. The first whispers: Baku likes ripe mangoes.", "Tiga puluh anak berdiri berbaris. Yang pertama berbisik: Baku suka mangga matang."),
      l("The last one says: a bus hikes in pyjamas. Everybody laughs, but the message is gone.", "Yang terakhir berkata: bus mendaki pakai piyama. Semua tertawa, tapi pesannya hilang."),
      l("Next round a note goes along the line. Each child may only add a small correction. Now it arrives.", "Putaran berikutnya selembar kertas ikut berjalan. Tiap anak hanya boleh menambah koreksi kecil. Sekarang pesannya sampai."),
    ],
    steps: [
      both((n) => `A small network with 4 layers learns a curve. It is off by only ${n(nets.few.off, 2)}.`, (n) => `Jaringan kecil dengan 4 lapisan belajar sebuah kurva. Melesetnya hanya ${n(nets.few.off, 2)}.`),
      both((n) => `Now 32 layers, the same training. It should be cleverer, but it is off by ${n(nets.many.off, 2)}, even on the points it practised on.`, (n) => `Sekarang 32 lapisan, latihannya sama. Seharusnya lebih pintar, tapi melesetnya ${n(nets.many.off, 2)}, bahkan di titik yang dipakai berlatih.`),
      l("Every layer rebuilds everything. After many layers little is left of the start, and the lesson from the end hardly gets back.", "Tiap lapisan membangun ulang semuanya. Setelah banyak lapisan, awalnya hampir tidak tersisa, dan pelajaran dari ujung sulit kembali."),
      l("So we lay a short cut around each layer. What came in is passed on, and the layer adds only its correction.", "Jadi kita buat jalan pintas di tiap lapisan. Yang masuk diteruskan, dan lapisannya hanya menambah koreksinya."),
      both((n) => `Still 32 layers, now with short cuts: off by ${n(nets.short.off, 2)}. A layer that has nothing to say simply adds nothing.`, (n) => `Tetap 32 lapisan, sekarang dengan jalan pintas: meleset ${n(nets.short.off, 2)}. Lapisan yang tidak punya apa-apa untuk dikatakan cukup tidak menambah apa-apa.`),
    ],
    mission: { text: l("This network has 32 layers and learns nothing. Bring its error below 0.1 without taking a layer away. Watch how it treats its own [[row|rows]].", "Jaringan ini punya 32 lapisan dan tidak belajar apa-apa. Turunkan kesalahannya di bawah 0,1 tanpa mengurangi lapisan. Lihat [[row]]-nya sendiri."), goal: { is: { layers: 32 }, max: { off: 0.1 } },
      found: l("The layers were not too many. They only lacked a way around.", "Lapisannya tidak terlalu banyak. Hanya kurang jalan pintas.") },
    check: [
      q(l("What does a layer do in a ResNet?", "Apa yang dilakukan satu lapisan di ResNet?"), [l("It rebuilds everything", "Membangun ulang semuanya"), l("It adds a correction to what came in", "Menambah koreksi pada yang masuk"), l("It deletes the picture", "Menghapus gambarnya")], 1, l("What could each child write on the note?", "Apa yang boleh ditulis tiap anak di kertas?"), l("In plus correction is out.", "Masuk ditambah koreksi menjadi keluar.")),
      q(l("The deep plain network was bad on its own points too. What does that show?", "Jaringan dalam yang polos juga buruk di titiknya sendiri. Apa artinya?"), [l("It learned by heart", "Ia menghafal"), l("It had too few points", "Titiknya terlalu sedikit"), l("It could not learn at all", "Ia sama sekali tidak bisa belajar")], 2, l("Somebody who learns by heart is good at the old questions.", "Yang menghafal pasti pandai di soal lama."), l("Learning by heart looks different: good at home, bad outside.", "Menghafal terlihat lain: bagus di rumah, buruk di luar.")),
      q(l("Where do you find this idea today?", "Di mana ide ini dipakai sekarang?"), [l("In nearly every deep network", "Di hampir semua jaringan dalam"), l("Only in children's games", "Hanya di permainan anak"), l("Nowhere", "Tidak ada")], 0, l("Think of the networks for text.", "Ingat jaringan untuk teks."), l("Chat models have short cuts around every layer too.", "Model obrolan juga punya jalan pintas di tiap lapisan.")),
    ],
    remember: [l("Each layer only adds a correction.", "Tiap lapisan hanya menambah koreksi."), l("The short cut lets very deep networks learn.", "Jalan pintas membuat jaringan sangat dalam bisa belajar."), l("A good first model for pictures.", "Model pertama yang baik untuk gambar.")],
  },

  efficientnet: {
    question: l("How do you cook the same soup with a seventh of the work?", "Bagaimana memasak sup yang sama dengan sepertujuh tenaga?"),
    story: [
      l("In a big kitchen 32 pots are cooking. 32 cooks each want their own mix.", "Di dapur besar ada 32 panci. 32 juru masak ingin campurannya masing-masing."),
      l("If every cook stirs and tastes every pot, nobody gets any rest.", "Kalau tiap juru masak mengaduk dan mencicipi semua panci, semua kelelahan."),
      l("Smarter: first each pot gets stirred once. Then the cooks only mix from the finished pots.", "Lebih pintar: tiap panci diaduk sekali dulu. Lalu juru masak tinggal mencampur dari panci yang sudah jadi."),
    ],
    steps: [
      both(() => `Inside a network a picture has many layers, called channels. Here 32. A normal filter reads 3 by 3 places in all of them: ${works.each} numbers.`, () => `Di dalam jaringan, gambar punya banyak lapis, disebut channel. Di sini 32. Filter biasa membaca 3 kali 3 tempat di semuanya: ${works.each} angka.`),
      l("For 32 new channels we need 32 such filters. That makes 9,216 [[weight|weights]] for one single layer.", "Untuk 32 channel baru kita butuh 32 filter seperti itu. Jadi 9.216 [[weight]] untuk satu lapisan saja."),
      both(() => `Split the work. First one small filter per channel, which looks only around itself: ${works.each} numbers altogether.`, () => `Bagi pekerjaannya. Pertama satu filter kecil per channel, yang hanya melihat sekitarnya: total ${works.each} angka.`),
      l("Then mix the channels, place by place: 1,024 more. Together 1,312, a seventh of the normal way.", "Lalu campur channelnya, tempat demi tempat: 1.024 lagi. Totalnya 1.312, sepertujuh dari cara biasa."),
      l("What we saved we spend on a bigger network. Best on all three sides at once: more layers, more channels, a larger picture.", "Yang dihemat dipakai untuk jaringan yang lebih besar. Paling baik di tiga sisi sekaligus: lebih banyak lapisan, lebih banyak channel, gambar lebih besar."),
    ],
    mission: { text: l("Build a network with at least 4 layers and 64 channels, but with fewer than 20,000 [[weight|weights]].", "Bangun jaringan dengan minimal 4 lapisan dan 64 channel, tapi dengan kurang dari 20.000 [[weight]]."), goal: { min: { layers: 4, channels: 64 }, max: { weights: 20000 } },
      found: l("Twice as deep and twice as wide, for about the price of the small one.", "Dua kali lebih dalam dan dua kali lebih lebar, dengan harga kira-kira sama seperti yang kecil.") },
    check: [
      q(l("What are the two halves of the work?", "Apa dua bagian pekerjaannya?"), [l("Look around in each channel, then mix the channels", "Lihat sekitar di tiap channel, lalu campur channelnya"), l("Read, then write", "Membaca, lalu menulis"), l("Day and night", "Siang dan malam")], 0, l("What did the cooks do first?", "Apa yang dilakukan juru masak dulu?"), l("Stir each pot, then mix from the pots.", "Aduk tiap panci, lalu campur dari pancinya.")),
      q(l("You have room for a bigger network. What do you enlarge?", "Ada tempat untuk jaringan lebih besar. Apa yang kamu perbesar?"), [l("Only the layers", "Hanya lapisannya"), l("Only the picture", "Hanya gambarnya"), l("A little of everything together", "Sedikit dari semuanya bersama")], 2, l("What did the last picture show?", "Apa yang ditunjukkan gambar terakhir?"), l("Depth, width and picture size help each other.", "Kedalaman, lebar, dan ukuran gambar saling membantu.")),
      q(l("Fewer weights. Is it always faster?", "Bobotnya lebih sedikit. Apakah selalu lebih cepat?"), [l("Yes, always", "Ya, selalu"), l("No, measure it on your machine", "Tidak, ukur di mesinmu"), l("Weights do not matter at all", "Bobot sama sekali tidak penting")], 1, l("Many small steps can also take time.", "Banyak langkah kecil juga butuh waktu."), l("Graphics cards like big, plain work. Small filters can be slower than they look.", "Kartu grafis suka pekerjaan besar yang sederhana. Filter kecil bisa lebih lambat dari kelihatannya.")),
    ],
    remember: [l("Split: look around first, mix afterwards.", "Bagi: lihat sekitar dulu, campur kemudian."), l("Far fewer weights for nearly the same work.", "Jauh lebih sedikit bobot untuk kerja yang hampir sama."), l("Grow depth, width and picture together.", "Perbesar kedalaman, lebar, dan gambar bersama.")],
  },

  vit: {
    question: l("Can you read a picture like a sentence?", "Bisakah kamu membaca gambar seperti kalimat?"),
    story: [
      l("You cut a postcard into sixteen tiles and send them one after the other.", "Kamu memotong kartu pos menjadi enam belas petak dan mengirimnya satu per satu."),
      l("Your friend gets a row of tiles, like words in a sentence.", "Temanmu menerima sederet petak, seperti kata dalam kalimat."),
      l("On each back stands a number, so your friend knows where it belongs. Can your friend see the leaf?", "Di belakang tiap petak ada nomor, supaya temanmu tahu tempatnya. Bisakah temanmu melihat daunnya?"),
    ],
    steps: [
      l("A picture of a leaf.", "Gambar sehelai daun."),
      l("We cut it into 16 tiles. Every tile becomes one \"word\".", "Kita potong menjadi 16 petak. Tiap petak menjadi satu \"kata\"."),
      l("Laid out in a row, with a number for the place. Now the reader for text can read it.", "Dijajarkan, dengan nomor untuk tempatnya. Sekarang pembaca teks bisa membacanya."),
      l("Every tile may look at every other one, even across the whole picture. A stem piece finds the leaf at once.", "Tiap petak boleh melihat semua yang lain, bahkan di seberang gambar. Potongan tangkai langsung menemukan daunnya."),
      both((n) => `The price: nobody tells it that a shape is the same everywhere. A reader that must learn each place anew gets ${n(learnt[2].tiles * 100, 0)}% with 32 pictures, a sliding filter ${n(learnt[2].filter * 100, 0)}%. It needs very many [[row|pictures]].`, (n) => `Harganya: tidak ada yang memberi tahu bahwa bentuk itu sama di mana saja. Pembaca yang harus belajar tiap tempat dari awal mendapat ${n(learnt[2].tiles * 100, 0)}% dengan 32 gambar, filter yang bergeser ${n(learnt[2].filter * 100, 0)}%. Ia butuh sangat banyak [[row|gambar]].`),
    ],
    mission: { text: l("The reader learns each place anew and is only guessing. Without giving it a filter, bring it to 90% on [[hidden|hidden]] pictures.", "Pembacanya belajar tiap tempat dari awal dan hanya menebak. Tanpa memberinya filter, bawa ia ke 90% di gambar [[hidden|tersembunyi]]."), goal: { is: { reader: "place" }, min: { score: 0.9 } },
      found: l("Hundreds of pictures for two tiny shapes. That is why you take a ViT that others have already trained on millions.", "Ratusan gambar untuk dua bentuk mungil. Karena itu ambil ViT yang sudah dilatih orang lain di jutaan gambar.") },
    check: [
      q(l("What is a \"word\" for this network?", "Apa yang menjadi \"kata\" untuk jaringan ini?"), [l("The file name", "Nama filenya"), l("One tile of the picture", "Satu petak gambar"), l("A colour", "Sebuah warna")], 1, l("What did you send your friend?", "Apa yang kamu kirim ke temanmu?"), l("Often 16 by 16 pixels each.", "Sering kali 16 kali 16 piksel.")),
      q(l("Why does every tile get a number?", "Kenapa tiap petak diberi nomor?"), [l("Otherwise nobody knows where it belongs", "Kalau tidak, tidak ada yang tahu tempatnya"), l("To count the money", "Untuk menghitung uang"), l("It looks nicer", "Terlihat lebih bagus")], 0, l("What if the tiles fall on the floor?", "Bagaimana kalau petaknya jatuh ke lantai?"), l("Same tiles, other places, other picture.", "Petak sama, tempat lain, gambar lain.")),
      q(l("You have 300 pictures of your own. What do you do?", "Kamu punya 300 gambar sendiri. Apa yang kamu lakukan?"), [l("Train a ViT from zero", "Latih ViT dari nol"), l("Cut them smaller", "Potong lebih kecil"), l("Take a trained one, or a CNN", "Ambil yang sudah terlatih, atau CNN")], 2, l("How many did the reader need for two shapes?", "Berapa yang dibutuhkan pembaca tadi untuk dua bentuk?"), l("From zero it would need far more than you have.", "Dari nol ia butuh jauh lebih banyak dari yang kamu punya.")),
    ],
    remember: [l("Tiles are its words.", "Petak adalah kata-katanya."), l("Every tile can see the whole picture.", "Tiap petak bisa melihat seluruh gambar."), l("Hungry for pictures: start from a trained one.", "Lapar gambar: mulai dari yang sudah terlatih.")],
  },

  swin: {
    question: l("How does news cross a village if you only talk inside your own yard?", "Bagaimana kabar menyeberangi kampung kalau orang hanya bicara di halamannya sendiri?"),
    story: [
      l("A village has 64 houses. If everybody talks to everybody, it takes all day.", "Sebuah kampung punya 64 rumah. Kalau semua bicara dengan semua, habis seharian."),
      l("So people only talk inside their yard, sixteen houses each. That is quick, but the news stays there.", "Jadi orang hanya bicara di halamannya, masing-masing enam belas rumah. Itu cepat, tapi kabarnya berhenti di sana."),
      l("Next day they move the fences. Now old neighbours meet new ones, and the news travels on.", "Besoknya pagarnya digeser. Sekarang tetangga lama bertemu yang baru, dan kabarnya berjalan terus."),
    ],
    steps: [
      l("A picture in 64 tiles. If each looks at all, that makes 4,096 looks for one layer.", "Gambar dalam 64 petak. Kalau tiap petak melihat semuanya, itu 4.096 lirikan untuk satu lapisan."),
      l("Four windows of 16 tiles. Each looks only inside its own: 1,024 looks, a quarter.", "Empat jendela berisi 16 petak. Tiap petak hanya melihat ke dalam jendelanya: 1.024 lirikan, seperempatnya."),
      both(() => `But news from the corner never leaves its window. After three layers still only ${news.stuck.reached} tiles know it.`, () => `Tapi kabar dari sudut tidak pernah keluar dari jendelanya. Setelah tiga lapisan tetap hanya ${news.stuck.reached} petak yang tahu.`),
      both(() => `Now we shift the windows in every second layer. Tiles that were strangers are together. ${news.moved.steps[2].filter(Boolean).length} know it.`, () => `Sekarang jendelanya digeser di tiap lapisan kedua. Petak yang tadinya asing kini bersama. ${news.moved.steps[2].filter(Boolean).length} sudah tahu.`),
      l("In the third layer the windows are back, and all 64 know it. That took 3,072 looks. The larger the picture, the bigger the saving.", "Di lapisan ketiga jendelanya kembali, dan ke-64 petak tahu. Itu butuh 3.072 lirikan. Makin besar gambarnya, makin besar hematnya."),
    ],
    mission: { text: l("Bring the news to all 64 tiles, with fewer than 3,500 looks. Talking is allowed only within a [[group]].", "Sampaikan kabarnya ke semua 64 petak, dengan kurang dari 3.500 lirikan. Bicara hanya boleh di dalam satu [[group]]."), goal: { is: { reached: 64 }, max: { looks: 3500 } },
      found: l("Small windows, moved again and again. Everybody knows it in the end, for less than one big round.", "Jendela kecil yang terus digeser. Akhirnya semua tahu, lebih murah dari satu putaran besar.") },
    check: [
      q(l("Why are windows cheaper?", "Kenapa jendela lebih murah?"), [l("They are made of glass", "Terbuat dari kaca"), l("The picture gets smaller", "Gambarnya jadi lebih kecil"), l("Each tile looks at only a few others", "Tiap petak hanya melihat beberapa yang lain")], 2, l("How many does each look at now?", "Sekarang masing-masing melihat berapa?"), l("16 instead of 64.", "16, bukan 64.")),
      q(l("What happens if the windows never move?", "Apa yang terjadi kalau jendelanya tidak pernah digeser?"), [l("It gets more exact", "Jadi lebih tepat"), l("The news stays in its window", "Kabarnya tetap di jendelanya"), l("Nothing", "Tidak apa-apa")], 1, l("How many knew it after three layers?", "Berapa yang tahu setelah tiga lapisan?"), l("Only the shift connects them.", "Hanya geserannya yang menghubungkan.")),
      q(l("When is this most useful?", "Kapan ini paling berguna?"), [l("With large pictures and small things in them", "Gambar besar dengan benda kecil di dalamnya"), l("With tables", "Untuk tabel"), l("With a single tile", "Untuk satu petak")], 0, l("Where would everybody with everybody be too expensive?", "Di mana semua dengan semua jadi terlalu mahal?"), l("Finding things and marking them needs fine tiles.", "Menemukan dan menandai benda butuh petak halus.")),
    ],
    remember: [l("Look only inside small windows.", "Lihat hanya di dalam jendela kecil."), l("Then shift them, so news can travel.", "Lalu geser, supaya kabar berjalan."), l("Good for large pictures.", "Bagus untuk gambar besar.")],
  },

  yolo: {
    question: l("Three helpers point at the same cat. How many cats are there?", "Tiga pembantu menunjuk kucing yang sama. Ada berapa kucing?"),
    story: [
      l("You ask a crowd of helpers: where are the cats?", "Kamu bertanya ke banyak pembantu: di mana kucingnya?"),
      l("Here, here, here, they call. Several point at the same cat, one points at a stone, one at a cloud.", "Di sini, di sini, kata mereka. Beberapa menunjuk kucing yang sama, satu menunjuk batu, satu menunjuk awan."),
      l("Three cats sit there, but you have nine answers. Now you must tidy up.", "Ada tiga kucing, tapi kamu punya sembilan jawaban. Sekarang harus dirapikan."),
    ],
    steps: [
      l("We do not only ask what is in the picture, but also where. The answer is a box around each thing.", "Kita tidak hanya bertanya ada apa di gambar, tapi juga di mana. Jawabannya kotak di sekeliling tiap benda."),
      l("One look at the picture, and the network proposes nine boxes at once. Each says how sure it is.", "Sekali melihat gambar, jaringannya langsung mengusulkan sembilan kotak. Masing-masing mengatakan seberapa yakin."),
      both(() => `First we drop those that are less than half sure. ${market[1].kept.length} are left, still too many.`, () => `Pertama kita buang yang keyakinannya kurang dari separuh. Tersisa ${market[1].kept.length}, masih terlalu banyak.`),
      l("Then the surest box stays, and all that cover nearly the same place go. Three boxes for three cats.", "Lalu kotak yang paling yakin tetap, dan semua yang menutup tempat hampir sama dibuang. Tiga kotak untuk tiga kucing."),
      l("But careful: too strict, and the cat sitting right beside another one vanishes too.", "Tapi hati-hati: terlalu ketat, dan kucing yang duduk tepat di sebelah yang lain ikut hilang."),
    ],
    mission: { text: l("Three things, and far too many boxes. Set both sliders so that all three are found and no box is wrong. Watch the [[score]] beside each box.", "Tiga benda, dan terlalu banyak kotak. Atur kedua slider supaya ketiganya ditemukan dan tidak ada kotak salah. Lihat [[score]] di tiap kotak."), goal: { is: { hits: 3, wrong: 0 } },
      found: l("One slider removes the unsure ones, the other the doubles. You tune both on hidden pictures.", "Satu slider membuang yang ragu, yang lain membuang yang ganda. Setel keduanya di gambar tersembunyi.") },
    check: [
      q(l("What does the answer consist of?", "Jawabannya terdiri dari apa?"), [l("What it is, where, and how sure", "Apa itu, di mana, dan seberapa yakin"), l("Only a name", "Hanya nama"), l("A new picture", "Gambar baru")], 0, l("What stands beside each box?", "Apa yang tertulis di tiap kotak?"), l("A box, a kind and a number for how sure it is.", "Sebuah kotak, jenisnya, dan angka keyakinannya.")),
      q(l("Two boxes cover almost the same place. Which one stays?", "Dua kotak menutup tempat yang hampir sama. Mana yang tetap?"), [l("The bigger one", "Yang lebih besar"), l("Both", "Keduanya"), l("The surer one", "Yang lebih yakin")], 2, l("Which was looked at first?", "Mana yang dilihat lebih dulu?"), l("The surest first, its doubles go.", "Yang paling yakin dulu, gandanya dibuang.")),
      q(l("People stand close together in your pictures. What about the overlap slider?", "Orang berdiri rapat di gambarmu. Bagaimana slider tumpang tindihnya?"), [l("As strict as possible", "Seketat mungkin"), l("A bit more generous", "Sedikit lebih longgar"), l("It does not matter", "Tidak penting")], 1, l("What happened to the cat beside the other one?", "Apa yang terjadi pada kucing di sebelah yang lain?"), l("Otherwise the neighbour counts as a double.", "Kalau tidak, tetangganya dianggap ganda.")),
    ],
    remember: [l("One look, many boxes, each with how sure it is.", "Sekali lihat, banyak kotak, masing-masing dengan keyakinannya."), l("Drop the unsure ones, then the doubles.", "Buang yang ragu, lalu yang ganda."), l("Tune both settings on hidden pictures.", "Setel keduanya di gambar tersembunyi.")],
  },

  unet: {
    question: l("How do you colour in a leaf exactly up to its edge?", "Bagaimana mewarnai daun tepat sampai tepinya?"),
    story: [
      l("You want to colour a leaf in an old, dusty photo. Not a dot too much, not one too few.", "Kamu ingin mewarnai daun di foto tua yang berdebu. Tidak lebih satu titik, tidak kurang satu titik."),
      l("From far away you see at once: there is the leaf. But where exactly does it end?", "Dari jauh kamu langsung melihat: itu daunnya. Tapi di mana tepatnya ia berakhir?"),
      l("With your nose on the paper you see the edge. But is this dot leaf, or dust?", "Dengan hidung menempel di kertas kamu melihat tepinya. Tapi titik ini daun, atau debu?"),
    ],
    steps: [
      l("Here every single pixel needs an answer: leaf, or not leaf?", "Di sini tiap piksel butuh jawaban: daun, atau bukan daun?"),
      both((n) => `Only up close: the edge is fine, but every speck of dust counts as leaf. The overlap with the true leaf is ${n(field.fine.overlap * 100, 0)}%.`, (n) => `Hanya dari dekat: tepinya halus, tapi tiap butir debu dihitung daun. Tumpang tindih dengan daun aslinya ${n(field.fine.overlap * 100, 0)}%.`),
      both((n) => `Only from afar: we shrink the picture eight times. The dust is gone, but so are edge and stem. ${n(field.rough.overlap * 100, 0)}%.`, (n) => `Hanya dari jauh: gambarnya diperkecil delapan kali. Debunya hilang, tapi tepi dan tangkainya juga. ${n(field.rough.overlap * 100, 0)}%.`),
      l("So do both. Go down, to know what it is. Come up again, to say where. Bridges carry the fine picture straight across.", "Jadi lakukan keduanya. Turun, untuk tahu itu apa. Naik lagi, untuk mengatakan di mana. Jembatan membawa gambar halusnya langsung menyeberang."),
      both((n) => `Together ${n(field.both.overlap * 100, 0)}%. Drawn on paper, the way down and up looks like a U.`, (n) => `Bersama-sama ${n(field.both.overlap * 100, 0)}%. Digambar di kertas, jalan turun dan naik itu mirip huruf U.`),
    ],
    mission: { text: l("The picture was shrunk eight times, and only blocks are left. Bring the overlap above 90%, without shrinking less. Dust is [[noise]].", "Gambarnya diperkecil delapan kali, dan hanya tersisa balok. Bawa tumpang tindihnya ke atas 90%, tanpa mengurangi pengecilan. Debu itu [[noise]]."), goal: { is: { shrink: 8 }, min: { overlap: 0.9 } },
      found: l("The small picture says what, the fine one says where. Neither can do it alone.", "Gambar kecil mengatakan apa, gambar halus mengatakan di mana. Sendirian tidak ada yang bisa.") },
    check: [
      q(l("What is the answer of this network?", "Apa jawaban jaringan ini?"), [l("One word for the picture", "Satu kata untuk gambar"), l("A sound", "Sebuah bunyi"), l("An answer for every pixel", "Satu jawaban untuk tiap piksel")], 2, l("What did we colour?", "Apa yang kita warnai?"), l("The result is a picture again, called a mask.", "Hasilnya gambar lagi, disebut mask.")),
      q(l("Why shrink the picture at all?", "Kenapa gambarnya diperkecil?"), [l("To save paper", "Menghemat kertas"), l("To see what it is as a whole", "Supaya terlihat itu apa secara utuh"), l("To lose the edges", "Supaya tepinya hilang")], 1, l("What did you see from far away?", "Apa yang terlihat dari jauh?"), l("One spot alone does not say whether it is leaf or dust.", "Satu titik saja tidak mengatakan itu daun atau debu.")),
      q(l("What do the bridges carry?", "Apa yang dibawa jembatannya?"), [l("The fine details", "Rincian halusnya"), l("Cars", "Mobil"), l("The labels", "Labelnya")], 0, l("What was lost on the way down?", "Apa yang hilang di jalan turun?"), l("Edges and thin things cross over directly.", "Tepi dan benda tipis langsung menyeberang.")),
    ],
    remember: [l("Down: what is it? Up: where is it?", "Turun: itu apa? Naik: di mana?"), l("Bridges bring back the fine edges.", "Jembatan mengembalikan tepi halusnya."), l("For marking each pixel: cells, roads, fields.", "Untuk menandai tiap piksel: sel, jalan, sawah.")],
  },

  whisper: {
    question: l("How do you understand somebody in a noisy station?", "Bagaimana kamu mengerti orang di stasiun yang bising?"),
    story: [
      l("At the station it roars. Somebody asks for a ticket for the ... and a train drowns the rest.", "Di stasiun bising sekali. Seseorang meminta tiket untuk ... dan kereta menenggelamkan sisanya."),
      l("You still understand. A ticket for the soup? Hardly.", "Kamu tetap mengerti. Tiket untuk sup? Rasanya tidak."),
      l("Your ears hear half of it. What you know about language fills in the rest.", "Telingamu mendengar separuhnya. Yang kamu tahu tentang bahasa mengisi sisanya."),
    ],
    steps: [
      l("First the sound becomes a picture: time to the right, pitch upwards. Whisper takes 30 seconds at once.", "Pertama bunyinya menjadi gambar: waktu ke kanan, nada ke atas. Whisper mengambil 30 detik sekaligus."),
      both((n) => `A tiny listener with made-up sounds and much [[noise]]. Judging each word by its sound alone, it gets ${n(station.en.score[0] * 100, 0)}% right.`, (n) => `Pendengar mungil dengan bunyi buatan dan banyak [[noise]]. Kalau tiap kata dinilai dari bunyinya saja, ${n(station.id.score[0] * 100, 0)}% benar.`),
      both((n) => `Now it also knows which words like to follow each other. The same sounds, but ${n(station.en.score[1] * 100, 0)}% right.`, (n) => `Sekarang ia juga tahu kata mana yang biasa berurutan. Bunyinya sama, tapi ${n(station.id.score[1] * 100, 0)}% benar.`),
      l("So Whisper writes piece by piece. For each one it looks at the sound picture, and at what it has already written.", "Jadi Whisper menulis sepotong demi sepotong. Untuk tiap potongan ia melihat gambar bunyinya, dan apa yang sudah ditulisnya."),
      l("That has a dark side. When nobody speaks, it may still write sentences. So cut out silence first.", "Itu ada sisi gelapnya. Saat tidak ada yang bicara, ia bisa tetap menulis kalimat. Jadi buang dulu bagian yang sunyi."),
    ],
    mission: { text: l("Much [[noise]], and half of the words are wrong. Get above 90% without making the station quieter.", "Banyak [[noise]], dan sekitar separuh katanya salah. Capai di atas 90% tanpa membuat stasiunnya lebih sepi."), goal: { min: { score: 0.9, noise: 0.9 } },
      found: l("The ears stayed the same. Knowing the language made the difference.", "Telinganya tetap sama. Pengetahuan bahasanya yang membuat beda.") },
    check: [
      q(l("What does the network look at first?", "Apa yang dilihat jaringannya lebih dulu?"), [l("The sound as a picture", "Bunyi sebagai gambar"), l("The speaker's face", "Wajah pembicaranya"), l("A dictionary", "Kamus")], 0, l("What had time and pitch?", "Apa yang punya waktu dan nada?"), l("A spectrogram, as in the lesson about sound.", "Spektrogram, seperti di pelajaran tentang bunyi.")),
      q(l("A recording has long silence. What can happen?", "Rekamannya punya bagian sunyi panjang. Apa yang bisa terjadi?"), [l("It falls asleep", "Ia tertidur"), l("It invents words", "Ia mengarang kata"), l("The recording gets longer", "Rekamannya jadi lebih panjang")], 1, l("What did it write when nobody spoke?", "Apa yang ditulisnya saat tidak ada yang bicara?"), l("Cut silence away, and check the text.", "Buang bagian sunyi, dan periksa teksnya.")),
      q(l("You need to sort short sounds: bird or frog? Is Whisper the best start?", "Kamu harus memilah bunyi pendek: burung atau katak? Apakah Whisper awal terbaik?"), [l("Yes, it knows everything", "Ya, ia tahu semuanya"), l("Only with silence", "Hanya kalau sunyi"), l("No, a picture network on spectrograms is simpler", "Tidak, jaringan gambar di spektrogram lebih sederhana")], 2, l("Is there anything to write down?", "Apakah ada yang harus ditulis?"), l("Whisper is made for speech that becomes text.", "Whisper dibuat untuk ucapan yang menjadi teks.")),
    ],
    remember: [l("Sound becomes a picture, the picture becomes words.", "Bunyi menjadi gambar, gambar menjadi kata."), l("Knowing the language helps the ears.", "Pengetahuan bahasa membantu telinga."), l("Cut out silence, or it may invent words.", "Buang bagian sunyi, atau ia bisa mengarang kata.")],
  },
};
