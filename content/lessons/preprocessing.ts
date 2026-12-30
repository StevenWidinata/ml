import prep from "@/research/lessons/prep.json";
import { make, num, POINT, sk } from "./make";

const checked = "2026-12-30";
const arxiv = (id: string, title: string) => ({ title, url: `https://arxiv.org/abs/${id}` });
/** How many times too high the average probability came out. */
const over = (name: string) => (prep.imbalance.times_too_high as Record<string, number>)[name].toFixed(1).replace(".", POINT);

export const preprocessingLessons = [
  make({
    slug: "missing-values", name: "Missing values", checked,
    headline: ["An empty cell can be the best clue in the row", "Sel kosong bisa menjadi petunjuk terbaik di baris itu"],
    idea: [["First ask why the cell is empty. A sensor that failed at random tells you nothing. A customer who left out their income may be telling you a lot.", "Tanya dulu mengapa selnya kosong. Sensor yang rusak secara acak tidak memberi tahu apa-apa. Pelanggan yang tidak mengisi penghasilannya mungkin memberi tahu banyak hal."],
      ["So do two things: put a harmless number in the gap, and add a column that says there was a gap. Boosted trees can skip the first step, because they learn which way to send empty cells.", "Jadi lakukan dua hal: isi celahnya dengan angka yang netral, dan tambahkan kolom yang menandai celah itu. Boosting bisa melewati langkah pertama, karena ia belajar ke arah mana sel kosong harus dikirim."]],
    roles: ["features"], verdict: ["Every competition needs a decision here. The simple ones usually hold up.", "Setiap kompetisi butuh keputusan di sini. Yang sederhana biasanya cukup."],
    evidence: [["633", "Problematic Internet Use 2024, 1st place: turned impossible readings, such as body fat above 60%, into empty cells, then filled gaps with a lasso model.", "Problematic Internet Use 2024, juara 1: mengubah bacaan mustahil, seperti lemak tubuh di atas 60%, menjadi sel kosong, lalu mengisi celahnya dengan model lasso."], ["280", "Home Credit 2018, 1st place: a model that predicted missing credit scores was fairly accurate, yet using it did not help.", "Home Credit 2018, juara 1: model yang memprediksi skor kredit yang kosong cukup akurat, tapi memakainya tidak membantu."]],
    use: [["A linear model, KNN or a network needs a number in every cell", "Model linear, KNN, atau jaringan butuh angka di tiap sel"], ["The target differs between rows with and without the value", "Target berbeda antara baris yang punya nilai dan yang tidak"]],
    avoid: [["The model is LightGBM, XGBoost or CatBoost: leave the gaps in and compare", "Modelnya LightGBM, XGBoost, atau CatBoost: biarkan celahnya dan bandingkan"], ["A column is nearly always empty in the test file", "Sebuah kolom hampir selalu kosong di file test"]],
    settings: [["strategy", "\"median\"", "The median ignores extreme values. The mean does not.", "Median mengabaikan nilai ekstrem. Rata-rata tidak."], ["add_indicator", "True", "Adds the column that says the cell was empty. Drop it only if it never helps.", "Menambah kolom yang menandai sel kosong. Buang hanya kalau tidak pernah membantu."], ["na_values", "[\"?\", \"-\"]", "Files hide gaps as ?, -, 0 or -999. Tell read_csv about them.", "File menyembunyikan celah sebagai ?, -, 0, atau -999. Beri tahu read_csv."]],
    mistakes: [[["Dropping every row with a gap", "Membuang semua baris yang punya celah"], ["You lose data, and the test rows have gaps too. You cannot drop those.", "Datamu berkurang, dan baris test juga punya celah. Baris itu tidak bisa dibuang."]], [["Filling with the median of the whole file", "Mengisi dengan median seluruh file"], ["Put the imputer inside the pipeline, so each fold computes its own.", "Taruh imputer di dalam pipeline, supaya tiap fold menghitungnya sendiri."]]],
    code: { title: ["Fill, or fill and mark", "Isi, atau isi dan tandai"], text: `import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

data = pd.read_csv("train.csv")                                # the loan case
y = data.pop("defaulted")
X = data.select_dtypes("number").drop(columns=["id", "collection_calls"])
gaps = X.columns[X.isna().any()]
print(pd.DataFrame({"empty": X[gaps].isna().mean(),
                    "default rate when empty": [y[X[c].isna()].mean() for c in gaps],
                    "when filled": [y[X[c].notna()].mean() for c in gaps]}).round(3))

for mark in (False, True):
    model = make_pipeline(SimpleImputer(strategy="median", add_indicator=mark), StandardScaler(), LogisticRegression(C=0.3))
    print("marked" if mark else "only filled", round(cross_val_score(model, X, y, cv=5, scoring="roc_auc").mean(), 4))
`, result: ["Read the small table first. If the two rates differ, the gap itself is a feature.", "Baca tabel kecilnya dulu. Kalau kedua angkanya berbeda, celah itu sendiri adalah fitur."] },
    result: { key: "missing_values", title: ["The mark is worth more than a clever fill", "Tandanya lebih berharga dari isian yang canggih"],
      text: [`Income is empty more often for people who later default. For logistic regression the median scored ${num("missing_values", "logistic|median")} and a KNN fill ${num("missing_values", "logistic|knn-fill")}. The median plus a mark reached ${num("missing_values", "logistic|median-mark")}. LightGBM took the empty cells as they were and scored ${num("missing_values", "lightgbm|as-empty")}.`, `Penghasilan lebih sering kosong pada orang yang kemudian gagal bayar. Untuk regresi logistik, median mendapat ${num("missing_values", "logistic|median")} dan isian KNN ${num("missing_values", "logistic|knn-fill")}. Median ditambah tanda mencapai ${num("missing_values", "logistic|median-mark")}. LightGBM menerima sel kosong apa adanya dan mendapat ${num("missing_values", "lightgbm|as-empty")}.`],
      action: ["Compare the target between empty and filled rows before you choose a method. Try fancy imputers last.", "Bandingkan target antara baris kosong dan terisi sebelum memilih metode. Coba imputer canggih paling akhir."] },
    quiz: [[["Income is empty for 9% of rows, and those default twice as often. What do you do for logistic regression?", "Penghasilan kosong di 9% baris, dan baris itu dua kali lebih sering gagal bayar. Apa yang kamu lakukan untuk regresi logistik?"], [["Drop those rows", "Buang baris itu"], ["Median, plus a column that marks the gap", "Median, ditambah kolom penanda celah"], ["Fill with zero", "Isi dengan nol"]], 1, ["The mark lets the model give the gap its own weight.", "Tandanya membuat model bisa memberi bobot sendiri pada celah itu."]],
      [["A weight column holds many values of exactly -1. What are they?", "Kolom berat berisi banyak nilai tepat -1. Apa itu?"], [["Real weights", "Berat asli"], ["Probably a code for missing", "Kemungkinan kode untuk kosong"], ["Outliers to cap at zero", "Pencilan yang dibatasi di nol"]], 1, ["No one weighs -1 kg. Turn them into empty cells first.", "Tidak ada orang seberat -1 kg. Ubah dulu menjadi sel kosong."]]],
    sources: { sk: sk("impute", "Imputation of missing values") },
  }),
  make({
    slug: "outliers", name: "Outliers", checked,
    headline: ["Find out if the value is wrong or only rare", "Cari tahu apakah nilainya salah atau hanya langka"],
    idea: [["A flat of 850 m² may be a mansion or a typing mistake for 85.0. The number alone cannot tell you. The rest of the row can: two rooms and an ordinary price point to a mistake.", "Rumah 850 m² bisa jadi rumah mewah atau salah ketik dari 85,0. Angkanya saja tidak bisa menjawab. Sisa barisnya bisa: dua kamar dan harga biasa menunjukkan salah ketik."],
      ["Repair a mistake if you know how it was made. Cap it if you do not. Keep a value that is rare but real, because the test set has those as well.", "Perbaiki kesalahan kalau kamu tahu asalnya. Batasi kalau tidak tahu. Simpan nilai yang langka tapi nyata, karena test set juga punya."]],
    roles: ["features"], verdict: ["Winners repair impossible values and are careful with real ones.", "Para juara memperbaiki nilai mustahil dan berhati-hati dengan yang nyata."],
    evidence: [["624", "Used Car Prices 2024, 1st place: a CatBoost classifier predicted which prices would be outliers, and its answer became a feature.", "Used Car Prices 2024, juara 1: classifier CatBoost memprediksi harga mana yang akan menjadi pencilan, dan jawabannya menjadi fitur."], ["606", "Abalone 2024, 1st place: leaving outliers out of training made the local score clearly worse.", "Abalone 2024, juara 1: membuang pencilan dari data latih membuat skor lokal jelas lebih buruk."], ["554", "Critical Heat Flux 2023, 1st place: capping every column at 3 standard deviations looked better locally and worse on the leaderboard.", "Critical Heat Flux 2023, juara 1: membatasi semua kolom di 3 standar deviasi terlihat lebih baik di lokal dan lebih buruk di leaderboard."]],
    use: [["A value is impossible: negative weight, 250 years old", "Nilainya mustahil: berat negatif, umur 250 tahun"], ["The model is linear, a network or KNN, where one cell can pull everything", "Modelnya linear, jaringan, atau KNN, di mana satu sel bisa menarik semuanya"]],
    avoid: [["The extreme rows are what you must predict, as in fraud", "Baris ekstrem justru yang harus diprediksi, seperti pada penipuan"], ["Only trees are used and only the inputs are extreme: a split hardly notices", "Hanya memakai pohon dan hanya kolom input yang ekstrem: sebuah split hampir tidak terpengaruh"]],
    settings: [["fence", "3 × IQR", "Marks values three box lengths outside the middle half. 1.5 flags too many in skewed columns.", "Menandai nilai yang berjarak tiga kali lebar kotak dari separuh tengah. 1,5 menandai terlalu banyak di kolom miring."], ["log1p", "skewed amounts", "Often makes the outlier disappear, because it was only a long tail.", "Sering membuat pencilannya hilang, karena itu hanya ekor panjang."], ["loss", "\"huber\"", "Limits how hard one wrong target can pull.", "Membatasi seberapa kuat satu target salah bisa menarik."]],
    mistakes: [[["Deleting strange rows from train only", "Menghapus baris aneh hanya dari train"], ["The test file has them too. Your local score now ignores the hard part.", "File test juga memilikinya. Skor lokalmu jadi mengabaikan bagian yang sulit."]], [["Applying one rule to every column", "Memakai satu aturan untuk semua kolom"], ["Look at each flagged column. For counts and money a long tail is normal.", "Lihat tiap kolom yang ditandai. Untuk jumlah dan uang, ekor panjang itu wajar."]]],
    code: { title: ["Repair a known mistake, then compare", "Perbaiki kesalahan yang diketahui, lalu bandingkan"], text: `import numpy as np
from sklearn.linear_model import HuberRegressor, LinearRegression

rng = np.random.default_rng(0)
area = rng.uniform(30, 180, 400)
price = 900 * area + rng.normal(0, 9000, 400)
typed = area.copy()
wrong = rng.random(400) < 0.03
typed[wrong] *= 10                                             # one zero too many

q1, q3 = np.percentile(typed, [25, 75])
top = q3 + 3 * (q3 - q1)
print("flagged", (typed > top).sum(), "of", wrong.sum(), "mistakes")
fixed = np.where(typed > top, typed / 10, typed)               # we know how it went wrong, so undo it
capped = np.minimum(typed, top)

true_area = np.linspace(30, 180, 200)[:, None]
for name, x, model in [("as typed", typed, LinearRegression()), ("as typed, huber", typed, HuberRegressor(max_iter=1000)),
                       ("capped", capped, LinearRegression()), ("repaired", fixed, LinearRegression())]:
    model.fit(x[:, None], price)
    print(f"{name:16} typical error {np.abs(model.predict(true_area) - 900 * true_area[:, 0]).mean():8.0f}")
`, result: ["A few wrong cells bend the whole line. The Huber loss does not save it, because it protects against wrong targets and here an input is wrong.", "Beberapa sel salah membengkokkan seluruh garis. Loss Huber tidak menyelamatkannya, karena ia melindungi dari target yang salah, sedangkan di sini kolom input yang salah."] },
    result: { key: "outliers", title: ["One wrong cell in a hundred is enough", "Satu sel salah dari seratus sudah cukup"],
      text: [`House prices, with a share of the areas typed with one zero too many. At 1% the error of a linear model rises from ${num("outliers", "raw", 0)} to ${num("outliers", "raw", 1)}. Capping helps a little (${num("outliers", "clipped", 1)}). Undoing the mistake brings the error back to ${num("outliers", "repaired", 1)}.`, `Harga rumah, dengan sebagian luas diketik kelebihan satu nol. Pada 1%, kesalahan model linear naik dari ${num("outliers", "raw", 0)} ke ${num("outliers", "raw", 1)}. Pembatasan membantu sedikit (${num("outliers", "clipped", 1)}). Membatalkan kesalahannya mengembalikan error ke ${num("outliers", "repaired", 1)}.`],
      action: ["Sort every number column and read the ten largest and smallest values. Ten minutes here can beat a week of tuning.", "Urutkan tiap kolom angka dan baca sepuluh nilai terbesar dan terkecil. Sepuluh menit di sini bisa mengalahkan seminggu tuning."] },
    quiz: [[["A few house prices are ten times the rest, and the houses really are that expensive. You use LightGBM with RMSE.", "Beberapa harga rumah sepuluh kali lipat yang lain, dan rumahnya memang semahal itu. Kamu memakai LightGBM dengan RMSE."], [["Delete them", "Hapus"], ["Keep them, and try the log of the price", "Simpan, dan coba log dari harganya"], ["Replace them with the median", "Ganti dengan median"]], 1, ["They are real, and the test set will have them. The log stops them from ruling the loss.", "Mereka nyata, dan test set akan memilikinya. Log mencegah mereka menguasai loss."]],
      [["Removing 40 outliers from train and from your folds improves the local score. Good news?", "Membuang 40 pencilan dari train dan dari fold-mu menaikkan skor lokal. Kabar baik?"], [["Yes", "Ya"], ["Unclear: you also removed the hard rows from the exam", "Belum jelas: kamu juga membuang baris sulit dari ujiannya"], ["No, never remove rows", "Tidak, jangan pernah membuang baris"]], 1, ["Remove them from training only, and keep them in the validation part.", "Buang hanya dari bagian latih, dan simpan di bagian validasi."]]],
    sources: { sk: sk("linear_model", "Robustness regression: outliers and modeling errors") },
  }),
  make({
    slug: "duplicates", name: "Duplicates and bad rows", checked,
    headline: ["A copied row lets the model see the answers", "Baris yang disalin membuat model melihat jawabannya"],
    idea: [["When a row appears twice, one copy can land in training and the other in validation. The model then remembers the answer, and your local score climbs for no reason.", "Saat sebuah baris muncul dua kali, satu salinan bisa masuk data latih dan satunya masuk validasi. Model lalu mengingat jawabannya, dan skor lokalmu naik tanpa alasan."],
      ["Near copies do the same: a cropped photo, a text with one changed word, a customer entered twice. Look for them before you build folds.", "Salinan yang mirip berakibat sama: foto yang dipotong, teks dengan satu kata berbeda, pelanggan yang dicatat dua kali. Cari sebelum membuat fold."]],
    roles: ["features"], verdict: ["A quick check that has decided more than one competition.", "Pemeriksaan cepat yang sudah menentukan lebih dari satu kompetisi."],
    evidence: [["477", "TPS February 2022, 1st place: public scores were far above local ones, and the reason was a mass of near copies between train and test.", "TPS Februari 2022, juara 1: skor publik jauh di atas skor lokal, dan penyebabnya banyak salinan mirip antara train dan test."], ["536", "Reservation Cancellation 2023, 1st place: 1,531 pairs of rows were the same apart from the target. Predicting 0.5 for the test pairs added .003.", "Reservation Cancellation 2023, juara 1: 1.531 pasang baris sama kecuali targetnya. Memprediksi 0,5 untuk pasangan di test menambah 0,003."], ["673", "Student Math Misunderstandings 2025, 1st place: dropped duplicates before making folds.", "Student Math Misunderstandings 2025, juara 1: membuang duplikat sebelum membuat fold."]],
    use: [["The data was scraped, merged or generated", "Datanya hasil scraping, gabungan, atau dibuat mesin"], ["Your local score is much better than the leaderboard", "Skor lokalmu jauh lebih baik dari leaderboard"]],
    avoid: [["Repeats are part of life: two identical orders on one day can both be real", "Pengulangan memang wajar: dua pesanan sama di satu hari bisa sama-sama nyata"], ["Rows look equal only because an id column was removed", "Baris terlihat sama hanya karena kolom id sudah dibuang"]],
    settings: [["subset", "all inputs, no id", "Leave the id and the target out, or you will find nothing.", "Keluarkan id dan target, atau kamu tidak akan menemukan apa-apa."], ["keep", "\"first\"", "Keep one copy. If copies disagree on the target, use the average.", "Simpan satu salinan. Kalau targetnya berbeda, pakai rata-ratanya."], ["groups", "a hash of the row", "Keeps copies in one fold when you do not want to delete them.", "Menjaga salinan di satu fold kalau kamu tidak ingin menghapusnya."]],
    mistakes: [[["Dropping duplicates with the id column still in", "Membuang duplikat saat kolom id masih ada"], ["Every row then looks unique and nothing is found.", "Semua baris jadi terlihat unik dan tidak ada yang ditemukan."]], [["Checking only for exact copies", "Hanya memeriksa salinan persis"], ["Lowercase the text or round the numbers first. For images compare a small hash.", "Kecilkan huruf teksnya atau bulatkan angkanya dulu. Untuk gambar, bandingkan hash kecil."]]],
    code: { title: ["Find copies, then keep them together", "Temukan salinan, lalu jaga tetap bersama"], text: `import pandas as pd
from sklearn.datasets import make_classification
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.model_selection import GroupKFold, KFold, cross_val_score

X, y = make_classification(1200, 12, n_informative=5, flip_y=0.25, random_state=0)
data = pd.DataFrame(X).round(3).assign(y=y)
data = pd.concat([data, data.sample(360, random_state=1)], ignore_index=True)   # someone pasted rows twice

inputs = [c for c in data if c != "y"]
print("copies:", data.duplicated(subset=inputs).sum())
same_row = pd.util.hash_pandas_object(data[inputs], index=False)

model = ExtraTreesClassifier(200, random_state=0)
score = lambda d, folds, groups=None: round(cross_val_score(model, d[inputs], d.y, groups=groups, cv=folds, scoring="roc_auc").mean(), 3)
print("random folds        ", score(data, KFold(5, shuffle=True, random_state=0)))
print("copies in one fold  ", score(data, GroupKFold(5), same_row))
one = data.drop_duplicates(subset=inputs)
print("copies removed      ", score(one, KFold(5, shuffle=True, random_state=0)))
`, result: ["The first score is a fiction. The other two agree with each other.", "Skor pertama adalah fiksi. Dua lainnya saling cocok."] },
    result: { key: "duplicates", title: ["Copies push the local score up and nothing else", "Salinan hanya menaikkan skor lokal"],
      text: [`The same rows were stored twice in a growing share of the training file. At 40 copies per 100 rows random folds report ${num("duplicates", "cv", 40)}. On new rows the model gets ${num("duplicates", "new", 40)}. Folds that keep copies together say ${num("duplicates", "whole-groups", 40)}, close to the truth.`, `Baris yang sama disimpan dua kali di porsi file latih yang makin besar. Pada 40 salinan per 100 baris, fold acak melaporkan ${num("duplicates", "cv", 40)}. Di baris baru modelnya mendapat ${num("duplicates", "new", 40)}. Fold yang menjaga salinan tetap bersama mengatakan ${num("duplicates", "whole-groups", 40)}, dekat dengan kenyataan.`],
      action: ["Count exact copies within train and between train and test on the first day.", "Hitung salinan persis di dalam train dan antara train dan test di hari pertama."] },
    quiz: [[["800 test rows also exist in train, with their answers. What now?", "800 baris test juga ada di train, lengkap dengan jawabannya. Lalu?"], [["Ignore it", "Abaikan"], ["Check the rules, then use the known answers if they allow it", "Periksa aturannya, lalu pakai jawaban yang diketahui kalau diizinkan"], ["Delete the test rows", "Hapus baris test itu"]], 1, ["Winners have used such overlaps where the rules allowed it. Deleting test rows breaks your submission.", "Para juara pernah memakainya saat aturan mengizinkan. Menghapus baris test merusak submission-mu."]],
      [["Two rows are the same, one says yes and one says no. What is the best single prediction?", "Dua baris sama, satu berkata ya dan satu tidak. Apa prediksi tunggal terbaik?"], [["1", "1"], ["0", "0"], ["About 0.5", "Sekitar 0,5"]], 2, ["The inputs cannot separate them, so a confident answer is wrong half the time.", "Kolomnya tidak bisa membedakan, jadi jawaban yang yakin akan salah separuh waktu."]]],
    sources: { pandas: { title: "pandas: DataFrame.duplicated", url: "https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html" } },
  }),
  make({
    slug: "scaling", name: "Scaling", checked,
    headline: ["Put the columns on the same ruler, if the model measures", "Samakan penggaris tiap kolom, kalau modelnya mengukur"],
    idea: [["Income runs to 20,000 and late payments to 6. A model that adds up distances or weights hears only the income. Scaling gives each column the same say.", "Penghasilan bisa sampai 20.000 dan telat bayar hanya sampai 6. Model yang menjumlahkan jarak atau bobot hanya mendengar penghasilan. Scaling memberi tiap kolom suara yang sama."],
      ["Trees ask \"above or below this value?\", so the ruler does not matter to them. Rank scaling goes one step further: it keeps only the order and forces a bell shape.", "Pohon bertanya \"di atas atau di bawah nilai ini?\", jadi penggarisnya tidak penting. Scaling peringkat melangkah lebih jauh: hanya urutannya yang disimpan, lalu dibentuk menjadi lonceng."]],
    roles: ["features"], verdict: ["Required for networks, KNN, SVM and penalised linear models. Pointless for trees.", "Wajib untuk jaringan, KNN, SVM, dan model linear berpenalti. Tidak berguna untuk pohon."],
    evidence: [["245", "Porto Seguro 2017, 1st place: trained networks on rank-scaled columns (RankGauss) and noted that scaling makes no difference to boosted trees.", "Porto Seguro 2017, juara 1: melatih jaringan di kolom yang diskalakan menurut peringkat (RankGauss) dan mencatat bahwa scaling tidak berpengaruh pada boosting."], ["280", "Home Credit 2018, 1st place: the same rank scaling for the networks, with missing values set to 0.", "Home Credit 2018, juara 1: scaling peringkat yang sama untuk jaringannya, dengan nilai kosong diisi 0."]],
    use: [["The model uses distances, weights with a penalty, or gradients", "Modelnya memakai jarak, bobot berpenalti, atau gradien"], ["You run PCA or k-means", "Kamu menjalankan PCA atau k-means"]],
    avoid: [["Only tree models are used", "Hanya memakai model pohon"], ["All columns already share a unit that means something, like pixels", "Semua kolom sudah punya satuan yang sama dan bermakna, seperti piksel"]],
    settings: [["StandardScaler", "default choice", "Average 0, spread 1. One extreme value can still squash the rest.", "Rata-rata 0, sebaran 1. Satu nilai ekstrem masih bisa memampatkan sisanya."], ["QuantileTransformer", "output_distribution=\"normal\"", "Bell shape by rank. Try it for networks with skewed columns.", "Bentuk lonceng menurut peringkat. Coba untuk jaringan dengan kolom miring."], ["RobustScaler", "with outliers", "Uses the median and the middle half, so extremes do not set the ruler.", "Memakai median dan separuh tengah, jadi nilai ekstrem tidak menentukan penggaris."]],
    mistakes: [[["Fitting the scaler on train and test separately", "Melatih scaler di train dan test secara terpisah"], ["The same value then becomes two different numbers. Fit on train, apply to both.", "Nilai yang sama jadi dua angka berbeda. Latih di train, terapkan ke keduanya."]], [["Scaling the 0 and 1 columns without thinking", "Menyamakan skala kolom 0 dan 1 tanpa berpikir"], ["A rare 1 becomes a huge number. That may be fine, but look at it once.", "Angka 1 yang jarang menjadi sangat besar. Bisa jadi tidak masalah, tapi periksa sekali."]]],
    code: { title: ["The same data on three rulers", "Data yang sama dengan tiga penggaris"], text: `import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, QuantileTransformer, StandardScaler

data = pd.read_csv("train.csv")                                # the loan case
y = data.pop("defaulted")
X = data.select_dtypes("number").drop(columns=["id", "collection_calls"])

rulers = {"raw": FunctionTransformer(), "standard": StandardScaler(), "rank": QuantileTransformer(n_quantiles=300, output_distribution="normal")}
models = {"KNN": KNeighborsClassifier(50), "logistic": LogisticRegression(C=0.3, max_iter=5000), "LightGBM": LGBMClassifier(n_estimators=120, num_leaves=7, learning_rate=0.05, verbose=-1)}
for name, model in models.items():
    print(f"{name:9}", {r: round(float(cross_val_score(make_pipeline(SimpleImputer(strategy="median"), ruler, model), X.to_numpy(), y, cv=5, scoring="roc_auc").mean()), 3) for r, ruler in rulers.items()})
`, result: ["KNN gains a lot. LightGBM does not care, and this logistic regression was given enough steps to manage without.", "KNN naik banyak. LightGBM tidak peduli, dan regresi logistik ini diberi cukup langkah untuk bisa tanpa scaling."] },
    result: { key: "scaling", title: ["Who needs a ruler and who does not", "Siapa yang butuh penggaris dan siapa yang tidak"],
      text: [`On the loan data KNN goes from ${num("scaling", "knn|raw")} to ${num("scaling", "knn|standard")} and a small network from ${num("scaling", "mlp|raw")} to ${num("scaling", "mlp|standard")}. LightGBM stays at about ${num("scaling", "lightgbm|raw")}. Rank scaling did not beat plain scaling here.`, `Di data pinjaman KNN naik dari ${num("scaling", "knn|raw")} ke ${num("scaling", "knn|standard")} dan jaringan kecil dari ${num("scaling", "mlp|raw")} ke ${num("scaling", "mlp|standard")}. LightGBM tetap di sekitar ${num("scaling", "lightgbm|raw")}. Scaling peringkat tidak mengalahkan scaling biasa di sini.`],
      action: ["Put a scaler in front of every model that is not a tree, and try both kinds for a network.", "Pasang scaler di depan tiap model yang bukan pohon, dan coba kedua jenisnya untuk jaringan."] },
    quiz: [[["Which model gives almost the same predictions before and after scaling?", "Model mana yang prediksinya hampir sama sebelum dan sesudah scaling?"], [["KNN", "KNN"], ["LightGBM", "LightGBM"], ["Ridge", "Ridge"]], 1, ["A split only looks at the order of the values, and scaling keeps the order.", "Split hanya melihat urutan nilai, dan scaling mempertahankan urutannya."]],
      [["Where do you fit the scaler during cross-validation?", "Di mana scaler dilatih saat cross-validation?"], [["On all rows, once", "Di semua baris, sekali"], ["On the training part of each fold", "Di bagian latih tiap fold"], ["On the validation part", "Di bagian validasi"]], 1, ["It costs nothing inside a pipeline. The leak from a scaler is small, but the habit protects you from the large ones.", "Tidak ada ruginya di dalam pipeline. Kebocoran dari scaler kecil, tapi kebiasaannya melindungimu dari yang besar."]]],
    sources: { sk: sk("preprocessing", "Preprocessing data") },
  }),
  make({
    slug: "encoding", name: "Encoding categories", checked,
    headline: ["Turn names into numbers without inventing an order", "Ubah nama menjadi angka tanpa mengarang urutan"],
    idea: [["Models calculate, so \"Bandung\" has to become numbers. One-hot gives each city its own yes or no column. Codes 1, 2, 3 are shorter, but they claim that city 3 is more than city 2.", "Model menghitung, jadi \"Bandung\" harus menjadi angka. One-hot memberi tiap kota kolom ya atau tidak sendiri. Kode 1, 2, 3 lebih singkat, tapi mengklaim bahwa kota 3 lebih dari kota 2."],
      ["Few values: one-hot. A real order, such as low, medium, high: codes. Many values: how often each one occurs, target encoding, or CatBoost.", "Sedikit nilai: one-hot. Ada urutan nyata, seperti rendah, sedang, tinggi: kode. Banyak nilai: seberapa sering muncul, target encoding, atau CatBoost."]],
    roles: ["features"], verdict: ["A routine step. The difference shows when a column has many values.", "Langkah rutin. Bedanya terasa saat kolom punya banyak nilai."],
    evidence: [["351", "Categorical Feature Encoding 2019, 1st place: codes for ordered columns, one-hot for the rest and a tuned logistic regression.", "Categorical Feature Encoding 2019, juara 1: kode untuk kolom berurutan, one-hot untuk sisanya, dan regresi logistik yang di-tuning."], ["657", "Fertilizer Prediction 2025, 1st place: joined pairs, triples and quadruples of 8 columns into 162 categories before encoding them.", "Fertilizer Prediction 2025, juara 1: menggabungkan pasangan, triplet, dan kuartet dari 8 kolom menjadi 162 kategori sebelum meng-encode."]],
    use: [["The column holds names, codes or yes and no", "Kolomnya berisi nama, kode, atau ya dan tidak"], ["Two columns only mean something together, so you join them first", "Dua kolom baru bermakna kalau bersama, jadi digabung dulu"]],
    avoid: [["Every row has its own value: that is an id", "Tiap baris punya nilai sendiri: itu id"], ["Most test values never appear in train", "Sebagian besar nilai test tidak pernah muncul di train"]],
    settings: [["handle_unknown", "\"ignore\"", "A new city in the test file becomes all zeros and not an error.", "Kota baru di file test menjadi nol semua, bukan error."], ["min_frequency", "5 to 20", "Puts rare values together in one column.", "Menggabungkan nilai yang jarang ke satu kolom."], ["categorical_feature", "\"auto\" in LightGBM", "With pandas category columns LightGBM groups values itself. Watch for overfitting with many values.", "Dengan kolom category pandas, LightGBM mengelompokkan nilainya sendiri. Awasi overfitting kalau nilainya banyak."]],
    mistakes: [[["Making codes separately for train and test", "Membuat kode terpisah untuk train dan test"], ["City 3 is then a different city in each file. Fit the encoder once.", "Kota 3 jadi kota berbeda di tiap file. Latih encoder sekali saja."]], [["Feeding codes to a linear model", "Memberi kode angka ke model linear"], ["It draws one straight line through alphabetical order. Use one-hot.", "Ia menarik satu garis lurus menurut urutan abjad. Pakai one-hot."]]],
    code: { title: ["Four ways to feed one column", "Empat cara memberi satu kolom"], text: `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler

rng = np.random.default_rng(0)
city = rng.choice([f"C{i:02}" for i in range(12)], 3000)
risk = dict(zip(sorted(set(city)), rng.normal(0, 1, 12)))      # the order of the names means nothing
y = rng.random(3000) < 1 / (1 + np.exp(-np.array([risk[c] for c in city])))
X = pd.DataFrame({"city": city})

codes = make_pipeline(OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1), StandardScaler(), LogisticRegression())
onehot = make_pipeline(OneHotEncoder(handle_unknown="ignore", min_frequency=5), LogisticRegression())
for name, model in {"codes as numbers": codes, "one-hot": onehot}.items():
    print(f"{name:17}", round(cross_val_score(model, X, y, cv=5, scoring="roc_auc").mean(), 3))

model = onehot.fit(X, y)
print("a city never seen before:", model.predict_proba(pd.DataFrame({"city": ["C99"]}))[0, 1].round(3), "average:", y.mean().round(3))
`, result: ["Codes are close to useless for a linear model. The unknown city gets an ordinary probability and no crash.", "Kode hampir tidak berguna untuk model linear. Kota yang tidak dikenal mendapat peluang yang wajar tanpa error."] },
    result: { key: "encoding", title: ["45 cities, and none of the encodings is magic", "45 kota, dan tidak ada encoding yang ajaib"],
      text: [`Churn data with a city code that matters only a little. For logistic regression one-hot scored ${num("encoding", "logistic|onehot")}, worse than leaving the city out (${num("encoding", "logistic|dropped")}). Target encoding came to ${num("encoding", "logistic|target")}. For LightGBM all options lie between ${num("encoding", "lightgbm|numbers")} and ${num("encoding", "lightgbm|onehot")}, less than the spread between seeds.`, `Data churn dengan kode kota yang pengaruhnya kecil. Untuk regresi logistik, one-hot mendapat ${num("encoding", "logistic|onehot")}, lebih buruk dari membuang kotanya (${num("encoding", "logistic|dropped")}). Target encoding mendapat ${num("encoding", "logistic|target")}. Untuk LightGBM semua pilihan ada di antara ${num("encoding", "lightgbm|numbers")} dan ${num("encoding", "lightgbm|onehot")}, lebih kecil dari sebaran antar seed.`],
      action: ["Always include \"leave the column out\" in the comparison. Weak columns with many values often lose to it.", "Selalu sertakan \"buang kolomnya\" dalam perbandingan. Kolom lemah dengan banyak nilai sering kalah darinya."] },
    quiz: [[["Sizes S, M, L, XL. Which encoding keeps what matters?", "Ukuran S, M, L, XL. Encoding mana yang menyimpan hal penting?"], [["Codes 1 to 4 in that order", "Kode 1 sampai 4 menurut urutan itu"], ["Alphabetical codes", "Kode menurut abjad"], ["Random numbers", "Angka acak"]], 0, ["The order is real here, so one column can carry it.", "Urutannya nyata di sini, jadi satu kolom cukup."]],
      [["A column has 30,000 user ids and every test id is new. One-hot?", "Sebuah kolom punya 30.000 id pengguna dan semua id test baru. One-hot?"], [["Yes, with min_frequency", "Ya, dengan min_frequency"], ["No, use the id only to group rows", "Tidak, pakai id-nya hanya untuk mengelompokkan baris"], ["Yes, with more memory", "Ya, dengan memori lebih besar"]], 1, ["Nothing learned about an old id applies to a new one.", "Tidak ada yang dipelajari dari id lama yang berlaku untuk id baru."]]],
    sources: { sk: { title: "scikit-learn: Encoding categorical features", url: "https://scikit-learn.org/stable/modules/preprocessing.html#encoding-categorical-features" } },
  }),
  make({
    slug: "target-encoding", name: "Target encoding", checked,
    headline: ["Replace a name with its average answer, computed without peeking", "Ganti nama dengan rata-rata jawabannya, dihitung tanpa mengintip"],
    idea: [["A city with 45 values becomes one number: the share of customers there who left. Strong and compact.", "Kota dengan 45 nilai menjadi satu angka: porsi pelanggan di sana yang berhenti. Kuat dan ringkas."],
      ["The danger is that a row helps to compute its own average. With three rows per city, a third of the number is the answer itself. So compute it on the other folds, and pull small groups towards the overall average.", "Bahayanya, sebuah baris ikut menghitung rata-ratanya sendiri. Dengan tiga baris per kota, sepertiga angkanya adalah jawabannya. Jadi hitung di fold lain, dan tarik kelompok kecil ke arah rata-rata keseluruhan."]],
    roles: ["features"], verdict: ["Several recent tabular winners lean on it, and it is easy to get wrong.", "Beberapa juara tabular belakangan ini mengandalkannya, dan mudah salah."],
    evidence: [["657", "Fertilizer Prediction 2025, 1st place: called it the secret sauce, with 162 column combinations turned into 1,134 new columns.", "Fertilizer Prediction 2025, juara 1: menyebutnya resep rahasia, dengan 162 kombinasi kolom menjadi 1.134 kolom baru."], ["640", "Backpack Prices 2025, 1st place: group averages of the target, computed in nested folds.", "Backpack Prices 2025, juara 1: rata-rata target per kelompok, dihitung di fold bersarang."], ["624", "Used Car Prices 2024, 1st place: used the median and not the mean, recomputed inside each fold.", "Used Car Prices 2024, juara 1: memakai median dan bukan rata-rata, dihitung ulang di tiap fold."]],
    use: [["A category has dozens to thousands of values that come back in the test set", "Kategori punya puluhan sampai ribuan nilai yang muncul lagi di test set"], ["You joined columns into new categories", "Kamu menggabungkan kolom menjadi kategori baru"]],
    avoid: [["Values have only one or two rows each", "Tiap nilai hanya punya satu atau dua baris"], ["The average changes over time and you cannot respect the order", "Rata-ratanya berubah seiring waktu dan kamu tidak bisa menjaga urutannya"]],
    settings: [["cv", "5", "Folds used inside the encoder, so no row sees its own answer.", "Fold di dalam encoder, supaya tidak ada baris yang melihat jawabannya sendiri."], ["smooth", "\"auto\" or 10 to 100", "How many imaginary average rows are added to every group. Small groups need more.", "Berapa baris rata-rata khayalan yang ditambahkan ke tiap kelompok. Kelompok kecil butuh lebih banyak."]],
    mistakes: [[["groupby(\"city\").target.mean() on the whole train file", "groupby(\"city\").target.mean() di seluruh file train"], ["Every row sees its own answer. Use TargetEncoder with fit_transform, or compute it on the other folds.", "Tiap baris melihat jawabannya sendiri. Pakai TargetEncoder dengan fit_transform, atau hitung di fold lain."]], [["Calling fit and then transform on the training rows", "Memanggil fit lalu transform di baris latih"], ["In scikit-learn only fit_transform uses the inner folds. fit followed by transform leaks.", "Di scikit-learn hanya fit_transform yang memakai fold di dalam. fit lalu transform akan bocor."]]],
    code: { title: ["The leak, and the version that is safe", "Kebocorannya, dan versi yang aman"], text: `import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.compose import make_column_transformer
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import TargetEncoder

rng = np.random.default_rng(0)
def rows(n):
    shop, x = rng.integers(0, 800, n), rng.normal(size=n)      # 800 shops, about 4 rows each
    return pd.DataFrame({"shop": shop, "x": x}), (rng.random(n) < 1 / (1 + np.exp(-(x + effect[shop])))).astype(int)
effect = rng.normal(0, 0.7, 800)
(X, y), (T, yt) = rows(3000), rows(20000)
model = LGBMClassifier(n_estimators=100, num_leaves=7, learning_rate=0.05, verbose=-1)

mean = pd.Series(y).groupby(X.shop).mean()                     # wrong: each row is in its own average
leaky, leaky_t = X.assign(shop=X.shop.map(mean)), T.assign(shop=T.shop.map(mean).fillna(y.mean()))
print("leaked:  folds say", round(cross_val_score(model, leaky, y, cv=5, scoring="roc_auc").mean(), 3),
      " new rows", round(roc_auc_score(yt, model.fit(leaky, y).predict_proba(leaky_t)[:, 1]), 3))

safe = make_pipeline(make_column_transformer((TargetEncoder(cv=5, random_state=0), ["shop"]), remainder="passthrough"), model)
print("safe:    folds say", round(cross_val_score(safe, X, y, cv=5, scoring="roc_auc").mean(), 3),
      " new rows", round(roc_auc_score(yt, safe.fit(X, y).predict_proba(T)[:, 1]), 3))
`, result: ["The leaked version promises more and delivers less, because the model learns to trust a column that is too good to be true.", "Versi yang bocor menjanjikan lebih banyak dan memberi lebih sedikit, karena model belajar memercayai kolom yang terlalu bagus."] },
    result: { key: "target_encoding", title: ["The smaller the groups, the bigger the lie", "Makin kecil kelompoknya, makin besar bohongnya"],
      text: [`With 3 rows per value, a plain average makes the folds report ${num("target_encoding", "fold-score", 3)}, but new rows give ${num("target_encoding", "new-score", 3)}. The safe version gets ${num("target_encoding", "safe-encoding", 3)}. With 100 rows per value the two reach the same ${num("target_encoding", "new-score", 100)}.`, `Dengan 3 baris per nilai, rata-rata biasa membuat fold melaporkan ${num("target_encoding", "fold-score", 3)}, tapi baris baru memberi ${num("target_encoding", "new-score", 3)}. Versi aman mendapat ${num("target_encoding", "safe-encoding", 3)}. Dengan 100 baris per nilai, keduanya mencapai ${num("target_encoding", "new-score", 100)} yang sama.`],
      action: ["Count the rows per value first. Below about 25, fold-safe encoding with smoothing is not optional.", "Hitung dulu baris per nilai. Di bawah sekitar 25, encoding yang aman terhadap fold dengan smoothing bukan pilihan, tapi keharusan."] },
    quiz: [[["A value occurs once in train, with target 1. Its unsafe encoding is", "Sebuah nilai muncul sekali di train, dengan target 1. Encoding yang tidak aman untuknya adalah"], [["the overall average", "rata-rata keseluruhan"], ["exactly the answer, 1", "tepat jawabannya, 1"], ["empty", "kosong"]], 1, ["With one row, the average is that row. The model just reads off the target.", "Dengan satu baris, rata-ratanya adalah baris itu. Model tinggal membaca targetnya."]],
      [["What does more smoothing do to a shop with 2 rows?", "Apa akibat smoothing lebih besar pada toko dengan 2 baris?"], [["Moves it towards the overall average", "Menggesernya ke arah rata-rata keseluruhan"], ["Removes it", "Menghapusnya"], ["Nothing", "Tidak ada"]], 0, ["Two rows are weak evidence, so the safest guess is close to everyone else.", "Dua baris adalah bukti lemah, jadi tebakan teraman dekat dengan yang lain."]]],
    sources: { sk: { title: "scikit-learn: Target Encoder", url: "https://scikit-learn.org/stable/modules/preprocessing.html#target-encoder" }, cross: { title: "scikit-learn: Target Encoder's internal cross fitting", url: "https://scikit-learn.org/stable/auto_examples/preprocessing/plot_target_encoder_cross_val.html" } },
  }),
  make({
    slug: "group-statistics", name: "Group statistics", checked,
    headline: ["Compare each row with what is normal for its own group", "Bandingkan tiap baris dengan yang wajar di kelompoknya"],
    idea: [["A heart rate of 95 is high for one patient and ordinary for another. The raw number mixes who it is with what happened. Subtract the patient's own usual value and only the event is left.", "Detak jantung 95 tinggi untuk satu pasien dan biasa untuk pasien lain. Angka mentahnya mencampur siapa orangnya dengan apa yang terjadi. Kurangi dengan nilai biasanya pasien itu, dan yang tersisa hanya kejadiannya."],
      ["The recipe is always the same: group by a column, take a mean, spread, count or rank, and join it back to each row. Differences and ratios to that number are often better than the number itself.", "Resepnya selalu sama: kelompokkan menurut satu kolom, ambil rata-rata, sebaran, jumlah, atau peringkat, lalu gabungkan kembali ke tiap baris. Selisih dan rasio terhadap angka itu sering lebih baik dari angkanya sendiri."]],
    roles: ["features"], verdict: ["Several tabular winners say their score came from here.", "Beberapa juara tabular mengatakan skor mereka berasal dari sini."],
    evidence: [["343", "IEEE Fraud 2019, 1st place: saw that the task was to find fraudulent clients, not payments, and rebuilt which payments belong to one client.", "IEEE Fraud 2019, juara 1: melihat bahwa tugasnya menemukan klien penipu, bukan pembayaran, dan menyusun ulang pembayaran mana milik satu klien."], ["640", "Backpack Prices 2025, 1st place: group means, histograms and quantiles are the first ideas it lists from a solution with 500 columns.", "Backpack Prices 2025, juara 1: rata-rata kelompok, histogram, dan kuantil adalah ide pertama yang disebutnya dari solusi dengan 500 kolom."], ["609", "Flood Prediction 2024, 1st place: the sum, spread and sorted values of each row were the useful features.", "Flood Prediction 2024, juara 1: jumlah, sebaran, dan nilai terurut tiap baris adalah fitur yang berguna."]],
    use: [["Rows share a person, shop, session or place", "Baris berbagi orang, toko, sesi, atau tempat"], ["People differ more from each other than they change", "Orang lebih berbeda satu sama lain daripada berubah"]],
    avoid: [["The statistic uses rows from the future", "Statistiknya memakai baris dari masa depan"], ["A test group has only one row, so it has no usual value", "Kelompok di test hanya punya satu baris, jadi tidak punya nilai biasa"]],
    settings: [["transform", "\"mean\", \"std\", \"count\"", "Gives one value per row, in the original order, with no merge.", "Memberi satu nilai per baris, dalam urutan asli, tanpa merge."], ["difference", "value − group mean", "Try the ratio as well when the values are amounts.", "Coba juga rasionya kalau nilainya berupa jumlah."], ["float32", "all new columns", "Halves the memory. Hundreds of float64 columns fill a notebook quickly.", "Menghemat separuh memori. Ratusan kolom float64 cepat memenuhi notebook."]],
    mistakes: [[["Using the target in a group mean like any other column", "Memakai target di rata-rata kelompok seperti kolom biasa"], ["That is target encoding. It needs folds.", "Itu target encoding. Ia butuh fold."]], [["Computing test statistics from train groups only", "Menghitung statistik test hanya dari kelompok train"], ["New patients then have none. If the inputs of the test rows are available, compute the statistics inside each file.", "Pasien baru jadi tidak punya. Kalau kolom input baris test tersedia, hitung statistiknya di tiap file."]]],
    code: { title: ["The same reading, minus the person", "Bacaan yang sama, tanpa orangnya"], text: `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
patient = np.repeat(np.arange(100), 30)
usual = rng.normal(70, 12, 100)[patient]                       # everybody has their own resting rate
event = rng.random(3000) < 0.3
data = pd.DataFrame({"patient": patient, "rate": usual + 8 * event + rng.normal(0, 5, 3000), "event": event.astype(int)})

g = data.groupby("patient").rate
data["usual"] = g.transform("median").astype("float32")
data["change"] = (data.rate - data.usual).astype("float32")
data["change_in_spreads"] = (data.change / g.transform("std")).astype("float32")

model = make_pipeline(StandardScaler(), LogisticRegression())
for columns in (["rate"], ["rate", "usual"], ["change"], ["change", "change_in_spreads"]):
    print(f"{str(columns):34}", round(cross_val_score(model, data[columns], data.event, groups=data.patient, cv=GroupKFold(5), scoring="roc_auc").mean(), 3))
`, result: ["A linear model can also find the difference by itself once it has both numbers. A tree needs many splits for the same thing, so give it the difference.", "Model linear juga bisa menemukan selisihnya sendiri begitu punya kedua angka. Pohon butuh banyak split untuk hal yang sama, jadi beri selisihnya."] },
    result: { key: "group_features", title: ["The largest gain in the tremor case", "Kenaikan terbesar di kasus tremor"],
      text: [`Recordings of 150 patients, with whole patients held out. On raw readings LightGBM has a log loss of ${num("group_features", "lightgbm|raw-readings")}. With the change from each patient's own usual value it drops to ${num("group_features", "lightgbm|plus-change")}, and logistic regression reaches ${num("group_features", "logistic|plus-change")}.`, `Rekaman 150 pasien, dengan seluruh pasien disisihkan. Di bacaan mentah, log loss LightGBM ${num("group_features", "lightgbm|raw-readings")}. Dengan selisih dari nilai biasa tiap pasien, turun ke ${num("group_features", "lightgbm|plus-change")}, dan regresi logistik mencapai ${num("group_features", "logistic|plus-change")}.`],
      action: ["For every id-like column ask: what is normal here, and how far is this row from it? Then try it on the tremor practice case.", "Untuk tiap kolom mirip id, tanyakan: apa yang wajar di sini, dan seberapa jauh baris ini darinya? Lalu coba di kasus latihan tremor."] },
    quiz: [[["A payment of 900. Which column helps most to spot fraud?", "Pembayaran 900. Kolom mana yang paling membantu menemukan penipuan?"], [["The amount", "Jumlahnya"], ["The amount divided by this card's usual amount", "Jumlahnya dibagi jumlah biasa kartu ini"], ["The card number", "Nomor kartunya"]], 1, ["900 is ordinary for some cards and very odd for others.", "900 biasa untuk sebagian kartu dan sangat aneh untuk yang lain."]],
      [["You predict sales for next month and add the shop's mean over the whole table. What is wrong?", "Kamu memprediksi penjualan bulan depan dan menambah rata-rata toko dari seluruh tabel. Apa yang salah?"], [["Nothing", "Tidak ada"], ["It contains days after the row you predict", "Ia memuat hari setelah baris yang diprediksi"], ["Means are too simple", "Rata-rata terlalu sederhana"]], 1, ["In time data, use only rows from before.", "Di data waktu, pakai hanya baris sebelumnya."]]],
    sources: { pandas: { title: "pandas: Group by, transformation", url: "https://pandas.pydata.org/docs/user_guide/groupby.html#transformation" } },
  }),
  make({
    slug: "dates", name: "Dates", checked,
    headline: ["Give the model the calendar, not the timestamp", "Beri model kalendernya, bukan stempel waktunya"],
    idea: [["2024-03-17 is a Sunday, near payday or not, before a holiday or not. The model cannot see any of that in the raw date. Take it apart: weekday, month, day of month, days since the last event.", "2024-03-17 adalah hari Minggu, dekat tanggal gajian atau tidak, sebelum libur atau tidak. Model tidak bisa melihat semua itu di tanggal mentah. Uraikan: hari, bulan, tanggal, hari sejak kejadian terakhir."],
      ["Clocks are round. Hour 23 and hour 0 are neighbours, but as numbers they are far apart. A sine and a cosine put them on a circle. Trees rarely need that.", "Jam itu melingkar. Jam 23 dan jam 0 bersebelahan, tapi sebagai angka jauh terpisah. Sinus dan kosinus menaruhnya di lingkaran. Pohon jarang membutuhkannya."]],
    roles: ["features"], verdict: ["A few minutes of work in every competition that has a date.", "Pekerjaan beberapa menit di tiap kompetisi yang punya tanggal."],
    evidence: [["354", "ASHRAE Energy 2019, 1st place: turned the hour into a cosine and a sine among its features.", "ASHRAE Energy 2019, juara 1: mengubah jam menjadi kosinus dan sinus di antara fiturnya."], ["390", "M5 Accuracy 2020, 1st place: calendar features beside prices and lags, in a single kind of LightGBM.", "M5 Accuracy 2020, juara 1: fitur kalender di samping harga dan lag, dengan satu jenis LightGBM."]],
    use: [["Behaviour follows a week, a day or a season", "Perilakunya mengikuti minggu, hari, atau musim"], ["Time since an event matters: last dose, last purchase, last holiday", "Waktu sejak kejadian penting: dosis terakhir, pembelian terakhir, libur terakhir"]],
    avoid: [["The value never repeats, like the year, and the test set lies in a new one", "Nilainya tidak pernah berulang, seperti tahun, dan test set ada di tahun baru"], ["The date only tells you when the row was entered", "Tanggalnya hanya memberi tahu kapan barisnya dicatat"]],
    settings: [["dt.dayofweek", "one-hot for linear models", "As a number, Sunday counts as six times Tuesday. One-hot removes that.", "Sebagai angka, Minggu dihitung enam kali Selasa. One-hot menghilangkannya."], ["sin, cos", "both, never one", "One wave alone gives two different hours the same value.", "Satu gelombang saja memberi dua jam berbeda nilai yang sama."], ["dayfirst", "True for 05/03/2024", "Decides between 5 March and 3 May. Check a day above 12.", "Menentukan 5 Maret atau 3 Mei. Periksa tanggal di atas 12."]],
    mistakes: [[["Giving a tree the running day number to learn a trend", "Memberi pohon nomor hari berjalan untuk belajar tren"], ["A tree cannot go beyond the days it has seen. Predict the change from last week instead.", "Pohon tidak bisa melampaui hari yang pernah dilihat. Prediksi perubahan dari minggu lalu saja."]], [["Reading times in mixed time zones", "Membaca waktu dengan zona campuran"], ["Convert to local time first, or the morning peak is smeared over the day.", "Ubah ke waktu setempat dulu, atau puncak pagi tersebar sepanjang hari."]]],
    code: { title: ["Hours as a number and as a circle", "Jam sebagai angka dan sebagai lingkaran"], text: `import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.model_selection import TimeSeriesSplit, cross_val_score

rng = np.random.default_rng(0)
data = pd.DataFrame({"when": pd.date_range("2024-01-01", periods=24 * 200, freq="h")})
hour, weekday = data.when.dt.hour, data.when.dt.dayofweek
use = 50 + 20 * np.cos(2 * np.pi * (hour - 23) / 24) - 12 * (weekday >= 5) + rng.normal(0, 4, len(data))   # peak at 23:00

sets = {
    "hour as a number": pd.DataFrame({"hour": hour}),
    "hour as a circle": pd.DataFrame({"sin": np.sin(2 * np.pi * hour / 24), "cos": np.cos(2 * np.pi * hour / 24)}),
}
sets["circle and weekday"] = sets["hour as a circle"].join(pd.get_dummies(weekday, prefix="day", dtype=float))
for name, X in sets.items():
    print(f"{name:20}", -cross_val_score(Ridge(), X, use, cv=TimeSeriesSplit(5), scoring="neg_root_mean_squared_error").mean().round(2))
`, result: ["With noise of 4, an error close to 4 is the best possible. The straight line through the hours stays far from it.", "Dengan noise 4, kesalahan sekitar 4 adalah yang terbaik. Garis lurus melewati jam tetap jauh dari itu."] },
    result: { key: "dates", title: ["The weekday is most of the story", "Hari dalam minggu adalah sebagian besar ceritanya"],
      text: [`Store sales, with 28 hidden days, three times. Without the date ridge has an error of ${num("dates", "ridge|no-date")}. A running day number gives ${num("dates", "ridge|day-number")}, the weekday as one-hot ${num("dates", "ridge|weekday-onehot")}. For LightGBM it makes no difference whether the weekday is a number or one-hot.`, `Penjualan toko, dengan 28 hari tersembunyi, tiga kali. Tanpa tanggal, kesalahan ridge ${num("dates", "ridge|no-date")}. Nomor hari berjalan memberi ${num("dates", "ridge|day-number")}, hari dalam minggu sebagai one-hot ${num("dates", "ridge|weekday-onehot")}. Untuk LightGBM tidak ada bedanya apakah harinya berupa angka atau one-hot.`],
      action: ["Start with weekday, month and holiday. Add waves only for linear models and networks, and only if they beat one-hot.", "Mulai dengan hari, bulan, dan libur. Tambah gelombang hanya untuk model linear dan jaringan, dan hanya kalau mengalahkan one-hot."] },
    quiz: [[["Why is a sine of the hour alone not enough?", "Mengapa sinus dari jam saja tidak cukup?"], [["It is too slow", "Terlalu lambat"], ["Two different hours share the same value", "Dua jam berbeda punya nilai yang sama"], ["It can be negative", "Bisa bernilai negatif"]], 1, ["Hour 3 and hour 9 have the same sine. The cosine tells them apart.", "Jam 3 dan jam 9 punya sinus yang sama. Kosinus membedakannya."]],
      [["Sales grow every year and the test set is next year. Your forest predicts too low. Why?", "Penjualan tumbuh tiap tahun dan test set tahun depan. Hutanmu memprediksi terlalu rendah. Mengapa?"], [["Too few trees", "Pohonnya terlalu sedikit"], ["Trees cannot predict above what they saw", "Pohon tidak bisa memprediksi di atas yang pernah dilihat"], ["Wrong time zone", "Zona waktunya salah"]], 1, ["Let it predict the growth or the difference to last year.", "Biarkan ia memprediksi pertumbuhan atau selisih dari tahun lalu."]]],
    sources: { sk: { title: "scikit-learn: Time-related feature engineering", url: "https://scikit-learn.org/stable/auto_examples/applications/plot_cyclical_feature_engineering.html" } },
  }),
  make({
    slug: "feature-selection", name: "Feature selection", checked,
    headline: ["Keep a column only if it proves itself on rows it has not seen", "Simpan kolom hanya kalau terbukti di baris yang belum dilihat"],
    idea: [["Among 5,000 random columns some will match the target by pure luck. If you pick the best 20 using all rows and then cross-validate, the luck is already baked in and the score looks wonderful.", "Di antara 5.000 kolom acak, sebagian akan cocok dengan target karena kebetulan. Kalau kamu memilih 20 terbaik memakai semua baris lalu cross-validation, keberuntungannya sudah tertanam dan skornya terlihat hebat."],
      ["So choosing is part of training. It has to happen again inside every fold, on the training part only. And a column has to help by more than the score moves when only the seed changes.", "Jadi memilih adalah bagian dari latihan. Itu harus diulang di tiap fold, hanya di bagian latih. Dan sebuah kolom harus membantu lebih besar dari perubahan skor saat hanya seed yang berganti."]],
    roles: ["features"], verdict: ["Winners generate many columns and are strict about which ones stay.", "Para juara membuat banyak kolom dan ketat soal mana yang disimpan."],
    evidence: [["562", "Student Performance 2023, 1st place: a column stayed only if the mean of 10 repeated 5-fold runs rose by more than the measured noise of about 0.0003.", "Student Performance 2023, juara 1: kolom disimpan hanya kalau rata-rata 10 kali run 5 fold naik lebih dari noise terukur sekitar 0,0003."], ["500", "Ubiquant 2022, 1st place: kept columns that helped across purged time folds.", "Ubiquant 2022, juara 1: menyimpan kolom yang membantu di semua fold waktu yang diberi jarak."]],
    use: [["You have hundreds of columns and few rows", "Kamu punya ratusan kolom dan sedikit baris"], ["Training or prediction is too slow", "Latihan atau prediksi terlalu lambat"]],
    avoid: [["You have 20 columns and boosted trees: they ignore weak ones quite well", "Kamu punya 20 kolom dan boosting: ia cukup baik mengabaikan yang lemah"], ["You would decide on one run with one seed", "Kamu memutuskan dari satu run dengan satu seed"]],
    settings: [["k", "tune it in the folds", "How many columns stay. It is a setting like any other.", "Berapa kolom yang disimpan. Ini setelan seperti yang lain."], ["importance", "permutation, on held-out rows", "Shuffle one column and see how much the score drops. Importance on training rows flatters noise.", "Acak satu kolom dan lihat seberapa turun skornya. Importance di baris latih menyanjung noise."], ["repeats", "5 to 10 seeds", "Without them you mostly select luck.", "Tanpa ini kamu lebih banyak memilih keberuntungan."]],
    mistakes: [[["Selecting on all rows before cross-validation", "Memilih di semua baris sebelum cross-validation"], ["Put the selector in the pipeline, in front of the model.", "Taruh selektornya di pipeline, di depan model."]], [["Removing both of two columns that say the same", "Membuang keduanya saat dua kolom berkata sama"], ["Each looks useless while the other is there. Remove one, score again, then decide on the next.", "Masing-masing terlihat tidak berguna selama yang lain ada. Buang satu, nilai lagi, lalu putuskan yang berikutnya."]]],
    code: { title: ["Find signal in pure noise", "Menemukan sinyal di noise murni"], text: `import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X, y = rng.normal(size=(300, 5000)), rng.integers(0, 2, 300)   # a coin flip: nothing can predict it
model = LogisticRegression(C=0.1, max_iter=2000)

best = SelectKBest(f_classif, k=20).fit_transform(X, y)        # wrong: looked at every answer
print("chosen before the folds:", round(cross_val_score(model, best, y, cv=5, scoring="roc_auc").mean(), 3))
honest = make_pipeline(SelectKBest(f_classif, k=20), model)
print("chosen inside each fold:", round(cross_val_score(honest, X, y, cv=5, scoring="roc_auc").mean(), 3))
`, result: ["The first number would win many competitions. It is made of nothing.", "Angka pertama akan memenangkan banyak kompetisi. Isinya tidak ada."] },
    result: { key: "feature_selection", title: ["A great score from a coin flip", "Skor hebat dari lemparan koin"],
      text: [`The target is random, so 0.5 is the honest answer. Choosing 20 of 1,000 noise columns on all rows gives a cross-validated ${num("feature_selection", "outside", 1000)}, and of 5,000 even ${num("feature_selection", "outside", 5000)}. Choosing inside the folds gives ${num("feature_selection", "inside", 5000)}.`, `Targetnya acak, jadi 0,5 adalah jawaban jujur. Memilih 20 dari 1.000 kolom noise di semua baris memberi cross-validation ${num("feature_selection", "outside", 1000)}, dan dari 5.000 bahkan ${num("feature_selection", "outside", 5000)}. Memilih di dalam fold memberi ${num("feature_selection", "inside", 5000)}.`],
      action: ["Shuffle the target once and run your whole program. If the score is not at chance level, something leaks.", "Acak targetnya sekali dan jalankan seluruh programmu. Kalau skornya tidak setara tebakan, ada yang bocor."] },
    quiz: [[["A new column adds 0.0002. Changing only the seed moves the score by 0.001. Keep it?", "Kolom baru menambah 0,0002. Mengganti seed saja menggeser skor 0,001. Simpan?"], [["Yes, every bit counts", "Ya, sekecil apa pun berarti"], ["Not yet: repeat with several seeds and compare in pairs", "Belum: ulangi dengan beberapa seed dan bandingkan berpasangan"], ["Yes, if it is important in the model", "Ya, kalau importance-nya tinggi"]], 1, ["One run cannot tell this gain from luck.", "Satu run tidak bisa membedakan kenaikan ini dari keberuntungan."]],
      [["Which test finds a selection leak quickly?", "Tes mana yang cepat menemukan kebocoran seleksi?"], [["Shuffle the target and rerun everything", "Acak target dan jalankan ulang semuanya"], ["Add more folds", "Tambah fold"], ["Plot the importances", "Gambar importance-nya"]], 0, ["With a shuffled target any good score is false.", "Dengan target acak, skor bagus apa pun pasti palsu."]]],
    sources: { sk: { title: "scikit-learn: Common pitfalls, data leakage", url: "https://scikit-learn.org/stable/common_pitfalls.html#data-leakage-during-pre-processing" }, permutation: sk("permutation_importance", "Permutation feature importance") },
  }),
  make({
    slug: "class-imbalance", name: "Class imbalance", checked,
    headline: ["Two frauds in a hundred: move the threshold before you touch the rows", "Dua penipuan dari seratus: geser ambangnya sebelum menyentuh barisnya"],
    idea: [["With 2% positives, a model that always says no is 98% right and useless. That is a problem of the metric and of the threshold, much more than of the model.", "Dengan 2% kelas positif, model yang selalu berkata tidak benar 98% dan tidak berguna. Itu masalah metrik dan ambang, jauh lebih dari masalah model."],
      ["Resampling and class weights make the model shout louder about the rare class. The order of the rows hardly improves, and the probabilities are no longer probabilities.", "Resampling dan bobot kelas membuat model berteriak lebih keras soal kelas langka. Urutan barisnya hampir tidak membaik, dan peluangnya bukan lagi peluang."]],
    roles: ["features"], verdict: ["Dropping negatives is used to save time on huge data. Synthetic rows rarely appear in winning tabular solutions.", "Membuang baris negatif dipakai untuk menghemat waktu di data yang sangat besar. Baris sintetis jarang muncul di solusi juara tabular."],
    evidence: [["267", "TalkingData 2018, 1st place: threw away 99.8% of the negatives, lost little, and could then test hundreds of features.", "TalkingData 2018, juara 1: membuang 99,8% baris negatif, hampir tidak rugi, lalu bisa menguji ratusan fitur."], ["606", "Abalone 2024, 1st place: SMOTE made cross-validation significantly worse.", "Abalone 2024, juara 1: SMOTE membuat cross-validation jauh lebih buruk."], ["604", "PII Detection 2024, 1st place: kept every essay without personal data in training.", "PII Detection 2024, juara 1: tetap menyimpan semua esai tanpa data pribadi di data latih."]],
    use: [["The negatives are so many that training is slow: sample them", "Baris negatifnya begitu banyak sampai latihan lambat: ambil sampelnya"], ["The metric needs yes or no: tune the threshold on out-of-fold predictions", "Metriknya butuh ya atau tidak: cari ambangnya di prediksi out-of-fold"]],
    avoid: [["The metric is log loss: resampling breaks it unless you correct the probabilities", "Metriknya log loss: resampling merusaknya kecuali peluangnya dikoreksi"], ["The metric is AUC: only the order counts, so there is little to win", "Metriknya AUC: hanya urutan yang dihitung, jadi hampir tidak ada untungnya"]],
    settings: [["threshold", "best on out-of-fold", "For F1 it is usually well below 0.5.", "Untuk F1 biasanya jauh di bawah 0,5."], ["scale_pos_weight", "1 first", "Raises the weight of positives. Compare with 1 on your metric before you keep it.", "Menaikkan bobot kelas positif. Bandingkan dengan 1 di metrikmu sebelum disimpan."], ["folds", "stratified", "Otherwise a fold can end up with almost no positives.", "Kalau tidak, sebuah fold bisa hampir tidak punya kelas positif."]],
    mistakes: [[["Oversampling before splitting", "Oversampling sebelum membagi data"], ["Copies of one positive end up on both sides. Resample the training part only.", "Salinan satu baris positif ada di kedua sisi. Resample hanya bagian latih."]], [["Reporting accuracy", "Melaporkan akurasi"], ["Use average precision, or the metric of the competition.", "Pakai average precision, atau metrik kompetisinya."]]],
    code: { title: ["Weights against a better threshold", "Bobot melawan ambang yang lebih baik"], text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.datasets import make_classification
from sklearn.metrics import average_precision_score, f1_score
from sklearn.model_selection import cross_val_predict, train_test_split

X, y = make_classification(24000, 12, n_informative=6, weights=[0.98], class_sep=0.8, flip_y=0.004, random_state=2)
X, T, y, yt = train_test_split(X, y, test_size=0.5, stratify=y, random_state=0)

for weight in (1, 49):
    model = LGBMClassifier(n_estimators=150, num_leaves=15, learning_rate=0.05, scale_pos_weight=weight, verbose=-1)
    oof = cross_val_predict(model, X, y, cv=5, method="predict_proba")[:, 1]
    steps = np.quantile(oof, np.linspace(0.8, 0.999, 200))
    best = steps[np.argmax([f1_score(y, oof > s) for s in steps])]          # chosen without the test rows
    p = model.fit(X, y).predict_proba(T)[:, 1]
    print(f"weight {weight:2}  average precision {average_precision_score(yt, p):.3f}  F1 at 0.5 {f1_score(yt, p > 0.5):.3f}"
          f"  F1 at {best:.2f} {f1_score(yt, p > best):.3f}  mean probability {p.mean():.3f}, true share {yt.mean():.3f}")
`, result: ["Compare the two rows at their own best threshold, not at 0.5. Then look at the mean probability of the weighted model.", "Bandingkan kedua baris di ambang terbaiknya masing-masing, bukan di 0,5. Lalu lihat rata-rata peluang model yang diberi bobot."] },
    result: { key: "imbalance", title: ["Leaving the rows alone won", "Membiarkan barisnya ternyata menang"],
      text: [`40,000 made-up rows with 2% positives. LightGBM without any trick had an average precision of ${num("imbalance", "lightgbm|untouched")}, with class weights ${num("imbalance", "lightgbm|weights")}, with SMOTE ${num("imbalance", "lightgbm|smote")}. The average probability came out ${over("lightgbm|weights")} times too high with weights and ${over("lightgbm|smote")} times with SMOTE.`, `40.000 baris buatan dengan 2% kelas positif. LightGBM tanpa trik mendapat average precision ${num("imbalance", "lightgbm|untouched")}, dengan bobot kelas ${num("imbalance", "lightgbm|weights")}, dengan SMOTE ${num("imbalance", "lightgbm|smote")}. Rata-rata peluangnya ${over("lightgbm|weights")} kali terlalu tinggi dengan bobot dan ${over("lightgbm|smote")} kali dengan SMOTE.`],
      action: ["Start untouched, tune the threshold on out-of-fold predictions, and make every resampling trick beat that.", "Mulai tanpa trik, cari ambangnya di prediksi out-of-fold, dan paksa tiap trik resampling mengalahkannya."] },
    quiz: [[["The metric is F1 and your model predicts almost no positives at 0.5. First step?", "Metriknya F1 dan modelmu hampir tidak memprediksi positif di 0,5. Langkah pertama?"], [["SMOTE", "SMOTE"], ["Find the best threshold on out-of-fold predictions", "Cari ambang terbaik di prediksi out-of-fold"], ["A bigger model", "Model lebih besar"]], 1, ["The order may already be good. Only the cut is in the wrong place.", "Urutannya mungkin sudah bagus. Hanya potongannya yang salah tempat."]],
      [["You kept 10% of the negatives. What must you do for log loss?", "Kamu menyimpan 10% baris negatif. Apa yang harus dilakukan untuk log loss?"], [["Nothing", "Tidak ada"], ["Correct the probabilities back to the real share", "Koreksi peluangnya kembali ke porsi asli"], ["Use accuracy", "Pakai akurasi"]], 1, ["The model believes positives are ten times as common as they are.", "Model mengira kelas positif sepuluh kali lebih umum dari kenyataannya."]]],
    sources: { sk: sk("classification_threshold", "Tuning the decision threshold"), smote: arxiv("1106.1813", "SMOTE: Synthetic Minority Over-sampling Technique") },
  }),
  make({
    slug: "text-cleanup", name: "Text cleanup", checked,
    headline: ["Remove what repeats, keep what people meant", "Buang yang berulang, simpan yang dimaksud orang"],
    idea: [["HTML tags, links, broken characters and signatures appear in thousands of texts and say nothing about them. Removing them is safe. You can watch each step in the cleaning lab.", "Tag HTML, tautan, karakter rusak, dan tanda tangan muncul di ribuan teks dan tidak berkata apa-apa. Membuangnya aman. Kamu bisa melihat tiap langkahnya di lab pembersihan."],
      ["The classic steps after that are not safe. Stop word lists contain \"not\". Stemming turns \"universe\" and \"university\" into one word. Lower case erases shouting. Each one has to earn its place on your folds.", "Langkah klasik setelahnya tidak aman. Daftar stop word memuat \"tidak\". Stemming menyatukan \"universe\" dan \"university\". Huruf kecil menghapus teriakan. Masing-masing harus membuktikan diri di fold-mu."]],
    roles: ["features"], verdict: ["Heavy cleaning belongs to word counts. Transformers were trained on ordinary text and want it that way.", "Pembersihan berat cocok untuk hitungan kata. Transformer dilatih di teks biasa dan ingin tetap begitu."],
    evidence: [["100", "Facebook Keyword Extraction 2013, 1st place: stripped tags, links and most punctuation and lowercased, in front of linear models.", "Facebook Keyword Extraction 2013, juara 1: membuang tag, tautan, dan sebagian besar tanda baca serta mengecilkan huruf, di depan model linear."], ["303", "Quora Insincere Questions 2019, 1st place: did not lowercase and kept capitals as they were.", "Quora Insincere Questions 2019, juara 1: tidak mengecilkan huruf dan menyimpan huruf besar apa adanya."], ["593", "Detect AI Text 2024, 1st place: trained one extra model on a heavily cleaned copy, for variety.", "Detect AI Text 2024, juara 1: melatih satu model tambahan di salinan yang dibersihkan habis-habisan, untuk variasi."]],
    use: [["Texts come from web pages, mails or scans", "Teks berasal dari halaman web, email, atau hasil pindai"], ["You use TF-IDF, where \"Good\" and \"good\" are different words", "Kamu memakai TF-IDF, di mana \"Good\" dan \"good\" adalah kata berbeda"]],
    avoid: [["The mess is the clue, as in detecting spam or machine text", "Kekacauannya adalah petunjuk, seperti mendeteksi spam atau teks mesin"], ["You must return positions in the original text", "Kamu harus mengembalikan posisi di teks asli"]],
    settings: [["NFKC", "always", "Joins characters that look the same but are stored differently.", "Menyatukan karakter yang tampak sama tapi disimpan berbeda."], ["stop_words", "None", "TF-IDF already gives common words a small weight.", "TF-IDF sudah memberi bobot kecil pada kata umum."], ["stemming", "try last", "Sastrawi does it for Indonesian. Pieces of words often do the same job.", "Sastrawi melakukannya untuk bahasa Indonesia. Potongan kata sering memberi hasil yang sama."]],
    mistakes: [[["Cleaning train and forgetting test", "Membersihkan train dan melupakan test"], ["Put every step in one function and call it on both.", "Taruh semua langkah di satu fungsi dan panggil untuk keduanya."]], [["Adding ten steps at once", "Menambah sepuluh langkah sekaligus"], ["Add them one at a time and write down each score.", "Tambahkan satu per satu dan catat tiap skornya."]]],
    code: { title: ["One function, one step at a time", "Satu fungsi, satu langkah per kali"], text: `import html, re, unicodedata

def clean(text, lower=True):
    text = unicodedata.normalize("NFKC", text)                 # one form per character
    text = html.unescape(re.sub(r"</?[a-zA-Z][^<>]*>", " ", text))   # tags first, then &amp;
    text = re.sub(r"https?://\\S+|www\\.\\S+", " ", text)
    text = re.sub(r"([^\\W\\d_])\\1{2,}", r"\\1", text)               # sooooo -> so, but 100000 stays
    text = re.sub(r"([!?.,])\\1+", r"\\1", text)
    text = re.sub(r"\\s+", " ", text).strip()
    return text.lower() if lower else text

for t in ["<p>Sooooo good!!!</p><br/>See https://shop.example/x?id=1",
          "Barangnya BAGUS bgt &amp; cepat sampai...",
          "cost 100000, size 5 < 6 and \\ufb01ne"]:
    print(clean(t))

stop = {"this", "is", "not", "a", "the"}                       # a typical list
print(" ".join(w for w in clean("This is not a good phone").split() if w not in stop))
`, result: ["Look at the last line. The review has turned into praise.", "Lihat baris terakhir. Ulasannya berubah menjadi pujian."] },
    result: { key: "text_cleanup", title: ["One step helped, one step hurt", "Satu langkah membantu, satu merugikan"],
      text: [`Reviews case, TF-IDF with a linear model. Untouched text scored ${num("text_cleanup", "untouched")}. Removing tags or links changed almost nothing, lower case raised it to ${num("text_cleanup", "lowercase")}, and removing stop words lowered it to ${num("text_cleanup", "no-stop-words")}.`, `Kasus ulasan, TF-IDF dengan model linear. Teks apa adanya mendapat ${num("text_cleanup", "untouched")}. Membuang tag atau tautan hampir tidak mengubah apa-apa, huruf kecil menaikkannya ke ${num("text_cleanup", "lowercase")}, dan membuang stop word menurunkannya ke ${num("text_cleanup", "no-stop-words")}.`],
      action: ["Keep the untouched text as your first model. A step stays only if it beats it on most folds.", "Simpan teks apa adanya sebagai model pertama. Sebuah langkah tetap dipakai hanya kalau mengalahkannya di sebagian besar fold."] },
    quiz: [[["Which step is most likely to damage a sentiment model?", "Langkah mana yang paling mungkin merusak model sentimen?"], [["Removing HTML", "Membuang HTML"], ["Removing stop words", "Membuang stop word"], ["Joining double spaces", "Menggabungkan spasi ganda"]], 1, ["The list contains not, no and never.", "Daftarnya memuat tidak, bukan, dan jangan."]],
      [["You fine-tune DeBERTa. How much cleaning?", "Kamu melakukan fine-tuning DeBERTa. Seberapa banyak pembersihan?"], [["Lower case, no punctuation, stemmed", "Huruf kecil, tanpa tanda baca, di-stem"], ["Only repair what is broken", "Hanya memperbaiki yang rusak"], ["Remove all rare words", "Buang semua kata langka"]], 1, ["It learned from normal sentences with capitals and commas.", "Ia belajar dari kalimat normal dengan huruf besar dan koma."]]],
    sources: { sk: { title: "scikit-learn: Using stop words", url: "https://scikit-learn.org/stable/modules/feature_extraction.html#using-stop-words" } },
  }),
  make({
    slug: "typos-and-slang", name: "Typos and slang", checked,
    headline: ["\"Bgt\", \"bangt\" and \"banget\" are one word to you and three to the model", "\"Bgt\", \"bangt\", dan \"banget\" satu kata bagimu dan tiga bagi model"],
    idea: [["Word counts treat every spelling as a new word. A review written on a phone can consist mostly of words the model has never seen.", "Hitungan kata menganggap tiap ejaan sebagai kata baru. Ulasan yang ditulis di ponsel bisa berisi sebagian besar kata yang belum pernah dilihat model."],
      ["Two cures: repair the word, with a slang list and the nearest known word, or use pieces of words, which survive a wrong letter. Transformers already work with pieces.", "Dua obatnya: perbaiki katanya, dengan daftar slang dan kata terdekat yang dikenal, atau pakai potongan kata, yang tahan huruf salah. Transformer memang sudah bekerja dengan potongan."]],
    roles: ["features"], verdict: ["Useful for word counts on messy text. For large language models it rarely matters.", "Berguna untuk hitungan kata di teks berantakan. Untuk model bahasa besar jarang berpengaruh."],
    evidence: [["303", "Quora Insincere Questions 2019, 1st place: lists spelling correction among the things that did not help.", "Quora Insincere Questions 2019, juara 1: mencantumkan koreksi ejaan di antara hal yang tidak membantu."], ["593", "Detect AI Text 2024, 1st place: corrected the spelling of a random part of the essays, as augmentation.", "Detect AI Text 2024, juara 1: mengoreksi ejaan sebagian esai secara acak, sebagai augmentasi."]],
    use: [["Test texts are messier than train texts", "Teks test lebih berantakan dari teks train"], ["Your model counts whole words", "Modelmu menghitung kata utuh"]],
    avoid: [["The mistakes tell you something, such as the writer's level", "Kesalahannya memberi tahu sesuatu, misalnya tingkat penulisnya"], ["Names, codes and mixed languages are common: a corrector will ruin them", "Nama, kode, dan campuran bahasa sering muncul: korektor akan merusaknya"]],
    settings: [["min count", "15", "Only words seen this often in train may replace others.", "Hanya kata yang muncul sesering ini di train boleh menggantikan kata lain."], ["edit distance", "1", "One wrong, missing, extra or swapped letter. Two makes many false repairs.", "Satu huruf salah, hilang, lebih, atau tertukar. Dua membuat banyak perbaikan keliru."], ["min length", "4", "Short words are one letter away from too many others.", "Kata pendek berjarak satu huruf dari terlalu banyak kata lain."]],
    mistakes: [[["Using an English dictionary on Indonesian text", "Memakai kamus Inggris di teks Indonesia"], ["\"Dari\" becomes \"dairy\". Build the word list from your own training texts.", "\"Dari\" menjadi \"dairy\". Buat daftar katanya dari teks latihmu sendiri."]], [["Replacing slang inside other words", "Mengganti slang di dalam kata lain"], ["Match whole words only, or \"u\" changes every word with a u.", "Cocokkan kata utuh saja, atau \"u\" mengubah semua kata yang mengandung u."]]],
    code: { title: ["A corrector built from your own texts", "Korektor dari teksmu sendiri"], text: `import re
from collections import Counter

SLANG = {"u": "you", "gr8": "great", "thx": "thanks", "bgt": "banget", "gk": "tidak", "yg": "yang", "udh": "sudah"}
train = ["the battery is great", "battery died, screen is great", "barangnya bagus banget", "bagus sekali dan battery awet"] * 20
count = Counter(w for t in train for w in re.findall(r"\\w+", t))
known = {w for w, n in count.items() if n >= 15}

def one_edit(word):
    cut = [(word[:i], word[i:]) for i in range(len(word) + 1)]
    letters = "abcdefghijklmnopqrstuvwxyz"
    return ({a + b[1:] for a, b in cut if b} | {a + b[1] + b[0] + b[2:] for a, b in cut if len(b) > 1}
            | {a + c + b[1:] for a, b in cut if b for c in letters} | {a + c + b for a, b in cut for c in letters})

def fix(word):
    word = SLANG.get(word, word)
    if word in known or len(word) < 4 or not word.isalpha():
        return word
    return max(one_edit(word) & known, key=count.get, default=word)   # the most common neighbour, or no change

for text in ["Battrey is gr8", "bagsu bgt thx", "Bandung size 42 scren"]:
    print(text, "->", re.sub(r"\\w+", lambda m: fix(m[0].lower()), text))
`, result: ["Bandung is left alone, because no known word is one letter away.", "Bandung dibiarkan, karena tidak ada kata yang dikenal berjarak satu huruf."] },
    result: { key: "typos", title: ["Repairing pays when the test text is messy", "Memperbaiki berguna saat teks test berantakan"],
      text: [`The model learned from ordinary reviews. When 40 of 100 words in new reviews are misspelled, whole words fall to ${num("typos", "words", 40)}, pieces of words to ${num("typos", "characters", 40)}, and repaired words stay at ${num("typos", "corrected", 40)}. With no extra typos the repair gains almost nothing. The words of this case are simple, so expect less on real text.`, `Model belajar dari ulasan biasa. Saat 40 dari 100 kata di ulasan baru salah ketik, kata utuh turun ke ${num("typos", "words", 40)}, potongan kata ke ${num("typos", "characters", 40)}, dan kata yang diperbaiki bertahan di ${num("typos", "corrected", 40)}. Tanpa typo tambahan, perbaikannya hampir tidak menambah apa pun. Kata di kasus ini sederhana, jadi harapkan lebih kecil di teks nyata.`],
      action: ["Count the share of test words that never occur in train. If it is far above the share between your folds, repair or use pieces.", "Hitung porsi kata test yang tidak pernah muncul di train. Kalau jauh di atas porsi antar fold-mu, perbaiki atau pakai potongan kata."] },
    quiz: [[["Why build the word list from the training texts?", "Mengapa daftar katanya dibuat dari teks latih?"], [["It is smaller", "Lebih kecil"], ["Only words the model knows are worth correcting to", "Hanya kata yang dikenal model yang layak menjadi tujuan perbaikan"], ["Dictionaries are always wrong", "Kamus selalu salah"]], 1, ["A correct word that the model has never seen has no weight either.", "Kata yang benar tapi belum pernah dilihat model juga tidak punya bobot."]],
      [["The task is to grade essays by students. Correct the spelling first?", "Tugasnya menilai esai siswa. Koreksi ejaannya dulu?"], [["Yes, always", "Ya, selalu"], ["Count the mistakes as a feature before you change anything", "Hitung kesalahannya sebagai fitur sebelum mengubah apa pun"], ["Remove misspelled words", "Buang kata yang salah eja"]], 1, ["Spelling is part of the grade.", "Ejaan adalah bagian dari nilainya."]]],
    sources: { norvig: { title: "Peter Norvig: How to write a spelling corrector", url: "https://norvig.com/spell-correct.html" } },
  }),
  make({
    slug: "truncation", name: "Head and tail truncation", checked,
    headline: ["When a text is too long, choose which part to lose", "Saat teks terlalu panjang, pilih bagian mana yang hilang"],
    idea: [["A transformer reads a fixed number of tokens, often 512. Most tools keep the start and silently drop the rest. In many texts the verdict comes at the end.", "Transformer membaca jumlah token tetap, sering 512. Kebanyakan alat menyimpan awalnya dan diam-diam membuang sisanya. Di banyak teks, kesimpulannya ada di akhir."],
      ["Keeping the start and the end is one line of code. If the answer can be anywhere, cut the text into overlapping windows, predict each one and combine.", "Menyimpan awal dan akhir hanya satu baris kode. Kalau jawabannya bisa ada di mana saja, potong teks menjadi jendela yang saling tumpang tindih, prediksi masing-masing, lalu gabungkan."]],
    roles: ["features"], verdict: ["A small decision that decides what your model can know.", "Keputusan kecil yang menentukan apa yang bisa diketahui modelmu."],
    evidence: [["644", "Multilingual Chatbot Arena 2025, 1st place: shortened the question and both answers in proportion, cutting from the middle of each.", "Multilingual Chatbot Arena 2025, juara 1: memendekkan pertanyaan dan kedua jawaban secara proporsional, memotong dari tengah masing-masing."], ["604", "PII Detection 2024, 1st place: avoided the problem with a maximum length of 1,600 to 2,048 tokens.", "PII Detection 2024, juara 1: menghindari masalahnya dengan panjang maksimum 1.600 sampai 2.048 token."], ["sun", "Sun and others, 2019: on long film reviews, the first 128 and last 382 tokens beat the first 512.", "Sun dan rekan, 2019: di ulasan film yang panjang, 128 token pertama dan 382 terakhir mengalahkan 512 pertama."]],
    use: [["More than a few percent of the texts are longer than your limit", "Lebih dari beberapa persen teks melewati batasmu"], ["Introductions and conclusions carry the message", "Pembuka dan penutup membawa pesannya"]],
    avoid: [["You need an answer for each word: use windows", "Kamu butuh jawaban untuk tiap kata: pakai jendela"], ["A model with a longer limit fits on your GPU: just read it all", "Model dengan batas lebih panjang muat di GPU-mu: baca saja semuanya"]],
    settings: [["max_length", "95% of the texts", "Longer costs time and memory. Look at the token counts first.", "Lebih panjang memakan waktu dan memori. Lihat dulu jumlah tokennya."], ["head share", "0.25 to 0.5", "The study above kept a quarter for the start. Test it on your own texts.", "Studi di atas menyisakan seperempat untuk bagian awal. Uji di teksmu sendiri."], ["stride", "half a window", "Overlap, so that no sentence is cut in every window.", "Tumpang tindih, supaya tidak ada kalimat yang terpotong di semua jendela."]],
    mistakes: [[["Not knowing that texts were cut at all", "Tidak tahu bahwa teksnya terpotong"], ["Print the share of texts above the limit before training.", "Cetak porsi teks yang melewati batas sebelum latihan."]], [["Cutting question and answer as one string", "Memotong pertanyaan dan jawaban sebagai satu teks"], ["A long question then removes the answer. Give each part its own budget.", "Pertanyaan panjang jadi menghapus jawabannya. Beri tiap bagian jatahnya sendiri."]]],
    code: { title: ["Start and end, or windows", "Awal dan akhir, atau jendela"], text: `def head_tail(tokens, room, head_share=0.25):
    if len(tokens) <= room:
        return tokens
    head = round(room * head_share)
    return tokens[:head] + tokens[len(tokens) - (room - head):]

def windows(tokens, room, stride=None):
    stride, out, start = stride or max(1, room // 2), [], 0
    while start + room < len(tokens):
        out.append(tokens[start:start + room])
        start += stride
    return out + [tokens[-room:]]                              # the last one always reaches the end

words = [f"w{i}" for i in range(1, 21)]
print("start   ", words[:8])
print("both    ", head_tail(words, 8))
for w in windows(words, 8):
    print("window  ", w)

short = words[:5]
assert head_tail(short, 8) == short and windows(short, 8) == [short]
assert set(sum(windows(words, 8), [])) == set(words)           # nothing is lost
print("checks passed")
`, result: ["With a real tokenizer, subtract the special tokens from the room first. The BERT lesson shows this in full.", "Dengan tokenizer asli, kurangi dulu ruangnya dengan token khusus. Materi BERT menunjukkannya secara lengkap."] },
    result: { key: "truncation", title: ["Both ends beat either end", "Kedua ujung mengalahkan salah satu ujung"],
      text: [`Reviews of 100 words or more, cut to a budget of words, with TF-IDF and a linear model. At 20 words the start alone scores ${num("truncation", "head", 20)}, the end alone ${num("truncation", "tail", 20)}, both ${num("truncation", "ends", 20)}. Averaging windows over the whole text gives only ${num("truncation", "windows", 20)}, because most windows hold filler.`, `Ulasan 100 kata atau lebih, dipotong ke jatah kata, dengan TF-IDF dan model linear. Pada 20 kata, bagian awal saja mendapat ${num("truncation", "head", 20)}, akhir saja ${num("truncation", "tail", 20)}, keduanya ${num("truncation", "ends", 20)}. Merata-ratakan jendela di seluruh teks hanya memberi ${num("truncation", "windows", 20)}, karena sebagian besar jendela berisi basa-basi.`],
      action: ["Read ten long texts and mark where the answer is. Then choose the cut, and test it against the plain start.", "Baca sepuluh teks panjang dan tandai di mana jawabannya. Lalu pilih potongannya, dan uji melawan bagian awal biasa."] },
    quiz: [[["Your limit is 512 tokens and 30% of the texts are longer. What does the default setting do?", "Batasmu 512 token dan 30% teks lebih panjang. Apa yang dilakukan setelan bawaan?"], [["Reads the rest in a second pass", "Membaca sisanya di putaran kedua"], ["Drops everything after the limit", "Membuang semua setelah batas"], ["Raises an error", "Memunculkan error"]], 1, ["With truncation=True the end is gone without a warning.", "Dengan truncation=True, akhirnya hilang tanpa peringatan."]],
      [["You must mark names anywhere in a long document. Which method?", "Kamu harus menandai nama di mana pun dalam dokumen panjang. Metode mana?"], [["The start", "Bagian awal"], ["Start and end", "Awal dan akhir"], ["Overlapping windows", "Jendela tumpang tindih"]], 2, ["Every word needs a prediction, so every word has to be read.", "Tiap kata butuh prediksi, jadi tiap kata harus dibaca."]]],
    sources: { sun: arxiv("1905.05583", "How to Fine-Tune BERT for Text Classification?"), other: arxiv("2403.12799", "Investigating Text Shortening Strategy in BERT: Truncation vs Summarization") },
  }),
  make({
    slug: "augmentation", name: "Augmentation", checked,
    headline: ["Show the model changes that do not change the answer", "Tunjukkan perubahan yang tidak mengubah jawabannya"],
    idea: [["A cat moved ten pixels is still a cat. Show it in many positions and the model stops caring about the position. You get more variety from the same labelled data.", "Kucing yang digeser sepuluh piksel tetap kucing. Tunjukkan di banyak posisi dan model berhenti peduli pada posisinya. Kamu mendapat variasi lebih banyak dari data berlabel yang sama."],
      ["The question for every augmentation: could this picture, text or sound occur in the test set with this same label? A mirrored 3 cannot. A mirrored cat can.", "Pertanyaan untuk tiap augmentasi: mungkinkah gambar, teks, atau suara ini muncul di test set dengan label yang sama? Angka 3 yang dicerminkan tidak. Kucing yang dicerminkan mungkin."]],
    roles: ["features"], verdict: ["Standard for images and sound. For text and tables the record is mixed.", "Standar untuk gambar dan suara. Untuk teks dan tabel hasilnya beragam."],
    evidence: [["653", "Bacterial Flagellar Motors 2025, 1st place: heavy flips, axis swaps and dropout let the network train for 400 epochs without overfitting.", "Bacterial Flagellar Motors 2025, juara 1: flip, tukar sumbu, dan dropout yang kuat membuat jaringan bisa dilatih 400 epoch tanpa overfitting."], ["432", "Shopee 2021, 1st place: for product photos, only a horizontal flip worked better than a long list.", "Shopee 2021, juara 1: untuk foto produk, hanya flip horizontal lebih baik dari daftar panjang."], ["615", "Essay Scoring 2024, 1st place: translating essays there and back did not help.", "Essay Scoring 2024, juara 1: menerjemahkan esai bolak-balik tidak membantu."]],
    use: [["You have few labelled images or sounds", "Kamu punya sedikit gambar atau suara berlabel"], ["The training score is far above the validation score", "Skor latih jauh di atas skor validasi"]],
    avoid: [["The change moves the label: flipping text, rotating a 6", "Perubahannya menggeser label: mencerminkan tulisan, memutar angka 6"], ["The model still underfits: first train longer", "Modelnya masih underfit: latih lebih lama dulu"]],
    settings: [["flip, shift, crop", "p = 0.5", "The safest start for photos.", "Awal teraman untuk foto."], ["mixup alpha", "0.2", "Blends two pictures and their labels. Needs longer training.", "Mencampur dua gambar dan labelnya. Butuh latihan lebih lama."], ["epochs", "longer than before", "Strong augmentation makes the task harder, so give it more time.", "Augmentasi kuat membuat tugasnya lebih sulit, jadi beri waktu lebih."]],
    mistakes: [[["Making augmented copies before splitting", "Membuat salinan augmentasi sebelum membagi data"], ["Copies of one picture land in both parts. Augment inside the training loop.", "Salinan satu gambar ada di kedua bagian. Augmentasi di dalam loop latihan."]], [["Never looking at the result", "Tidak pernah melihat hasilnya"], ["Draw 20 augmented examples. If you cannot name the label, it is too strong.", "Gambar 20 contoh hasil augmentasi. Kalau kamu tidak bisa menyebut labelnya, itu terlalu kuat."]]],
    code: { title: ["A good change and a bad one", "Perubahan yang baik dan yang buruk"], text: `import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC

X, y = load_digits(return_X_y=True)
X, T, y, yt = train_test_split(X, y, train_size=100, stratify=y, random_state=0)   # only 100 labelled digits
P = X.reshape(-1, 8, 8)

def moved(p, down, right):                                     # move by one pixel and fill with black
    out = np.zeros_like(p)
    out[:, max(down, 0):8 + min(down, 0), max(right, 0):8 + min(right, 0)] = p[:, max(-down, 0):8 + min(-down, 0), max(-right, 0):8 + min(-right, 0)]
    return out

sets = {"no copies": [P], "moved by a pixel": [P] + [moved(P, a, b) for a, b in [(0, 1), (0, -1), (1, 0), (-1, 0)]], "mirrored": [P, P[:, :, ::-1]]}
for name, parts in sets.items():
    A, b = np.concatenate(parts).reshape(-1, 64), np.tile(y, len(parts))
    print(f"{name:17} {len(A):4} pictures  accuracy {SVC(C=10, gamma=0.001).fit(A, b).score(T, yt):.3f}")
`, result: ["The mirrored copies teach the model that a wrong 7 is a 7.", "Salinan cermin mengajari model bahwa angka 7 yang salah adalah angka 7."] },
    result: { key: "augmentation", title: ["The right change helps most when data is short", "Perubahan yang tepat paling membantu saat data sedikit"],
      text: [`Handwritten digits. With 50 labelled pictures, copies moved by one pixel raise the accuracy from ${num("augmentation", "no-copies", 50)} to ${num("augmentation", "shifts", 50)}. Mirrored copies lower it to ${num("augmentation", "mirrors", 50)}. With 1,000 pictures, moving them no longer helps.`, `Angka tulisan tangan. Dengan 50 gambar berlabel, salinan yang digeser satu piksel menaikkan akurasi dari ${num("augmentation", "no-copies", 50)} ke ${num("augmentation", "shifts", 50)}. Salinan cermin menurunkannya ke ${num("augmentation", "mirrors", 50)}. Dengan 1.000 gambar, menggesernya tidak lagi membantu.`],
      action: ["Add one augmentation at a time, starting with changes you can defend out loud.", "Tambah satu augmentasi per kali, mulai dari perubahan yang bisa kamu pertanggungjawabkan."] },
    quiz: [[["Chest X-rays: is a left-right flip safe?", "Rontgen dada: amankah flip kiri-kanan?"], [["Yes, it is only a mirror", "Ya, hanya cermin"], ["Be careful: the heart is on one side", "Hati-hati: jantung ada di satu sisi"], ["Only for big data", "Hanya untuk data besar"]], 1, ["A flipped chest shows a rare condition. Test it, do not assume it.", "Dada yang dibalik menunjukkan kondisi langka. Uji, jangan diasumsikan."]],
      [["When should augmentation be applied?", "Kapan augmentasi diterapkan?"], [["Once, before making folds", "Sekali, sebelum membuat fold"], ["On the training rows, freshly in every epoch", "Di baris latih, baru di tiap epoch"], ["On validation rows only", "Hanya di baris validasi"]], 1, ["The model then sees a new version each time, and the validation rows stay untouched.", "Model melihat versi baru setiap kali, dan baris validasi tetap utuh."]]],
    sources: { mixup: arxiv("1710.09412", "mixup: Beyond Empirical Risk Minimization"), torch: { title: "PyTorch: Transforming images, videos, boxes and more", url: "https://docs.pytorch.org/vision/stable/transforms.html" } },
  }),
  make({
    slug: "spectrograms", name: "Spectrograms", checked,
    headline: ["Draw the sound, then use everything you know about pictures", "Gambar suaranya, lalu pakai semua yang kamu tahu tentang gambar"],
    idea: [["A recording is a long row of pressure values. Cut it into short windows and measure in each one how much of every pitch is present. Time runs to the right, pitch upwards, brightness is loudness.", "Rekaman adalah deretan panjang nilai tekanan. Potong menjadi jendela pendek dan ukur di tiap jendela seberapa banyak tiap nada muncul. Waktu berjalan ke kanan, nada ke atas, kecerahan adalah kerasnya suara."],
      ["The window length is a trade. A long window tells pitches apart but blurs the moment. A short one catches clicks but smears the pitch. A mel scale gives low pitches more rows, as our ears do.", "Panjang jendela adalah pertukaran. Jendela panjang bisa membedakan nada tapi mengaburkan momennya. Yang pendek menangkap bunyi klik tapi mengaburkan nada. Skala mel memberi nada rendah lebih banyak baris, seperti telinga kita."]],
    roles: ["features"], verdict: ["The usual input for bird, machine and music sounds. For speech, Whisper makes its own.", "Masukan yang umum untuk suara burung, mesin, dan musik. Untuk ucapan, Whisper membuatnya sendiri."],
    evidence: [["612", "BirdCLEF 2024, 1st place: n_fft 1024, hop 500 and 128 mel rows for ten seconds of sound.", "BirdCLEF 2024, juara 1: n_fft 1024, hop 500, dan 128 baris mel untuk sepuluh detik suara."], ["654", "BirdCLEF+ 2025, 1st place: found a larger number of mel rows important, probably because some species call in a narrow band of pitch.", "BirdCLEF+ 2025, juara 1: jumlah baris mel yang lebih besar ternyata penting, mungkin karena sebagian spesies bersuara di pita nada yang sempit."], ["454", "Gravitational Wave Detection 2021, 1st place: the raw signal with a 1D network was much better than spectrograms.", "Gravitational Wave Detection 2021, juara 1: sinyal mentah dengan jaringan 1D jauh lebih baik dari spektrogram."]],
    use: [["The pitch and its movement tell the classes apart", "Nada dan gerakannya membedakan kelas"], ["You want to reuse a network trained on photos", "Kamu ingin memakai ulang jaringan yang dilatih di foto"]],
    avoid: [["Exact timing between sensors matters: try a 1D network on the raw signal", "Waktu yang tepat antar sensor penting: coba jaringan 1D di sinyal mentah"], ["The event is a single number, such as the loudest moment", "Kejadiannya hanya satu angka, misalnya momen terkeras"]],
    settings: [["n_fft", "25 to 60 ms of sound", "The window. Longer separates pitches, shorter separates moments.", "Jendelanya. Lebih panjang memisahkan nada, lebih pendek memisahkan momen."], ["hop_length", "a quarter to half of it", "The step between windows. It sets the width of the picture.", "Langkah antar jendela. Ini menentukan lebar gambarnya."], ["n_mels", "64 to 224", "Rows of the picture. More for narrow calls.", "Baris gambarnya. Lebih banyak untuk suara sempit."], ["log", "try both", "Makes quiet parts visible, and quiet noise as well.", "Membuat bagian pelan terlihat, dan noise pelan juga."]],
    mistakes: [[["Different sample rates in one dataset", "Laju sampel berbeda dalam satu dataset"], ["Resample first. Otherwise the same bird sits at another height.", "Samakan dulu. Kalau tidak, burung yang sama ada di ketinggian berbeda."]], [["Flipping spectrograms like photos", "Mencerminkan spektrogram seperti foto"], ["Upside down is another pitch and mirrored is backwards in time. Mask strips of time or pitch instead.", "Terbalik berarti nada lain dan cermin berarti waktu mundur. Tutupi pita waktu atau nada saja."]]],
    code: { title: ["The trade in twelve lines", "Pertukarannya dalam dua belas baris"], text: `import numpy as np

rate = 2000
t = np.arange(rate) / rate
two_tones = np.sin(2 * np.pi * 400 * t) + np.sin(2 * np.pi * 416 * t)      # close in pitch
clicks = np.zeros(rate); clicks[[900, 1000]] = 1                           # 50 ms apart

def spectrogram(wave, window, hop):
    cuts = np.lib.stride_tricks.sliding_window_view(wave, window)[::hop]
    return np.abs(np.fft.rfft(cuts * np.hanning(window), axis=1)).T        # pitch by time

def peaks(line):                                                           # separate bumps above half the top
    high = line > line.max() / 2
    return int(high[0]) + int((high[1:] & ~high[:-1]).sum())

for window in (32, 128, 512):
    tones, moments = spectrogram(two_tones, window, 8), spectrogram(clicks, window, 8)
    print(f"window {window:3} = {1000 * window / rate:4.0f} ms  rows {tones.shape[0]:3}"
          f"  tones seen: {peaks(tones.mean(1))} of 2  clicks seen: {peaks(moments.sum(0))} of 2")
`, result: ["No window sees both. That is why some winners feed three spectrograms with different windows as the three colours of a picture.", "Tidak ada jendela yang melihat keduanya. Karena itu ada yang memberi tiga spektrogram dengan jendela berbeda sebagai tiga warna satu gambar."] },
    result: { key: "spectrogram", title: ["The window matters, and the log is not always right", "Jendelanya berpengaruh, dan log tidak selalu benar"],
      text: [`Calls from the sound case, 2,000 values per second, read by a small CNN. With plain loudness a window of 32 values scores ${num("spectrogram", "loudness", 32)}, 128 scores ${num("spectrogram", "loudness", 128)} and 512 ${num("spectrogram", "loudness", 512)}. The usual logarithm made it worse here (${num("spectrogram", "log-loudness", 128)} at 128), because it lifts the background noise.`, `Suara dari kasus suara, 2.000 nilai per detik, dibaca CNN kecil. Dengan kerasnya suara biasa, jendela 32 nilai mendapat ${num("spectrogram", "loudness", 32)}, 128 mendapat ${num("spectrogram", "loudness", 128)}, dan 512 ${num("spectrogram", "loudness", 512)}. Logaritma yang biasa dipakai justru memperburuk di sini (${num("spectrogram", "log-loudness", 128)} pada 128), karena mengangkat noise latar.`],
      action: ["Plot five examples per class before training. If you cannot see the call, change the window before you change the network.", "Gambar lima contoh per kelas sebelum latihan. Kalau suaranya tidak terlihat, ubah jendelanya sebelum mengubah jaringannya."] },
    quiz: [[["Two frogs call at nearly the same pitch. What helps to tell them apart?", "Dua katak bersuara di nada yang hampir sama. Apa yang membantu membedakannya?"], [["A longer window", "Jendela lebih panjang"], ["A shorter window", "Jendela lebih pendek"], ["A louder recording", "Rekaman lebih keras"]], 0, ["A longer window gives finer steps in pitch.", "Jendela lebih panjang memberi langkah nada yang lebih halus."]],
      [["Which augmentation fits a spectrogram?", "Augmentasi mana yang cocok untuk spektrogram?"], [["Rotate by 90 degrees", "Putar 90 derajat"], ["Cover a strip of time", "Tutup satu pita waktu"], ["Flip upside down", "Balik atas-bawah"]], 1, ["A call with a short gap is still the same call.", "Suara dengan celah pendek tetap suara yang sama."]]],
    sources: { scipy: { title: "SciPy: ShortTimeFFT", url: "https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.ShortTimeFFT.html" }, spec: arxiv("1904.08779", "SpecAugment") },
  }),
];
