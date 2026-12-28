import { make, num, sk } from "./make";

const linear = sk("linear_model", "Linear models");
export const linearLessons = [
  make({
    slug: "linear-regression", name: "Linear regression",
    headline: ["Add up the columns, each with its own weight", "Jumlahkan kolom, masing-masing dengan bobotnya"],
    idea: [["It predicts a number as a weighted sum of the columns, and picks the weights that make the squared mistakes smallest.", "Model ini memprediksi angka sebagai jumlah kolom yang diberi bobot, lalu memilih bobot yang membuat kesalahan kuadrat paling kecil."],
      ["It can only draw straight lines, so the skill is in what you feed it: a log of the target, a ratio, a fixed typing mistake. Those same repairs often help boosted trees too, and here they take seconds to test.", "Ia hanya bisa menarik garis lurus, jadi keahliannya ada pada masukan: log target, rasio, salah ketik yang diperbaiki. Perbaikan yang sama sering membantu boosting, dan di sini mengujinya hanya butuh beberapa detik."]],
    roles: ["baseline", "ensemble"], verdict: ["A first submission and a base for other models. It rarely wins alone.", "Submission pertama dan dasar untuk model lain. Jarang menang sendirian."],
    evidence: [["651", "Calorie prediction, 1st place: a neural network was trained on what linear regression got wrong, and that pair was one of the members of the final ensemble.", "Prediksi kalori, juara 1: jaringan saraf dilatih pada sisa kesalahan regresi linear, dan pasangan itu menjadi salah satu anggota ensemble akhir."],
      ["310", "NCAA basketball 2019, 1st place: a simple linear regression produced the expected winning margin of every game.", "Basket NCAA 2019, juara 1: regresi linear sederhana menghasilkan perkiraan selisih skor tiap pertandingan."]],
    use: [["You need a baseline in the first hour", "Kamu butuh baseline di jam pertama"], ["The target grows steadily with a few columns", "Target naik teratur mengikuti beberapa kolom"], ["You must predict beyond the range of the training data", "Kamu harus memprediksi di luar rentang data latih"]],
    avoid: [["Effects depend on combinations of columns that you have not built", "Pengaruhnya bergantung pada gabungan kolom yang belum kamu buat"], ["There are many columns for few rows: use ridge", "Kolomnya banyak dan barisnya sedikit: pakai ridge"]],
    settings: [["log1p(target)", "skewed targets", "Turns multiplying into adding, and matches metrics such as RMSLE.", "Mengubah perkalian menjadi penjumlahan, dan cocok dengan metrik seperti RMSLE."], ["fit_intercept", "True", "Keep it, unless you have centred everything yourself.", "Biarkan menyala, kecuali semuanya sudah kamu pusatkan sendiri."]],
    mistakes: [[["Skipping the plot of each column against the target", "Tidak menggambar tiap kolom terhadap target"], ["One wrong row can tilt the whole line. Look first, then fix or cap it.", "Satu baris salah bisa memiringkan seluruh garis. Lihat dulu, lalu perbaiki atau batasi."]],
      [["Reading weights of columns that move together", "Membaca bobot kolom yang bergerak bersama"], ["The weights can trade places freely. Trust the prediction, not each weight.", "Bobotnya bisa bertukar bebas. Percayai prediksinya, bukan tiap bobot."]]],
    code: { title: ["Test a log target in one line", "Uji target log dalam satu baris"], text: `import numpy as np
from sklearn.compose import TransformedTargetRegressor
from sklearn.datasets import make_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score

X, z = make_regression(500, 6, noise=20, random_state=0)
y = np.exp(z / 100)  # a skewed target, like prices or sales

plain = LinearRegression()
logged = TransformedTargetRegressor(LinearRegression(), func=np.log1p, inverse_func=np.expm1)
for name, model in (("plain", plain), ("log target", logged)):
    score = cross_val_score(model, X, y, cv=5, scoring="neg_mean_absolute_error")
    print(name, round(-score.mean(), 3))
`, result: ["The lower error wins. The wrapper turns predictions back into the original units for you.", "Kesalahan yang lebih kecil menang. Pembungkusnya mengembalikan prediksi ke satuan asli."] },
    result: { key: "linear", title: ["Fixing the data beat changing the model", "Memperbaiki data mengalahkan mengganti model"],
      text: [`On our made-up house prices, linear regression scored ${num("linear", "raw")}. About 1% of the areas had an extra zero. Fixing those rows took it to ${num("linear", "fixed")}, and a log of the area to ${num("linear", "log")}. LightGBM on the raw data scored ${num("linear", "lightgbm")}.`, `Di data harga rumah buatan kami, regresi linear mendapat ${num("linear", "raw")}. Sekitar 1% luas rumah kelebihan satu nol. Memperbaikinya membawa skor ke ${num("linear", "fixed")}, dan log luas ke ${num("linear", "log")}. LightGBM di data mentah mendapat ${num("linear", "lightgbm")}.`],
      action: ["Use the linear model as a detector. When it is far behind the trees, ask which rows or shapes are to blame.", "Pakai model linear sebagai detektor. Kalau ia tertinggal jauh dari pohon, cari baris atau bentuk mana penyebabnya."] },
    quiz: [[["Your target is price, scored by RMSLE. What should the model learn?", "Targetmu harga, dinilai dengan RMSLE. Apa yang harus dipelajari model?"], [["The price", "Harga"], ["The log of the price", "Log harga"], ["The rank of the price", "Peringkat harga"]], 1, ["RMSLE is RMSE on the logs, so training on the log aims straight at the metric.", "RMSLE adalah RMSE pada log, jadi melatih di log langsung mengarah ke metriknya."]],
      [["Two columns are nearly copies, with weights +50 and -49. What does that mean?", "Dua kolom hampir sama, bobotnya +50 dan -49. Apa artinya?"], [["They cancel out, and neither weight means much alone", "Keduanya saling meniadakan, dan masing-masing tidak banyak berarti"], ["The first column matters most", "Kolom pertama paling penting"], ["The model is broken", "Modelnya rusak"]], 0, ["Only their sum is pinned down by the data. A ridge penalty would share the weight.", "Hanya jumlahnya yang ditentukan data. Penalti ridge akan membagi bobotnya."]]],
    sources: { linear },
  }),
  make({
    slug: "ridge", name: "Ridge",
    headline: ["A linear model that has to justify big weights", "Model linear yang harus membenarkan bobot besar"],
    idea: [["Ridge is linear regression with a price on large weights. Copies of the same signal share the weight instead of fighting over it.", "Ridge adalah regresi linear dengan harga untuk bobot besar. Kolom yang membawa sinyal sama membagi bobot, bukan memperebutkannya."],
      ["That makes it calm when columns are many and alike. Predictions from twenty models are exactly that kind of table, which is why ridge keeps turning up as the last step of an ensemble.", "Itu membuatnya tenang saat kolom banyak dan mirip. Prediksi dari dua puluh model persis seperti tabel itu, jadi ridge sering muncul sebagai langkah terakhir ensemble."]],
    roles: ["ensemble", "baseline"], verdict: ["Its main job today is combining other models. Most recent mentions in winning posts are about that.", "Tugas utamanya sekarang menggabungkan model lain. Sebagian besar penyebutan terbaru di tulisan pemenang tentang itu."],
    evidence: [["542", "1st place in Playground Season 3: a weighted blend of 18 models, with the weights set by ridge regression.", "Juara 1 Playground Season 3: blend berbobot dari 18 model, dengan bobot ditentukan regresi ridge."], ["622", "1st place in Playground Season 4: ridge gave the best mix of speed and leaderboard score for combining about 50 models.", "Juara 1 Playground Season 4: ridge memberi perpaduan terbaik antara kecepatan dan skor leaderboard untuk menggabungkan sekitar 50 model."]],
    use: [["You are combining out-of-fold predictions", "Kamu menggabungkan prediksi out-of-fold"], ["Columns outnumber rows, or many of them overlap", "Kolom lebih banyak dari baris, atau banyak yang tumpang tindih"], ["You have TF-IDF columns and a number to predict", "Kamu punya kolom TF-IDF dan angka yang harus diprediksi"]],
    avoid: [["You need a short list of columns: it keeps them all", "Kamu butuh daftar kolom pendek: ia menyimpan semuanya"], ["The pattern bends and you have not added curves", "Polanya melengkung dan kamu belum menambah kurva"]],
    settings: [["alpha", "0.1, 1, 10, 100", "Bigger means calmer. Search on a log scale with RidgeCV.", "Lebih besar berarti lebih tenang. Cari dengan skala log memakai RidgeCV."], ["StandardScaler", "before it", "The penalty compares weights, so the columns need one scale.", "Penaltinya membandingkan bobot, jadi kolom perlu satu skala."]],
    mistakes: [[["Fitting ridge on predictions the models made for their own training rows", "Melatih ridge pada prediksi model untuk baris latihnya sendiri"], ["Use out-of-fold predictions, or it will reward whichever model memorised most.", "Pakai prediksi out-of-fold, atau ia akan memberi hadiah pada model yang paling hafal."]], [["Choosing alpha on the public leaderboard", "Memilih alpha dari leaderboard publik"], ["Choose it on your folds. A blend has few knobs, but it can still overfit.", "Pilih di fold-mu. Blend punya sedikit setelan, tapi tetap bisa overfit."]]],
    code: { title: ["Combine models with ridge", "Gabungkan model dengan ridge"], text: `import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.ensemble import ExtraTreesRegressor, GradientBoostingRegressor
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.neighbors import KNeighborsRegressor

X, y = load_diabetes(return_X_y=True)
folds = KFold(5, shuffle=True, random_state=0)
models = [ExtraTreesRegressor(200, min_samples_leaf=5, random_state=0),
          GradientBoostingRegressor(n_estimators=80, learning_rate=0.05, random_state=0),
          KNeighborsRegressor(20)]
oof = np.column_stack([cross_val_predict(m, X, y, cv=folds) for m in models])

rmse = lambda p: float(np.sqrt(np.mean((p - y) ** 2)))
second = KFold(5, shuffle=True, random_state=1)
stack = cross_val_predict(RidgeCV(np.logspace(-1, 6, 15)), oof, y, cv=second)
print("each model", [round(rmse(p), 2) for p in oof.T])
print("plain average", round(rmse(oof.mean(axis=1)), 2), " ridge", round(rmse(stack), 2))
`, result: ["Ridge has to beat the plain average too. If it does not, use the average.", "Ridge juga harus mengalahkan rata-rata biasa. Kalau tidak, pakai rata-rata."] },
    result: { key: "ridge", title: ["Too little penalty is a disaster, too much is only bad", "Penalti terlalu kecil adalah bencana, terlalu besar hanya buruk"],
      text: [`We gave ridge every product of up to three columns of the diabetes data, 285 columns for 442 rows. With alpha 0.001 its cross-validated error was ${num("ridge", "cv", 0.001, 1)} against ${num("ridge", "train", 0.001, 1)} on its own rows. With alpha 1000 it was ${num("ridge", "cv", 1000, 1)}.`, `Kami memberi ridge semua perkalian sampai tiga kolom dari data diabetes, 285 kolom untuk 442 baris. Dengan alpha 0,001 kesalahan cross-validation-nya ${num("ridge", "cv", 0.001, 1)}, sedangkan di barisnya sendiri ${num("ridge", "train", 0.001, 1)}. Dengan alpha 1000 menjadi ${num("ridge", "cv", 1000, 1)}.`],
      action: ["Search alpha over many powers of ten, and extend the range when the best value sits at an end.", "Cari alpha di banyak pangkat sepuluh, dan perluas rentangnya kalau nilai terbaik ada di ujung."] },
    quiz: [[["Why does ridge suit the predictions of many models?", "Mengapa ridge cocok untuk prediksi banyak model?"], [["Those columns are nearly copies of each other", "Kolom-kolom itu hampir sama satu sama lain"], ["Predictions are always between 0 and 1", "Prediksi selalu antara 0 dan 1"], ["It removes the weak models", "Ia membuang model yang lemah"]], 0, ["Overlapping columns make plain weights jump around. The penalty keeps them steady.", "Kolom yang tumpang tindih membuat bobot biasa melompat-lompat. Penalti menjaganya stabil."]],
      [["The best alpha is the largest one you tried. What next?", "Alpha terbaik adalah yang terbesar yang kamu coba. Lalu apa?"], [["Use it", "Pakai saja"], ["Try larger values", "Coba nilai lebih besar"], ["Go back to 0", "Kembali ke 0"]], 1, ["The best may lie past the edge of your search.", "Yang terbaik mungkin ada di luar batas pencarianmu."]]],
    sources: { linear },
  }),
  make({
    slug: "lasso", name: "Lasso",
    headline: ["A linear model that throws columns away", "Model linear yang membuang kolom"],
    idea: [["Lasso also puts a price on weights, but it charges for their size directly. Weights that earn too little stop at exactly zero.", "Lasso juga memberi harga pada bobot, tapi langsung pada ukurannya. Bobot yang hasilnya terlalu kecil berhenti tepat di nol."],
      ["So one fit gives you a model and a list of columns. When two columns say the same thing it tends to keep one of them, and which one can depend on luck.", "Jadi satu kali latihan memberimu model dan daftar kolom. Kalau dua kolom mengatakan hal yang sama, ia cenderung menyimpan satu, dan yang mana bisa bergantung pada keberuntungan."]],
    roles: ["features", "ensemble"], verdict: ["A fast filter for wide tables and an occasional ensemble member.", "Penyaring cepat untuk tabel lebar dan kadang anggota ensemble."],
    evidence: [["676", "1st place in Playground Season 5: lasso took about two minutes for 10 by 10 repeated folds, scored close to the big models, and its weights were very informative.", "Juara 1 Playground Season 5: lasso butuh sekitar dua menit untuk fold berulang 10 kali 10, skornya dekat dengan model besar, dan bobotnya sangat informatif."], ["633", "Child Mind Institute, 1st place: lasso models filled in missing values, chosen because the data was wide and noisy.", "Child Mind Institute, juara 1: model lasso mengisi nilai kosong, dipilih karena datanya lebar dan penuh noise."]],
    use: [["Most of your columns are probably useless", "Sebagian besar kolommu mungkin tidak berguna"], ["You want a quick shortlist before slower models", "Kamu ingin daftar pendek cepat sebelum model yang lebih lambat"]],
    avoid: [["Many columns carry a little signal each: ridge fits better", "Banyak kolom membawa sedikit sinyal: ridge lebih cocok"], ["You will explain why a column was dropped: the choice can flip", "Kamu harus menjelaskan mengapa kolom dibuang: pilihannya bisa berubah"]],
    settings: [["alpha", "LassoCV", "Lets cross-validation pick it. Its scale depends on your target, so a fixed number does not carry over.", "Biarkan cross-validation memilih. Skalanya bergantung pada target, jadi angka tetap tidak bisa dipindahkan."], ["max_iter", "10000", "Raise it when you see a convergence warning.", "Naikkan kalau muncul peringatan konvergensi."]],
    mistakes: [[["Choosing columns with lasso on all rows, then cross-validating", "Memilih kolom dengan lasso di semua baris, lalu cross-validation"], ["The choice has already seen the test folds. Put it inside the pipeline.", "Pilihannya sudah melihat fold uji. Masukkan ke dalam pipeline."]], [["Trusting one run's list of columns", "Mempercayai daftar kolom dari satu kali jalan"], ["Repeat on random halves and keep the columns that survive most often.", "Ulangi di separuh data acak dan simpan kolom yang paling sering bertahan."]]],
    code: { title: ["Find the columns that keep surviving", "Cari kolom yang terus bertahan"], text: `import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LassoCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

data = load_diabetes()
X, y, rng = data.data, data.target, np.random.default_rng(0)
kept = np.zeros(X.shape[1])
for _ in range(30):
    half = rng.choice(len(y), len(y) // 2, replace=False)
    model = make_pipeline(StandardScaler(), LassoCV(cv=5)).fit(X[half], y[half])
    kept += model[-1].coef_ != 0

for name, times in sorted(zip(data.feature_names, kept), key=lambda p: -p[1]):
    print(f"{name:4} kept in {times:.0f} of 30 runs")
`, result: ["Keep the columns near 30. Test the middle ones, and drop the rest.", "Simpan kolom yang mendekati 30. Uji yang di tengah, dan buang sisanya."] },
    result: { key: "lasso", title: ["It survives useless columns that break plain regression", "Ia bertahan dari kolom sampah yang merusak regresi biasa"],
      text: [`We added columns of random noise to the diabetes data. With 300 of them, linear regression's error rose from ${num("lasso", "linear", 0, 1)} to ${num("lasso", "linear", 300, 1)}. Ridge reached ${num("lasso", "ridge", 300, 1)}, and lasso stayed at ${num("lasso", "lasso", 300, 1)}.`, `Kami menambahkan kolom noise acak ke data diabetes. Dengan 300 kolom, kesalahan regresi linear naik dari ${num("lasso", "linear", 0, 1)} ke ${num("lasso", "linear", 300, 1)}. Ridge mencapai ${num("lasso", "ridge", 300, 1)}, dan lasso tetap di ${num("lasso", "lasso", 300, 1)}.`],
      action: ["When you create hundreds of features, run lasso early to see which ones carry weight.", "Kalau kamu membuat ratusan fitur, jalankan lasso lebih awal untuk melihat mana yang berbobot."] },
    quiz: [[["Lasso kept column A and dropped its near copy B. Is B useless?", "Lasso menyimpan kolom A dan membuang B yang hampir sama. Apakah B tidak berguna?"], [["Yes", "Ya"], ["No, A already said the same thing", "Tidak, A sudah mengatakan hal yang sama"], ["Only if B is categorical", "Hanya kalau B kategori"]], 1, ["On another half of the rows it might keep B instead.", "Di separuh baris yang lain, ia mungkin menyimpan B."]],
      [["Where should lasso column selection happen?", "Di mana pemilihan kolom dengan lasso harus dilakukan?"], [["Once, before making folds", "Sekali, sebelum membuat fold"], ["Inside each training fold", "Di dalam tiap fold latih"], ["On the test set", "Di test set"]], 1, ["Otherwise the validation rows helped choose the columns and your score is too good.", "Kalau tidak, baris validasi ikut memilih kolom dan skormu terlalu bagus."]]],
    sources: { linear },
  }),
  make({
    slug: "elastic-net", name: "Elastic net",
    headline: ["Half ridge, half lasso", "Setengah ridge, setengah lasso"],
    idea: [["It charges both prices at once. The lasso part sends useless weights to zero, and the ridge part keeps groups of similar columns together.", "Ia memakai kedua harga sekaligus. Bagian lasso mengirim bobot sia-sia ke nol, dan bagian ridge menjaga kelompok kolom yang mirip tetap bersama."],
      ["The gain over ridge or lasso is usually small in score. What you gain is a steadier choice of columns.", "Keunggulan skornya atas ridge atau lasso biasanya kecil. Yang kamu dapat adalah pilihan kolom yang lebih stabil."]],
    roles: ["rare", "ensemble"], verdict: ["Rare in winning posts. When it appears it is usually choosing the weights of an ensemble.", "Jarang di tulisan pemenang. Kalau muncul, biasanya untuk memilih bobot ensemble."],
    evidence: [["484", "Tabular Playground April 2022, 1st place: elastic net set the blend weights and gave many of the inputs a weight of zero.", "Tabular Playground April 2022, juara 1: elastic net menentukan bobot blend dan memberi banyak masukan bobot nol."]],
    use: [["Your columns come in groups that move together", "Kolommu datang dalam kelompok yang bergerak bersama"], ["You want zeros, and lasso keeps changing its mind", "Kamu ingin nol, tapi lasso terus berubah pilihan"]],
    avoid: [["You have little time: ridge has one knob, this has two", "Waktumu sedikit: ridge punya satu setelan, ini dua"], ["A boosted model already covers this data", "Model boosting sudah menangani data ini"]],
    settings: [["l1_ratio", "0.1, 0.5, 0.9", "1 is pure lasso. Lower values keep more columns.", "1 berarti lasso murni. Nilai lebih rendah menyimpan lebih banyak kolom."], ["alpha", "ElasticNetCV", "Searches the strength for each mix.", "Mencari kekuatan untuk tiap campuran."]],
    mistakes: [[["Expecting a big jump in score", "Mengharapkan lonjakan skor besar"], ["Compare with ridge on the same folds first. Keep it only if it wins on most of them.", "Bandingkan dulu dengan ridge di fold yang sama. Pakai hanya kalau menang di sebagian besar."]], [["Leaving the columns unscaled", "Membiarkan kolom tanpa scaling"], ["Both prices depend on the units of each column. Scale first.", "Kedua harga bergantung pada satuan kolom. Scale dulu."]]],
    code: { title: ["Let folds choose the mix", "Biarkan fold memilih campurannya"], text: `from sklearn.datasets import load_diabetes
from sklearn.linear_model import ElasticNetCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_diabetes(return_X_y=True)
model = make_pipeline(StandardScaler(), ElasticNetCV(l1_ratio=[0.1, 0.3, 0.5, 0.7, 0.9, 1], cv=5))
model.fit(X, y)
net = model[-1]
print("mix", net.l1_ratio_, " alpha", round(net.alpha_, 3))
print("columns kept", (net.coef_ != 0).sum(), "of", X.shape[1])
`, result: ["If the best mix is 1, use lasso. If it is the lowest value, ridge is probably enough.", "Kalau campuran terbaik 1, pakai lasso. Kalau nilainya paling rendah, ridge mungkin sudah cukup."] },
    result: { key: "elastic_net", title: ["Same score, steadier choice", "Skor sama, pilihan lebih stabil"],
      text: [`We made four slightly noisy copies of every diabetes column. The errors were almost the same: lasso ${num("elastic_net", "lasso", undefined, 1)}, elastic net ${num("elastic_net", "elastic", undefined, 1)}, ridge ${num("elastic_net", "ridge", undefined, 1)}. But across 20 random halves, two lasso runs shared only about a quarter of their columns, against about 85% for elastic net, which also kept far more of them: 46 of 50, against 10.`, `Kami membuat empat salinan sedikit berisik dari tiap kolom diabetes. Kesalahannya hampir sama: lasso ${num("elastic_net", "lasso", undefined, 1)}, elastic net ${num("elastic_net", "elastic", undefined, 1)}, ridge ${num("elastic_net", "ridge", undefined, 1)}. Tapi di 20 separuh acak, dua lasso hanya berbagi sekitar seperempat kolomnya, dibanding sekitar 85% untuk elastic net, yang juga menyimpan jauh lebih banyak: 46 dari 50, dibanding 10.`],
      action: ["Pick by purpose: lasso for a short list, elastic net for a steady one, ridge when you only need predictions.", "Pilih sesuai tujuan: lasso untuk daftar pendek, elastic net untuk daftar stabil, ridge kalau hanya butuh prediksi."] },
    quiz: [[["l1_ratio is 1. Which model is this?", "l1_ratio bernilai 1. Model apa ini?"], [["Ridge", "Ridge"], ["Lasso", "Lasso"], ["Plain linear regression", "Regresi linear biasa"]], 1, ["All of the price is on size, so weights can reach zero.", "Seluruh harga ada pada ukuran, jadi bobot bisa menjadi nol."]],
      [["Elastic net beats ridge by 0.01 on one split. What now?", "Elastic net unggul 0,01 dari ridge di satu pembagian. Lalu?"], [["Switch to it", "Ganti ke elastic net"], ["Repeat with other seeds first", "Ulangi dulu dengan seed lain"], ["Average the two alphas", "Rata-ratakan kedua alpha"]], 1, ["In our test the gap between them was smaller than the spread between repeats.", "Di uji kami, selisih keduanya lebih kecil dari sebaran antar pengulangan."]]],
    sources: { linear },
  }),
  make({
    slug: "logistic-regression", name: "Logistic regression",
    headline: ["A weighted sum, turned into a probability", "Jumlah berbobot yang diubah menjadi peluang"],
    idea: [["It adds up the columns like linear regression, then squeezes the total into a value between 0 and 1. The border between two classes is a straight line.", "Ia menjumlahkan kolom seperti regresi linear, lalu memampatkan hasilnya menjadi nilai antara 0 dan 1. Batas antara dua kelas adalah garis lurus."],
      ["It is trained on log loss, so its probabilities are often usable as they are. That is also why people put it on top of other models.", "Ia dilatih dengan log loss, jadi peluangnya sering bisa langsung dipakai. Itu juga alasan orang meletakkannya di atas model lain."]],
    roles: ["baseline", "ensemble"], verdict: ["The standard first classifier, and a current favourite for the top layer of a stack.", "Pengklasifikasi pertama yang standar, dan favorit saat ini untuk lapisan atas stack."],
    evidence: [["721", "Playground Season 6, 1st place: 60 models were turned into logits and a logistic regression learned how much to trust each.", "Playground Season 6, juara 1: 60 model diubah menjadi logit dan regresi logistik belajar seberapa besar mempercayai masing-masing."], ["351", "Categorical Feature Encoding Challenge, 1st place: one-hot columns and a logistic regression, with C tuned.", "Categorical Feature Encoding Challenge, juara 1: kolom one-hot dan regresi logistik, dengan C yang di-tuning."]],
    use: [["You need a classification baseline", "Kamu butuh baseline klasifikasi"], ["Columns are mostly one-hot or TF-IDF", "Kolomnya sebagian besar one-hot atau TF-IDF"], ["You are stacking models scored by log loss or AUC", "Kamu menumpuk model yang dinilai dengan log loss atau AUC"]],
    avoid: [["The classes wrap around each other and you have no new columns for it", "Kelasnya saling melingkari dan kamu tidak punya kolom baru untuk itu"], ["Numbers have wild outliers you have not capped", "Angkanya punya outlier liar yang belum dibatasi"]],
    settings: [["C", "0.01 to 10", "The opposite of alpha: smaller means a stronger penalty.", "Kebalikan alpha: makin kecil makin kuat penaltinya."], ["max_iter", "3000", "The default of 100 often stops too early.", "Nilai default 100 sering berhenti terlalu cepat."], ["class_weight", "None", "Balancing shifts every probability. Avoid it when the metric reads probabilities.", "Penyeimbangan menggeser semua peluang. Hindari kalau metriknya membaca peluang."]],
    mistakes: [[["Stacking raw probabilities", "Menumpuk peluang mentah"], ["Turn them into logits first, log(p / (1 - p)), so the weights work on an even scale.", "Ubah dulu ke logit, log(p / (1 - p)), agar bobot bekerja di skala yang rata."]], [["Treating category codes as numbers", "Memperlakukan kode kategori sebagai angka"], ["City 7 is not more than city 3. Use one-hot or target encoding.", "Kota 7 tidak lebih besar dari kota 3. Pakai one-hot atau target encoding."]]],
    code: { title: ["A baseline for mixed columns", "Baseline untuk kolom campuran"], text: `import numpy as np
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(0)
X = pd.DataFrame({"age": rng.normal(40, 12, 800), "city": rng.choice(list("ABCD"), 800)})
y = (rng.random(800) < 1 / (1 + np.exp(-(X["age"] - 40) / 12 - (X["city"] == "A")))).astype(int)

prepare = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age"]),
    (OneHotEncoder(handle_unknown="ignore"), ["city"]))
folds = StratifiedKFold(5, shuffle=True, random_state=0)
for C in (0.01, 0.1, 1, 10):
    model = make_pipeline(prepare, LogisticRegression(C=C, max_iter=3000))
    print(C, round(cross_val_score(model, X, y, cv=folds, scoring="roc_auc").mean(), 4))
`, result: ["Submit the best C, then use its score as the line every other model must cross.", "Kirim C terbaik, lalu pakai skornya sebagai garis yang harus dilewati model lain."] },
    result: { key: "logistic", title: ["The penalty matters even in a simple model", "Penalti berpengaruh bahkan di model sederhana"],
      text: [`On made-up churn data with 45 cities, the best AUC was ${num("logistic", "cv", 0.1)} at C 0.1. At C 100 the training score kept rising, to ${num("logistic", "train", 100)}, while cross-validation fell to ${num("logistic", "cv", 100)}. On this data it also beat every tree model with our fixed settings.`, `Di data churn buatan dengan 45 kota, AUC terbaik ${num("logistic", "cv", 0.1)} pada C 0,1. Pada C 100 skor latih terus naik ke ${num("logistic", "train", 100)}, sedangkan cross-validation turun ke ${num("logistic", "cv", 100)}. Di data ini ia juga mengalahkan semua model pohon dengan setelan tetap kami.`],
      action: ["Never skip the linear model because the data is tabular. Run it, tune C, and keep its predictions for the blend.", "Jangan lewati model linear hanya karena datanya tabular. Jalankan, atur C, dan simpan prediksinya untuk blend."] },
    quiz: [[["Training AUC rises and validation AUC falls as you raise C. What is happening?", "AUC latih naik dan AUC validasi turun saat C dinaikkan. Apa yang terjadi?"], [["The penalty is getting too weak", "Penaltinya terlalu lemah"], ["The penalty is getting too strong", "Penaltinya terlalu kuat"], ["The folds are wrong", "Fold-nya salah"]], 0, ["A large C lets rare categories have large weights that only fit the training rows.", "C besar membiarkan kategori langka punya bobot besar yang hanya cocok di baris latih."]],
      [["Classes form a ring around a centre. How can logistic regression separate them?", "Kelas membentuk cincin mengelilingi pusat. Bagaimana regresi logistik memisahkannya?"], [["It never can", "Tidak akan bisa"], ["Add the squares of both columns", "Tambah kuadrat kedua kolom"], ["Raise C", "Naikkan C"]], 1, ["Distance from the centre is a sum of squares, so a straight line in the new columns is a circle in the old ones.", "Jarak dari pusat adalah jumlah kuadrat, jadi garis lurus di kolom baru adalah lingkaran di kolom lama."]]],
    sources: { linear },
  }),
  make({
    slug: "naive-bayes", name: "Naive Bayes",
    headline: ["Count each clue as if it stood alone", "Hitung tiap petunjuk seolah berdiri sendiri"],
    idea: [["For each class it learns how each column usually looks. A new row goes to the class under which its values are most likely.", "Untuk tiap kelas, ia belajar bagaimana biasanya tiap kolom terlihat. Baris baru masuk ke kelas yang paling mungkin menghasilkan nilainya."],
      ["It is naive because it treats every column as a separate witness. Ten copies of one clue count ten times, so its probabilities are often far too sure.", "Disebut naif karena tiap kolom dianggap saksi terpisah. Sepuluh salinan satu petunjuk dihitung sepuluh kali, jadi peluangnya sering terlalu yakin."]],
    roles: ["rare", "baseline"], verdict: ["Old text competitions used it. In our set of winning posts it was last mentioned in 2015.", "Dipakai di kompetisi teks lama. Di kumpulan tulisan pemenang kami, terakhir disebut pada 2015."],
    evidence: [["112", "Large Scale Hierarchical Text Classification, 1st place: mostly an ensemble of models that extend multinomial Naive Bayes.", "Large Scale Hierarchical Text Classification, juara 1: sebagian besar ensemble model yang memperluas multinomial Naive Bayes."], ["149", "Otto product classification, 1st place: multinomial Naive Bayes was one of the many first-level models.", "Klasifikasi produk Otto, juara 1: multinomial Naive Bayes adalah satu dari banyak model tingkat pertama."]],
    use: [["You classify text by word counts and want an answer in a second", "Kamu mengklasifikasi teks dari hitungan kata dan ingin jawaban dalam sedetik"], ["You want one more, very different member for a stack", "Kamu ingin satu anggota stack yang sangat berbeda"]],
    avoid: [["The metric reads probabilities, such as log loss", "Metriknya membaca peluang, misalnya log loss"], ["Many columns repeat each other", "Banyak kolom saling mengulang"]],
    settings: [["alpha", "0.01 to 1", "For word counts: stops unseen words from giving a probability of zero.", "Untuk hitungan kata: mencegah kata baru membuat peluang nol."], ["Model", "MultinomialNB", "Use it for counts and TF-IDF. GaussianNB is for ordinary numbers.", "Pakai untuk hitungan dan TF-IDF. GaussianNB untuk angka biasa."]],
    mistakes: [[["Submitting its probabilities as they are", "Mengirim peluangnya apa adanya"], ["Calibrate them, or use only the order of the predictions.", "Kalibrasi dulu, atau pakai urutannya saja."]], [["Feeding one-hot columns to GaussianNB", "Memberi kolom one-hot ke GaussianNB"], ["A bell curve does not describe a column of zeros and ones. Use BernoulliNB.", "Kurva lonceng tidak menggambarkan kolom nol dan satu. Pakai BernoulliNB."]]],
    code: { title: ["A one-second text baseline", "Baseline teks satu detik"], text: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

texts = ["great quality, arrived fast", "broken on day one", "love it, works well",
         "refund please, it stopped working", "fast delivery and great price", "poor quality, very slow"]
labels = [1, 0, 1, 0, 1, 0]

model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), MultinomialNB(alpha=0.1))
model.fit(texts, labels)
print(model.predict(["great, works fast", "it is broken and slow"]))
`, result: ["Replace the six lines with your own reviews, then compare it with TF-IDF and logistic regression.", "Ganti enam baris itu dengan ulasanmu, lalu bandingkan dengan TF-IDF dan regresi logistik."] },
    result: { key: "naive_bayes", title: ["Fast is not the same as good with few rows", "Cepat tidak sama dengan bagus saat data sedikit"],
      text: [`Naive Bayes is often recommended for small data. On breast cancer data with 20 training rows it scored ${num("naive_bayes", "naive-bayes", 20)} AUC, behind logistic regression at ${num("naive_bayes", "logistic", 20)}. With 350 rows it was ${num("naive_bayes", "naive-bayes", 350)} against ${num("naive_bayes", "logistic", 350)}. It did beat a single decision tree from 20 rows on.`, `Naive Bayes sering disarankan untuk data kecil. Di data kanker payudara dengan 20 baris latih, AUC-nya ${num("naive_bayes", "naive-bayes", 20)}, di belakang regresi logistik ${num("naive_bayes", "logistic", 20)}. Dengan 350 baris hasilnya ${num("naive_bayes", "naive-bayes", 350)} lawan ${num("naive_bayes", "logistic", 350)}. Ia memang mengalahkan satu decision tree mulai dari 20 baris.`],
      action: ["Use it for speed and variety, and still run a penalised logistic regression next to it.", "Pakai untuk kecepatan dan variasi, dan tetap jalankan regresi logistik berpenalti di sampingnya."] },
    quiz: [[["You duplicate a column ten times. What does Naive Bayes do?", "Kamu menggandakan satu kolom sepuluh kali. Apa yang dilakukan Naive Bayes?"], [["Ignores the copies", "Mengabaikan salinannya"], ["Becomes more certain without new information", "Menjadi lebih yakin tanpa informasi baru"], ["Fails with an error", "Gagal dengan error"]], 1, ["It treats each copy as an independent witness.", "Ia menganggap tiap salinan sebagai saksi yang terpisah."]],
      [["Which columns suit MultinomialNB?", "Kolom apa yang cocok untuk MultinomialNB?"], [["Word counts", "Hitungan kata"], ["Temperatures below zero", "Suhu di bawah nol"], ["Dates", "Tanggal"]], 0, ["It expects counts or other values that are never negative.", "Ia mengharapkan hitungan atau nilai yang tidak pernah negatif."]]],
    sources: { nb: sk("naive_bayes", "Naive Bayes") },
  }),
  make({
    slug: "svm", name: "SVM",
    headline: ["Keep the widest possible gap between the classes", "Jaga jarak selebar mungkin antara kelas"],
    idea: [["An SVM looks for the border with the widest empty strip around it. Only the rows at the edge of the strip, the support vectors, decide where it goes.", "SVM mencari batas dengan jalur kosong terlebar di sekitarnya. Hanya baris di tepi jalur itu, support vector, yang menentukan letaknya."],
      ["With an RBF kernel each support vector spreads its influence over a small area, so the border can bend. Its regression version is called SVR.", "Dengan kernel RBF, tiap support vector menyebarkan pengaruh ke area kecil, jadi batasnya bisa melengkung. Versi regresinya disebut SVR."]],
    roles: ["ensemble"], verdict: ["Still wins places on top of embeddings from big pretrained models, and as a different voice in tabular ensembles.", "Masih berguna di atas embedding model pralatih besar, dan sebagai suara berbeda di ensemble tabular."],
    evidence: [["473", "PetFinder Pawpularity, 1st place: an SVR trained on embeddings from several pretrained image models, blended with image networks.", "PetFinder Pawpularity, juara 1: SVR dilatih pada embedding dari beberapa model gambar pralatih, digabung dengan jaringan gambar."], ["593", "Detect AI Generated Text, 1st place: one part of the solution was an SVM and a random forest on 100 summary columns.", "Detect AI Generated Text, juara 1: satu bagian solusinya adalah SVM dan random forest di atas 100 kolom ringkasan."]],
    use: [["You have embeddings and up to a few tens of thousands of rows", "Kamu punya embedding dan paling banyak beberapa puluh ribu baris"], ["Your ensemble is all trees and needs another view", "Ensemble-mu berisi pohon semua dan butuh sudut pandang lain"]],
    avoid: [["There are hundreds of thousands of rows: training time grows faster than the data", "Ada ratusan ribu baris: waktu latihnya tumbuh lebih cepat dari datanya"], ["You need probabilities: it gives distances", "Kamu butuh peluang: ia memberi jarak"]],
    settings: [["C", "0.1, 1, 10, 100", "The cost of a mistake. Large values follow every row.", "Biaya kesalahan. Nilai besar mengikuti tiap baris."], ["gamma", '"scale"', "How far each row reaches. Tune it together with C.", "Seberapa jauh jangkauan tiap baris. Atur bersama C."], ["epsilon", "0.1", "SVR only: mistakes smaller than this are free, so match it to the size of your target.", "Hanya SVR: kesalahan di bawah nilai ini gratis, jadi sesuaikan dengan ukuran target."]],
    mistakes: [[["Training on unscaled columns", "Melatih di kolom tanpa scaling"], ["The kernel measures distance, as KNN does. Scale inside the pipeline.", "Kernel mengukur jarak seperti KNN. Scale di dalam pipeline."]], [["Averaging its raw output with probabilities", "Merata-ratakan keluaran mentahnya dengan peluang"], ["Convert everything to ranks first, or calibrate the SVM.", "Ubah semuanya ke peringkat dulu, atau kalibrasi SVM."]]],
    code: { title: ["Tune C and gamma together", "Atur C dan gamma bersama"], text: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = load_breast_cancer(return_X_y=True)
grid = {"svc__C": [0.1, 1, 10, 100], "svc__gamma": [0.001, 0.01, 0.1, 1]}
search = GridSearchCV(make_pipeline(StandardScaler(), SVC()), grid, scoring="roc_auc",
                      cv=StratifiedKFold(5, shuffle=True, random_state=0), n_jobs=2)
search.fit(X, y)
print(search.best_params_, round(search.best_score_, 4))
`, result: ["roc_auc reads the distances directly, so no probability step is needed.", "roc_auc membaca jaraknya langsung, jadi tidak perlu langkah peluang."] },
    result: { key: "svm", title: ["gamma has a sweet spot, and falling off it is steep", "gamma punya titik terbaik, dan jatuhnya curam"],
      text: [`On breast cancer data the best AUC was ${num("svm", "cv", 0.03, 4)} at gamma 0.03. At gamma 1 the training score was a perfect ${num("svm", "train", 1, 4)}, and cross-validation dropped to ${num("svm", "cv", 1, 4)}.`, `Di data kanker payudara, AUC terbaik ${num("svm", "cv", 0.03, 4)} pada gamma 0,03. Pada gamma 1 skor latihnya sempurna, ${num("svm", "train", 1, 4)}, dan cross-validation turun ke ${num("svm", "cv", 1, 4)}.`],
      action: ["Search gamma in powers of ten around 1 divided by the number of columns.", "Cari gamma dalam pangkat sepuluh di sekitar 1 dibagi jumlah kolom."] },
    quiz: [[["You delete a row far from the border and train again. What changes?", "Kamu menghapus baris yang jauh dari batas lalu melatih ulang. Apa yang berubah?"], [["Nothing", "Tidak ada"], ["The border moves a lot", "Batasnya bergeser jauh"], ["C changes", "C berubah"]], 0, ["Only support vectors shape the border.", "Hanya support vector yang membentuk batas."]],
      [["The map shows small islands around single rows. What do you change first?", "Peta menunjukkan pulau kecil di sekitar baris tunggal. Apa yang kamu ubah dulu?"], [["Lower gamma", "Turunkan gamma"], ["Raise gamma", "Naikkan gamma"], ["Remove the scaler", "Hapus scaler"]], 0, ["Each row reaches too short a distance, so the model memorises them one by one.", "Jangkauan tiap baris terlalu pendek, jadi model menghafalnya satu per satu."]]],
    sources: { svm: sk("svm", "Support vector machines") },
  }),
  make({
    slug: "lda-qda", name: "LDA and QDA",
    headline: ["Describe each class as a cloud, then ask which cloud fits", "Gambarkan tiap kelas sebagai awan, lalu tanya awan mana yang cocok"],
    idea: [["Both assume the rows of a class form an oval cloud. LDA gives every class the same oval, so its borders are straight. QDA gives each class its own, so its borders curve.", "Keduanya menganggap baris satu kelas membentuk awan oval. LDA memberi semua kelas oval yang sama, jadi batasnya lurus. QDA memberi tiap kelas ovalnya sendiri, jadi batasnya melengkung."],
      ["There is almost nothing to tune, and that is the catch: when the clouds are not ovals, no setting will save you.", "Hampir tidak ada yang bisa diatur, dan itulah masalahnya: kalau awannya bukan oval, tidak ada setelan yang menolong."]],
    roles: ["rare"], verdict: ["None of the 254 first-place posts we searched mentions either one. It is worth ten minutes when the data looks like clean clouds, not more.", "Tidak satu pun dari 254 tulisan juara 1 yang kami telusuri menyebut keduanya. Layak sepuluh menit kalau datanya terlihat seperti awan yang bersih, tidak lebih."],
    evidence: [["s6e5", "Playground Season 6 Episode 5, 5th place: LDA and QDA were two members of a stack of 99 models.", "Playground Season 6 Episode 5, peringkat 5: LDA dan QDA adalah dua anggota dari stack 99 model."]],
    use: [["Classes look like ovals in a scatter plot, or the data is artificial", "Kelasnya terlihat oval di scatter plot, atau datanya buatan"], ["You want up to (classes - 1) new columns that separate the classes", "Kamu ingin paling banyak (jumlah kelas - 1) kolom baru yang memisahkan kelas"]],
    avoid: [["Most columns are categories", "Sebagian besar kolom adalah kategori"], ["You have few rows per class and want QDA without shrinking", "Baris per kelas sedikit dan kamu ingin QDA tanpa penyusutan"]],
    settings: [["solver, shrinkage", '"lsqr", "auto"', "For LDA: steadies the cloud shapes when rows are few.", "Untuk LDA: menstabilkan bentuk awan saat baris sedikit."], ["reg_param", "0 to 0.5", "For QDA: pulls each oval towards a circle.", "Untuk QDA: menarik tiap oval ke arah lingkaran."]],
    mistakes: [[["Running plain QDA on wide data", "Menjalankan QDA biasa di data lebar"], ["Each class needs its own full table of column pairs. Set reg_param or reduce the columns.", "Tiap kelas butuh tabel pasangan kolom sendiri. Atur reg_param atau kurangi kolom."]], [["Making LDA columns from all rows before the folds", "Membuat kolom LDA dari semua baris sebelum fold"], ["LDA looks at the labels, so that leaks. Fit it inside each fold.", "LDA melihat label, jadi itu bocor. Latih di dalam tiap fold."]]],
    code: { title: ["Check both in one minute", "Periksa keduanya dalam satu menit"], text: `from sklearn.datasets import load_wine
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis, QuadraticDiscriminantAnalysis
from sklearn.model_selection import RepeatedStratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
folds = RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=0)
models = {"LDA": LinearDiscriminantAnalysis(solver="lsqr", shrinkage="auto"),
          "QDA": QuadraticDiscriminantAnalysis(reg_param=0.1)}
for name, model in models.items():
    scores = cross_val_score(make_pipeline(StandardScaler(), model), X, y, cv=folds)
    print(name, round(scores.mean(), 3), "worst fold", round(scores.min(), 3))
`, result: ["If QDA clearly beats LDA, the classes have different shapes. That is worth knowing for your features.", "Kalau QDA jelas mengalahkan LDA, bentuk kelasnya berbeda. Itu berguna untuk fiturmu."] },
    result: { key: "lda_qda", title: ["QDA without shrinking collapses on few rows", "QDA tanpa penyusutan runtuh saat baris sedikit"],
      text: [`Breast cancer data has 30 columns. With 60 training rows, plain QDA scored ${num("lda_qda", "qda", 60)} AUC, no better than a coin. With reg_param 0.2 it scored ${num("lda_qda", "qda-shrunk", 60)}, and LDA ${num("lda_qda", "lda", 60)}. At 350 rows plain QDA had recovered to ${num("lda_qda", "qda", 350)}.`, `Data kanker payudara punya 30 kolom. Dengan 60 baris latih, QDA biasa mendapat AUC ${num("lda_qda", "qda", 60)}, tidak lebih baik dari koin. Dengan reg_param 0,2 nilainya ${num("lda_qda", "qda-shrunk", 60)}, dan LDA ${num("lda_qda", "lda", 60)}. Pada 350 baris QDA biasa pulih ke ${num("lda_qda", "qda", 350)}.`],
      action: ["Start with LDA. Move to QDA only with shrinking, and only if your folds agree.", "Mulai dengan LDA. Pindah ke QDA hanya dengan penyusutan, dan hanya kalau fold-mu setuju."] },
    quiz: [[["Which one can draw a curved border?", "Mana yang bisa membuat batas melengkung?"], [["LDA", "LDA"], ["QDA", "QDA"], ["Neither", "Tidak keduanya"]], 1, ["Different ovals per class make the border curve.", "Oval yang berbeda per kelas membuat batasnya melengkung."]],
      [["Three classes. How many columns can LDA create at most?", "Tiga kelas. Paling banyak berapa kolom yang bisa dibuat LDA?"], [["1", "1"], ["2", "2"], ["As many as the data has", "Sebanyak kolom datanya"]], 1, ["It finds directions between class centres, and three centres lie on a flat plane.", "Ia mencari arah di antara pusat kelas, dan tiga pusat terletak pada satu bidang datar."]]],
    sources: { s6e5: { title: "Playground Series S6E5, 5th place: a 99-model logit stack", url: "https://www.kaggle.com/c/playground-series-s6e5/writeups/5th-place-solution-a-99-model-logit-stack" }, lda: sk("lda_qda", "Linear and quadratic discriminant analysis") },
  }),
  make({
    slug: "gaussian-process", name: "Gaussian process",
    headline: ["A curve that knows where it is guessing", "Kurva yang tahu di mana ia menebak"],
    idea: [["You choose how smooth the answer should be. It then considers all curves that smooth and keeps those that pass near your points.", "Kamu memilih seberapa halus jawabannya. Lalu ia mempertimbangkan semua kurva sehalus itu dan menyimpan yang lewat dekat titikmu."],
      ["You get a prediction and a band around it. The band is narrow near data and wide where there is none.", "Kamu mendapat prediksi dan pita di sekitarnya. Pitanya sempit di dekat data dan lebar di tempat kosong."]],
    roles: ["rare", "features"], verdict: ["Rare, and used for signals and physics rather than for ordinary tables. It also works behind the scenes in some tuning tools.", "Jarang, dan dipakai untuk sinyal dan fisika, bukan tabel biasa. Ia juga bekerja di balik layar beberapa alat tuning."],
    evidence: [["626", "Ariel Data Challenge 2024, 1st place: Gaussian process regression had 60% of the weight in the ensemble that estimated the signal.", "Ariel Data Challenge 2024, juara 1: regresi Gaussian process memegang 60% bobot ensemble yang memperkirakan sinyalnya."], ["670", "Ariel Data Challenge 2025, 1st place: a Gaussian process described how the signal changes over wavelength.", "Ariel Data Challenge 2025, juara 1: Gaussian process menggambarkan perubahan sinyal di sepanjang panjang gelombang."]],
    use: [["You have a few hundred to a few thousand rows of smooth measurements", "Kamu punya beberapa ratus sampai beberapa ribu baris pengukuran yang halus"], ["The metric scores your uncertainty as well as your prediction", "Metriknya menilai ketidakpastian selain prediksi"]],
    avoid: [["More than about ten thousand rows: time grows with the cube of the rows", "Lebih dari sekitar sepuluh ribu baris: waktunya tumbuh dengan pangkat tiga jumlah baris"], ["Many category columns", "Banyak kolom kategori"]],
    settings: [["kernel", "RBF + WhiteKernel", "RBF sets the smoothness and WhiteKernel sets the noise. Without the noise part it goes through every point.", "RBF mengatur kehalusan dan WhiteKernel mengatur noise. Tanpa bagian noise, ia melewati semua titik."], ["length_scale", "one per column", "Learned from data. A very long one means the column hardly matters.", "Dipelajari dari data. Nilai sangat panjang berarti kolomnya hampir tidak berpengaruh."], ["normalize_y", "True", "Otherwise it assumes your target is centred on zero.", "Kalau tidak, ia menganggap targetmu berpusat di nol."]],
    mistakes: [[["Trusting the band when the kernel is wrong", "Mempercayai pita saat kernel-nya salah"], ["Check it: about 90% of held-out rows should fall inside the 90% band.", "Periksa: sekitar 90% baris uji harus jatuh di dalam pita 90%."]], [["Training on all 100,000 rows", "Melatih di semua 100.000 baris"], ["Sample, or use a sparse version from a library such as GPyTorch.", "Ambil sampel, atau pakai versi sparse dari pustaka seperti GPyTorch."]]],
    code: { title: ["Predict, then check the band", "Prediksi, lalu periksa pitanya"], text: `import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.gaussian_process import GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF, ConstantKernel, WhiteKernel
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_friedman1(600, n_features=5, noise=1.0, random_state=0)
kernel = ConstantKernel(10) * RBF(np.ones(5)) + WhiteKernel(1.0)
model = make_pipeline(StandardScaler(), GaussianProcessRegressor(kernel, normalize_y=True, random_state=0))
model.fit(X[:200], y[:200])

mean, std = model.predict(X[200:], return_std=True)
inside = np.abs(mean - y[200:]) < 1.645 * std
print("RMSE", round(np.sqrt(np.mean((mean - y[200:]) ** 2)), 2), " inside the 90% band", round(inside.mean(), 2))
`, result: ["A share far below 0.90 means the model is too sure of itself.", "Nilai jauh di bawah 0,90 berarti modelnya terlalu yakin."] },
    result: { key: "gp", title: ["On smooth data it needs far fewer rows", "Di data halus ia butuh jauh lebih sedikit baris"],
      text: [`On a standard smooth test function, with 80 rows, its error was ${num("gp", "gp", 80, 2)}. Gradient boosting made ${num("gp", "gradient-boosting", 80, 2)} and ridge ${num("gp", "ridge", 80, 2)}. The noise alone is 1.0, so 1.0 is the best anyone can do. With only 20 rows ridge won.`, `Di fungsi uji halus standar, dengan 80 baris, kesalahannya ${num("gp", "gp", 80, 2)}. Gradient boosting ${num("gp", "gradient-boosting", 80, 2)} dan ridge ${num("gp", "ridge", 80, 2)}. Noise-nya saja 1,0, jadi 1,0 adalah batas terbaik. Dengan hanya 20 baris, ridge menang.`],
      action: ["Remember it for lab, sensor and physics data. This test function is smooth by design, so check yours before you hope for the same.", "Ingat untuk data lab, sensor, dan fisika. Fungsi uji ini memang dibuat halus, jadi periksa datamu sebelum berharap hasil yang sama."] },
    quiz: [[["Where is the band widest?", "Di mana pitanya paling lebar?"], [["Where the points are dense", "Di tempat titik rapat"], ["Far from any point", "Jauh dari semua titik"], ["At the average", "Di rata-rata"]], 1, ["With no data nearby, many curves are still possible.", "Tanpa data di dekatnya, masih banyak kurva yang mungkin."]],
      [["Training takes 1 minute for 5,000 rows. About how long for 10,000?", "Latihan 5.000 baris butuh 1 menit. Kira-kira berapa untuk 10.000?"], [["2 minutes", "2 menit"], ["8 minutes", "8 menit"], ["1 minute", "1 menit"]], 1, ["Double the rows, and the cube makes it eight times the work.", "Baris dua kali lipat, dan pangkat tiga membuat kerjanya delapan kali lipat."]]],
    sources: { gp: sk("gaussian_process", "Gaussian processes") },
  }),
  make({
    slug: "gam", name: "GAM",
    headline: ["One smooth curve per column, added together", "Satu kurva halus per kolom, lalu dijumlahkan"],
    idea: [["A generalised additive model swaps the straight line of each column for a smooth curve. The prediction is still a sum, so you can draw every part of it.", "Generalised additive model mengganti garis lurus tiap kolom dengan kurva halus. Prediksinya tetap penjumlahan, jadi tiap bagiannya bisa digambar."],
      ["Those drawings are useful even when you submit something else. They show where a column bends, jumps or stops mattering.", "Gambar itu berguna bahkan kalau kamu mengirim model lain. Ia menunjukkan di mana kolom melengkung, melompat, atau tidak lagi berpengaruh."]],
    roles: ["features", "rare"], verdict: ["Rare, but it has a first place, on small data with smooth real-world relationships.", "Jarang, tapi pernah juara 1, di data kecil dengan hubungan dunia nyata yang halus."],
    evidence: [["541", "Pulsar classification in Playground Season 3, 1st place: a GAM. The author also added two columns made with XGBoost and lasso, and says they mattered little.", "Klasifikasi pulsar di Playground Season 3, juara 1: GAM. Penulisnya juga menambah dua kolom dari XGBoost dan lasso, dan mengatakan pengaruhnya kecil."], ["263", "NCAA basketball 2018, 1st place: a spline GAM turned predicted score differences into probabilities.", "Basket NCAA 2018, juara 1: GAM spline mengubah prediksi selisih skor menjadi peluang."]],
    use: [["Data is small and the effects are smooth", "Datanya kecil dan pengaruhnya halus"], ["You turn a score into a probability with a smooth curve", "Kamu mengubah skor menjadi peluang dengan kurva halus"], ["You want to see the shape of each effect", "Kamu ingin melihat bentuk tiap pengaruh"]],
    avoid: [["Columns act together: a plain GAM cannot see that", "Kolom bekerja bersama: GAM biasa tidak bisa melihatnya"], ["The effect jumps at a threshold", "Pengaruhnya melompat di satu batas"]],
    settings: [["n_knots", "5 to 10", "More knots allow more bends. Let the penalty hold them back.", "Lebih banyak knot berarti lebih banyak lekukan. Biarkan penalti menahannya."], ["alpha or C", "search it", "The penalty decides how smooth the curves are.", "Penalti menentukan kehalusan kurvanya."]],
    mistakes: [[["Letting curves run free past the ends of the data", "Membiarkan kurva liar di luar rentang data"], ["Set extrapolation to linear, or clip new values to the training range.", "Atur extrapolation ke linear, atau batasi nilai baru ke rentang data latih."]], [["Missing a strong pair of columns", "Melewatkan pasangan kolom yang kuat"], ["Add the product or ratio as its own column, then compare again.", "Tambah hasil kali atau rasionya sebagai kolom sendiri, lalu bandingkan lagi."]]],
    code: { title: ["A GAM from scikit-learn parts", "GAM dari komponen scikit-learn"], text: `import numpy as np
from sklearn.linear_model import Ridge
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import SplineTransformer, StandardScaler

rng = np.random.default_rng(0)
X = rng.uniform(-2, 2, (600, 3))
y = np.sin(2 * X[:, 0]) + X[:, 1] ** 2 / 2 + X[:, 2] / 2 + rng.normal(0, 0.4, 600)

line = make_pipeline(StandardScaler(), Ridge(1))
gam = make_pipeline(StandardScaler(), SplineTransformer(n_knots=8, extrapolation="linear"), Ridge(1))
for name, model in (("line", line), ("GAM", gam)):
    score = cross_val_score(model, X, y, cv=5, scoring="neg_root_mean_squared_error")
    print(name, round(-score.mean(), 3))
`, result: ["The noise here is 0.4, so a score near 0.4 means the curves found everything.", "Noise-nya 0,4, jadi skor mendekati 0,4 berarti kurvanya menemukan semuanya."] },
    result: { key: "gam", title: ["It wins until two columns work together", "Ia menang sampai dua kolom bekerja bersama"],
      text: [`On data built from separate curves, the GAM's error was ${num("gam", "curves|gam")} against ${num("gam", "curves|lightgbm")} for LightGBM. Then we made two columns act together. The GAM rose to ${num("gam", "interaction|gam")}, and LightGBM only to ${num("gam", "interaction|lightgbm")}.`, `Di data yang dibangun dari kurva terpisah, kesalahan GAM ${num("gam", "curves|gam")} lawan ${num("gam", "curves|lightgbm")} untuk LightGBM. Lalu kami membuat dua kolom bekerja bersama. GAM naik ke ${num("gam", "interaction|gam")}, dan LightGBM hanya ke ${num("gam", "interaction|lightgbm")}.`],
      action: ["Compare a GAM with LightGBM on your data. A big gap in favour of the trees means there are interactions to turn into features.", "Bandingkan GAM dengan LightGBM di datamu. Selisih besar untuk pohon berarti ada interaksi yang bisa dijadikan fitur."] },
    quiz: [[["LightGBM beats your GAM by a lot. What does that suggest?", "LightGBM jauh mengalahkan GAM-mu. Apa artinya?"], [["Columns act together", "Kolom bekerja bersama"], ["The data is too smooth", "Datanya terlalu halus"], ["You need more knots everywhere", "Butuh lebih banyak knot di mana-mana"]], 0, ["A sum of separate curves cannot show an effect that depends on two columns. Jumps are another possible reason.", "Jumlah kurva terpisah tidak bisa menunjukkan pengaruh yang bergantung pada dua kolom. Lompatan juga bisa jadi penyebab."]],
      [["The smoothness penalty is extremely high. What does each curve become?", "Penalti kehalusannya sangat tinggi. Setiap kurva menjadi apa?"], [["A straight line", "Garis lurus"], ["A step", "Tangga"], ["Noise", "Noise"]], 0, ["A line has no bend, so it is the smoothest shape. The simulator shows this.", "Garis tidak punya lekukan, jadi itu bentuk paling halus. Simulator menunjukkannya."]]],
    sources: { spline: sk("preprocessing", "Spline transformer"), pygam: { title: "pyGAM documentation", url: "https://pygam.readthedocs.io/en/latest/" } },
  }),
];
