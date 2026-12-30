import { badRounds, cartRounds, homeGap, joins, leftShare, hillsAfter, lives, LONELY, LONG, mangoes, mapGaps, net, oddness, park, REACH, realGaps, seats, sheep, STRAY, fencesFor, MIDDLE, STRINGS, tied, usualFences, VILLAGER, walk, yard } from "@/lib/sim/see-groups";
import { both, l, q } from "./make";
import type { Simple } from "./types";

const onMap = mapGaps(seats(400)), tight = net(1), last = cartRounds.length - 1, unsure = leftShare(hillsAfter(40), mangoes[6]);

export const groupsSimple: Record<string, Simple> = {
  "k-means": {
    question: l("Where do you park three ice cream carts so nobody has to walk far?", "Di mana tiga gerobak es krim diparkir supaya tidak ada yang jalan jauh?"),
    story: [
      l("It is hot, and the park is full of children. You have three ice cream carts.", "Hari ini panas, dan taman penuh anak-anak. Kamu punya tiga gerobak es krim."),
      l("Every child walks to the nearest cart. If the carts stand badly, some children walk very far.", "Tiap anak berjalan ke gerobak terdekat. Kalau letaknya buruk, ada anak yang jalan jauh sekali."),
      l("Nobody tells you which children belong together. You have to find it out by moving the carts.", "Tidak ada yang memberi tahu anak mana yang sekelompok. Kamu harus menemukannya dengan menggeser gerobak."),
    ],
    steps: [
      both(() => `${park.length} children in the park. You put the three carts anywhere, just to begin.`, () => `${park.length} anak di taman. Kamu menaruh tiga gerobak di mana saja, sekadar untuk mulai.`),
      both((n) => `Every child goes to the nearest cart. Now there are three [[group|groups]], but the walk is long: ${n(walk(cartRounds[0]), 0)} metres on average.`, (n) => `Tiap anak pergi ke gerobak terdekat. Sekarang ada tiga [[group]], tapi jalannya jauh: rata-rata ${n(walk(cartRounds[0]), 0)} meter.`),
      both((n) => `Each cart rolls to the middle of its own children. Then every child looks again for the nearest cart. Now they walk ${n(walk(cartRounds[1]), 0)} metres.`, (n) => `Tiap gerobak bergeser ke tengah anak-anaknya. Lalu tiap anak mencari lagi gerobak terdekat. Sekarang mereka jalan ${n(walk(cartRounds[1]), 0)} meter.`),
      both((n) => `Repeat until no cart moves any more. The walk is down to ${n(walk(cartRounds[last]), 0)} metres, and each group has its own cart.`, (n) => `Ulangi sampai tidak ada gerobak yang bergeser. Jalannya tinggal ${n(walk(cartRounds[last]), 0)} meter, dan tiap kelompok punya gerobak sendiri.`),
      both((n) => `Another start can go wrong. Here two carts share one group, and nobody moves any more: ${n(walk(badRounds.at(-1)!), 0)} metres. So try several starts and keep the best.`, (n) => `Awal yang lain bisa gagal. Di sini dua gerobak berbagi satu kelompok, dan tidak ada yang bergeser lagi: ${n(walk(badRounds.at(-1)!), 0)} meter. Jadi coba beberapa awal dan simpan yang terbaik.`),
    ],
    mission: {
      text: l("The big circles are the carts. Press Next round until nothing moves any more.", "Lingkaran besar adalah gerobaknya. Tekan Putaran berikutnya sampai tidak ada yang bergeser lagi."),
      goal: { is: { done: true } },
      found: l("Done in a few rounds. Now press New random start a few times: not every start ends this well.", "Selesai dalam beberapa putaran. Sekarang tekan Awal acak baru beberapa kali: tidak semua awal berakhir sebaik ini."),
    },
    check: [
      q(l("Which two things does k-means repeat?", "Dua hal apa yang diulang k-means?"), [l("Add a cart, remove a cart", "Tambah gerobak, buang gerobak"), l("Go to the nearest cart, move the cart to the middle", "Pergi ke gerobak terdekat, geser gerobak ke tengah"), l("Ask a question, split the group", "Ajukan pertanyaan, bagi kelompoknya")], 1,
        l("What did the children do, and what did the carts do?", "Apa yang dilakukan anak-anak, dan apa yang dilakukan gerobak?"), l("Both steps make the walk shorter or leave it the same. So it always stops.", "Kedua langkah membuat jalannya lebih pendek atau tetap. Jadi pasti berhenti.")),
      q(l("The carts stopped in a bad place. What helps?", "Gerobaknya berhenti di tempat yang buruk. Apa yang menolong?"), [l("Try again from other starting places", "Coba lagi dari tempat awal lain"), l("Wait longer", "Menunggu lebih lama"), l("Send some children home", "Menyuruh beberapa anak pulang")], 0,
        l("Would anything still move if you waited?", "Apakah masih ada yang bergeser kalau kamu menunggu?"), l("The start decides where it ends. The computer usually tries ten and keeps the best.", "Awalnya menentukan akhirnya. Komputer biasanya mencoba sepuluh dan menyimpan yang terbaik.")),
      q(l("Who chooses the number of groups?", "Siapa yang menentukan jumlah kelompok?"), [l("The carts", "Gerobaknya"), l("The children", "Anak-anaknya"), l("You do", "Kamu")], 2,
        l("Who brought three carts?", "Siapa yang membawa tiga gerobak?"), l("That number is the k. With ten carts it would happily make ten groups.", "Angka itulah k-nya. Dengan sepuluh gerobak ia akan membuat sepuluh kelompok juga.")),
    ],
    remember: [
      l("Go to the nearest centre, move the centre to the middle, repeat.", "Pergi ke pusat terdekat, geser pusat ke tengah, ulangi."),
      l("Try several starts and keep the best.", "Coba beberapa awal dan simpan yang terbaik."),
      l("You choose the number, and it likes round groups.", "Kamu yang memilih jumlahnya, dan ia suka kelompok bulat."),
    ],
  },

  hierarchical: {
    question: l("Which villages would team up first?", "Desa mana yang akan bergabung lebih dulu?"),
    story: [
      l("Eight villages want to share a football team, a school and a fire engine.", "Delapan desa ingin berbagi tim sepak bola, sekolah, dan mobil pemadam."),
      l("The two nearest villages join first. Then the next nearest, and so on.", "Dua desa terdekat bergabung dulu. Lalu yang terdekat berikutnya, dan seterusnya."),
      l("In the end everybody is one big team. But somewhere on the way there was a good moment to stop.", "Akhirnya semua menjadi satu tim besar. Tapi di tengah jalan ada saat yang tepat untuk berhenti."),
    ],
    steps: [
      l("Eight villages on a map. In the beginning each one is its own [[group]].", "Delapan desa di peta. Awalnya masing-masing adalah [[group]] sendiri."),
      both((n) => `Join the two nearest, ${n(joins[0].km, 0)} km apart. Then the next two pairs. Eight groups have become five.`, (n) => `Gabungkan dua yang terdekat, jaraknya ${n(joins[0].km, 0)} km. Lalu dua pasang berikutnya. Delapan kelompok menjadi lima.`),
      l("Keep going. A group can take in one more village, too. Now there are three groups.", "Teruskan. Sebuah kelompok juga bisa menerima satu desa lagi. Sekarang ada tiga kelompok."),
      both((n) => `Write down every join as a bridge. The higher the bridge, the farther apart they were. The last one sits at ${n(joins.at(-1)!.km, 0)} km.`, (n) => `Catat tiap gabungan sebagai jembatan. Makin tinggi jembatannya, makin jauh jaraknya. Yang terakhir ada di ${n(joins.at(-1)!.km, 0)} km.`),
      both((n) => `Look for the big jump: from ${n(joins[4].km, 0)} km straight to ${n(joins[5].km, 0)} km. Cut there, and three groups fall out.`, (n) => `Cari lompatan besar: dari ${n(joins[4].km, 0)} km langsung ke ${n(joins[5].km, 0)} km. Potong di sana, dan jadilah tiga kelompok.`),
    ],
    mission: {
      text: l("Choose Stretched groups and measure by Nearest pair. Then raise the number of groups until the match is at least 0.9.", "Pilih Kelompok memanjang dan ukur dengan Pasangan terdekat. Lalu naikkan jumlah kelompok sampai kecocokannya minimal 0,9."),
      goal: { is: { scene: "stretched" }, min: { ari: 0.9 } },
      found: l("Nearest pair can follow a long shape. The extra groups are single points at the edge.", "Pasangan terdekat bisa mengikuti bentuk panjang. Kelompok tambahannya adalah titik tunggal di tepi."),
    },
    check: [
      q(l("Which two groups are joined next?", "Dua kelompok mana yang digabung berikutnya?"), [l("The two largest", "Dua yang terbesar"), l("The two nearest", "Dua yang terdekat"), l("Two at random", "Dua yang acak")], 1,
        l("Which villages joined first?", "Desa mana yang bergabung lebih dulu?"), l("What nearest means between groups is your choice: nearest pair, farthest pair or the average.", "Arti terdekat antar kelompok adalah pilihanmu: pasangan terdekat, terjauh, atau rata-rata.")),
      q(l("Where should you cut the tree of bridges?", "Di mana pohon jembatannya sebaiknya dipotong?"), [l("Where the next bridge is suddenly much higher", "Saat jembatan berikutnya tiba-tiba jauh lebih tinggi"), l("Always in the middle", "Selalu di tengah"), l("At the very top", "Di paling atas")], 0,
        l("What did the jump tell us?", "Apa yang dikatakan lompatannya?"), l("A big jump means: from here on you join things that are really far apart.", "Lompatan besar berarti: mulai dari sini kamu menggabungkan hal yang memang berjauhan.")),
      q(l("What do you get that k-means does not give you?", "Apa yang kamu dapat di sini tapi tidak dari k-means?"), [l("The right answer, always", "Jawaban yang selalu benar"), l("A faster result", "Hasil lebih cepat"), l("Every number of groups at once", "Semua jumlah kelompok sekaligus")], 2,
        l("Could you cut the same tree higher or lower?", "Bisakah pohon yang sama dipotong lebih tinggi atau lebih rendah?"), l("Build the tree once and cut it where you like. But it gets slow with very many rows.", "Buat pohonnya sekali dan potong di mana saja. Tapi ia lambat kalau barisnya sangat banyak.")),
    ],
    remember: [
      l("Join the two nearest groups, again and again.", "Gabungkan dua kelompok terdekat, berulang kali."),
      l("The tree shows how far apart they were at each join.", "Pohonnya menunjukkan jarak pada tiap gabungan."),
      l("Cut at the big jump.", "Potong di lompatan besar."),
    ],
  },

  dbscan: {
    question: l("Who belongs together when everybody holds hands?", "Siapa yang sekelompok kalau semua bergandengan tangan?"),
    story: [
      l("The teacher calls: hold hands with everybody you can reach.", "Guru berseru: gandeng semua yang bisa kamu jangkau."),
      l("In one corner there is a tight bunch. Across the yard there is a long, bent line.", "Di satu sudut ada gerombolan rapat. Melintasi halaman ada barisan panjang yang melengkung."),
      l("And three children stand alone. Nobody has to force them into a group.", "Dan tiga anak berdiri sendirian. Tidak ada yang harus memaksa mereka masuk kelompok."),
    ],
    steps: [
      both(() => `${yard.length} children in the yard. You are not told how many groups there are.`, () => `${yard.length} anak di halaman. Kamu tidak diberi tahu ada berapa kelompok.`),
      both((n) => `Every child can reach ${n(REACH, 0)} steps far. Whoever reaches at least three others stands in a crowded spot and may start a [[group]].`, (n) => `Tiap anak bisa menjangkau ${n(REACH, 0)} langkah. Siapa pun yang menjangkau minimal tiga anak lain ada di tempat ramai dan boleh memulai [[group]].`),
      l("The hands pass it on: my friend, and the friend of my friend. So a group can follow any bend.", "Tangan meneruskannya: temanku, lalu teman dari temanku. Jadi kelompoknya bisa mengikuti lekukan apa pun."),
      l("When nobody new can be reached, the group is finished. Two groups come out, and three children stay alone. The computer calls them noise.", "Kalau tidak ada lagi yang terjangkau, kelompoknya selesai. Hasilnya dua kelompok, dan tiga anak tetap sendiri. Komputer menyebut mereka noise."),
      both(() => `Arms that are too long spoil it. With a reach of ${LONG} steps nearly everybody is one big group. Too short, and nobody finds anybody.`, () => `Lengan yang terlalu panjang merusaknya. Dengan jangkauan ${LONG} langkah hampir semua jadi satu kelompok besar. Terlalu pendek, tidak ada yang bertemu siapa pun.`),
    ],
    mission: {
      text: l("The two moons are cut into pieces now. Raise the reach until both come out whole, with a match of at least 0.9.", "Kedua bulan sabit sekarang terpotong-potong. Naikkan jangkauan sampai keduanya utuh, dengan kecocokan minimal 0,9."),
      goal: { is: { scene: "moons" }, min: { ari: 0.9 } },
      found: l("Two moons, and the strays stay out as small grey crosses. One step more and both moons melt into one.", "Dua bulan sabit, dan titik nyasar tetap di luar sebagai silang abu-abu kecil. Satu langkah lagi dan keduanya melebur."),
    },
    check: [
      q(l("What does DBSCAN do with a point that is far from everybody?", "Apa yang dilakukan DBSCAN pada titik yang jauh dari semua?"), [l("Puts it in the nearest group", "Memasukkannya ke kelompok terdekat"), l("Deletes a group", "Menghapus satu kelompok"), l("Leaves it alone", "Membiarkannya sendiri")], 2,
        l("What happened to the three children?", "Apa yang terjadi pada ketiga anak itu?"), l("K-means must put everybody somewhere. DBSCAN may say: this one belongs nowhere.", "K-means harus menaruh semua di suatu tempat. DBSCAN boleh berkata: yang ini tidak masuk mana pun.")),
      q(l("Why can it find a long, bent group?", "Kenapa ia bisa menemukan kelompok panjang yang melengkung?"), [l("Because hands pass it on from child to child", "Karena tangan meneruskannya dari anak ke anak"), l("Because it looks for circles", "Karena ia mencari lingkaran"), l("Because you draw the bend", "Karena kamu menggambar lengkungannya")], 0,
        l("Does the first child reach the last one?", "Apakah anak pertama menjangkau yang terakhir?"), l("The ends of the line never touch, but there is a chain between them.", "Kedua ujung barisan tidak pernah bersentuhan, tapi ada rantai di antaranya.")),
      q(l("Everything became one single group. What do you change?", "Semuanya menjadi satu kelompok. Apa yang kamu ubah?"), [l("Make the reach longer", "Perpanjang jangkauannya"), l("Make the reach shorter", "Perpendek jangkauannya"), l("Add more points", "Tambah titik")], 1,
        l("What happened with the long arms?", "Apa yang terjadi dengan lengan panjang?"), l("The reach is the setting that matters most. It is called eps.", "Jangkauan adalah setelan yang paling penting. Namanya eps.")),
    ],
    remember: [
      l("Crowded spots grow into groups, hand in hand.", "Tempat ramai tumbuh menjadi kelompok, bergandengan tangan."),
      l("It finds any shape and the number of groups by itself.", "Ia menemukan bentuk apa pun dan jumlah kelompoknya sendiri."),
      l("Loners stay alone. The reach decides everything.", "Yang sendirian tetap sendiri. Jangkauan menentukan segalanya."),
    ],
  },

  hdbscan: {
    question: l("What if one group stands close together and another far apart?", "Bagaimana kalau satu kelompok berdiri rapat dan yang lain renggang?"),
    story: [
      l("Two groups of children whisper with their heads together. A third group plays catch and needs a lot of space.", "Dua kelompok anak berbisik dengan kepala berdekatan. Kelompok ketiga main kejar-kejaran dan butuh ruang luas."),
      l("With short arms the players find nobody. With long arms the two whispering groups become one.", "Dengan lengan pendek para pemain tidak bertemu siapa pun. Dengan lengan panjang kedua kelompok berbisik menjadi satu."),
      l("So which arm length is right? Maybe you do not have to choose one.", "Jadi panjang lengan mana yang benar? Mungkin kamu tidak perlu memilih satu."),
    ],
    steps: [
      l("Two tight [[group|groups]] close to each other, and one loose group.", "Dua [[group]] rapat yang berdekatan, dan satu kelompok renggang."),
      l("Reach 5: both tight groups are found. The loose group falls apart into loners.", "Jangkauan 5: kedua kelompok rapat ketemu. Kelompok renggang tercerai menjadi anak-anak sendirian."),
      l("Reach 22: now the loose group is whole. But the two tight groups have become one.", "Jangkauan 22: sekarang kelompok renggang utuh. Tapi kedua kelompok rapat menjadi satu."),
      both((n) => `So let the arms grow slowly, and note how long each group lives. The first is there from ${n(lives[0].from, 0)} to ${n(lives[0].to, 0)}, the loose one from ${n(lives[2].from, 0)} to ${n(lives[2].to, 0)}.`, (n) => `Jadi biarkan lengannya tumbuh perlahan, dan catat berapa lama tiap kelompok hidup. Yang pertama ada dari ${n(lives[0].from, 0)} sampai ${n(lives[0].to, 0)}, yang renggang dari ${n(lives[2].from, 0)} sampai ${n(lives[2].to, 0)}.`),
      l("Keep the groups that live long. All three come out, each with the reach that suits it.", "Simpan kelompok yang hidup lama. Ketiganya muncul, masing-masing dengan jangkauan yang cocok."),
    ],
    mission: {
      text: l("You only choose the smallest [[group]] that counts. Make it very small, and watch how many groups appear.", "Kamu hanya memilih [[group]] terkecil yang dihitung. Buat sangat kecil, dan lihat berapa kelompok yang muncul."),
      goal: { min: { groups: 6 } },
      found: l("Three points already count as a group, so every little clump gets a name. A larger smallest group calms it down.", "Tiga titik sudah dihitung sebagai kelompok, jadi tiap gumpalan kecil diberi nama. Ukuran terkecil yang lebih besar menenangkannya."),
    },
    check: [
      q(l("What was hard for DBSCAN here?", "Apa yang sulit bagi DBSCAN di sini?"), [l("Too many colours", "Terlalu banyak warna"), l("One reach had to suit tight and loose groups", "Satu jangkauan harus cocok untuk yang rapat dan yang renggang"), l("There were no groups", "Tidak ada kelompok")], 1,
        l("Compare the pictures with reach 5 and reach 22.", "Bandingkan gambar dengan jangkauan 5 dan 22."), l("HDBSCAN looks at all reaches, so each group can have its own.", "HDBSCAN melihat semua jangkauan, jadi tiap kelompok bisa punya sendiri.")),
      q(l("Which groups does HDBSCAN keep?", "Kelompok mana yang disimpan HDBSCAN?"), [l("Those that live for a long time while the arms grow", "Yang hidup lama selama lengannya tumbuh"), l("Those with the most colours", "Yang warnanya paling banyak"), l("The first three", "Tiga yang pertama")], 0,
        l("What did the long bars mean?", "Apa arti batang yang panjang?"), l("A group that vanishes at once was probably only chance.", "Kelompok yang langsung hilang mungkin cuma kebetulan.")),
      q(l("What do you have to choose yourself?", "Apa yang harus kamu pilih sendiri?"), [l("The reach", "Jangkauannya"), l("The number of groups", "Jumlah kelompoknya"), l("The smallest group that counts", "Kelompok terkecil yang dihitung")], 2,
        l("Which slider is in the simulator?", "Slider apa yang ada di simulator?"), l("That is easier to answer than a reach: how small may a group be and still be useful to you?", "Itu lebih mudah dijawab daripada jangkauan: sekecil apa kelompok yang masih berguna bagimu?")),
    ],
    remember: [
      l("Let the reach grow and watch which groups last.", "Biarkan jangkauannya tumbuh dan lihat kelompok mana yang bertahan."),
      l("Tight and loose groups can both be found.", "Kelompok rapat dan renggang sama-sama bisa ditemukan."),
      l("You only say how small a group may be.", "Kamu hanya menentukan sekecil apa kelompoknya boleh."),
    ],
  },

  gmm: {
    question: l("From which tree did this mango fall?", "Dari pohon mana mangga ini jatuh?"),
    story: [
      l("Behind the house stand two mango trees. In the morning the ground is full of mangoes.", "Di belakang rumah ada dua pohon mangga. Pagi hari tanahnya penuh mangga."),
      l("One tree is small, and its mangoes land close to the trunk. The other is wide, and drops them everywhere.", "Satu pohon kecil, dan mangganya jatuh dekat batang. Yang lain lebar, dan menjatuhkannya ke mana-mana."),
      l("For a mango in between you cannot be sure. But you can say how sure you are.", "Untuk mangga di tengah kamu tidak bisa yakin. Tapi kamu bisa bilang seberapa yakin."),
    ],
    steps: [
      both(() => `${mangoes.length} mangoes along a path, measured in metres. Forget for a moment where the trees are.`, () => `${mangoes.length} mangga di sepanjang jalan, diukur dalam meter. Lupakan dulu di mana pohonnya.`),
      l("Guess two trees. Each gets a hill: high where many mangoes should land, low where few do.", "Tebak dua pohon. Tiap pohon mendapat bukit: tinggi di tempat banyak mangga jatuh, rendah di tempat sedikit."),
      both((n) => `Now every mango is shared out. The one at ${n(mangoes[9], 1)} m belongs ${n(leftShare(hillsAfter(0), mangoes[9]) * 100, 0)}% to the left tree and the rest to the right one. That is a [[chance]], not a yes or no.`, (n) => `Sekarang tiap mangga dibagi. Yang di ${n(mangoes[9], 1)} m adalah ${n(leftShare(hillsAfter(0), mangoes[9]) * 100, 0)}% milik pohon kiri dan sisanya pohon kanan. Itu [[chance]], bukan ya atau tidak.`),
      l("Each hill moves to its own mangoes and changes its width. Then share out again, and move again.", "Tiap bukit bergeser ke mangganya sendiri dan mengubah lebarnya. Lalu bagi lagi, dan geser lagi."),
      both((n) => `At the end there is one narrow and one wide hill. The mango at ${n(mangoes[6], 1)} m is ${n(unsure * 100, 0)}% from the left tree. The model admits its doubt.`, (n) => `Akhirnya ada satu bukit sempit dan satu bukit lebar. Mangga di ${n(mangoes[6], 1)} m adalah ${n(unsure * 100, 0)}% dari pohon kiri. Modelnya mengakui keraguannya.`),
    ],
    mission: {
      text: l("The hills are seen from above here, as ovals. Allow only circles, and watch the match and the number of unsure points.", "Di sini bukitnya dilihat dari atas, sebagai oval. Izinkan hanya lingkaran, dan perhatikan kecocokan dan jumlah titik yang diragukan."),
      goal: { is: { circles: 1 } },
      found: l("Circles cannot follow long groups, so the match falls. K-means has the same trouble, because it also thinks in circles.", "Lingkaran tidak bisa mengikuti kelompok panjang, jadi kecocokannya turun. K-means punya masalah sama, karena ia juga berpikir dalam lingkaran."),
    },
    check: [
      q(l("What does it say about a point between two groups?", "Apa katanya tentang titik di antara dua kelompok?"), [l("Nothing", "Tidak ada"), l("It always picks the left one", "Selalu memilih yang kiri"), l("How likely each group is", "Seberapa mungkin tiap kelompok")], 2,
        l("What did it say about the mango in between?", "Apa katanya tentang mangga di tengah?"), l("For example 80% and 20%. K-means would only give a name.", "Misalnya 80% dan 20%. K-means hanya akan memberi satu nama.")),
      q(l("What can a hill do that a cart from k-means cannot?", "Apa yang bisa dilakukan bukit tapi tidak oleh gerobak k-means?"), [l("Be narrow, wide or long", "Menjadi sempit, lebar, atau panjang"), l("Move", "Bergeser"), l("Belong to a group", "Punya kelompok")], 0,
        l("Were the two hills equally wide?", "Apakah kedua bukitnya sama lebar?"), l("Each group has its own middle, width and direction.", "Tiap kelompok punya titik tengah, lebar, dan arahnya sendiri.")),
      q(l("How many hills does it use?", "Berapa bukit yang dipakainya?"), [l("Always two", "Selalu dua"), l("As many as you ask for", "Sebanyak yang kamu minta"), l("One for each point", "Satu untuk tiap titik")], 1,
        l("Which slider is in the simulator?", "Slider apa yang ada di simulator?"), l("There is a score called BIC that helps to choose. It asks if an extra hill is worth it.", "Ada skor bernama BIC yang membantu memilih. Ia menanyakan apakah bukit tambahan sepadan.")),
    ],
    remember: [
      l("Every group is a hill with its own width.", "Tiap kelompok adalah bukit dengan lebarnya sendiri."),
      l("Share out the points, move the hills, repeat.", "Bagi titiknya, geser bukitnya, ulangi."),
      l("You get a chance for every group, so doubt stays visible.", "Kamu mendapat peluang untuk tiap kelompok, jadi keraguan tetap terlihat."),
    ],
  },

  tsne: {
    question: l("Can you seat a class so that everybody sits next to a friend?", "Bisakah kamu mengatur duduk sekelas supaya semua duduk dekat teman?"),
    story: [
      l("Every pupil filled in a form: how much they like football, music, reading and chess.", "Tiap murid mengisi formulir: seberapa suka sepak bola, musik, membaca, dan catur."),
      l("You want a seating plan where pupils with similar answers sit together.", "Kamu ingin denah duduk dengan murid yang jawabannya mirip duduk berdekatan."),
      l("Four answers have to become two directions on the floor. Something must get lost. The question is what.", "Empat jawaban harus menjadi dua arah di lantai. Pasti ada yang hilang. Pertanyaannya, apa."),
    ],
    steps: [
      l("Start: everybody sits anywhere. The three marks show who has similar answers. The computer does not see the marks.", "Awal: semua duduk di mana saja. Tiga tanda menunjukkan siapa yang jawabannya mirip. Komputer tidak melihat tandanya."),
      l("Everybody moves a little. Each pupil is pulled to their most similar friends and pushed away from the others.", "Semua bergeser sedikit. Tiap murid ditarik ke teman yang paling mirip dan didorong menjauh dari yang lain."),
      l("After many small moves, similar pupils sit together. Who your [[neighbour|neighbours]] are can be trusted.", "Setelah banyak geseran kecil, murid yang mirip duduk bersama. Siapa [[neighbour]] siapa bisa dipercaya."),
      both((n) => `But be careful with the gaps. On the map they are nearly the same, ${n(onMap[0], 0)} and ${n(onMap[1], 0)}. In the real answers they are ${n(realGaps[0], 0)} and ${n(realGaps[1], 0)}.`, (n) => `Tapi hati-hati dengan jaraknya. Di peta hampir sama, ${n(onMap[0], 0)} dan ${n(onMap[1], 0)}. Di jawaban aslinya ${n(realGaps[0], 0)} dan ${n(realGaps[1], 0)}.`),
      l("Turn the whole plan, and it is just as good. Left, right, up and down mean nothing here.", "Putar seluruh denahnya, dan hasilnya sama bagusnya. Kiri, kanan, atas, dan bawah tidak punya arti di sini."),
    ],
    mission: {
      text: l("This is a map of handwritten digits. The slider says how many [[neighbour|neighbours]] each one looks at. Turn it down to 2.", "Ini peta digit tulisan tangan. Slider-nya menentukan berapa [[neighbour]] yang dilihat tiap digit. Turunkan ke 2."),
      goal: { is: { spread: 2 } },
      found: l("The groups crumble into tiny clumps. They are not real groups, only an effect of the setting. So always look at several settings.", "Kelompoknya hancur menjadi gumpalan kecil. Itu bukan kelompok nyata, hanya efek setelannya. Jadi selalu lihat beberapa setelan."),
    },
    check: [
      q(l("What can you trust on such a map?", "Apa yang bisa dipercaya di peta seperti ini?"), [l("How far apart the groups are", "Seberapa jauh jarak antar kelompok"), l("Who sits next to whom", "Siapa duduk dekat siapa"), l("What is on the left", "Apa yang ada di kiri")], 1,
        l("Which picture had numbers that did not fit?", "Gambar mana yang angkanya tidak cocok?"), l("Near neighbours are kept. Gaps, sizes and directions are not.", "Tetangga dekat dijaga. Jarak, ukuran, dan arah tidak.")),
      q(l("A map shows ten tiny clumps. What do you do?", "Sebuah peta menunjukkan sepuluh gumpalan kecil. Apa yang kamu lakukan?"), [l("Try other settings and look in the real columns", "Coba setelan lain dan lihat kolom aslinya"), l("Announce ten new groups", "Mengumumkan sepuluh kelompok baru"), l("Count again", "Menghitung lagi")], 0,
        l("What did the setting 2 do to the digits?", "Apa akibat setelan 2 pada digit?"), l("A pattern that is real shows up at many settings.", "Pola yang nyata muncul di banyak setelan.")),
      q(l("A new pupil arrives tomorrow. Can t-SNE put them on the old plan?", "Besok ada murid baru. Bisakah t-SNE menaruhnya di denah lama?"), [l("Yes, on the first seat", "Ya, di kursi pertama"), l("Yes, always", "Ya, selalu"), l("No, it has to make the plan again", "Tidak, denahnya harus dibuat ulang")], 2,
        l("Did we learn a rule, or only move the seats?", "Apakah kita belajar aturan, atau cuma menggeser kursi?"), l("That makes it a tool for looking, not for predicting. UMAP, the next lesson, can do it.", "Karena itu ia alat untuk melihat, bukan menebak. UMAP di pelajaran berikutnya bisa.")),
    ],
    remember: [
      l("It draws a map where similar rows sit together.", "Ia menggambar peta tempat baris yang mirip duduk berdekatan."),
      l("Trust the neighbours, not the gaps.", "Percayai tetangganya, bukan jaraknya."),
      l("Always look at several settings.", "Selalu lihat beberapa setelan."),
    ],
  },

  umap: {
    question: l("What happens if you tie everybody to their best friends with string?", "Apa yang terjadi kalau semua diikat dengan tali ke teman terdekatnya?"),
    story: [
      l("A teacher gives every child some strings. Each child ties them to the friends who are most like them.", "Seorang guru memberi tiap anak beberapa tali. Tiap anak mengikatnya ke teman yang paling mirip."),
      l("Then the teacher says: pull gently, and keep some distance from everybody else.", "Lalu guru berkata: tarik pelan-pelan, dan jaga jarak dari yang lain."),
      l("The tangle opens up. Suddenly you can see who belongs together.", "Kekusutannya terurai. Tiba-tiba kelihatan siapa yang sekelompok."),
    ],
    steps: [
      both(() => `${tied.length} children stand in a muddle. The marks show who is alike. The computer does not see the marks.`, () => `${tied.length} anak berdiri campur aduk. Tandanya menunjukkan siapa yang mirip. Komputer tidak melihat tandanya.`),
      both(() => `Each child ties strings to the ${STRINGS} most similar friends. A string shows who are [[neighbour|neighbours]] in the real answers.`, () => `Tiap anak mengikat tali ke ${STRINGS} teman yang paling mirip. Tali menunjukkan siapa [[neighbour]] siapa di jawaban aslinya.`),
      l("Now the strings pull, and everybody else pushes a little. The tangle opens into a map.", "Sekarang talinya menarik, dan yang lain sedikit mendorong. Kekusutannya terurai menjadi peta."),
      both(() => `A new child comes along and ties ${STRINGS} strings. The child hangs right beside similar friends, and the map stays as it is. t-SNE cannot do that.`, () => `Seorang anak baru datang dan mengikat ${STRINGS} tali. Anak itu tergantung tepat di dekat teman yang mirip, dan petanya tidak berubah. t-SNE tidak bisa begitu.`),
      both(() => `With only one string each, a group can tear. Now there are ${tight.pieces} pieces, although there are only three kinds of children.`, () => `Kalau masing-masing hanya punya satu tali, kelompok bisa robek. Sekarang ada ${tight.pieces} potongan, padahal hanya ada tiga jenis anak.`),
    ],
    mission: {
      text: l("Here are 60 rows of three kinds. Take away strings until the net tears into at least 10 pieces.", "Ini 60 baris dari tiga jenis. Kurangi talinya sampai jaringnya robek menjadi minimal 10 potongan."),
      goal: { min: { pieces: 10 } },
      found: l("Many small pieces, but still only three kinds of rows. A torn group is not a new group. Now try 30 strings.", "Banyak potongan kecil, tapi jenis barisnya tetap tiga. Kelompok yang robek bukan kelompok baru. Sekarang coba 30 tali."),
    },
    check: [
      q(l("What do the strings show?", "Apa yang ditunjukkan talinya?"), [l("The most similar rows", "Baris yang paling mirip"), l("The order of the rows", "Urutan barisnya"), l("The right answers", "Jawaban yang benar")], 0,
        l("To whom did each child tie a string?", "Kepada siapa tiap anak mengikat tali?"), l("First a net of neighbours, then a map of the net. That is the whole idea.", "Pertama jaring tetangga, lalu peta dari jaring itu. Itulah seluruh idenya.")),
      q(l("What can UMAP do that t-SNE cannot?", "Apa yang bisa dilakukan UMAP tapi tidak oleh t-SNE?"), [l("Keep all distances", "Menjaga semua jarak"), l("Put new rows on a finished map", "Menaruh baris baru di peta yang sudah jadi"), l("Work without neighbours", "Bekerja tanpa tetangga")], 1,
        l("What did the new child do?", "Apa yang dilakukan anak baru?"), l("So you can make the map with the training rows and use it on the test rows.", "Jadi kamu bisa membuat petanya dengan baris latih dan memakainya di baris test.")),
      q(l("You want to see the big picture, not the details. What do you do?", "Kamu ingin melihat gambaran besar, bukan detailnya. Apa yang kamu lakukan?"), [l("Use fewer strings", "Pakai lebih sedikit tali"), l("Use no strings", "Tidak memakai tali"), l("Use more strings", "Pakai lebih banyak tali")], 2,
        l("What happened with one string each?", "Apa yang terjadi dengan satu tali masing-masing?"), l("More strings tie the groups together. The usual number is 15.", "Lebih banyak tali menghubungkan kelompoknya. Jumlah yang biasa adalah 15.")),
    ],
    remember: [
      l("Tie each row to its nearest rows, then open up the net.", "Ikat tiap baris ke baris terdekatnya, lalu uraikan jaringnya."),
      l("New rows can be placed on the old map.", "Baris baru bisa ditaruh di peta lama."),
      l("Torn pieces and gaps are not proof of new groups.", "Potongan robek dan jarak bukan bukti kelompok baru."),
    ],
  },

  "isolation-forest": {
    question: l("Which sheep is alone after only a few fences?", "Domba mana yang sendirian setelah beberapa pagar saja?"),
    story: [
      l("A flock of sheep stands in a field. One of them wandered off.", "Sekawanan domba berdiri di padang. Satu di antaranya pergi menjauh."),
      l("You close your eyes and put up fences at random places, again and again.", "Kamu menutup mata dan memasang pagar di tempat acak, berulang kali."),
      l("The sheep that wandered off is soon alone in its pen. For one in the middle of the flock it takes ages.", "Domba yang menjauh segera sendirian di kandangnya. Untuk yang di tengah kawanan butuh lama sekali."),
    ],
    steps: [
      both(() => `${sheep.length} sheep. You see at once which one is odd. But how would a computer notice?`, () => `${sheep.length} domba. Kamu langsung melihat mana yang aneh. Tapi bagaimana komputer menyadarinya?`),
      l("Put up one fence at a random place. The side with our sheep stays, the other side does not matter.", "Pasang satu pagar di tempat acak. Sisi dengan domba kita dipakai, sisi lain tidak penting."),
      both(() => `One more, and the far sheep is alone. That took ${fencesFor(STRAY, 35).length} fences.`, () => `Satu lagi, dan domba yang jauh sudah sendirian. Itu butuh ${fencesFor(STRAY, 35).length} pagar.`),
      both(() => `Now for a sheep in the middle of the flock. It has company again and again. Only after ${fencesFor(MIDDLE, 35).length} fences is it alone.`, () => `Sekarang untuk domba di tengah kawanan. Ia terus punya teman. Baru setelah ${fencesFor(MIDDLE, 35).length} pagar ia sendirian.`),
      both((n) => `Once may be luck. Over 200 games the far sheep needs ${n(usualFences(STRAY), 1)} fences on average, the other one ${n(usualFences(MIDDLE), 1)}. Each game is a [[tree]], and all together are the forest.`, (n) => `Sekali bisa saja kebetulan. Dari 200 permainan, domba jauh rata-rata butuh ${n(usualFences(STRAY), 1)} pagar, yang lain ${n(usualFences(MIDDLE), 1)}. Tiap permainan adalah satu [[tree]], dan semuanya menjadi hutan.`),
    ],
    mission: {
      text: l("The ringed points are the odd ones. With 5 trees chance still has a big say. Add trees until the score is at least 0.93.", "Titik yang dilingkari adalah yang aneh. Dengan 5 pohon, kebetulan masih besar pengaruhnya. Tambah pohon sampai skornya minimal 0,93."),
      goal: { is: { scene: "odd" }, min: { auc: 0.93 } },
      found: l("With many trees the luck averages out. A score of 1 would mean: every odd point ranks above every normal one.", "Dengan banyak pohon, kebetulannya saling meniadakan. Skor 1 berarti: tiap titik aneh ada di atas semua titik biasa."),
    },
    check: [
      q(l("What makes a row odd here?", "Apa yang membuat sebuah baris aneh di sini?"), [l("It has a large number", "Angkanya besar"), l("It stands in the middle", "Ada di tengah"), l("Few random fences are enough to have it alone", "Sedikit pagar acak sudah cukup membuatnya sendirian")], 2,
        l("How many fences did the far sheep need?", "Berapa pagar yang dibutuhkan domba jauh?"), l("The fewer cuts, the odder. Nobody needs to say what normal looks like.", "Makin sedikit potongan, makin aneh. Tidak perlu ada yang menjelaskan seperti apa yang normal.")),
      q(l("Why play many games and not just one?", "Kenapa bermain berkali-kali dan bukan sekali?"), [l("Because one random game can be luck", "Karena satu permainan acak bisa kebetulan"), l("To use up the fences", "Untuk menghabiskan pagar"), l("Because the sheep move", "Karena dombanya bergerak")], 0,
        l("Could a sheep in the flock be alone early by chance?", "Bisakah domba di kawanan cepat sendirian karena kebetulan?"), l("It can. In the average of many games such luck disappears.", "Bisa. Di rata-rata banyak permainan, kebetulan itu hilang.")),
      q(l("It says a row is odd. Is the row wrong?", "Katanya sebuah baris aneh. Apakah baris itu salah?"), [l("Yes, delete it", "Ya, hapus"), l("Not always, look at it first", "Belum tentu, lihat dulu"), l("No, odd rows are always right", "Tidak, baris aneh selalu benar")], 1,
        l("Is a sheep that wandered off a broken sheep?", "Apakah domba yang menjauh itu domba rusak?"), l("Odd only means different. It may be a typing mistake, or the most interesting row of all.", "Aneh hanya berarti berbeda. Bisa salah ketik, bisa juga baris yang paling menarik.")),
    ],
    remember: [
      l("Cut at random. Whoever is alone early is odd.", "Potong acak. Siapa yang cepat sendirian, dia aneh."),
      l("Many trees take the luck out.", "Banyak pohon menghilangkan faktor kebetulan."),
      l("Odd is a reason to look, not to delete.", "Aneh adalah alasan untuk melihat, bukan menghapus."),
    ],
  },

  lof: {
    question: l("Is a house 30 metres from its neighbours a lonely house?", "Apakah rumah yang 30 meter dari tetangganya itu rumah yang kesepian?"),
    story: [
      l("In a crowded town the houses stand almost wall to wall. In a village in the hills there are big gardens in between.", "Di kota yang padat rumah-rumah hampir menempel. Di desa di bukit ada kebun luas di antaranya."),
      l("Two families both say: our neighbours live about 30 metres away.", "Dua keluarga sama-sama berkata: tetangga kami sekitar 30 meter dari sini."),
      l("In the village nobody is surprised. In town everybody asks what is wrong with that house.", "Di desa tidak ada yang heran. Di kota semua bertanya ada apa dengan rumah itu."),
    ],
    steps: [
      l("On the left the crowded town, on the right the wide village. Which house is odd?", "Di kiri kota yang padat, di kanan desa yang luas. Rumah mana yang aneh?"),
      both((n) => `This house lies ${n(homeGap(LONELY), 0)} m from its four nearest [[neighbour|neighbours]], on average.`, (n) => `Rumah ini rata-rata ${n(homeGap(LONELY), 0)} m dari empat [[neighbour]] terdekatnya.`),
      both((n) => `This house in the village: also ${n(homeGap(VILLAGER), 0)} m. If you only measure metres, both are equally lonely.`, (n) => `Rumah di desa ini: juga ${n(homeGap(VILLAGER), 0)} m. Kalau hanya mengukur meter, keduanya sama kesepiannya.`),
      l("So ask the neighbours how near their own neighbours are. In town about 10 m. In the village nearly 30 m, like everybody there.", "Jadi tanyakan pada tetangganya seberapa dekat tetangga mereka sendiri. Di kota sekitar 10 m. Di desa hampir 30 m, seperti semua di sana."),
      both((n) => `Compare the two. The village house scores ${n(oddness[VILLAGER], 1)}, which is normal. The house by the town scores ${n(oddness[LONELY], 1)}: it is much lonelier than its neighbours.`, (n) => `Bandingkan keduanya. Rumah desa mendapat ${n(oddness[VILLAGER], 1)}, itu normal. Rumah di dekat kota mendapat ${n(oddness[LONELY], 1)}: jauh lebih kesepian dari tetangganya.`),
    ],
    mission: {
      text: l("Eight odd points sit around the tight group. Ask only 3 [[neighbour|neighbours]], and see what happens to the score.", "Delapan titik aneh ada di sekitar kelompok rapat. Tanya hanya 3 [[neighbour]], dan lihat apa yang terjadi pada skornya."),
      goal: { is: { value: 3 } },
      found: l("It gets worse. With only three neighbours, some odd points ask each other, and each says: this is normal here.", "Jadi lebih buruk. Dengan tiga tetangga saja, beberapa titik aneh saling bertanya, dan masing-masing berkata: di sini ini normal."),
    },
    check: [
      q(l("With whom is a point compared?", "Dengan siapa sebuah titik dibandingkan?"), [l("With its own neighbours", "Dengan tetangganya sendiri"), l("With the whole country", "Dengan seluruh negeri"), l("With the biggest house", "Dengan rumah terbesar")], 0,
        l("Whom did we ask in the town?", "Siapa yang kita tanya di kota?"), l("That is the L in the name: local. What is normal depends on the place.", "Itulah huruf L di namanya: local. Yang normal bergantung pada tempatnya.")),
      q(l("A point has a score of about 1. What does it mean?", "Sebuah titik mendapat skor sekitar 1. Apa artinya?"), [l("It is the oddest one", "Ia yang paling aneh"), l("There is one neighbour", "Ada satu tetangga"), l("It is as crowded as its neighbours, so normal", "Sama ramainya dengan tetangganya, jadi normal")], 2,
        l("What score did the village house get?", "Berapa skor rumah desa tadi?"), l("Clearly above 1 is odd. For the house near the town it was more than 2.", "Jelas di atas 1 berarti aneh. Rumah di dekat kota mendapat lebih dari 2.")),
      q(l("Five odd points sit close together. You ask 3 neighbours each. What goes wrong?", "Lima titik aneh duduk berdekatan. Kamu bertanya ke 3 tetangga masing-masing. Apa yang salah?"), [l("It takes too long", "Terlalu lama"), l("They only see each other and look normal", "Mereka hanya melihat sesamanya dan terlihat normal"), l("They become houses", "Mereka menjadi rumah")], 1,
        l("Who are the three nearest of an odd point then?", "Siapa tiga yang terdekat dari titik aneh itu?"), l("Ask more neighbours than there are odd points in a clump. 20 is the usual number.", "Tanya lebih banyak tetangga daripada jumlah titik aneh dalam satu gumpalan. Biasanya 20.")),
    ],
    remember: [
      l("Compare each point with its own neighbours.", "Bandingkan tiap titik dengan tetangganya sendiri."),
      l("About 1 is normal, clearly more is odd.", "Sekitar 1 itu normal, jelas di atasnya itu aneh."),
      l("Ask enough neighbours.", "Tanya cukup banyak tetangga."),
    ],
  },
};
