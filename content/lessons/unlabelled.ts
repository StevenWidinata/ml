import { make, num, sk } from "./make";

const cluster = sk("clustering", "Clustering");
const decomposition = sk("decomposition", "Decomposing signals in components");
const manifold = sk("manifold", "Manifold learning");
const outlier = sk("outlier_detection", "Novelty and outlier detection");
const umapParams = { title: "UMAP: basic parameters", url: "https://umap-learn.readthedocs.io/en/latest/parameters.html" };
const umapCluster = { title: "UMAP: using it for clustering", url: "https://umap-learn.readthedocs.io/en/latest/clustering.html" };

export const unlabelledLessons = [
  make({
    slug: "k-means", name: "K-means",
    headline: ["Find k centres, and give every row to the nearest one", "Cari k pusat, lalu berikan tiap baris ke pusat terdekat"],
    idea: [["Start with k points. Give every row to its nearest point, move each point to the middle of its rows, and repeat until nothing moves.", "Mulai dengan k titik. Berikan tiap baris ke titik terdekat, geser tiap titik ke tengah barisnya, lalu ulangi sampai tidak ada yang bergerak."],
      ["In competitions the groups are rarely the answer. Their value is as new columns: the distance from each row to every centre.", "Di kompetisi, kelompoknya jarang menjadi jawaban. Nilainya ada sebagai kolom baru: jarak tiap baris ke setiap pusat."]],
    roles: ["features"], verdict: ["A feature builder. Winners feed the groups or distances to another model.", "Pembuat fitur. Para juara memasukkan kelompok atau jaraknya ke model lain."],
    evidence: [["149", "Otto, 1st place: one stacked XGBoost model received seven k-means features, each with a different number of groups.", "Otto, juara 1: satu model XGBoost di stack-nya menerima tujuh fitur k-means, masing-masing dengan jumlah kelompok berbeda."]],
    use: [["A linear model needs a hint about regions in the data", "Model linear butuh petunjuk tentang wilayah di data"], ["You expect round groups of similar size", "Kamu memperkirakan kelompok bulat dengan ukuran mirip"], ["You have many rows and need something fast", "Barisnya banyak dan kamu butuh yang cepat"]],
    avoid: [["The groups are long, curved or very uneven", "Kelompoknya panjang, melengkung, atau sangat timpang"], ["Columns are on different scales and you will not scale them", "Skala kolom berbeda dan kamu tidak akan menyamakannya"]],
    settings: [["n_clusters", "try 2 to 10", "For features, larger values such as 50 to 200 often work better.", "Untuk fitur, nilai lebih besar seperti 50 sampai 200 sering lebih baik."], ["n_init", "10", "Runs from ten starts and keeps the tightest result.", "Berjalan dari sepuluh awal dan menyimpan hasil paling rapat."]],
    mistakes: [[["Choosing k by the smallest total distance", "Memilih k dari total jarak terkecil"], ["That number always falls as k grows. Use silhouette, stability or, for features, the validation score.", "Angka itu selalu turun saat k naik. Pakai silhouette, kestabilan, atau untuk fitur, skor validasi."]], [["Leaving a code such as a postcode in the table", "Membiarkan kode seperti kode pos di tabel"], ["The code becomes the distance. In our segmentation case that scored zero.", "Kode itu menjadi jaraknya. Di kasus segmentasi kami, skornya nol."]]],
    code: { title: ["Distances to centres as features", "Jarak ke pusat sebagai fitur"], text: `from sklearn.cluster import KMeans
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline, make_union
from sklearn.preprocessing import FunctionTransformer, StandardScaler

X, y = load_digits(return_X_y=True)
plain = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000))
# KMeans.transform returns the distance to every centre. Inside a pipeline it is refitted in each fold.
extra = make_pipeline(make_union(FunctionTransformer(), KMeans(100, n_init=3, random_state=0)), StandardScaler(), LogisticRegression(max_iter=2000))
for name, model in (("columns only", plain), ("with 100 distances", extra)):
    print(name, cross_val_score(model, X, y, cv=5).mean().round(4))
`, result: ["Keep the k-means step inside the pipeline, so that each fold learns its own centres.", "Simpan langkah k-means di dalam pipeline, supaya tiap fold mempelajari pusatnya sendiri."] },
    result: { key: "k_means", title: ["More centres made a simple model better", "Lebih banyak pusat membuat model sederhana lebih baik"],
      text: [`Logistic regression on handwritten digits scored ${num("k_means", "raw", 5)}. With distances to 5 centres it scored ${num("k_means", "with-clusters", 5)}, and with 200 centres ${num("k_means", "with-clusters", 200)}. There are only ten digits, yet ten centres were not enough.`, `Regresi logistik di angka tulisan tangan mendapat ${num("k_means", "raw", 5)}. Dengan jarak ke 5 pusat skornya ${num("k_means", "with-clusters", 5)}, dan dengan 200 pusat ${num("k_means", "with-clusters", 200)}. Hanya ada sepuluh angka, tapi sepuluh pusat belum cukup.`],
      action: ["Treat k as a setting of the final model and choose it by validation score.", "Anggap k sebagai setelan model akhir dan pilih dengan skor validasi."] },
    quiz: [[["The total distance to the centres keeps falling as you raise k. What does that prove?", "Total jarak ke pusat terus turun saat k dinaikkan. Apa artinya?"], [["More groups are better", "Makin banyak kelompok makin baik"], ["Nothing, it always falls", "Tidak ada, angka itu memang selalu turun"], ["The data has no groups", "Datanya tidak punya kelompok"]], 1, ["With one centre per row it would be zero.", "Dengan satu pusat per baris, nilainya nol."]],
      [["Which use has won competitions?", "Pemakaian mana yang pernah menang kompetisi?"], [["Submitting the group numbers", "Mengirim nomor kelompok"], ["Groups or distances as extra columns", "Kelompok atau jarak sebagai kolom tambahan"], ["Replacing the validation folds", "Menggantikan fold validasi"]], 1, ["The Otto winner added them to a large stack.", "Juara Otto menambahkannya ke stack besar."]]],
    sources: { cluster },
  }),
  make({
    slug: "hierarchical", name: "Hierarchical",
    headline: ["Join the two closest groups, again and again", "Gabungkan dua kelompok terdekat, berulang kali"],
    idea: [["Every row starts alone. The two closest groups are joined, then the next two, until one group is left. Cut that history at any height and you get any number of groups.", "Tiap baris mulai sendirian. Dua kelompok terdekat digabung, lalu dua berikutnya, sampai tersisa satu. Potong riwayat itu di ketinggian mana pun dan kamu mendapat jumlah kelompok berapa pun."],
      ["The rule for the distance between two groups, called the linkage, changes the result completely.", "Aturan jarak antara dua kelompok, disebut linkage, mengubah hasilnya sepenuhnya."]],
    roles: ["rare"], verdict: ["We found no first-place post that names it. It is most useful for ordering and grouping columns or models by how alike they are.", "Kami tidak menemukan tulisan juara 1 yang menyebutnya. Paling berguna untuk mengurutkan dan mengelompokkan kolom atau model menurut kemiripannya."],
    evidence: [["cluster", "The scikit-learn guide says single linkage gives the most uneven group sizes and Ward the most regular ones.", "Panduan scikit-learn menyebut single linkage memberi ukuran kelompok paling timpang dan Ward paling teratur."]],
    use: [["You have a few thousand rows or fewer", "Barisnya beberapa ribu atau kurang"], ["You want to see groups inside groups", "Kamu ingin melihat kelompok di dalam kelompok"], ["You want to find near-identical columns before feature selection", "Kamu ingin menemukan kolom yang hampir sama sebelum seleksi fitur"]],
    avoid: [["You have tens of thousands of rows: it compares all pairs", "Barisnya puluhan ribu: ia membandingkan semua pasangan"], ["You must assign new rows later. It has no predict", "Kamu harus menempatkan baris baru nanti. Ia tidak punya predict"]],
    settings: [["linkage", "ward", "Ward joins the pair that adds the least spread. Single follows chains.", "Ward menggabungkan pasangan yang paling sedikit menambah sebaran. Single mengikuti rantai."], ["distance_threshold", "instead of n_clusters", "Stops at a distance and lets the number of groups follow.", "Berhenti di jarak tertentu dan jumlah kelompok mengikuti."]],
    mistakes: [[["Using single linkage on noisy data", "Memakai single linkage di data ber-noise"], ["A few points in between become a bridge, and everything ends up in one group.", "Beberapa titik di antaranya menjadi jembatan, dan semuanya masuk satu kelompok."]], [["Dropping one of two similar columns without checking", "Membuang satu dari dua kolom mirip tanpa memeriksa"], ["Test the removal on your folds. Similar columns can still add a little.", "Uji pembuangannya di fold. Kolom yang mirip kadang tetap menambah sedikit."]]],
    code: { title: ["Group columns that say the same thing", "Kelompokkan kolom yang berisi hal sama"], text: `import numpy as np
import pandas as pd
from scipy.cluster.hierarchy import fcluster, linkage
from scipy.spatial.distance import squareform
from sklearn.datasets import load_breast_cancer

X = load_breast_cancer(as_frame=True).data
distance = 1 - X.corr("spearman").abs().to_numpy()          # 0 means the same order of rows
np.fill_diagonal(distance, 0)
tree = linkage(squareform(distance, checks=False), "average")
group = pd.Series(fcluster(tree, t=0.1, criterion="distance"), X.columns)
for _, names in group.groupby(group):
    if len(names) > 1:
        print(list(names.index))
`, result: ["Each printed list holds columns with an average rank correlation above 0.9. Try keeping one from each and compare the fold scores.", "Tiap daftar berisi kolom dengan korelasi peringkat rata-rata di atas 0,9. Coba simpan satu dari tiap daftar dan bandingkan skor fold."] },
    result: { key: "hierarchical", title: ["The linkage decided everything", "Linkage menentukan segalanya"],
      text: [`On wine data with three known types, Ward reached ${num("hierarchical", "ward-linkage")} ARI. Average linkage got ${num("hierarchical", "average-linkage")} and single linkage ${num("hierarchical", "single-linkage")}, because both spent their groups on a few odd bottles. K-means did best with ${num("hierarchical", "k-means")}.`, `Di data anggur dengan tiga jenis yang diketahui, Ward mencapai ARI ${num("hierarchical", "ward-linkage")}. Average linkage mendapat ${num("hierarchical", "average-linkage")} dan single linkage ${num("hierarchical", "single-linkage")}, karena keduanya menghabiskan kelompok untuk beberapa botol yang aneh. K-means terbaik dengan ${num("hierarchical", "k-means")}.`],
      action: ["Print the group sizes. One huge group and several of size one means the linkage is wrong for your data.", "Cetak ukuran kelompok. Satu kelompok yang sangat besar dan beberapa yang hanya berisi satu baris berarti linkage-nya tidak cocok."] },
    quiz: [[["You get groups of 995, 2, 2 and 1 rows. What is the likely cause?", "Kamu mendapat kelompok berisi 995, 2, 2, dan 1 baris. Apa penyebab yang mungkin?"], [["Single or average linkage with outliers", "Single atau average linkage dengan outlier"], ["Too many rows", "Baris terlalu banyak"], ["Ward linkage", "Ward linkage"]], 0, ["These rules leave far points alone until the end.", "Aturan ini membiarkan titik yang jauh sendirian sampai akhir."]],
      [["Why does it struggle with 200,000 rows?", "Mengapa ia kesulitan dengan 200.000 baris?"], [["It needs labels", "Ia butuh label"], ["It works with distances between all pairs", "Ia bekerja dengan jarak semua pasangan"], ["It only accepts categories", "Ia hanya menerima kategori"]], 1, ["That is 20 billion pairs.", "Itu 20 miliar pasangan."]]],
    sources: { cluster },
  }),
  make({
    slug: "dbscan", name: "DBSCAN",
    headline: ["Follow the crowd, and leave the strays out", "Ikuti keramaian, dan tinggalkan yang nyasar"],
    idea: [["A point with enough neighbours within reach starts a group. The group grows through every other crowded point it can touch. Points that nobody reaches are marked as noise.", "Titik dengan cukup tetangga dalam jangkauan memulai kelompok. Kelompok itu tumbuh lewat titik ramai lain yang tersentuh. Titik yang tidak terjangkau ditandai sebagai noise."],
      ["You never choose the number of groups, and they can have any shape. The price is the reach, called eps, which is easy to get wrong.", "Kamu tidak memilih jumlah kelompok, dan bentuknya bebas. Harganya adalah jangkauan, disebut eps, yang mudah salah."]],
    roles: ["features"], verdict: ["Used by winners for places: where on a picture or a map do the points crowd together?", "Dipakai juara untuk lokasi: di bagian mana dari gambar atau peta titik-titiknya berkumpul?"],
    evidence: [["495", "Image Matching 2022, 1st place: grouped matched points to find the shared area of two photos, then cropped to it.", "Image Matching 2022, juara 1: mengelompokkan titik yang cocok untuk menemukan bagian yang sama di dua foto, lalu memotongnya."], ["611", "Image Matching 2024, 1st place: the same crop around the crowded points.", "Image Matching 2024, juara 1: pemotongan serupa di sekitar titik yang ramai."]],
    use: [["Distance has a real unit, such as metres, pixels or minutes", "Jarak punya satuan nyata, seperti meter, piksel, atau menit"], ["Groups have odd shapes and there are strays", "Bentuk kelompoknya tidak beraturan dan ada titik nyasar"]],
    avoid: [["There are many columns: distances become alike", "Kolomnya banyak: semua jarak jadi mirip"], ["Some groups are tight and others loose", "Sebagian kelompok rapat dan sebagian longgar"]],
    settings: [["eps", "from the plot below", "The reach. Slightly too small breaks groups apart, slightly too large joins them.", "Jangkauannya. Sedikit terlalu kecil memecah kelompok, sedikit terlalu besar menyatukannya."], ["min_samples", "2 × columns", "How many neighbours make a crowd. Raise it when the data is noisy.", "Berapa tetangga yang disebut ramai. Naikkan kalau data banyak noise."]],
    mistakes: [[["Leaving eps at its default of 0.5", "Membiarkan eps di nilai bawaan 0,5"], ["The right value depends on your units. Compute it from the distances to the nearest neighbours.", "Nilai yang tepat bergantung pada satuanmu. Hitung dari jarak ke tetangga terdekat."]], [["Treating group -1 as a group", "Menganggap kelompok -1 sebagai kelompok"], ["It is the noise label. Those rows have nothing in common.", "Itu label noise. Baris-baris itu tidak punya kesamaan."]]],
    code: { title: ["Find eps from the data", "Cari eps dari data"], text: `import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.datasets import make_moons
from sklearn.neighbors import NearestNeighbors

X, _ = make_moons(400, noise=0.06, random_state=0)
k = 4                                                        # 2 x number of columns
far = np.sort(NearestNeighbors(n_neighbors=k + 1).fit(X).kneighbors(X)[0][:, -1])
# Sorted, this curve is flat for crowded points and bends up for strays. Pick eps near the bend.
line = np.linspace(far[0], far[-1], len(far))
eps = far[np.argmax(line - far)]
for e in (eps / 2, eps, eps * 2):
    labels = DBSCAN(eps=e, min_samples=k).fit_predict(X)
    print(f"eps {e:.3f}: {labels.max() + 1} groups, {(labels == -1).sum()} strays")
`, result: ["Always try half and double the value. If the number of groups jumps, do not trust it yet.", "Selalu coba setengah dan dua kali nilainya. Kalau jumlah kelompok melompat, jangan percaya dulu."] },
    result: { key: "dbscan", title: ["A narrow window of good settings", "Jendela setelan yang baik itu sempit"],
      text: [`On two moons with strays, DBSCAN reached ${num("dbscan", "dbscan", 0.16)} ARI at eps 0.16, far above k-means at ${num("dbscan", "k-means", 0.16)}. At 0.08 it scored ${num("dbscan", "dbscan", 0.08)}, and at 0.3 only ${num("dbscan", "dbscan", 0.3)}.`, `Di dua bulan sabit dengan titik nyasar, DBSCAN mencapai ARI ${num("dbscan", "dbscan", 0.16)} pada eps 0,16, jauh di atas k-means yang ${num("dbscan", "k-means", 0.16)}. Pada 0,08 skornya ${num("dbscan", "dbscan", 0.08)}, dan pada 0,3 hanya ${num("dbscan", "dbscan", 0.3)}.`],
      action: ["Scan eps and look for a stretch where the groups stay the same.", "Pindai eps dan cari rentang di mana kelompoknya tetap sama."] },
    quiz: [[["Most rows come back as -1. What do you change?", "Sebagian besar baris menjadi -1. Apa yang kamu ubah?"], [["Raise eps", "Naikkan eps"], ["Lower eps", "Turunkan eps"], ["Add more columns", "Tambah kolom"]], 0, ["Nobody can reach enough neighbours.", "Tidak ada yang menjangkau cukup tetangga."]],
      [["When is eps easiest to choose?", "Kapan eps paling mudah dipilih?"], [["With 300 scaled columns", "Dengan 300 kolom yang di-scale"], ["When distance is in metres on a map", "Saat jaraknya dalam meter di peta"], ["When all columns are categories", "Saat semua kolom kategori"]], 1, ["Then you can say what close means.", "Kamu bisa menyebutkan arti dekat."]]],
    sources: { cluster },
  }),
  make({
    slug: "hdbscan", name: "HDBSCAN",
    headline: ["DBSCAN at every reach, keeping the groups that last", "DBSCAN di semua jangkauan, menyimpan kelompok yang bertahan"],
    idea: [["It lets the reach grow from zero upwards and watches groups appear, merge and vanish. Groups that survive over a long range are kept.", "Jangkauannya dibiarkan tumbuh dari nol, sambil mengamati kelompok muncul, menyatu, dan hilang. Kelompok yang bertahan lama disimpan."],
      ["So there is no eps to choose, and tight and loose groups can live side by side. You only say how small a group may be.", "Jadi tidak ada eps yang harus dipilih, dan kelompok rapat dan longgar bisa berdampingan. Kamu hanya menentukan seberapa kecil sebuah kelompok."]],
    roles: ["rare"], verdict: ["We found no first-place post that names it. It is a sensible first try when you know nothing about the groups.", "Kami tidak menemukan tulisan juara 1 yang menyebutnya. Ia percobaan pertama yang masuk akal kalau kamu belum tahu apa pun tentang kelompoknya."],
    evidence: [["cluster", "The scikit-learn guide describes it as DBSCAN over all values of eps, which allows groups of different density.", "Panduan scikit-learn menjelaskannya sebagai DBSCAN di semua nilai eps, sehingga kepadatan kelompok boleh berbeda."]],
    use: [["You explore embeddings of texts or images and do not know the number of topics", "Kamu menjelajahi embedding teks atau gambar dan tidak tahu jumlah topiknya"], ["Densities differ between groups", "Kepadatan antar kelompok berbeda"]],
    avoid: [["Every row must get a group: many may stay out", "Semua baris harus punya kelompok: banyak yang mungkin tertinggal"], ["There are hundreds of columns. Reduce them first", "Kolomnya ratusan. Kurangi dulu"]],
    settings: [["min_cluster_size", "smallest useful group", "The one setting that matters. Larger gives fewer, broader groups.", "Satu-satunya setelan yang penting. Lebih besar berarti lebih sedikit dan lebih luas."], ["min_samples", "same, then lower", "Lower values leave fewer points out.", "Nilai lebih rendah meninggalkan lebih sedikit titik."]],
    mistakes: [[["Reading many strays as a failure", "Menganggap banyak titik nyasar sebagai kegagalan"], ["Often those rows really belong nowhere. Give them their own category as a feature.", "Sering kali baris itu memang tidak masuk ke mana pun. Beri kategori sendiri sebagai fitur."]], [["Using it to confirm groups on a t-SNE or UMAP picture", "Memakainya untuk membuktikan kelompok di gambar t-SNE atau UMAP"], ["The picture can create gaps that are not in the data. Check the groups against the original columns.", "Gambarnya bisa menciptakan celah yang tidak ada di data. Periksa kelompoknya dengan kolom asli."]]],
    code: { title: ["Groups of different density", "Kelompok dengan kepadatan berbeda"], text: `import numpy as np
from sklearn.cluster import DBSCAN, HDBSCAN
from sklearn.datasets import make_blobs
from sklearn.metrics import adjusted_rand_score

X, y = make_blobs([150, 150, 150], centers=[[0, 0], [2, 0], [8, 8]], cluster_std=[0.25, 0.25, 2.2], random_state=0)
for size in (5, 15, 40):
    labels = HDBSCAN(min_cluster_size=size, copy=True).fit_predict(X)
    print(f"min_cluster_size {size}: {labels.max() + 1} groups, {(labels == -1).mean():.0%} left out, ARI {adjusted_rand_score(y, labels):.2f}")
for eps in (0.2, 0.6, 1.2):
    labels = DBSCAN(eps=eps, min_samples=5).fit_predict(X)
    print(f"DBSCAN eps {eps}: {labels.max() + 1} groups, ARI {adjusted_rand_score(y, labels):.2f}")
`, result: ["ARI needs the true groups, which you will not have. Judge by whether the groups make sense in the original columns.", "ARI butuh kelompok asli, yang tidak akan kamu punya. Nilai dari apakah kelompoknya masuk akal di kolom asli."] },
    result: { key: "hdbscan", title: ["Close to the best without tuning", "Mendekati yang terbaik tanpa tuning"],
      text: [`On groups of different density HDBSCAN reached ${num("hdbscan", "hdbscan")} ARI. DBSCAN shows ${num("hdbscan", "dbscan")}, but only because we let it try 25 reaches and picked the best one using the true answers. You cannot do that. K-means, told the right number of groups, got ${num("hdbscan", "k-means")}.`, `Di kelompok dengan kepadatan berbeda, HDBSCAN mencapai ARI ${num("hdbscan", "hdbscan")}. DBSCAN menunjukkan ${num("hdbscan", "dbscan")}, tapi hanya karena kami mencoba 25 jangkauan dan memilih yang terbaik memakai jawaban asli. Kamu tidak bisa melakukan itu. K-means, yang diberi tahu jumlah kelompok yang benar, mendapat ${num("hdbscan", "k-means")}.`],
      action: ["When a comparison includes a tuned method, ask what it was tuned on.", "Saat perbandingan memuat metode yang di-tuning, tanyakan memakai data apa tuning-nya."] },
    quiz: [[["What did HDBSCAN remove from DBSCAN?", "Apa yang dihapus HDBSCAN dari DBSCAN?"], [["The noise label", "Label noise"], ["The need to choose one eps", "Keharusan memilih satu eps"], ["The distance", "Jaraknya"]], 1, ["It looks at all of them.", "Ia melihat semuanya."]],
      [["Half the rows are left out. A fair next step?", "Separuh baris tertinggal. Langkah berikutnya yang wajar?"], [["Lower min_samples", "Turunkan min_samples"], ["Raise min_cluster_size", "Naikkan min_cluster_size"], ["Delete those rows", "Hapus baris itu"]], 0, ["It then asks for a less dense crowd.", "Ia lalu meminta kepadatan yang lebih rendah."]]],
    sources: { cluster, hdbscan: { title: "Campello, Moulavi and Sander 2013: Density-based clustering based on hierarchical density estimates", url: "https://doi.org/10.1007/978-3-642-37456-2_14" } },
  }),
  make({
    slug: "gmm", name: "Gaussian mixture",
    headline: ["Describe the data as a few overlapping clouds", "Gambarkan data sebagai beberapa awan yang bertumpuk"],
    idea: [["Each group is a cloud with its own centre, size and tilt. The model guesses which cloud made each row, updates the clouds, and repeats.", "Tiap kelompok adalah awan dengan pusat, ukuran, dan kemiringan sendiri. Model menebak awan mana yang membuat tiap baris, memperbarui awannya, lalu mengulang."],
      ["Unlike k-means it answers with probabilities, so a row between two groups says so.", "Berbeda dari k-means, jawabannya berupa peluang, jadi baris di antara dua kelompok akan terlihat ragu."]],
    roles: ["main", "rare"], verdict: ["Rare, except when the data was generated from clouds. Then it can win outright.", "Jarang, kecuali datanya memang dibuat dari awan. Saat itu ia bisa menang sendirian."],
    evidence: [["503", "Tabular Playground July 2022, 1st place: a hand-written mixture model that used what the author found out about how the data was made.", "Tabular Playground Juli 2022, juara 1: model mixture tulisan sendiri yang memanfaatkan temuan penulis tentang cara data dibuat."], ["667", "Open Polymer 2025, 1st place: extra rows drawn from a mixture did not help.", "Open Polymer 2025, juara 1: baris tambahan yang diambil dari mixture tidak membantu."]],
    use: [["Groups are stretched, tilted or differ in size", "Kelompoknya memanjang, miring, atau berbeda ukuran"], ["You want a probability or an oddness score per row", "Kamu ingin peluang atau skor keanehan per baris"]],
    avoid: [["You have many columns and few rows: every cloud needs many numbers", "Kolom banyak dan baris sedikit: tiap awan butuh banyak angka"], ["Groups are curved", "Kelompoknya melengkung"]],
    settings: [["n_components", "lowest BIC", "BIC rewards fit and charges for each extra cloud.", "BIC menghargai kecocokan dan mengenakan biaya untuk tiap awan tambahan."], ["covariance_type", "full", "Use diag or spherical when rows are few.", "Pakai diag atau spherical kalau barisnya sedikit."], ["n_init", "5", "Restarts, because it can settle on a poor answer.", "Mengulang dari awal, karena ia bisa berhenti di jawaban buruk."]],
    mistakes: [[["One run and done", "Sekali jalan lalu selesai"], ["The result depends on the start. Use n_init and compare the likelihood.", "Hasilnya bergantung pada awalnya. Pakai n_init dan bandingkan likelihood."]], [["Heavy tails left as they are", "Ekor panjang dibiarkan"], ["Take logs first. Otherwise clouds are spent on the tail.", "Ambil log dulu. Kalau tidak, awan habis untuk mengurus ekor."]]],
    code: { title: ["Let BIC choose the number of clouds", "Biarkan BIC memilih jumlah awan"], text: `import numpy as np
from sklearn.datasets import make_blobs
from sklearn.mixture import GaussianMixture

X, _ = make_blobs(900, centers=4, random_state=3)
X = X @ np.array([[0.6, -0.6], [-0.4, 0.8]])                 # stretch and tilt the groups

models = {(k, shape): GaussianMixture(k, covariance_type=shape, n_init=5, random_state=0).fit(X)
          for k in range(1, 8) for shape in ("full", "spherical")}
best = min(models, key=lambda m: models[m].bic(X))
print("lowest BIC:", best)
p = models[best].predict_proba(X)
print("rows it is less than 90% sure of:", int((p.max(1) < 0.9).sum()))
print("three oddest rows:", np.argsort(models[best].score_samples(X))[:3])
`, result: ["predict_proba gives soft groups, which work well as features. score_samples gives an oddness score.", "predict_proba memberi kelompok lunak yang bagus sebagai fitur. score_samples memberi skor keanehan."] },
    result: { key: "gmm", title: ["Tilted clouds need tilted shapes", "Awan miring butuh bentuk miring"],
      text: [`On stretched groups the full mixture averaged ${num("gmm", "gmm-full")} ARI. Allowed only round clouds it fell to ${num("gmm", "gmm-round")}, no better than k-means at ${num("gmm", "k-means")}. The wide ranges show that luck of the draw matters too.`, `Di kelompok memanjang, mixture penuh rata-rata mendapat ARI ${num("gmm", "gmm-full")}. Kalau hanya boleh awan bulat, skornya turun ke ${num("gmm", "gmm-round")}, tidak lebih baik dari k-means yang ${num("gmm", "k-means")}. Rentang yang lebar menunjukkan bahwa keberuntungan data juga berpengaruh.`],
      action: ["If k-means and a full mixture disagree, plot the rows that change group.", "Kalau k-means dan mixture penuh tidak sejalan, gambar baris yang pindah kelompok."] },
    quiz: [[["What does a mixture give that k-means does not?", "Apa yang diberikan mixture tapi tidak oleh k-means?"], [["A probability for each group", "Peluang untuk tiap kelompok"], ["Freedom from choosing k", "Bebas dari memilih k"], ["Curved groups", "Kelompok melengkung"]], 0, ["You still choose the number of clouds.", "Jumlah awannya tetap kamu pilih."]],
      [["What is k-means in these terms?", "Apa itu k-means dalam istilah ini?"], [["A mixture of round clouds of equal size with hard choices", "Mixture awan bulat berukuran sama dengan pilihan tegas"], ["A mixture with curved clouds", "Mixture dengan awan melengkung"], ["Unrelated", "Tidak berhubungan"]], 0, ["That is why stretched groups confuse it.", "Itu sebabnya kelompok memanjang membingungkannya."]]],
    sources: { mixture: sk("mixture", "Gaussian mixture models") },
  }),
  make({
    slug: "pca", name: "PCA",
    headline: ["Turn the axes so the first few carry most of the spread", "Putar sumbunya agar beberapa yang pertama membawa sebagian besar sebaran"],
    idea: [["PCA finds the direction in which the rows differ most, then the next one at a right angle to it, and so on. Keep the first few and drop the rest.", "PCA mencari arah di mana baris paling berbeda, lalu arah berikutnya yang tegak lurus, dan seterusnya. Simpan beberapa yang pertama dan buang sisanya."],
      ["It never looks at the target. A direction with little spread can still hold the answer, so dropping it is a bet.", "Ia tidak pernah melihat target. Arah dengan sebaran kecil bisa saja menyimpan jawabannya, jadi membuangnya adalah taruhan."]],
    roles: ["features"], verdict: ["A helper for wide data such as embeddings or sensor summaries. On ordinary tables winners often report no gain.", "Pembantu untuk data lebar seperti embedding atau ringkasan sensor. Di tabel biasa, juara sering melaporkan tidak ada kenaikan."],
    evidence: [["633", "Child Mind 2024, 1st place: shrank the wrist sensor data to 15 components.", "Child Mind 2024, juara 1: memadatkan data sensor pergelangan menjadi 15 komponen."], ["554", "This winner tried PCA features and reports they did not help.", "Juara ini mencoba fitur PCA dan melaporkan tidak ada manfaat."], ["268", "Landmark Retrieval 2018, 1st place: used it to shorten image embeddings.", "Landmark Retrieval 2018, juara 1: memakainya untuk memendekkan embedding gambar."]],
    use: [["Hundreds of related columns, such as pixels, embeddings or spectra", "Ratusan kolom yang saling terkait, seperti piksel, embedding, atau spektrum"], ["The next model measures distances, like KNN", "Model berikutnya mengukur jarak, seperti KNN"]],
    avoid: [["Boosted trees on a normal table: they prefer the original columns", "Boosting di tabel biasa: ia lebih suka kolom asli"], ["You must explain each column", "Kamu harus menjelaskan tiap kolom"]],
    settings: [["n_components", "0.95 or by score", "A share keeps that much of the spread. Better: choose by validation.", "Nilai porsi menyimpan sebanyak itu dari sebaran. Lebih baik: pilih dengan validasi."], ["whiten", "False", "True gives all components equal weight, which can help distances.", "True memberi bobot sama pada semua komponen, bisa membantu jarak."]],
    mistakes: [[["Fitting without scaling", "Melatih tanpa scaling"], ["The column with the largest unit becomes the first component.", "Kolom dengan satuan terbesar menjadi komponen pertama."]], [["Dropping components because they explain little", "Membuang komponen karena menjelaskan sedikit"], ["Explained spread is not usefulness. Test on your folds.", "Sebaran yang dijelaskan bukan ukuran manfaat. Uji di fold-mu."]]],
    code: { title: ["Choose the number of components by score", "Pilih jumlah komponen dengan skor"], text: `import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import GridSearchCV
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline

X, y = load_digits(return_X_y=True)
X = X + np.random.default_rng(0).normal(0, 8, X.shape)       # blurry pictures
pipe = Pipeline([("pca", PCA(random_state=0)), ("knn", KNeighborsClassifier(5))])
search = GridSearchCV(pipe, {"pca__n_components": [2, 5, 10, 15, 25, 40, 64]}, cv=5).fit(X, y)
for n, s in zip(search.cv_results_["param_pca__n_components"], search.cv_results_["mean_test_score"]):
    print(n, round(s, 3))
print("spread kept by the best:", round(search.best_estimator_["pca"].explained_variance_ratio_.sum(), 2))
`, result: ["The best number often keeps far less than 95% of the spread, because the rest is noise.", "Jumlah terbaik sering menyimpan jauh di bawah 95% sebaran, karena sisanya noise."] },
    result: { key: "pca", title: ["Fewer columns, better neighbours", "Kolom lebih sedikit, tetangga lebih baik"],
      text: [`On blurry digits KNN scored ${num("pca", "knn", 64)} with all 64 components and ${num("pca", "knn", 15)} with 15. Logistic regression gained less, from ${num("pca", "logistic", 64)} to ${num("pca", "logistic", 15)}. With only 2, both collapsed.`, `Di angka yang buram, KNN mendapat ${num("pca", "knn", 64)} dengan semua 64 komponen dan ${num("pca", "knn", 15)} dengan 15. Regresi logistik naik lebih sedikit, dari ${num("pca", "logistic", 64)} ke ${num("pca", "logistic", 15)}. Dengan hanya 2, keduanya jatuh.`],
      action: ["Try PCA in front of distance models first. They have the most to gain.", "Coba PCA di depan model berbasis jarak dulu. Merekalah yang paling diuntungkan."] },
    quiz: [[["The third component explains 1% of the spread. May you drop it?", "Komponen ketiga menjelaskan 1% sebaran. Boleh dibuang?"], [["Yes, 1% is nothing", "Ya, 1% tidak berarti"], ["Only if the validation score agrees", "Hanya kalau skor validasi setuju"], ["No, never", "Tidak pernah boleh"]], 1, ["PCA does not know the target.", "PCA tidak tahu targetnya."]],
      [["Which model gains most from it?", "Model mana yang paling diuntungkan?"], [["LightGBM on 20 columns", "LightGBM di 20 kolom"], ["KNN on 500 noisy columns", "KNN di 500 kolom ber-noise"], ["A decision tree on categories", "Decision tree di kategori"]], 1, ["Noise columns drown the distances.", "Kolom noise menenggelamkan jarak."]]],
    sources: { decomposition },
  }),
  make({
    slug: "svd", name: "SVD",
    headline: ["PCA for tables that are almost all zeros", "PCA untuk tabel yang hampir semuanya nol"],
    idea: [["Word counts give tens of thousands of columns, nearly all zero. Truncated SVD squeezes them into a few dozen without filling in the zeros, which PCA would have to do.", "Hitungan kata menghasilkan puluhan ribu kolom yang hampir semuanya nol. Truncated SVD memadatkannya menjadi beberapa puluh tanpa mengisi nolnya, yang terpaksa dilakukan PCA."],
      ["Words that appear in the same texts end up in the same column. On users and items it finds shared tastes.", "Kata yang muncul di teks yang sama masuk ke kolom yang sama. Pada pengguna dan barang, ia menemukan selera bersama."]],
    roles: ["features"], verdict: ["The classic bridge from text or user-item tables to boosted trees.", "Jembatan klasik dari teks atau tabel pengguna-barang ke model boosting."],
    evidence: [["592", "Writing Processes to Quality, 1st place: word features cut down to 64 columns.", "Writing Processes to Quality, juara 1: fitur kata dipadatkan menjadi 64 kolom."], ["250", "KKBox music, 1st place: factors of the user-song and user-artist tables became features.", "KKBox music, juara 1: faktor dari tabel pengguna-lagu dan pengguna-artis menjadi fitur."]],
    use: [["You want TF-IDF inside a boosted tree model", "Kamu ingin TF-IDF di dalam model boosting"], ["You have pairs such as user and item, and want a short description of each", "Kamu punya pasangan seperti pengguna dan barang, dan ingin deskripsi singkat masing-masing"]],
    avoid: [["A linear model can take the sparse words directly", "Model linear bisa langsung memakai kata yang sparse"], ["One rare word decides the answer: SVD blurs it away", "Satu kata langka menentukan jawabannya: SVD mengaburkannya"]],
    settings: [["n_components", "32 to 128", "More keeps more detail and slows the trees.", "Lebih banyak menyimpan lebih banyak detail dan memperlambat pohon."], ["n_iter", "5 to 10", "Raise it for a more exact answer.", "Naikkan untuk jawaban yang lebih tepat."]],
    mistakes: [[["Fitting on the target columns or on future pairs", "Melatih pada kolom target atau pasangan masa depan"], ["For user-item tables, build the matrix from training rows of each fold only.", "Untuk tabel pengguna-barang, buat matriks hanya dari baris latih tiap fold."]], [["Replacing the words fully", "Mengganti katanya sepenuhnya"], ["Blend with a linear model on the full words. They make different mistakes.", "Campur dengan model linear di kata lengkap. Kesalahan mereka berbeda."]]],
    code: { title: ["Text columns for a boosted model", "Kolom teks untuk model boosting"], text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
good, bad, rest = (np.array([f"{p}{i}" for i in range(n)]) for p, n in (("good", 25), ("bad", 25), ("word", 2000)))
y = rng.integers(0, 2, 1500)
texts = [" ".join([*rng.choice(rest, 25), *rng.choice(good if label else bad, 4), *rng.choice(bad if label else good, 2)]) for label in y]

trees = LGBMClassifier(n_estimators=150, learning_rate=0.05, num_leaves=8, verbose=-1, n_jobs=2)
for size in (8, 32, 64):
    model = make_pipeline(TfidfVectorizer(sublinear_tf=True), TruncatedSVD(size, random_state=0).set_output(transform="pandas"), trees)
    print(size, "columns, AUC", cross_val_score(model, texts, y, cv=5, scoring="roc_auc").mean().round(3))
linear = make_pipeline(TfidfVectorizer(sublinear_tf=True), LogisticRegression())
print("linear model on all words", cross_val_score(linear, texts, y, cv=5, scoring="roc_auc").mean().round(3))
`, result: ["Here single words decide, so squeezing them hurts and the linear model wins by far. Always compare the two before you keep SVD.", "Di sini kata tunggal yang menentukan, jadi memadatkannya merugikan dan model linear menang jauh. Selalu bandingkan keduanya sebelum memakai SVD."] },
    result: { key: "svd", title: ["Eight columns beat all the words", "Delapan kolom mengalahkan semua kata"],
      text: [`On made-up documents with a few topics, boosted trees scored ${num("svd", "words-trees", 8)} AUC on all words and ${num("svd", "svd-trees", 8)} on 8 SVD columns. Two columns were too few, ${num("svd", "svd-trees", 2)}, and beyond 16 the score slowly fell.`, `Di dokumen buatan dengan beberapa topik, boosting mendapat AUC ${num("svd", "words-trees", 8)} di semua kata dan ${num("svd", "svd-trees", 8)} di 8 kolom SVD. Dua kolom terlalu sedikit, ${num("svd", "svd-trees", 2)}, dan di atas 16 skornya turun perlahan.`],
      action: ["Give trees the compressed columns and give linear models the full words. Then blend.", "Beri pohon kolom yang dipadatkan dan beri model linear kata lengkap. Lalu campur."] },
    quiz: [[["Why not plain PCA on TF-IDF?", "Mengapa bukan PCA biasa di TF-IDF?"], [["PCA subtracts the mean, which fills the zeros", "PCA mengurangi rata-rata, yang mengisi semua nol"], ["PCA needs labels", "PCA butuh label"], ["PCA is only for pictures", "PCA hanya untuk gambar"]], 0, ["A million rows by 50,000 filled cells will not fit in memory.", "Sejuta baris kali 50.000 sel terisi tidak akan muat di memori."]],
      [["What becomes of synonyms used in the same texts?", "Apa yang terjadi pada sinonim di teks yang sama?"], [["They share a component", "Mereka berbagi komponen"], ["They are deleted", "Mereka dihapus"], ["They become separate columns", "Mereka jadi kolom terpisah"]], 0, ["That sharing is the gain for trees.", "Berbagi itulah keuntungan bagi pohon."]]],
    sources: { decomposition },
  }),
  make({
    slug: "nmf", name: "NMF",
    headline: ["Build every row by adding parts, never subtracting", "Susun tiap baris dengan menambah bagian, tidak pernah mengurangi"],
    idea: [["NMF writes a table of non-negative numbers as a sum of a few parts. Since nothing can be subtracted, the parts tend to look like real things: a topic, a stroke, a spectrum.", "NMF menulis tabel berisi angka non-negatif sebagai jumlah beberapa bagian. Karena tidak ada yang bisa dikurangi, bagiannya cenderung mirip benda nyata: topik, goresan, spektrum."],
      ["PCA and SVD describe the data with fewer errors. NMF describes it in a way you can read.", "PCA dan SVD menggambarkan data dengan kesalahan lebih kecil. NMF menggambarkannya dengan cara yang bisa dibaca."]],
    roles: ["features", "ensemble"], verdict: ["Rare, but it has been part of two winning solutions, for counts and for light spectra.", "Jarang, tapi pernah menjadi bagian dari dua solusi juara, untuk hitungan dan untuk spektrum cahaya."],
    evidence: [["626", "Ariel Data Challenge 2024, 1st place: an NMF model was one of three blended models.", "Ariel Data Challenge 2024, juara 1: model NMF adalah satu dari tiga model yang dicampur."], ["267", "TalkingData, 1st place: topics from LDA, NMF and PCA over pairs of categories became features.", "TalkingData, juara 1: topik dari LDA, NMF, dan PCA pada pasangan kategori menjadi fitur."]],
    use: [["Every value is a count, an amount or an intensity", "Tiap nilai berupa hitungan, jumlah, atau intensitas"], ["You want to name the topics", "Kamu ingin memberi nama topiknya"]],
    avoid: [["The table holds negative numbers", "Tabelnya berisi angka negatif"], ["Only the smallest error matters. Use SVD", "Hanya kesalahan terkecil yang penting. Pakai SVD"]],
    settings: [["n_components", "5 to 30", "One per expected topic or part.", "Satu untuk tiap topik atau bagian yang diperkirakan."], ["init", "nndsvda", "A fixed start, so results repeat.", "Awal yang tetap, sehingga hasilnya bisa diulang."]],
    mistakes: [[["Standardising first", "Melakukan standardisasi dulu"], ["That creates negative numbers. Use TF-IDF or divide by the maximum.", "Itu menciptakan angka negatif. Pakai TF-IDF atau bagi dengan nilai maksimum."]], [["Expecting an order", "Mengharapkan urutan"], ["Unlike PCA, the first part is not the most important one.", "Berbeda dari PCA, bagian pertama bukan yang paling penting."]]],
    code: { title: ["Read the topics", "Baca topiknya"], text: `import numpy as np
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import TfidfVectorizer

rng = np.random.default_rng(0)
topics = {"food": "rice sauce spicy menu waiter portion", "shipping": "box late courier parcel broken refund", "phone": "battery screen camera charger app update"}
texts = []
for _ in range(300):
    a, b = rng.choice(list(topics), 2, replace=False)
    texts.append(" ".join([*rng.choice(topics[a].split(), 6), *rng.choice(topics[b].split(), 2), "the", "very", "it"]))

words = TfidfVectorizer(max_df=0.9)
X = words.fit_transform(texts)
model = NMF(3, init="nndsvda", random_state=0)
weights = model.fit_transform(X)                             # one row per text, one column per topic
for part in model.components_:
    print(", ".join(words.get_feature_names_out()[part.argsort()[::-1][:6]]))
`, result: ["The weights are your new columns. Print the top words every time, because empty topics are common.", "Bobotnya adalah kolom barumu. Selalu cetak kata teratasnya, karena topik kosong sering muncul."] },
    result: { key: "nmf", title: ["It found topics SVD had mixed", "Ia menemukan topik yang tercampur di SVD"],
      text: [`We made documents from known topics and measured how well each part lined up with one of them. NMF averaged a correlation of ${num("nmf", "nmf")}, SVD ${num("nmf", "svd")}. SVD mixes topics with plus and minus signs, which is fine for a model and hard to read.`, `Kami membuat dokumen dari topik yang diketahui dan mengukur seberapa cocok tiap bagian dengan salah satunya. NMF rata-rata berkorelasi ${num("nmf", "nmf")}, SVD ${num("nmf", "svd")}. SVD mencampur topik dengan tanda plus dan minus, yang baik untuk model tapi sulit dibaca.`],
      action: ["Use NMF to understand, and compare it with SVD when you only need the score.", "Pakai NMF untuk memahami, dan bandingkan dengan SVD kalau yang dibutuhkan hanya skor."] },
    quiz: [[["Your table has temperatures from -10 to 30. Can NMF take it?", "Tabelmu berisi suhu dari -10 sampai 30. Bisakah NMF memakainya?"], [["Yes, directly", "Ya, langsung"], ["No, it needs values of zero or more", "Tidak, nilainya harus nol atau lebih"], ["Only after PCA", "Hanya setelah PCA"]], 1, ["Sums of non-negative parts cannot be negative.", "Jumlah bagian non-negatif tidak bisa negatif."]],
      [["What do you give up against SVD?", "Apa yang dikorbankan dibanding SVD?"], [["A little accuracy in rebuilding the table", "Sedikit ketepatan saat membangun ulang tabel"], ["The ability to use counts", "Kemampuan memakai hitungan"], ["All speed", "Semua kecepatan"]], 0, ["SVD is the best possible at a given size. You can see this in the simulator.", "SVD adalah yang terbaik untuk ukuran tertentu. Kamu bisa melihatnya di simulator."]]],
    sources: { decomposition },
  }),
  make({
    slug: "tsne", name: "t-SNE",
    headline: ["Draw a flat map where neighbours stay neighbours", "Gambar peta datar di mana tetangga tetap bertetangga"],
    idea: [["t-SNE places every row on a page so that rows that were close in many columns stay close. It gives up on everything else.", "t-SNE menaruh tiap baris di kertas supaya baris yang dekat di banyak kolom tetap dekat. Selebihnya ia korbankan."],
      ["So trust who is next to whom. Do not trust the distance between groups, their size, or the axes.", "Jadi percayai siapa bertetangga dengan siapa. Jangan percayai jarak antar kelompok, ukurannya, atau sumbunya."]],
    roles: ["features", "rare"], verdict: ["Today mostly for looking. Two winners from 2015 and 2016 used the map itself as features.", "Sekarang terutama untuk melihat data. Dua juara dari 2015 dan 2016 memakai petanya sebagai fitur."],
    evidence: [["149", "Otto 2015, 1st place: a three-dimensional t-SNE map, plus k-means groups on it, fed the stack.", "Otto 2015, juara 1: peta t-SNE tiga dimensi, ditambah kelompok k-means di atasnya, masuk ke stack."], ["190", "BNP Paribas 2016, 1st place: some of the varied models used t-SNE features of the number columns.", "BNP Paribas 2016, juara 1: sebagian model yang beragam memakai fitur t-SNE dari kolom angka."]],
    use: [["You want to see if classes separate at all", "Kamu ingin melihat apakah kelasnya bisa dipisahkan"], ["You hunt for duplicates, wrong labels or odd clumps", "Kamu mencari duplikat, label salah, atau gumpalan aneh"]],
    avoid: [["You need the same map for new rows: it has no transform", "Kamu butuh peta yang sama untuk baris baru: ia tidak punya transform"], ["You want to prove that groups exist", "Kamu ingin membuktikan adanya kelompok"]],
    settings: [["perplexity", "30", "Roughly how many neighbours each row cares about. Try 5, 30 and 100.", "Kira-kira berapa tetangga yang diperhatikan tiap baris. Coba 5, 30, dan 100."], ["init", "pca", "A steadier overall layout than a random start.", "Tata letak keseluruhan lebih stabil daripada awal acak."]],
    mistakes: [[["Reading distance between groups as similarity", "Membaca jarak antar kelompok sebagai kemiripan"], ["Change the perplexity and the groups move. Only neighbours are kept.", "Ubah perplexity dan kelompoknya berpindah. Hanya tetangga yang dijaga."]], [["Making the map from train and test separately", "Membuat peta train dan test terpisah"], ["The two maps have nothing in common. Fit once on both, if the rules allow it.", "Kedua peta itu tidak berhubungan. Latih sekali pada keduanya kalau aturannya membolehkan."]]],
    code: { title: ["Find suspicious labels on the map", "Cari label mencurigakan di peta"], text: `import numpy as np
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE
from sklearn.neighbors import NearestNeighbors

X, y = load_digits(return_X_y=True)
X, y = X[:900], y[:900].copy()
rng = np.random.default_rng(0)
wrong = rng.choice(900, 20, replace=False)
y[wrong] = (y[wrong] + rng.integers(1, 10, 20)) % 10          # plant 20 bad labels

Z = TSNE(perplexity=30, init="pca", random_state=0).fit_transform(X)
near = NearestNeighbors(n_neighbors=11).fit(Z).kneighbors(Z, return_distance=False)[:, 1:]
agree = (y[near] == y[:, None]).mean(1)                       # share of neighbours with the same label
suspects = np.argsort(agree)[:20]
print("planted labels among the 20 most suspicious rows:", len(set(suspects) & set(wrong)))
`, result: ["Look at the suspects by hand before you remove any. Some are only hard examples.", "Periksa kandidatnya satu per satu sebelum menghapus. Sebagian hanya contoh yang sulit."] },
    result: { key: "tsne", title: ["Neighbours survive at almost any setting", "Tetangga bertahan di hampir semua setelan"],
      text: [`Trustworthiness asks if neighbours on the map were neighbours before. t-SNE scored ${num("tsne", "t-sne", 2)} to ${num("tsne", "t-sne", 20)} for every perplexity from 2 to 100. Two PCA components got ${num("tsne", "pca", 20)}.`, `Trustworthiness menanyakan apakah tetangga di peta memang bertetangga sebelumnya. t-SNE mendapat ${num("tsne", "t-sne", 2)} sampai ${num("tsne", "t-sne", 20)} untuk semua perplexity dari 2 sampai 100. Dua komponen PCA mendapat ${num("tsne", "pca", 20)}.`],
      action: ["Compare three perplexities. Believe only what you see on all three.", "Bandingkan tiga perplexity. Percayai hanya yang terlihat di ketiganya."] },
    quiz: [[["Two groups sit far apart on the map. What do you know?", "Dua kelompok berjauhan di peta. Apa yang kamu tahu?"], [["They are very different", "Mereka sangat berbeda"], ["Little: gaps are not kept", "Sedikit: jarak antar kelompok tidak dijaga"], ["One of them is noise", "Salah satunya noise"]], 1, ["The method only protects close neighbours.", "Metodenya hanya menjaga tetangga dekat."]],
      [["Why is it awkward as a feature?", "Mengapa ia merepotkan sebagai fitur?"], [["New rows cannot be placed on an old map", "Baris baru tidak bisa ditaruh di peta lama"], ["It needs labels", "Ia butuh label"], ["It gives only one column", "Ia hanya memberi satu kolom"]], 0, ["Train and test have to be mapped together.", "Train dan test harus dipetakan bersama."]]],
    sources: { manifold, tsne: { title: "Wattenberg, Viégas and Johnson 2016: How to use t-SNE effectively", url: "https://distill.pub/2016/misread-tsne/" } },
  }),
  make({
    slug: "umap", name: "UMAP",
    headline: ["A map like t-SNE that can place new rows too", "Peta seperti t-SNE yang juga bisa menempatkan baris baru"],
    idea: [["UMAP links every row to its neighbours, then lays that web out on a page. Unlike t-SNE in scikit-learn, a fitted map can place rows it has not seen.", "UMAP menghubungkan tiap baris dengan tetangganya, lalu membentangkan jaring itu di kertas. Berbeda dari t-SNE di scikit-learn, peta yang sudah jadi bisa menempatkan baris yang belum pernah dilihat."],
      ["That makes it easier to use inside folds. The warnings about reading a map stay the same.", "Itu membuatnya lebih mudah dipakai di dalam fold. Peringatan soal membaca peta tetap sama."]],
    roles: ["rare"], verdict: ["We found no first-place post that names it. Use it to look at data, not to win by itself.", "Kami tidak menemukan tulisan juara 1 yang menyebutnya. Pakai untuk melihat data, bukan untuk menang sendirian."],
    evidence: [["umapCluster", "The authors warn that it does not fully keep density and can tear one group into several.", "Pembuatnya memperingatkan bahwa kepadatan tidak sepenuhnya terjaga dan satu kelompok bisa terpecah menjadi beberapa."]],
    use: [["You want a picture of embeddings from a text or image model", "Kamu ingin gambar dari embedding model teks atau gambar"], ["You need to map test rows with the training map", "Kamu perlu memetakan baris test dengan peta latih"]],
    avoid: [["You need the distances between groups", "Kamu butuh jarak antar kelompok"], ["PCA already shows what you want", "PCA sudah menunjukkan yang kamu cari"]],
    settings: [["n_neighbors", "15", "The default. Low values show detail, high values show the big picture.", "Nilai bawaan. Rendah menampilkan detail, tinggi menampilkan gambaran besar."], ["min_dist", "0.1", "The default. How tightly points may be packed. Use 0 before clustering.", "Nilai bawaan. Seberapa rapat titik boleh menumpuk. Pakai 0 sebelum clustering."]],
    mistakes: [[["Fitting it on all rows, then validating", "Melatihnya di semua baris, lalu memvalidasi"], ["Fit inside each fold, above all in the version that uses labels.", "Latih di dalam tiap fold, terutama pada versi yang memakai label."]], [["Clustering the picture and trusting the count", "Melakukan clustering pada gambar dan memercayai jumlahnya"], ["Torn groups look like separate ones. Check them in the original columns.", "Kelompok yang robek terlihat seperti kelompok terpisah. Periksa di kolom asli."]]],
    code: { untested: true, title: ["Map train, then place test on it", "Petakan train, lalu taruh test di atasnya"], text: `import umap                                                   # pip install umap-learn
from sklearn.datasets import load_digits
from sklearn.manifold import trustworthiness
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
A, B, ya, yb = train_test_split(X, y, random_state=0)
mapper = umap.UMAP(n_neighbors=15, min_dist=0.1, random_state=0).fit(A)
train_map, test_map = mapper.embedding_, mapper.transform(B)
print("neighbours kept, train:", round(trustworthiness(A, train_map), 3))
print("neighbours kept, test: ", round(trustworthiness(B, test_map), 3))
`, result: ["If the test map keeps far fewer neighbours than the train map, the map does not carry over.", "Kalau peta test menjaga jauh lebih sedikit tetangga dari peta train, petanya tidak berlaku untuk data baru."] },
    quiz: [[["What can UMAP do that scikit-learn's t-SNE cannot?", "Apa yang bisa dilakukan UMAP tapi tidak oleh t-SNE di scikit-learn?"], [["Keep all distances", "Menjaga semua jarak"], ["Place new rows on an existing map", "Menempatkan baris baru di peta yang ada"], ["Work without neighbours", "Bekerja tanpa tetangga"]], 1, ["It has a transform method.", "Ia punya metode transform."]],
      [["You raise n_neighbors from 5 to 100. What should you expect?", "Kamu menaikkan n_neighbors dari 5 ke 100. Apa yang diharapkan?"], [["More small clumps", "Lebih banyak gumpalan kecil"], ["More of the overall shape, less detail", "Bentuk keseluruhan lebih terlihat, detail berkurang"], ["Nothing", "Tidak ada"]], 1, ["Each row then looks further around itself.", "Tiap baris lalu melihat lebih jauh di sekitarnya."]]],
    sources: { umapParams, umapCluster },
  }),
  make({
    slug: "isolation-forest", name: "Isolation forest",
    headline: ["Odd rows are easy to cut off from the rest", "Baris aneh mudah dipisahkan dari yang lain"],
    idea: [["Pick a random column and cut at a random value. Repeat. A row far from the others ends up alone after a few cuts, and an ordinary one needs many.", "Pilih kolom acak dan potong di nilai acak. Ulangi. Baris yang jauh dari yang lain cepat sendirian, sedangkan baris biasa butuh banyak potongan."],
      ["Averaged over many trees, the number of cuts is an oddness score. No labels and no distances are needed.", "Dirata-ratakan di banyak pohon, jumlah potongan menjadi skor keanehan. Tidak butuh label dan tidak butuh jarak."]],
    roles: ["rare"], verdict: ["We found no first-place post that names it. If you have labels, even few, a supervised model is the better start.", "Kami tidak menemukan tulisan juara 1 yang menyebutnya. Kalau ada label, walau sedikit, model supervised adalah awal yang lebih baik."],
    evidence: [["outlier", "The scikit-learn guide calls it an efficient choice for finding outliers in data with many columns.", "Panduan scikit-learn menyebutnya pilihan efisien untuk mencari outlier di data berkolom banyak."]],
    use: [["There are no labels and you want the strangest rows on top", "Tidak ada label dan kamu ingin baris teraneh di atas"], ["You want to list rows to check by hand during data cleaning", "Kamu ingin daftar baris untuk diperiksa manual saat membersihkan data"]],
    avoid: [["Odd rows sit close to a tight group. See LOF", "Baris aneh ada di dekat kelompok rapat. Lihat LOF"], ["You have labels for the odd rows", "Kamu punya label untuk baris aneh"]],
    settings: [["n_estimators", "200", "More trees give a steadier order.", "Lebih banyak pohon memberi urutan yang lebih stabil."], ["max_samples", "256", "Small samples work well, because crowds hide odd rows.", "Sampel kecil bekerja baik, karena keramaian menyembunyikan baris aneh."], ["contamination", "leave it", "Only moves the cut-off. Use score_samples and rank the rows yourself.", "Hanya menggeser batas. Pakai score_samples dan urutkan sendiri."]],
    mistakes: [[["Deleting every flagged row", "Menghapus semua baris yang ditandai"], ["It always flags something. Look first: the odd rows may be the ones you are paid to predict.", "Ia selalu menandai sesuatu. Lihat dulu: baris aneh mungkin justru yang harus kamu prediksi."]], [["Forgetting the sign", "Lupa tandanya"], ["In scikit-learn a lower score_samples means odder.", "Di scikit-learn, score_samples yang lebih rendah berarti lebih aneh."]]],
    code: { title: ["The ten rows to check first", "Sepuluh baris yang diperiksa dulu"], text: `import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

rng = np.random.default_rng(0)
d = pd.DataFrame({"area": rng.normal(80, 20, 1000), "rooms": rng.integers(1, 7, 1000)})
d["price"] = d.area * 3 + d.rooms * 15 + rng.normal(0, 20, 1000)
d.loc[:9, "area"] *= 10                                       # ten typing mistakes

forest = IsolationForest(n_estimators=200, random_state=0).fit(d)
d["odd"] = -forest.score_samples(d[["area", "rooms", "price"]])
top = d.sort_values("odd", ascending=False).head(10)
print(top.round(2))
print("typing mistakes among the ten:", int((top.index < 10).sum()))
`, result: ["Read the rows, find the cause, and fix the cause for every row it touches.", "Baca barisnya, temukan penyebabnya, lalu perbaiki penyebab itu di semua baris yang terkena."] },
    result: { key: "isolation_forest", title: ["It needs odd rows to be rare", "Baris aneh harus benar-benar jarang"],
      text: [`We mixed malignant cells into benign ones. With up to 5% mixed in it scored about ${num("isolation_forest", "isolation-forest", 0.05)} AUC. At 35% it fell to ${num("isolation_forest", "isolation-forest", 0.35)}, because a third of the data is not odd any more. LOF fell faster, to ${num("isolation_forest", "lof", 0.35)}.`, `Kami mencampurkan sel ganas ke sel jinak. Sampai 5% campuran, skornya sekitar AUC ${num("isolation_forest", "isolation-forest", 0.05)}. Pada 35% turun ke ${num("isolation_forest", "isolation-forest", 0.35)}, karena sepertiga data bukan lagi hal aneh. LOF turun lebih cepat, ke ${num("isolation_forest", "lof", 0.35)}.`],
      action: ["Estimate how common the odd rows are before you choose this method.", "Perkirakan seberapa umum baris anehnya sebelum memilih metode ini."] },
    quiz: [[["A row is alone after three cuts on average. What is it?", "Sebuah baris rata-rata sendirian setelah tiga potongan. Apa artinya?"], [["Very ordinary", "Sangat biasa"], ["Odd", "Aneh"], ["A duplicate", "Duplikat"]], 1, ["Few cuts mean it had no close company.", "Sedikit potongan berarti ia tidak punya teman dekat."]],
      [["You have 200 labelled fraud cases. First step?", "Kamu punya 200 kasus penipuan berlabel. Langkah pertama?"], [["Isolation forest", "Isolation forest"], ["A supervised model with good folds", "Model supervised dengan fold yang baik"], ["Delete the odd rows", "Hapus baris aneh"]], 1, ["Labels say which kind of odd matters.", "Label menunjukkan jenis keanehan yang penting."]]],
    sources: { outlier },
  }),
  make({
    slug: "lof", name: "LOF",
    headline: ["Odd compared with its own neighbours", "Aneh dibanding tetangganya sendiri"],
    idea: [["The local outlier factor compares how crowded it is around a row with how crowded it is around its neighbours. About 1 is ordinary, 2 or more is lonely.", "Local outlier factor membandingkan keramaian di sekitar sebuah baris dengan keramaian di sekitar tetangganya. Sekitar 1 berarti biasa, 2 ke atas berarti kesepian."],
      ["A small step away from a tight group counts more than a large one inside a loose group. Isolation forest cannot see that.", "Sedikit keluar dari kelompok rapat lebih berarti daripada jauh di dalam kelompok longgar. Isolation forest tidak bisa melihat itu."]],
    roles: ["features"], verdict: ["Rare, with one striking success: oddness inside each patient.", "Jarang, dengan satu keberhasilan menonjol: keanehan di dalam tiap pasien."],
    evidence: [["623", "ISIC 2024 skin cancer, 1st place: how unusual a lesion is among the same patient's other lesions, a significant gain in the author's tests.", "ISIC 2024 kanker kulit, juara 1: seberapa tidak biasa sebuah lesi di antara lesi lain pasien yang sama, kenaikan signifikan di uji penulisnya."]],
    use: [["Odd means odd for this customer, patient or shop", "Aneh berarti aneh untuk pelanggan, pasien, atau toko ini"], ["Groups differ in density", "Kepadatan kelompoknya berbeda"]],
    avoid: [["There are hundreds of unscaled columns", "Ada ratusan kolom tanpa scaling"], ["Odd rows come in clumps larger than n_neighbors", "Baris aneh datang bergerombol lebih banyak dari n_neighbors"]],
    settings: [["n_neighbors", "20", "Must be larger than any clump of odd rows.", "Harus lebih besar dari gerombolan baris aneh mana pun."], ["novelty", "False", "Set True to score new rows with predict or score_samples.", "Isi True untuk menilai baris baru dengan predict atau score_samples."]],
    mistakes: [[["Too few neighbours", "Tetangga terlalu sedikit"], ["A handful of odd rows then vouch for each other.", "Segelintir baris aneh lalu saling membenarkan."]], [["One LOF over all customers", "Satu LOF untuk semua pelanggan"], ["Compute it inside each group when the question is about that group.", "Hitung di dalam tiap kelompok kalau pertanyaannya tentang kelompok itu."]]],
    code: { title: ["Odd for this patient", "Aneh untuk pasien ini"], text: `import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score
from sklearn.neighbors import LocalOutlierFactor

rng = np.random.default_rng(0)
rows = []
for patient in range(80):
    usual = rng.normal(0, 3, 2)                               # every patient has a personal normal
    for spot in range(40):
        bad = spot == 0
        rows.append([patient, *(usual + rng.normal(0, 0.4, 2) + 1.8 * bad), bad])
d = pd.DataFrame(rows, columns=["patient", "size", "colour", "bad"])

def oddness(v, k=15):
    return -LocalOutlierFactor(min(k, len(v) - 1)).fit(v).negative_outlier_factor_

d["overall"] = oddness(d[["size", "colour"]])
d["within"] = np.concatenate([oddness(g[["size", "colour"]]) for _, g in d.groupby("patient", sort=False)])
for column in ("overall", "within"):
    print(column, "AUC", round(roc_auc_score(d.bad, d[column]), 3))
`, result: ["Add the score inside each group as a feature and let the boosted model decide how much it matters.", "Tambahkan skor di dalam tiap kelompok sebagai fitur dan biarkan boosting menentukan bobotnya."] },
    result: { key: "lof", title: ["The number of neighbours must beat the clump", "Jumlah tetangga harus melebihi gerombolannya"],
      text: [`Next to groups of different density, LOF scored ${num("lof", "lof", 3)} AUC with 3 neighbours and ${num("lof", "lof", 20)} with 20. The isolation forest stayed at ${num("lof", "isolation-forest", 20)}, since it misses points that sit near a tight group.`, `Di dekat kelompok dengan kepadatan berbeda, LOF mendapat AUC ${num("lof", "lof", 3)} dengan 3 tetangga dan ${num("lof", "lof", 20)} dengan 20. Isolation forest tetap di ${num("lof", "isolation-forest", 20)}, karena melewatkan titik di dekat kelompok rapat.`],
      action: ["Start at 20 neighbours, then try 10 and 40.", "Mulai dari 20 tetangga, lalu coba 10 dan 40."] },
    quiz: [[["What does a LOF of about 1 mean?", "Apa arti LOF sekitar 1?"], [["As crowded as its neighbours", "Seramai tetangganya"], ["The oddest row", "Baris teraneh"], ["A duplicate", "Duplikat"]], 0, ["The two densities are equal.", "Kedua kepadatannya sama."]],
      [["Why did it help with skin lesions?", "Mengapa ia membantu di lesi kulit?"], [["It compared each lesion with the patient's own", "Ia membandingkan tiap lesi dengan milik pasien itu sendiri"], ["It read the picture", "Ia membaca gambarnya"], ["It replaced the labels", "Ia menggantikan label"]], 0, ["Doctors look for the ugly duckling in the same way.", "Dokter juga mencari yang paling berbeda dengan cara yang sama."]]],
    sources: { outlier },
  }),
  make({
    slug: "autoencoder", name: "Autoencoder",
    headline: ["A network that must rebuild its own input", "Jaringan yang harus membangun ulang masukannya sendiri"],
    idea: [["Half the network squeezes a row into a few numbers, the other half rebuilds it. To succeed it has to learn how the columns hang together.", "Separuh jaringan memadatkan baris menjadi beberapa angka, separuh lainnya membangunnya kembali. Supaya berhasil, ia harus mempelajari hubungan antar kolom."],
      ["The denoising kind gets damaged rows and must repair them. Winners take the inner layers as features, or train the rebuilding and the prediction together.", "Jenis denoising menerima baris rusak dan harus memperbaikinya. Para juara memakai lapisan dalamnya sebagai fitur, atau melatih pembangunan ulang dan prediksi bersamaan."]],
    roles: ["features", "ensemble"], verdict: ["A real winning tool on tables with many rows or many gaps, and a lot of work for little gain elsewhere.", "Alat juara di tabel dengan banyak baris atau banyak sel kosong, dan kerja besar dengan hasil kecil di tempat lain."],
    evidence: [["451", "Jane Street 2021, 1st place: trained together with the prediction, inside each fold, because training it beforehand leaked labels.", "Jane Street 2021, juara 1: dilatih bersama prediksinya, di dalam tiap fold, karena melatihnya lebih dulu membocorkan label."], ["484", "Tabular Playground April 2022, 1st place: a denoising autoencoder on train and test rows supplied the features.", "Tabular Playground April 2022, juara 1: denoising autoencoder di baris train dan test menyediakan fiturnya."], ["554", "This winner tried one and says it did not add much.", "Juara ini mencobanya dan mengatakan tidak banyak menambah."]],
    use: [["You have far more unlabelled rows than labelled ones", "Baris tanpa label jauh lebih banyak dari yang berlabel"], ["You want a member that errs differently from trees", "Kamu ingin anggota yang kesalahannya berbeda dari pohon"]],
    avoid: [["A few thousand rows and little time", "Barisnya beberapa ribu dan waktunya sempit"], ["PCA features gave nothing: check that first", "Fitur PCA tidak memberi apa pun: periksa itu dulu"]],
    settings: [["swap noise", "10 to 20%", "Share of cells replaced by the same column of another row.", "Porsi sel yang diganti dengan kolom yang sama dari baris lain."], ["width", "wide, no bottleneck", "With noise the network may be wide. The damage keeps it from copying.", "Dengan noise, jaringannya boleh lebar. Kerusakan mencegahnya sekadar menyalin."], ["epochs", "100 or more", "Watch the rebuilding error on held-out rows.", "Amati kesalahan pembangunan ulang di baris yang disisihkan."]],
    mistakes: [[["Letting it see the target of the validation rows", "Membiarkannya melihat target baris validasi"], ["Train any version that uses labels inside each fold.", "Latih versi apa pun yang memakai label di dalam tiap fold."]], [["Judging it by the rebuilding error", "Menilainya dari kesalahan pembangunan ulang"], ["Only the score of the final model counts.", "Hanya skor model akhir yang dihitung."]]],
    code: { title: ["A denoising autoencoder in 25 lines", "Denoising autoencoder dalam 25 baris"], text: `import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from torch import nn

torch.manual_seed(0)
X, y = load_digits(return_X_y=True)
X = torch.tensor(X / 16, dtype=torch.float32)
body = nn.Sequential(nn.Linear(64, 256), nn.ReLU(), nn.Linear(256, 256), nn.ReLU())
head = nn.Linear(256, 64)
opt = torch.optim.Adam([*body.parameters(), *head.parameters()], lr=1e-3)

for epoch in range(60):                                       # uses every row, but never a label
    for i in torch.randperm(len(X)).split(128):
        clean = X[i]
        other = X[torch.randint(len(X), clean.shape), torch.arange(64)]
        noisy = torch.where(torch.rand_like(clean) < 0.2, other, clean)   # swap noise
        loss = ((head(body(noisy)) - clean) ** 2).mean()
        opt.zero_grad(); loss.backward(); opt.step()

with torch.no_grad():
    inner = body(X).numpy()
a, b = train_test_split(range(len(X)), train_size=100, stratify=y, random_state=0)   # only 100 labels
for name, F in (("pixels", X.numpy()), ("autoencoder", inner)):
    print(name, round(LogisticRegression(max_iter=3000).fit(F[a], y[a]).score(F[b], y[b]), 3))
`, result: ["Run it with several seeds. A gain this small can be luck.", "Jalankan dengan beberapa seed. Kenaikan sekecil ini bisa saja kebetulan."] },
    result: { key: "autoencoder", title: ["A small gain for the effort", "Kenaikan kecil untuk usahanya"],
      text: [`With only 100 labelled digits, pixels gave ${num("autoencoder", "raw")} accuracy, PCA ${num("autoencoder", "pca")} and a denoising autoencoder ${num("autoencoder", "dae")}. The ranges overlap, so on this data we cannot call it a win.`, `Dengan hanya 100 angka berlabel, piksel memberi akurasi ${num("autoencoder", "raw")}, PCA ${num("autoencoder", "pca")}, dan denoising autoencoder ${num("autoencoder", "dae")}. Rentangnya bertumpuk, jadi di data ini kami tidak bisa menyebutnya kemenangan.`],
      action: ["Save it for large tables. Compare over at least five seeds.", "Simpan untuk tabel besar. Bandingkan minimal di lima seed."] },
    quiz: [[["Why damage the input on purpose?", "Mengapa masukannya sengaja dirusak?"], [["To save memory", "Untuk menghemat memori"], ["So the network cannot simply copy it", "Supaya jaringan tidak bisa sekadar menyalin"], ["To balance the classes", "Untuk menyeimbangkan kelas"]], 1, ["Repairing needs knowledge of how columns relate.", "Memperbaiki butuh pengetahuan tentang hubungan antar kolom."]],
      [["When does a pre-trained autoencoder leak?", "Kapan autoencoder yang dilatih lebih dulu menjadi bocor?"], [["When it used labels of validation rows", "Saat ia memakai label baris validasi"], ["Always", "Selalu"], ["When it is wide", "Saat ia lebar"]], 0, ["Without labels, using all rows is usually allowed. Read the rules.", "Tanpa label, memakai semua baris biasanya diizinkan. Baca aturannya."]]],
    sources: { dae: { title: "Vincent et al. 2010: Stacked denoising autoencoders", url: "https://www.jmlr.org/papers/v11/vincent10a.html" } },
  }),
];
