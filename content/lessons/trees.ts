import { make, num, sk } from "./make";

const ensemble = sk("ensemble", "Ensembles");
const xgbTuning = { title: "XGBoost: notes on parameter tuning", url: "https://xgboost.readthedocs.io/en/stable/tutorials/param_tuning.html" };
const lgbTuning = { title: "LightGBM: parameters tuning", url: "https://lightgbm.readthedocs.io/en/stable/Parameters-Tuning.html" };
const caruana = { title: "Caruana et al. 2004: Ensemble selection from libraries of models", url: "https://www.cs.cornell.edu/~alexn/papers/shotgun.icml04.revised.rev2.pdf" };

export const treeLessons = [
  make({
    slug: "decision-tree", name: "Decision tree",
    headline: ["Twenty questions, asked by a computer", "Dua puluh pertanyaan, ditanyakan oleh komputer"],
    idea: [["A tree asks one yes or no question at a time, such as: is the income below 4,000? It picks the question that separates the answers best, then repeats inside each half.", "Pohon mengajukan satu pertanyaan ya atau tidak setiap kali, misalnya: apakah pendapatan di bawah 4.000? Ia memilih pertanyaan yang paling memisahkan jawabannya, lalu mengulang di tiap bagian."],
      ["Let it ask forever and it memorises every row. One tree is weak, but random forests and all the boosting libraries are built from trees, so this is the lesson the next ones stand on.", "Kalau dibiarkan bertanya terus, ia menghafal tiap baris. Satu pohon itu lemah, tapi random forest dan semua pustaka boosting dibangun dari pohon, jadi materi berikutnya berdiri di atas ini."]],
    roles: ["features", "rare"], verdict: ["Almost never submitted alone. Use one to look at the data, and many to win.", "Hampir tidak pernah dikirim sendirian. Pakai satu untuk melihat data, dan banyak untuk menang."],
    evidence: [["541", "Playground Season 3, 1st place: the author chose smooth curves over trees here, because trees can only approximate a smooth relationship in steps.", "Playground Season 3, juara 1: penulisnya memilih kurva halus daripada pohon, karena pohon hanya bisa meniru hubungan halus dengan tangga."]],
    use: [["You want to see quickly which columns and cut points matter", "Kamu ingin cepat melihat kolom dan titik potong yang penting"], ["You hunt for a leak: one perfect split gives it away", "Kamu mencari kebocoran: satu potongan sempurna membongkarnya"]],
    avoid: [["You want a good score from one model", "Kamu ingin skor bagus dari satu model"], ["Small changes in data must not change the model", "Perubahan kecil di data tidak boleh mengubah model"]],
    settings: [["max_depth", "3 to 6", "The number of questions in a row.", "Jumlah pertanyaan berturut-turut."], ["min_samples_leaf", "10 to 50", "Stops the tree from making a rule for a handful of rows.", "Mencegah pohon membuat aturan untuk segelintir baris."]],
    mistakes: [[["Reading the first split as the cause", "Membaca potongan pertama sebagai penyebab"], ["It is only the best separator in these rows. A near tie could have gone the other way.", "Itu hanya pemisah terbaik di baris ini. Kolom yang hampir seri bisa saja terpilih."]], [["Expecting it to predict beyond the data", "Mengharapkan prediksi di luar data"], ["A tree answers with averages it has seen. It never predicts above the largest one.", "Pohon menjawab dengan rata-rata yang pernah dilihat. Ia tidak pernah memprediksi di atas yang terbesar."]]],
    code: { title: ["Hunt for leaks with a shallow tree", "Cari kebocoran dengan pohon dangkal"], text: `import numpy as np
import pandas as pd
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier, export_text

rng = np.random.default_rng(0)
y = rng.integers(0, 2, 1000)
X = pd.DataFrame({"age": rng.normal(40, 10, 1000) + 3 * y,
                  "refund_code": np.where(y == 1, rng.poisson(4, 1000), 0)})  # filled in after the event

for column in X:
    auc = cross_val_score(DecisionTreeClassifier(max_depth=2), X[[column]], y, cv=5, scoring="roc_auc").mean()
    print(f"{column:12} AUC alone {auc:.3f}", "<- too good, check it" if auc > 0.95 else "")
print(export_text(DecisionTreeClassifier(max_depth=2).fit(X, y), feature_names=list(X)))
`, result: ["A single column that nearly solves the task is usually a gift from the future. Find out when it was filled in.", "Satu kolom yang hampir menyelesaikan tugas biasanya hadiah dari masa depan. Cari tahu kapan kolom itu diisi."] },
    result: { key: "tree", title: ["Four questions were enough", "Empat pertanyaan sudah cukup"],
      text: [`On made-up loan data the best tree was only 4 deep, with ${num("tree", "cv", 4)} AUC. At depth 20 it was perfect on its own rows, ${num("tree", "train", 20)}, and scored ${num("tree", "cv", 20)} on new ones.`, `Di data pinjaman buatan, pohon terbaik hanya sedalam 4, dengan AUC ${num("tree", "cv", 4)}. Pada kedalaman 20 ia sempurna di barisnya sendiri, ${num("tree", "train", 20)}, dan hanya ${num("tree", "cv", 20)} di baris baru.`],
      action: ["Compare the training and validation score of every model you train. The gap tells you which way to turn the settings.", "Bandingkan skor latih dan validasi tiap model. Jaraknya memberi tahu arah mengubah setelan."] },
    quiz: [[["A depth-1 tree on one column gives 0.99 AUC. What do you do first?", "Pohon kedalaman 1 di satu kolom memberi AUC 0,99. Apa langkah pertamamu?"], [["Celebrate and submit", "Merayakan dan mengirim"], ["Ask how and when that column was filled in", "Bertanya bagaimana dan kapan kolom itu diisi"], ["Make the tree deeper", "Memperdalam pohon"]], 1, ["A column that good often contains the answer, and it may be missing or different in the test set.", "Kolom sebagus itu sering berisi jawabannya, dan bisa kosong atau berbeda di test set."]],
      [["Do you need to scale columns for a tree?", "Perlukah scaling kolom untuk pohon?"], [["Yes, always", "Ya, selalu"], ["No, only the order of values matters", "Tidak, hanya urutan nilai yang berpengaruh"], ["Only for categories", "Hanya untuk kategori"]], 1, ["A cut at 50,000 or at 0.5 splits the rows the same way.", "Potongan di 50.000 atau di 0,5 membagi baris dengan cara yang sama."]]],
    sources: { tree: sk("tree", "Decision trees") },
  }),
  make({
    slug: "bagging", name: "Bagging",
    headline: ["Train the same model on many random samples, then average", "Latih model yang sama di banyak sampel acak, lalu rata-ratakan"],
    idea: [["Each copy sees a random draw of the rows, some twice and some never. Each one overfits in its own way, and the average cancels much of that out.", "Tiap salinan melihat undian acak dari baris, ada yang dua kali dan ada yang tidak sama sekali. Masing-masing overfit dengan caranya, dan rata-ratanya menghapus sebagian besar."],
      ["The word is used loosely in competitions. Averaging the same model over several seeds or folds is also called bagging, and it is one of the safest moves near a deadline.", "Kata ini dipakai longgar di kompetisi. Merata-ratakan model yang sama di beberapa seed atau fold juga disebut bagging, dan itu salah satu langkah paling aman menjelang tenggat."]],
    roles: ["ensemble"], verdict: ["As seed and fold averaging it is everywhere. The size of the gain varies a lot.", "Sebagai rata-rata seed dan fold, ia ada di mana-mana. Besar keuntungannya sangat bervariasi."],
    evidence: [["262", "Toxic Comment Classification, 1st place: six runs with different seeds were averaged, to calm the stack.", "Toxic Comment Classification, juara 1: enam run dengan seed berbeda dirata-ratakan untuk menenangkan stack."], ["245", "Porto Seguro, 1st place: 32 averaged versions of six models moved the score from .2965 to .2969, which the author calls hardly worth the effort.", "Porto Seguro, juara 1: 32 versi yang dirata-ratakan dari enam model menaikkan skor dari 0,2965 ke 0,2969, yang menurut penulisnya hampir tidak sepadan."]],
    use: [["Your score changes a lot between seeds", "Skormu banyak berubah antar seed"], ["You have finished tuning and have computer time left", "Tuning sudah selesai dan masih ada waktu komputer"]],
    avoid: [["You are still comparing ideas: it slows you down", "Kamu masih membandingkan ide: ini memperlambat"], ["The model is steady already, like ridge", "Modelnya sudah stabil, seperti ridge"]],
    settings: [["n_estimators", "5 to 20 seeds", "Most of the gain comes early. Stop when the average stops moving.", "Sebagian besar keuntungan datang di awal. Berhenti saat rata-ratanya tidak lagi bergerak."], ["max_samples", "0.6 to 1.0", "Smaller samples make the copies differ more.", "Sampel lebih kecil membuat salinannya lebih berbeda."]],
    mistakes: [[["Comparing a 10-seed average with a 1-seed model", "Membandingkan rata-rata 10 seed dengan model 1 seed"], ["Give both the same number of seeds, or the average gets credit for luck.", "Beri jumlah seed yang sama, atau rata-ratanya mendapat pujian karena keberuntungan."]], [["Bagging a model that underfits", "Bagging model yang underfit"], ["Averaging does not fix what every copy gets wrong.", "Rata-rata tidak memperbaiki kesalahan yang dibuat semua salinan."]]],
    code: { title: ["See when more seeds stop helping", "Lihat kapan tambahan seed berhenti membantu"], text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.datasets import make_classification
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

X, y = make_classification(3000, 20, n_informative=6, flip_y=0.15, random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, stratify=y, random_state=0)
runs = [LGBMClassifier(n_estimators=150, subsample=0.7, subsample_freq=1, colsample_bytree=0.5,
                       random_state=seed, verbose=-1).fit(Xa, ya).predict_proba(Xb)[:, 1] for seed in range(12)]
alone = [roc_auc_score(yb, p) for p in runs]
print("one seed: from", round(min(alone), 4), "to", round(max(alone), 4))
for n in (2, 4, 8, 12):
    print(n, "seeds averaged", round(roc_auc_score(yb, np.mean(runs[:n], axis=0)), 4))
`, result: ["The spread of single seeds is your yardstick. Any change smaller than that is not proof.", "Sebaran satu seed adalah penggarismu. Perubahan yang lebih kecil dari itu bukan bukti."] },
    result: { key: "bagging", title: ["The first trees do most of the work", "Pohon-pohon pertama mengerjakan sebagian besar"],
      text: [`On loan data one deep tree scored ${num("bagging", "bagging", 1)}, 25 bagged trees ${num("bagging", "bagging", 25)} and 200 trees ${num("bagging", "bagging", 200)}. A random forest, which also hides columns at each question, reached ${num("bagging", "random-forest", 200)}.`, `Di data pinjaman satu pohon dalam mendapat ${num("bagging", "bagging", 1)}, 25 pohon bagging ${num("bagging", "bagging", 25)}, dan 200 pohon ${num("bagging", "bagging", 200)}. Random forest, yang juga menyembunyikan kolom di tiap pertanyaan, mencapai ${num("bagging", "random-forest", 200)}.`],
      action: ["Average a few seeds of your final model, watch the gain shrink, and spend the rest of the time on a different model.", "Rata-ratakan beberapa seed model akhirmu, lihat keuntungannya mengecil, dan habiskan sisa waktu untuk model yang berbeda."] },
    quiz: [[["Which model gains most from bagging?", "Model mana yang paling diuntungkan bagging?"], [["A deep tree", "Pohon yang dalam"], ["Ridge with a large penalty", "Ridge dengan penalti besar"], ["A constant", "Konstanta"]], 0, ["Averaging helps models that change a lot when the rows change.", "Rata-rata membantu model yang banyak berubah saat barisnya berubah."]],
      [["Averaging 20 seeds gave +0.0002. Single seeds vary by 0.002. Did your new feature help?", "Rata-rata 20 seed memberi +0,0002. Satu seed bervariasi 0,002. Apakah fitur barumu membantu?"], [["Yes", "Ya"], ["That is the wrong comparison: test the feature with equal seeds", "Perbandingannya salah: uji fitur dengan jumlah seed yang sama"], ["No, delete it", "Tidak, hapus"]], 1, ["Compare with and without the feature, using the same seeds and folds.", "Bandingkan dengan dan tanpa fitur, memakai seed dan fold yang sama."]]],
    sources: { ensemble },
  }),
  make({
    slug: "random-forest", name: "Random forest",
    headline: ["Many trees that are not allowed to agree too easily", "Banyak pohon yang tidak boleh terlalu mudah setuju"],
    idea: [["It is bagging with a twist: at every question a tree may only look at a random handful of columns. That stops all trees from starting with the same strong column.", "Ini bagging dengan satu tambahan: di tiap pertanyaan, pohon hanya boleh melihat beberapa kolom acak. Itu mencegah semua pohon memulai dengan kolom kuat yang sama."],
      ["It is hard to break and gives a decent score with default settings, which makes it an honest check on your fancier models.", "Ia sulit rusak dan memberi skor layak dengan setelan bawaan, jadi cocok sebagai pembanding jujur untuk model yang lebih rumit."]],
    roles: ["ensemble", "baseline"], verdict: ["It won outright a decade ago. Today it is a member of ensembles more often than the main model.", "Satu dekade lalu ia menang sendirian. Sekarang lebih sering menjadi anggota ensemble daripada model utama."],
    evidence: [["154", "Facebook, Human or Robot, 1st place: a scikit-learn random forest on carefully built features about each bidder's timing.", "Facebook, Human or Robot, juara 1: random forest scikit-learn di atas fitur waktu penawar yang dibuat dengan teliti."], ["488", "GeoLifeCLEF 2022, 1st place: a random forest on environmental columns was the third model, next to neural networks.", "GeoLifeCLEF 2022, juara 1: random forest di kolom lingkungan adalah model ketiga, di samping jaringan saraf."]],
    use: [["You want a solid score with little tuning", "Kamu ingin skor kokoh dengan sedikit tuning"], ["Labels are noisy", "Labelnya berisik"], ["You need a member that is not boosted", "Kamu butuh anggota yang bukan boosting"]],
    avoid: [["You want the best single model on a table: boosting usually wins", "Kamu ingin model tunggal terbaik di tabel: boosting biasanya menang"], ["The model file must be small", "Berkas modelnya harus kecil"]],
    settings: [["min_samples_leaf", "3 to 20", "The most useful knob. Larger leaves calm noisy data.", "Setelan paling berguna. Daun lebih besar menenangkan data berisik."], ["max_features", "0.2 to 0.5", "Fewer columns per question means more varied trees.", "Lebih sedikit kolom per pertanyaan berarti pohon lebih beragam."], ["n_estimators", "300 or more", "More never overfits. It only costs time.", "Lebih banyak tidak membuat overfit. Hanya memakan waktu."]],
    mistakes: [[["Leaving max_features at its default for regression", "Membiarkan max_features bawaan untuk regresi"], ["In scikit-learn that means all columns, which is plain bagging. Try 0.3.", "Di scikit-learn itu berarti semua kolom, alias bagging biasa. Coba 0,3."]], [["Picking features by its built-in importance", "Memilih fitur dari importance bawaannya"], ["It favours columns with many distinct values. Use permutation importance on validation rows.", "Ia memihak kolom dengan banyak nilai unik. Pakai permutation importance di baris validasi."]]],
    code: { title: ["Honest feature importance", "Importance fitur yang jujur"], text: `import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

data = load_breast_cancer(as_frame=True)
X = data.data[["mean radius", "mean texture", "worst area", "worst smoothness"]].copy()
X["random_number"] = np.random.default_rng(0).normal(size=len(X))  # a useless column as a yardstick
Xa, Xb, ya, yb = train_test_split(X, data.target, stratify=data.target, random_state=0)

forest = RandomForestClassifier(300, min_samples_leaf=3, random_state=0, n_jobs=2).fit(Xa, ya)
result = permutation_importance(forest, Xb, yb, scoring="roc_auc", n_repeats=20, random_state=0)
for i in result.importances_mean.argsort()[::-1]:
    print(f"{X.columns[i]:18} {result.importances_mean[i]:.4f} ± {result.importances_std[i]:.4f}")
`, result: ["Anything that does no better than random_number is a candidate for removal.", "Apa pun yang tidak lebih baik dari random_number adalah calon untuk dibuang."] },
    result: { key: "random_forest", title: ["Bigger leaves, better score", "Daun lebih besar, skor lebih baik"],
      text: [`On loan data the default leaf size of 1 was the worst in every setting. With half the columns per question, going from 1 to 20 rows per leaf moved AUC from ${num("random_forest", "max_features=0.5", 1)} to ${num("random_forest", "max_features=0.5", 20)}. Showing every column at each question was never better than showing half.`, `Di data pinjaman, ukuran daun bawaan 1 adalah yang terburuk di semua setelan. Dengan separuh kolom per pertanyaan, dari 1 ke 20 baris per daun menaikkan AUC dari ${num("random_forest", "max_features=0.5", 1)} ke ${num("random_forest", "max_features=0.5", 20)}. Menunjukkan semua kolom di tiap pertanyaan tidak pernah lebih baik daripada separuhnya.`],
      action: ["Tune min_samples_leaf first and max_features second. Leave the depth free.", "Atur min_samples_leaf dulu, lalu max_features. Biarkan kedalamannya bebas."] },
    quiz: [[["You go from 300 to 3,000 trees. What is the risk?", "Kamu menaikkan dari 300 ke 3.000 pohon. Apa risikonya?"], [["Overfitting", "Overfit"], ["Only time and memory", "Hanya waktu dan memori"], ["Lower accuracy", "Akurasi turun"]], 1, ["Trees are averaged, not added on top of each other, so more of them only steadies the answer.", "Pohonnya dirata-ratakan, bukan ditumpuk, jadi tambahan hanya menstabilkan jawaban."]],
      [["Why hide columns from each question?", "Mengapa kolom disembunyikan di tiap pertanyaan?"], [["To save memory", "Untuk menghemat memori"], ["So the trees make different mistakes", "Agar pohon membuat kesalahan berbeda"], ["To handle missing values", "Untuk menangani nilai kosong"]], 1, ["An average of trees that agree on everything is no better than one tree.", "Rata-rata pohon yang selalu setuju tidak lebih baik dari satu pohon."]]],
    sources: { ensemble },
  }),
  make({
    slug: "extra-trees", name: "Extra trees",
    headline: ["A random forest that guesses its cut points", "Random forest yang menebak titik potongnya"],
    idea: [["A random forest searches for the best cut in each column. Extra trees draws one cut at random per column and keeps the best of those.", "Random forest mencari potongan terbaik di tiap kolom. Extra trees mengambil satu potongan acak per kolom dan menyimpan yang terbaik."],
      ["Each tree is worse, but they differ more, and the average has smoother borders. Skipping the search also makes it faster.", "Tiap pohonnya lebih buruk, tapi lebih beragam, dan rata-ratanya punya batas yang lebih halus. Tanpa pencarian, ia juga lebih cepat."]],
    roles: ["ensemble"], verdict: ["A cheap second opinion next to a random forest, sometimes used on the upper level of a stack.", "Pendapat kedua yang murah di samping random forest, kadang dipakai di tingkat atas stack."],
    evidence: [["202", "Grupo Bimbo demand forecast, 1st place: extra trees and a linear model combined the first-level models.", "Perkiraan permintaan Grupo Bimbo, juara 1: extra trees dan model linear menggabungkan model tingkat pertama."], ["633", "Child Mind Institute, 1st place: an extra trees regressor sat in the ensemble with LightGBM, XGBoost and CatBoost.", "Child Mind Institute, juara 1: extra trees regressor ada di ensemble bersama LightGBM, XGBoost, dan CatBoost."]],
    use: [["Signals are smooth, such as sensor readings", "Sinyalnya halus, misalnya bacaan sensor"], ["You want a new ensemble member in one line", "Kamu ingin anggota ensemble baru dalam satu baris"]],
    avoid: [["A few exact thresholds matter", "Beberapa batas yang persis sangat menentukan"], ["Most columns are rare one-hot flags", "Sebagian besar kolom adalah one-hot yang langka"]],
    settings: [["min_samples_leaf", "2 to 10", "It uses all rows for each tree, so this does the calming.", "Tiap pohon memakai semua baris, jadi setelan ini yang menenangkan."], ["max_features", "0.5 to 1.0", "Try higher values than in a random forest: the cuts are random already.", "Coba nilai lebih tinggi daripada random forest: potongannya sudah acak."]],
    mistakes: [[["Dropping it because it scores a little lower", "Membuangnya karena skornya sedikit lebih rendah"], ["Test it in the blend. Its value is in being different.", "Uji di dalam blend. Nilainya ada pada perbedaannya."]], [["Looking for its out-of-bag score", "Mencari skor out-of-bag-nya"], ["By default there is none, because every tree sees every row. Use folds.", "Secara bawaan tidak ada, karena tiap pohon melihat semua baris. Pakai fold."]]],
    code: { title: ["Compare the two forests, and their average", "Bandingkan dua hutan dan rata-ratanya"], text: `from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier
from sklearn.metrics import log_loss
from sklearn.model_selection import StratifiedKFold, cross_val_predict

X, y = load_breast_cancer(return_X_y=True)
folds = StratifiedKFold(5, shuffle=True, random_state=0)
p = {}
for name, Model in (("random forest", RandomForestClassifier), ("extra trees", ExtraTreesClassifier)):
    p[name] = cross_val_predict(Model(300, min_samples_leaf=2, random_state=0, n_jobs=2), X, y, cv=folds, method="predict_proba")[:, 1]
    print(name, round(log_loss(y, p[name]), 4))
print("average", round(log_loss(y, sum(p.values()) / 2), 4))
`, result: ["Keep both when the average is better than each one alone.", "Simpan keduanya kalau rata-ratanya lebih baik dari masing-masing."] },
    result: { key: "extra_trees", title: ["Slightly better here, and faster", "Sedikit lebih baik di sini, dan lebih cepat"],
      text: [`On breast cancer data extra trees scored ${num("extra_trees", "extra-trees", 0, 4)} AUC against ${num("extra_trees", "random-forest", 0, 4)}, and stayed ahead with 200 noise columns added, ${num("extra_trees", "extra-trees", 200, 4)} against ${num("extra_trees", "random-forest", 200, 4)}. It trained in less than half the time. On our loan data the random forest was better, so the order is not fixed.`, `Di data kanker payudara, extra trees mendapat AUC ${num("extra_trees", "extra-trees", 0, 4)} lawan ${num("extra_trees", "random-forest", 0, 4)}, dan tetap unggul dengan 200 kolom noise, ${num("extra_trees", "extra-trees", 200, 4)} lawan ${num("extra_trees", "random-forest", 200, 4)}. Waktu latihnya kurang dari setengah. Di data pinjaman kami random forest lebih baik, jadi urutannya tidak tetap.`],
      action: ["Always train both. It costs one more line.", "Selalu latih keduanya. Biayanya hanya satu baris lagi."] },
    quiz: [[["What does extra trees do differently?", "Apa yang dilakukan extra trees secara berbeda?"], [["It draws the cut points at random", "Mengambil titik potong secara acak"], ["It uses more memory", "Memakai lebih banyak memori"], ["It adds trees one after another", "Menambah pohon satu demi satu"]], 0, ["It still picks the best column among those random cuts.", "Ia tetap memilih kolom terbaik di antara potongan acak itu."]],
      [["Why can weaker trees give a better average?", "Mengapa pohon lebih lemah bisa memberi rata-rata lebih baik?"], [["Their mistakes overlap less", "Kesalahannya lebih jarang sama"], ["They are deeper", "Mereka lebih dalam"], ["They see more columns", "Mereka melihat lebih banyak kolom"]], 0, ["Averaging removes mistakes that are not shared.", "Rata-rata menghapus kesalahan yang tidak dibuat bersama."]]],
    sources: { ensemble },
  }),
  make({
    slug: "adaboost", name: "AdaBoost",
    headline: ["Each new tree studies the rows the last ones got wrong", "Tiap pohon baru mempelajari baris yang salah sebelumnya"],
    idea: [["It starts with a tiny tree. Rows that were wrong get more weight, the next tree focuses on them, and in the end the trees vote. Better trees get a louder voice.", "Ia mulai dengan pohon kecil. Baris yang salah mendapat bobot lebih, pohon berikutnya fokus ke sana, dan akhirnya semua pohon memilih. Pohon yang lebih baik suaranya lebih keras."],
      ["This was the first famous boosting method. Gradient boosting took over the idea and made it work for any metric you can differentiate.", "Ini metode boosting terkenal yang pertama. Gradient boosting mengambil idenya dan membuatnya bekerja untuk metrik apa pun yang bisa diturunkan."]],
    roles: ["rare"], verdict: ["History more than habit: one mention in 254 first-place posts, from 2015.", "Lebih ke sejarah daripada kebiasaan: satu penyebutan di 254 tulisan juara 1, dari 2015."],
    evidence: [["149", "Otto product classification, 1st place: AdaBoost over extra trees was one of three second-level models.", "Klasifikasi produk Otto, juara 1: AdaBoost di atas extra trees adalah satu dari tiga model tingkat dua."]],
    use: [["You want to understand boosting", "Kamu ingin memahami boosting"], ["You want one odd member for a big stack", "Kamu ingin satu anggota berbeda untuk stack besar"]],
    avoid: [["Labels contain mistakes: it chases them", "Labelnya mengandung kesalahan: ia akan mengejarnya"], ["You have LightGBM and one hour", "Kamu punya LightGBM dan waktu satu jam"]],
    settings: [["n_estimators", "50 to 500", "Tune it together with the learning rate.", "Atur bersama learning rate."], ["learning_rate", "0.1 to 1", "Lower values make each tree's vote smaller.", "Nilai lebih rendah mengecilkan suara tiap pohon."], ["estimator", "depth 1 to 3", "Keep the trees tiny.", "Jaga pohonnya tetap kecil."]],
    mistakes: [[["Using it on messy labels", "Memakainya di label yang berantakan"], ["Clean the labels first, or use a random forest.", "Bersihkan label dulu, atau pakai random forest."]], [["Reading its output as a probability", "Membaca keluarannya sebagai peluang"], ["The values crowd around the middle. Calibrate them or use the order.", "Nilainya berkumpul di tengah. Kalibrasi atau pakai urutannya."]]],
    code: { title: ["Watch the weights pick out the hard rows", "Lihat bobot memilih baris yang sulit"], text: `import numpy as np
from sklearn.datasets import make_moons
from sklearn.tree import DecisionTreeClassifier

X, y = make_moons(300, noise=0.25, random_state=0)
weight = np.full(len(y), 1 / len(y))
vote = np.zeros(len(y))
for round_number in range(1, 31):
    stump = DecisionTreeClassifier(max_depth=1).fit(X, y, sample_weight=weight)
    wrong = stump.predict(X) != y
    error = weight[wrong].sum()
    say = np.log((1 - error) / error)
    vote += say * np.where(stump.predict(X) == 1, 1, -1)
    weight *= np.exp(say * wrong)
    weight /= weight.sum()
    if round_number in (1, 5, 30):
        top = np.sort(weight)[-30:].sum()
        print(round_number, "accuracy", round(((vote > 0) == y).mean(), 3), " weight on the 30 hardest rows", round(top, 2))
`, result: ["By the last round a tenth of the rows holds a large share of the weight. If those rows are typing mistakes, so is your model.", "Di putaran terakhir, sepersepuluh baris memegang porsi besar bobot. Kalau baris itu salah ketik, modelmu ikut salah."] },
    result: { key: "adaboost", title: ["Wrong labels hurt it most", "Label salah paling merusaknya"],
      text: [`With clean labels AdaBoost was the best of three models at ${num("adaboost", "adaboost", 0)} AUC. We flipped 30% of the training labels. It fell to ${num("adaboost", "adaboost", 0.3)}, gradient boosting to ${num("adaboost", "gradient-boosting", 0.3)}, and the random forest only to ${num("adaboost", "random-forest", 0.3)}.`, `Dengan label bersih, AdaBoost terbaik dari tiga model dengan AUC ${num("adaboost", "adaboost", 0)}. Kami membalik 30% label latih. Ia turun ke ${num("adaboost", "adaboost", 0.3)}, gradient boosting ke ${num("adaboost", "gradient-boosting", 0.3)}, dan random forest hanya ke ${num("adaboost", "random-forest", 0.3)}.`],
      action: ["When you suspect bad labels, put a random forest next to your boosted models and look at the rows where they disagree.", "Kalau kamu curiga labelnya buruk, letakkan random forest di samping boosting dan periksa baris tempat keduanya berbeda."] },
    quiz: [[["What does AdaBoost change between rounds?", "Apa yang diubah AdaBoost antar putaran?"], [["The weight of each row", "Bobot tiap baris"], ["The columns", "Kolomnya"], ["The labels", "Labelnya"]], 0, ["Rows it got wrong count more in the next round.", "Baris yang salah dihitung lebih berat di putaran berikutnya."]],
      [["5% of labels are typing mistakes. Which model suffers most?", "5% label salah ketik. Model mana yang paling menderita?"], [["Random forest", "Random forest"], ["AdaBoost", "AdaBoost"], ["Both the same", "Sama saja"]], 1, ["It keeps raising the weight of rows that can never be right.", "Ia terus menaikkan bobot baris yang tidak akan pernah benar."]]],
    sources: { ensemble },
  }),
  make({
    slug: "gradient-boosting", name: "Gradient boosting",
    headline: ["Add small trees, each fixing what is still wrong", "Tambah pohon kecil, masing-masing memperbaiki sisa kesalahan"],
    idea: [["Start with the average. Measure what is still wrong for every row, train a small tree to predict that error, and add a fraction of it. Repeat hundreds of times.", "Mulai dari rata-rata. Ukur sisa kesalahan tiap baris, latih pohon kecil untuk memprediksi kesalahan itu, lalu tambahkan sebagian kecilnya. Ulangi ratusan kali."],
      ["That fraction is the learning rate. Small steps need more trees and usually end at a better place. Unlike a forest, more trees will overfit in the end, so you must know when to stop.", "Bagian kecil itu disebut learning rate. Langkah kecil butuh lebih banyak pohon dan biasanya berakhir lebih baik. Berbeda dari hutan, terlalu banyak pohon akhirnya overfit, jadi kamu harus tahu kapan berhenti."]],
    roles: ["main", "ensemble"], verdict: ["The backbone of winning tabular solutions, nearly always through XGBoost, LightGBM or CatBoost.", "Tulang punggung solusi tabular pemenang, hampir selalu lewat XGBoost, LightGBM, atau CatBoost."],
    evidence: [["623", "ISIC 2024 skin cancer, 1st place: several boosted tree models combined with image networks.", "Kanker kulit ISIC 2024, juara 1: beberapa model boosting digabung dengan jaringan gambar."], ["631", "Game-playing strength of MCTS, 1st place: CatBoost and LightGBM in one stack with a neural network.", "Game-playing strength of MCTS, juara 1: CatBoost dan LightGBM dalam satu stack dengan jaringan saraf."]],
    use: [["Your data is a table. Start here after the linear baseline", "Datamu berbentuk tabel. Mulai di sini setelah baseline linear"], ["Columns have mixed types, gaps and odd scales", "Kolomnya campuran, ada yang kosong, dan skalanya aneh"]],
    avoid: [["Input is raw text, images or sound", "Masukannya teks, gambar, atau suara mentah"], ["You must predict beyond the values seen in training", "Kamu harus memprediksi di luar nilai yang pernah dilihat"]],
    settings: [["learning_rate", "0.03 to 0.1", "Fix it while you explore. Lower it at the end.", "Tetapkan selama eksplorasi. Turunkan di akhir."], ["trees", "early stopping", "Let a validation fold say when to stop.", "Biarkan fold validasi menentukan kapan berhenti."], ["row and column sampling", "0.5 to 0.9", "Gives each tree less to see, which steadies the sum.", "Tiap pohon melihat lebih sedikit, dan jumlahnya jadi lebih stabil."]],
    mistakes: [[["Changing the learning rate but keeping the number of trees", "Mengubah learning rate tapi jumlah pohonnya tetap"], ["They work as a pair. Halve one and expect to double the other.", "Keduanya sepasang. Kalau satu dibagi dua, yang lain kira-kira dikali dua."]], [["Reporting the score of the fold used for early stopping as final", "Melaporkan skor fold yang dipakai early stopping sebagai hasil akhir"], ["It is a little too good. Use the average best round on fresh folds or a holdout.", "Skornya sedikit terlalu bagus. Pakai rata-rata putaran terbaik di fold baru atau holdout."]]],
    code: { title: ["Boosting from scratch in ten lines", "Boosting dari nol dalam sepuluh baris"], text: `import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor

X, y = make_friedman1(1200, n_features=8, noise=1.0, random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, random_state=0)
rate, train, valid = 0.1, np.full(len(ya), ya.mean()), np.full(len(yb), ya.mean())
for step in range(1, 401):
    tree = DecisionTreeRegressor(max_depth=3).fit(Xa, ya - train)  # learn what is still wrong
    train += rate * tree.predict(Xa)
    valid += rate * tree.predict(Xb)
    if step in (1, 10, 50, 100, 200, 400):
        rmse = lambda p, t: np.sqrt(np.mean((p - t) ** 2))
        print(f"{step:3} trees  train {rmse(train, ya):.2f}  validation {rmse(valid, yb):.2f}")
`, result: ["Training error keeps falling. Validation error flattens. The distance between them is what you watch.", "Kesalahan latih terus turun. Kesalahan validasi mendatar. Jarak di antaranya yang harus kamu perhatikan."] },
    result: { key: "gradient_boosting", title: ["Small steps, stopped in time", "Langkah kecil, berhenti tepat waktu"],
      text: [`On loan data a learning rate of 0.3 did best with only 10 trees, ${num("gradient_boosting", "learning_rate=0.3", 10)} AUC. At 0.02 the best was 100 trees with ${num("gradient_boosting", "learning_rate=0.02", 100)}. Left running to 1,600 trees, every setting got worse, down to ${num("gradient_boosting", "learning_rate=0.3", 1600)}.`, `Di data pinjaman, learning rate 0,3 terbaik dengan hanya 10 pohon, AUC ${num("gradient_boosting", "learning_rate=0.3", 10)}. Pada 0,02 yang terbaik 100 pohon dengan ${num("gradient_boosting", "learning_rate=0.02", 100)}. Dibiarkan sampai 1.600 pohon, semua setelan memburuk, sampai ${num("gradient_boosting", "learning_rate=0.3", 1600)}.`],
      action: ["Explore at 0.1. For the final models drop to 0.02 or 0.03 with early stopping.", "Eksplorasi di 0,1. Untuk model akhir turunkan ke 0,02 atau 0,03 dengan early stopping."] },
    quiz: [[["You cut the learning rate from 0.1 to 0.02. What else must change?", "Kamu menurunkan learning rate dari 0,1 ke 0,02. Apa lagi yang harus berubah?"], [["More trees", "Lebih banyak pohon"], ["Fewer trees", "Lebih sedikit pohon"], ["Nothing", "Tidak ada"]], 0, ["Each step is five times smaller, so expect to need about five times as many.", "Tiap langkah lima kali lebih kecil, jadi kira-kira butuh lima kali lebih banyak."]],
      [["How does it differ from a random forest?", "Apa bedanya dengan random forest?"], [["Trees are trained one after another, on the remaining error", "Pohon dilatih berurutan, pada sisa kesalahan"], ["It uses no trees", "Tidak memakai pohon"], ["It cannot overfit", "Tidak bisa overfit"]], 0, ["A forest averages independent trees. Boosting adds trees that depend on each other.", "Hutan merata-ratakan pohon yang terpisah. Boosting menjumlahkan pohon yang saling bergantung."]]],
    sources: { ensemble, xgbmodel: { title: "XGBoost: introduction to boosted trees", url: "https://xgboost.readthedocs.io/en/stable/tutorials/model.html" } },
  }),
  make({
    slug: "xgboost", name: "XGBoost",
    headline: ["Gradient boosting with brakes on every leaf", "Gradient boosting dengan rem di setiap daun"],
    idea: [["It boosts trees, and adds a price for each new leaf and for large leaf values. A split must earn more than it costs.", "Ia melakukan boosting pohon, dan memberi harga untuk tiap daun baru dan nilai daun yang besar. Sebuah potongan harus menghasilkan lebih dari biayanya."],
      ["By default trees grow level by level to a fixed depth, so max_depth is the main control of how many columns can act together.", "Secara bawaan pohon tumbuh tingkat demi tingkat sampai kedalaman tetap, jadi max_depth adalah kontrol utama berapa kolom yang bisa bekerja bersama."]],
    roles: ["main", "ensemble"], verdict: ["The most named model among our first-place posts, just ahead of LightGBM.", "Model yang paling banyak disebut di tulisan juara 1 kami, sedikit di atas LightGBM."],
    evidence: [["640", "Backpack price prediction, 1st place: over 300 XGBoost models in a month, used to test thousands of feature ideas.", "Prediksi harga tas, juara 1: lebih dari 300 model XGBoost dalam sebulan, untuk menguji ribuan ide fitur."], ["648", "March Machine Learning Mania 2025, 1st place: XGBoost beat LightGBM and CatBoost in the author's tests.", "March Machine Learning Mania 2025, juara 1: XGBoost mengalahkan LightGBM dan CatBoost di uji penulisnya."]],
    use: [["You test many features quickly on a GPU", "Kamu menguji banyak fitur dengan cepat di GPU"], ["You need a custom objective or a ranking task", "Kamu butuh objective sendiri atau tugas ranking"]],
    avoid: [["You have only a few hundred rows: try simpler models too", "Barismu hanya beberapa ratus: coba juga model sederhana"], ["You will train only one library. Compare with the other two first", "Kamu hanya akan melatih satu pustaka. Bandingkan dulu dengan dua lainnya"]],
    settings: [["max_depth", "3 to 8", "The default is 6. Go lower for small or noisy data.", "Bawaannya 6. Turunkan untuk data kecil atau berisik."], ["min_child_weight", "1 to 50", "The least evidence a leaf needs. Raise it against overfitting.", "Bukti minimum yang dibutuhkan sebuah daun. Naikkan untuk melawan overfit."], ["subsample, colsample_bytree", "0.5 to 0.9", "Random rows and columns for each tree.", "Baris dan kolom acak untuk tiap pohon."], ["enable_categorical", "True", "Uses pandas category columns directly.", "Memakai kolom kategori pandas secara langsung."]],
    mistakes: [[["Passing category codes that differ between train and test", "Memberi kode kategori yang berbeda antara train dan test"], ["Build the category list from both tables, then convert.", "Buat daftar kategori dari kedua tabel, lalu ubah."]], [["Tuning ten settings at once on one split", "Mengatur sepuluh setelan sekaligus di satu pembagian"], ["Depth first, then min_child_weight, then sampling. Use all folds.", "Kedalaman dulu, lalu min_child_weight, lalu sampling. Pakai semua fold."]]],
    code: { title: ["Early stopping on every fold", "Early stopping di tiap fold"], text: `import numpy as np
import xgboost as xgb
from sklearn.datasets import make_classification
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold

X, y = make_classification(4000, 20, n_informative=8, flip_y=0.1, random_state=0)
oof, rounds = np.zeros(len(y)), []
for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(X, y):
    model = xgb.XGBClassifier(n_estimators=3000, learning_rate=0.05, max_depth=4, subsample=0.8,
                              colsample_bytree=0.7, eval_metric="auc", early_stopping_rounds=100, n_jobs=2)
    model.fit(X[a], y[a], eval_set=[(X[b], y[b])], verbose=False)
    oof[b] = model.predict_proba(X[b])[:, 1]
    rounds.append(model.best_iteration + 1)
print("AUC", round(roc_auc_score(y, oof), 4), " best rounds", rounds)
print("trees for the final fit on all rows:", int(np.mean(rounds) * 1.1))
`, result: ["Many people add a little to the average, because the final fit sees more rows. Treat the 10% as a habit, not a law.", "Banyak orang menambah sedikit dari rata-ratanya, karena latihan akhir melihat lebih banyak baris. Anggap 10% itu kebiasaan, bukan hukum."] },
    result: { key: "xgboost", title: ["Shallower than the default", "Lebih dangkal dari bawaannya"],
      text: [`On 3,000 loan rows, depth 2 and 3 were best at ${num("xgboost", "cv", 3)} AUC. The default depth of 6 gave ${num("xgboost", "cv", 6)}, with a training score of ${num("xgboost", "train", 6)}. On larger data the best depth is often higher.`, `Di 3.000 baris pinjaman, kedalaman 2 dan 3 terbaik dengan AUC ${num("xgboost", "cv", 3)}. Kedalaman bawaan 6 memberi ${num("xgboost", "cv", 6)}, dengan skor latih ${num("xgboost", "train", 6)}. Di data lebih besar, kedalaman terbaik sering lebih tinggi.`],
      action: ["Try depths 2, 4, 6 and 8 before touching anything else.", "Coba kedalaman 2, 4, 6, dan 8 sebelum menyentuh yang lain."] },
    quiz: [[["Training AUC is 0.98 and validation is 0.77. Which change helps first?", "AUC latih 0,98 dan validasi 0,77. Perubahan mana yang membantu lebih dulu?"], [["Raise max_depth", "Naikkan max_depth"], ["Lower max_depth or raise min_child_weight", "Turunkan max_depth atau naikkan min_child_weight"], ["Train more trees", "Latih lebih banyak pohon"]], 1, ["A gap that wide means the trees are fitting individual rows.", "Jarak selebar itu berarti pohonnya menghafal baris satu per satu."]],
      [["What does max_depth 1 make impossible?", "Apa yang mustahil dengan max_depth 1?"], [["Two columns acting together", "Dua kolom bekerja bersama"], ["Missing values", "Nilai kosong"], ["Curved effects", "Pengaruh yang melengkung"]], 0, ["Each tree asks one question, so the model is a sum of single-column effects.", "Tiap pohon mengajukan satu pertanyaan, jadi modelnya jumlah dari pengaruh satu kolom."]]],
    sources: { xgbTuning, paper: { title: "Chen and Guestrin 2016: XGBoost", url: "https://arxiv.org/abs/1603.02754" } },
  }),
  make({
    slug: "lightgbm", name: "LightGBM",
    headline: ["Boosting that always splits the most useful leaf next", "Boosting yang selalu memotong daun paling berguna berikutnya"],
    idea: [["Instead of growing a whole level, LightGBM looks at all leaves and splits the one that lowers the loss most. It gets low error with fewer leaves, and overfits sooner on small data.", "Alih-alih menumbuhkan satu tingkat penuh, LightGBM melihat semua daun dan memotong yang paling menurunkan loss. Kesalahannya turun dengan lebih sedikit daun, dan lebih cepat overfit di data kecil."],
      ["It groups values into bins before training, which makes it fast on large tables.", "Ia mengelompokkan nilai ke dalam bin sebelum latihan, sehingga cepat di tabel besar."]],
    roles: ["main", "ensemble"], verdict: ["A standard main model for tables, and often the fastest way to test an idea on a CPU.", "Model utama standar untuk tabel, dan sering menjadi cara tercepat menguji ide di CPU."],
    evidence: [["250", "KKBox music recommendation, 1st place: the final answer was 0.6 times LightGBM plus 0.4 times neural networks.", "Rekomendasi musik KKBox, juara 1: jawaban akhirnya 0,6 kali LightGBM ditambah 0,4 kali jaringan saraf."], ["627", "Playground Season 4, 1st place: ten sets of tuned settings each for XGBoost, LightGBM and CatBoost, then averaged.", "Playground Season 4, juara 1: sepuluh set setelan untuk masing-masing XGBoost, LightGBM, dan CatBoost, lalu dirata-ratakan."]],
    use: [["Tables from thousands to many millions of rows", "Tabel dari ribuan sampai jutaan baris"], ["You run hundreds of quick experiments", "Kamu menjalankan ratusan eksperimen cepat"]],
    avoid: [["A few hundred rows with default settings", "Beberapa ratus baris dengan setelan bawaan"], ["Categories have thousands of rare values: compare with CatBoost", "Kategorinya punya ribuan nilai langka: bandingkan dengan CatBoost"]],
    settings: [["num_leaves", "8 to 63", "The main control. The default is 31. Keep it below 2 to the power of max_depth.", "Kontrol utama. Bawaannya 31. Jaga di bawah 2 pangkat max_depth."], ["min_data_in_leaf", "20 to 1000", "The best brake on overfitting. Bigger data wants bigger values.", "Rem terbaik untuk overfit. Data lebih besar butuh nilai lebih besar."], ["feature_fraction, bagging_fraction", "0.5 to 0.9", "Row sampling only works if bagging_freq is at least 1.", "Sampling baris hanya bekerja kalau bagging_freq minimal 1."]],
    mistakes: [[["Setting subsample without subsample_freq", "Mengatur subsample tanpa subsample_freq"], ["It is then ignored silently. Set subsample_freq=1.", "Setelan itu diam-diam diabaikan. Atur subsample_freq=1."]], [["Setting max_depth 8 and num_leaves 255", "Mengatur max_depth 8 dan num_leaves 255"], ["That is a full tree. The docs advise far fewer leaves than the depth allows.", "Itu pohon penuh. Dokumentasinya menyarankan daun jauh lebih sedikit dari batas kedalaman."]]],
    code: { title: ["Categories, folds and early stopping", "Kategori, fold, dan early stopping"], text: `import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold

rng = np.random.default_rng(0)
X = pd.DataFrame({"age": rng.normal(40, 12, 4000), "visits": rng.poisson(3, 4000), "city": rng.choice(list("ABCDEFGH"), 4000)})
y = (rng.random(4000) < 1 / (1 + np.exp(2 - 0.4 * X["visits"] * X["city"].isin(["A", "B"])))).astype(int)
X["city"] = X["city"].astype("category")  # used directly, no one-hot needed

oof = np.zeros(len(y))
for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(X, y):
    model = lgb.LGBMClassifier(n_estimators=2000, learning_rate=0.03, num_leaves=8, min_child_samples=40,
                               subsample=0.8, subsample_freq=1, verbose=-1, n_jobs=2)
    model.fit(X.iloc[a], y.iloc[a], eval_X=X.iloc[b], eval_y=y.iloc[b], eval_metric="auc",
              callbacks=[lgb.early_stopping(100, verbose=False)])
    oof[b] = model.predict_proba(X.iloc[b])[:, 1]
print("AUC", round(roc_auc_score(y, oof), 4))
`, result: ["Save oof to disk. You will need it for blending.", "Simpan oof ke disk. Kamu akan membutuhkannya untuk blending."] },
    result: { key: "lightgbm", title: ["Four leaves beat thirty-one", "Empat daun mengalahkan tiga puluh satu"],
      text: [`On 3,000 loan rows the best setting was 4 leaves, with ${num("lightgbm", "cv", 4)} AUC. The default of 31 gave ${num("lightgbm", "cv", 31)}, while its training score was ${num("lightgbm", "train", 31)}.`, `Di 3.000 baris pinjaman, setelan terbaik adalah 4 daun, dengan AUC ${num("lightgbm", "cv", 4)}. Bawaan 31 memberi ${num("lightgbm", "cv", 31)}, sedangkan skor latihnya ${num("lightgbm", "train", 31)}.`],
      action: ["On small data start with 4 to 8 leaves. Move up only when validation improves.", "Di data kecil mulai dari 4 sampai 8 daun. Naikkan hanya kalau validasi membaik."] },
    quiz: [[["You set subsample=0.7 and nothing changes. Why?", "Kamu mengatur subsample=0,7 dan tidak ada yang berubah. Mengapa?"], [["subsample_freq is still 0", "subsample_freq masih 0"], ["The data is too large", "Datanya terlalu besar"], ["You need a GPU", "Butuh GPU"]], 0, ["LightGBM only samples rows when the frequency is 1 or more.", "LightGBM hanya mengambil sampel baris kalau frekuensinya 1 atau lebih."]],
      [["How do leaf-wise trees differ from level-wise trees?", "Apa beda pohon leaf-wise dan level-wise?"], [["They can be deep on one side only", "Bisa dalam di satu sisi saja"], ["They are always smaller", "Selalu lebih kecil"], ["They ignore categories", "Mengabaikan kategori"]], 0, ["It follows the most useful leaf, wherever that is.", "Ia mengikuti daun paling berguna, di mana pun letaknya."]]],
    sources: { lgbTuning, features: { title: "LightGBM: features", url: "https://lightgbm.readthedocs.io/en/stable/Features.html" } },
  }),
  make({
    slug: "catboost", name: "CatBoost",
    headline: ["Boosting that reads categories without peeking at the answer", "Boosting yang membaca kategori tanpa mengintip jawaban"],
    idea: [["It turns a category into the average target of the rows that came before it in a random order. A row never sees its own answer, which avoids the usual leak of target encoding.", "Ia mengubah kategori menjadi rata-rata target dari baris sebelumnya dalam urutan acak. Sebuah baris tidak pernah melihat jawabannya sendiri, sehingga kebocoran target encoding yang biasa terhindar."],
      ["Its trees ask the same question across a whole level. That makes them simple, quick to predict with, and hard to overfit, so the default settings are strong.", "Pohonnya mengajukan pertanyaan yang sama di satu tingkat penuh. Itu membuatnya sederhana, cepat memprediksi, dan sulit overfit, jadi setelan bawaannya kuat."]],
    roles: ["main", "ensemble"], verdict: ["Named less often than XGBoost and LightGBM over all years, but 25 of its 31 mentions are from 2023 or later.", "Lebih jarang disebut daripada XGBoost dan LightGBM sepanjang tahun, tapi 25 dari 31 penyebutannya berasal dari 2023 atau sesudahnya."],
    evidence: [["666", "Make Data Count, 1st place: six blended CatBoost models decided which article links were real.", "Make Data Count, juara 1: enam model CatBoost yang dicampur menentukan tautan artikel mana yang benar."], ["631", "Game-playing strength of MCTS, 1st place: CatBoost was one of the members of the stack.", "Game-playing strength of MCTS, juara 1: CatBoost adalah satu anggota stack-nya."]],
    use: [["Many columns are categories, some with many values", "Banyak kolom berupa kategori, sebagian dengan banyak nilai"], ["You want a strong result before any tuning", "Kamu ingin hasil kuat sebelum tuning"]],
    avoid: [["You need hundreds of fast runs on a CPU", "Kamu butuh ratusan run cepat di CPU"], ["All columns are numbers and time is short: try LightGBM first", "Semua kolom angka dan waktunya sedikit: coba LightGBM dulu"]],
    settings: [["cat_features", "list them all", "Pass the raw text values. Do not encode them first.", "Berikan nilai teks aslinya. Jangan di-encode dulu."], ["depth", "4 to 8", "The docs suggest 4 to 10, and 6 to 10 for most tasks.", "Dokumentasinya menyarankan 4 sampai 10, dan 6 sampai 10 untuk sebagian besar tugas."], ["l2_leaf_reg", "3 to 30", "Raise it when training and validation drift apart.", "Naikkan saat skor latih dan validasi menjauh."]],
    mistakes: [[["Target encoding a column yourself, then passing it as well", "Melakukan target encoding sendiri lalu ikut memasukkannya"], ["If your version leaked, CatBoost will lean on it. Compute it inside the folds or leave it out.", "Kalau versimu bocor, CatBoost akan bersandar padanya. Hitung di dalam fold atau tinggalkan."]], [["Leaving empty cells in category columns", "Membiarkan sel kosong di kolom kategori"], ["Fill them with a word such as missing. That becomes its own category.", "Isi dengan kata seperti missing. Itu menjadi kategori sendiri."]]],
    code: { title: ["Raw categories in, no encoding", "Kategori mentah masuk, tanpa encoding"], text: `import numpy as np
import pandas as pd
from catboost import CatBoostClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold

rng = np.random.default_rng(0)
shops = rng.normal(0, 1, 60)
shop = rng.integers(0, 60, 4000)
X = pd.DataFrame({"shop": [f"S{s:02d}" for s in shop], "day": rng.choice(["weekday", "weekend"], 4000), "basket": rng.gamma(2, 20, 4000)})
y = (rng.random(4000) < 1 / (1 + np.exp(1 - shops[shop] - 0.01 * X["basket"]))).astype(int).to_numpy()
X.loc[rng.random(4000) < 0.05, "day"] = None

cats = ["shop", "day"]
X[cats] = X[cats].fillna("missing")
oof = np.zeros(len(y))
for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(X, y):
    model = CatBoostClassifier(iterations=1000, learning_rate=0.05, depth=4, cat_features=cats,
                               early_stopping_rounds=60, verbose=0, allow_writing_files=False, thread_count=2)
    model.fit(X.iloc[a], y[a], eval_set=(X.iloc[b], y[b]))
    oof[b] = model.predict_proba(X.iloc[b])[:, 1]
print("AUC", round(roc_auc_score(y, oof), 4))
`, result: ["Try the same folds with one-hot columns too. The winner depends on how many rows each category has.", "Coba juga fold yang sama dengan kolom one-hot. Pemenangnya bergantung pada jumlah baris tiap kategori."] },
    result: { key: "catboost", title: ["Its own encoding was good, not magic", "Encoding-nya bagus, tapi bukan sihir"],
      text: [`Our churn data has 45 cities and 3,000 rows. Feeding city codes as plain numbers scored ${num("catboost", "numbers")} AUC, worse than removing the city, ${num("catboost", "dropped")}. CatBoost's own encoding gave ${num("catboost", "native")}. Plain one-hot was slightly ahead at ${num("catboost", "onehot")}, by less than the repeats differ from each other.`, `Data churn kami punya 45 kota dan 3.000 baris. Memasukkan kode kota sebagai angka biasa memberi AUC ${num("catboost", "numbers")}, lebih buruk daripada membuang kotanya, ${num("catboost", "dropped")}. Encoding CatBoost sendiri memberi ${num("catboost", "native")}. One-hot biasa sedikit unggul di ${num("catboost", "onehot")}, lebih kecil dari beda antar pengulangan.`],
      action: ["Never pass category codes as numbers. Between the other two, let your folds decide.", "Jangan pernah memasukkan kode kategori sebagai angka. Di antara dua lainnya, biarkan fold-mu yang memutuskan."] },
    quiz: [[["Why does CatBoost put rows in a random order?", "Mengapa CatBoost mengurutkan baris secara acak?"], [["So each row's category average uses only earlier rows", "Agar rata-rata kategori tiap baris hanya memakai baris sebelumnya"], ["To train faster", "Agar latihan lebih cepat"], ["To balance the classes", "Untuk menyeimbangkan kelas"]], 0, ["A row that counts its own answer would leak it.", "Baris yang ikut menghitung jawabannya sendiri akan membocorkannya."]],
      [["City is stored as 1 to 45. What do you do?", "Kota disimpan sebagai 1 sampai 45. Apa yang kamu lakukan?"], [["Use it as a number", "Pakai sebagai angka"], ["Mark it as a category", "Tandai sebagai kategori"], ["Scale it", "Lakukan scaling"]], 1, ["City 40 is not twice city 20.", "Kota 40 bukan dua kali kota 20."]]],
    sources: { tuning: { title: "CatBoost: parameter tuning", url: "https://catboost.ai/docs/en/concepts/parameter-tuning" }, paper: { title: "Prokhorenkova et al. 2018: CatBoost, unbiased boosting with categorical features", url: "https://arxiv.org/abs/1706.09516" } },
  }),
  make({
    slug: "voting", name: "Voting",
    headline: ["Ask several models and go with the majority", "Tanya beberapa model dan ikuti yang terbanyak"],
    idea: [["Hard voting counts class labels. Soft voting averages probabilities, so a model that is sure counts more than one that is guessing.", "Hard voting menghitung label kelas. Soft voting merata-ratakan peluang, jadi model yang yakin dihitung lebih dari yang menebak."],
      ["Hard voting is for answers you cannot average: a class in a public file, or the final number a language model writes. Everywhere else, average.", "Hard voting untuk jawaban yang tidak bisa dirata-ratakan: kelas di file publik, atau angka akhir yang ditulis model bahasa. Selain itu, rata-ratakan."]],
    roles: ["ensemble"], verdict: ["Alive again thanks to language models: many samples, then a majority vote.", "Hidup lagi berkat model bahasa: banyak sampel, lalu suara terbanyak."],
    evidence: [["613", "AI Mathematical Olympiad, 1st place: the same problem was solved many times and the most common answer won.", "AI Mathematical Olympiad, juara 1: soal yang sama dikerjakan berkali-kali dan jawaban terbanyak dipakai."], ["604", "PII Data Detection, 1st place: ten models in seven groups, with weighted votes and a threshold tuned on out-of-fold predictions.", "PII Data Detection, juara 1: sepuluh model dalam tujuh kelompok, dengan suara berbobot dan batas yang diatur dari prediksi out-of-fold."]],
    use: [["Models output labels, spans or final answers", "Model mengeluarkan label, potongan teks, atau jawaban akhir"], ["The metric is accuracy or F1", "Metriknya akurasi atau F1"]],
    avoid: [["The metric reads order or probability, such as AUC or log loss", "Metriknya membaca urutan atau peluang, misalnya AUC atau log loss"], ["The models are copies of each other", "Modelnya salinan satu sama lain"]],
    settings: [["voting", '"soft"', "Use it whenever all models give sensible probabilities.", "Pakai selama semua model memberi peluang yang masuk akal."], ["weights", "tune on out-of-fold", "Give trusted models more say.", "Beri suara lebih pada model yang dipercaya."]],
    mistakes: [[["Voting with two models", "Memilih dengan dua model"], ["Ties are common. Use an odd number, or average.", "Seri akan sering terjadi. Pakai jumlah ganjil, atau rata-rata."]], [["Mixing public submissions by vote and trusting the public score", "Mencampur submission publik dengan voting dan percaya skor publik"], ["You cannot check it on your folds, so you are guessing about the private score.", "Kamu tidak bisa memeriksanya di fold-mu, jadi skor privatnya hanya tebakan."]]],
    code: { title: ["Vote over answers that cannot be averaged", "Memilih di antara jawaban yang tidak bisa dirata-ratakan"], text: `from collections import Counter

# five attempts at the same question; None means the attempt failed
attempts = {"q1": [42, 42, 17, 42, None], "q2": [7, 9, 7, 9, 9], "q3": [None, 3, 5, 8, 1]}

for question, answers in attempts.items():
    votes = Counter(a for a in answers if a is not None)
    answer, count = votes.most_common(1)[0]
    share = count / sum(votes.values())
    print(question, answer, f"{share:.0%} agree", "" if share > 0.5 else "<- weak, try more attempts")
`, result: ["The share that agrees is a free confidence score. Spend extra attempts where it is low.", "Porsi yang setuju adalah skor keyakinan gratis. Tambah percobaan di tempat yang rendah."] },
    result: { key: "voting", title: ["Never count votes for AUC", "Jangan menghitung suara untuk AUC"],
      text: [`Three loan models scored ${num("voting", "logistic")}, ${num("voting", "random-forest")} and ${num("voting", "catboost")} AUC. Averaging their probabilities gave ${num("voting", "soft")}, better than each. Counting votes gave ${num("voting", "hard")}, worse than each.`, `Tiga model pinjaman mendapat AUC ${num("voting", "logistic")}, ${num("voting", "random-forest")}, dan ${num("voting", "catboost")}. Merata-ratakan peluangnya memberi ${num("voting", "soft")}, lebih baik dari semuanya. Menghitung suara memberi ${num("voting", "hard")}, lebih buruk dari semuanya.`],
      action: ["Keep probabilities until the very last step. Turn them into labels only when the submission file asks for labels.", "Simpan peluang sampai langkah terakhir. Ubah ke label hanya kalau file submission memintanya."] },
    quiz: [[["Your metric is AUC. Which vote do you use?", "Metrikmu AUC. Voting mana yang dipakai?"], [["Hard", "Hard"], ["Soft", "Soft"], ["Neither can work", "Tidak keduanya"]], 1, ["Hard votes leave only a few distinct values, and AUC needs a fine order.", "Hard voting hanya menyisakan beberapa nilai berbeda, dan AUC butuh urutan yang halus."]],
      [["When is hard voting the right tool?", "Kapan hard voting menjadi alat yang tepat?"], [["The answers are labels or numbers that cannot be averaged", "Jawabannya label atau angka yang tidak bisa dirata-ratakan"], ["The models are well calibrated", "Modelnya terkalibrasi baik"], ["You have two models", "Kamu punya dua model"]], 0, ["Averaging the answers 42 and 17 gives 29.5, which nobody proposed.", "Rata-rata jawaban 42 dan 17 adalah 29,5, yang tidak pernah diusulkan siapa pun."]]],
    sources: { ensemble },
  }),
  make({
    slug: "blending", name: "Blending",
    headline: ["Mix two predictions and find the best recipe", "Campur dua prediksi dan cari takaran terbaik"],
    idea: [["A blend is a weighted average of predictions. It helps when the models are close in quality and wrong about different rows.", "Blend adalah rata-rata berbobot dari prediksi. Ia membantu saat kualitas modelnya berdekatan dan salah di baris yang berbeda."],
      ["So the best partner for your best model is often not your second best. It is the one that sees the data differently.", "Jadi pasangan terbaik untuk model terbaikmu sering bukan yang nomor dua, melainkan yang melihat data dengan cara berbeda."]],
    roles: ["ensemble"], verdict: ["The most common last step. In our notes on 115 winners, 76 combined models that differ.", "Langkah terakhir paling umum. Di catatan kami tentang 115 pemenang, 76 menggabungkan model yang berbeda."],
    evidence: [["250", "KKBox music recommendation, 1st place: 60% LightGBM and 40% neural networks.", "Rekomendasi musik KKBox, juara 1: 60% LightGBM dan 40% jaringan saraf."], ["666", "Make Data Count, 1st place: one part of the solution blended the predictions of six CatBoost models.", "Make Data Count, juara 1: satu bagian solusinya mencampur prediksi enam model CatBoost."]],
    use: [["You have at least two good models of different kinds", "Kamu punya minimal dua model bagus yang berbeda jenis"], ["You are in the last week", "Kamu di minggu terakhir"]],
    avoid: [["One model is far behind", "Satu model jauh tertinggal"], ["You have no out-of-fold predictions to test the weights on", "Kamu tidak punya prediksi out-of-fold untuk menguji bobot"]],
    settings: [["weights", "0, 0.1, ... 1", "A coarse grid is enough. The top of the curve is flat.", "Grid kasar sudah cukup. Puncak kurvanya datar."], ["rank or probability", "ranks for AUC", "Ranks put models with different scales on equal terms.", "Peringkat menyamakan model dengan skala berbeda."]],
    mistakes: [[["Setting weights with the public leaderboard", "Menentukan bobot dari leaderboard publik"], ["Use out-of-fold predictions. The public part is small and easy to fool.", "Pakai prediksi out-of-fold. Bagian publiknya kecil dan mudah menipu."]], [["Blending ten versions of the same LightGBM", "Mencampur sepuluh versi LightGBM yang sama"], ["Look at the correlation. Above about 0.99 there is little left to gain.", "Lihat korelasinya. Di atas sekitar 0,99 hampir tidak ada yang bisa didapat."]]],
    code: { title: ["Find the weight, and check the partner", "Cari bobot dan periksa pasangannya"], text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import SplineTransformer

X, y = make_classification(3000, 15, n_informative=6, flip_y=0.1, class_sep=0.7, random_state=1)
folds = StratifiedKFold(5, shuffle=True, random_state=0)
oof = lambda m: cross_val_predict(m, X, y, cv=folds, method="predict_proba")[:, 1]
trees = oof(LGBMClassifier(n_estimators=150, learning_rate=0.05, num_leaves=8, verbose=-1))
curves = oof(make_pipeline(SplineTransformer(6), LogisticRegression(C=0.1, max_iter=2000)))

print("correlation", round(np.corrcoef(trees, curves)[0, 1], 3))
for w in np.arange(0, 1.01, 0.2):
    print(f"{w:.1f} curves + {1 - w:.1f} trees  AUC {roc_auc_score(y, w * curves + (1 - w) * trees):.4f}")
`, result: ["If the best weight is at 0 or 1, the partner adds nothing. Look for a more different one.", "Kalau bobot terbaik di 0 atau 1, pasangannya tidak menambah apa pun. Cari yang lebih berbeda."] },
    result: { key: "blending", title: ["The weaker partner won", "Pasangan yang lebih lemah menang"],
      text: [`CatBoost alone scored ${num("blending", "logistic", 0, 4)} on loan data. Mixed with LightGBM, which it agrees with closely (correlation 0.94), the best blend was ${num("blending", "lightgbm", 0.1, 4)}. Mixed with logistic regression, the weakest of the three but less alike (0.83), it reached ${num("blending", "logistic", 0.4, 4)}.`, `CatBoost sendirian mendapat ${num("blending", "logistic", 0, 4)} di data pinjaman. Dicampur LightGBM, yang sangat sependapat (korelasi 0,94), blend terbaiknya ${num("blending", "lightgbm", 0.1, 4)}. Dicampur regresi logistik, yang terlemah dari ketiganya tapi lebih berbeda (0,83), hasilnya ${num("blending", "logistic", 0.4, 4)}.`],
      action: ["Spend your next hour on a different kind of model instead of a fourth boosted one.", "Habiskan satu jam berikutnya untuk jenis model berbeda, bukan boosting keempat."] },
    quiz: [[["Model A scores 0.80. B scores 0.79 and agrees with A almost fully. C scores 0.77 and often disagrees. Which do you blend first?", "Model A skornya 0,80. B 0,79 dan hampir selalu sependapat dengan A. C 0,77 dan sering berbeda. Mana yang dicampur dulu?"], [["B", "B"], ["C", "C"], ["Neither", "Tidak keduanya"]], 1, ["There is more to gain from C. Test both on your folds anyway.", "Potensi dari C lebih besar. Tetap uji keduanya di fold-mu."]],
      [["Weights 0.35, 0.40 and 0.45 score the same. Which do you pick?", "Bobot 0,35, 0,40, dan 0,45 skornya sama. Mana yang dipilih?"], [["Search more decimals", "Cari lebih banyak desimal"], ["Any of them, and move on", "Yang mana saja, lalu lanjut"], ["0, to be safe", "0, agar aman"]], 1, ["The top is flat. More decimals only fit the noise in your folds.", "Puncaknya datar. Tambahan desimal hanya mengikuti noise di fold-mu."]]],
    sources: { ensemble },
  }),
  make({
    slug: "hill-climbing", name: "Hill climbing",
    headline: ["Keep adding whichever model helps most right now", "Terus tambahkan model yang paling membantu saat ini"],
    idea: [["Start with the best model. Try adding each saved prediction to the average, keep the one that lifts the score most, and repeat. The same model may be picked again, which gives it more weight.", "Mulai dengan model terbaik. Coba tambahkan tiap prediksi tersimpan ke rata-rata, simpan yang paling menaikkan skor, dan ulangi. Model yang sama boleh terpilih lagi, sehingga bobotnya bertambah."],
      ["It optimises your real metric directly, needs nothing but out-of-fold files, and ignores models that do not help.", "Ia mengoptimalkan metrik aslimu secara langsung, hanya butuh file out-of-fold, dan mengabaikan model yang tidak membantu."]],
    roles: ["ensemble"], verdict: ["A favourite of recent Playground winners. 11 of the 12 mentions we found are from 2023 or later.", "Favorit pemenang Playground belakangan ini. 11 dari 12 penyebutan yang kami temukan berasal dari 2023 atau sesudahnya."],
    evidence: [["651", "Calorie prediction, 1st place: hundreds of models were offered to a hill climber, which kept a handful.", "Prediksi kalori, juara 1: ratusan model ditawarkan ke hill climbing, yang menyimpan segelintir."], ["676", "Playground Season 5, 1st place: several ensembles were built first, then hill climbing combined them.", "Playground Season 5, juara 1: beberapa ensemble dibuat dulu, lalu hill climbing menggabungkannya."]],
    use: [["You have saved ten or more out-of-fold files", "Kamu sudah menyimpan sepuluh atau lebih file out-of-fold"], ["The metric is awkward to train on directly", "Metriknya sulit dilatih secara langsung"]],
    avoid: [["You have few rows and many models: it will pick lucky ones", "Barismu sedikit dan modelnya banyak: ia akan memilih yang beruntung"], ["Folds differ between the files", "Fold-nya berbeda antar file"]],
    settings: [["steps", "stop at no gain", "Set the smallest gain that counts, such as 0.0001.", "Tentukan kenaikan terkecil yang dihitung, misalnya 0,0001."], ["negative weights", "off at first", "Some climbers allow them. They can gain a little and overfit more.", "Beberapa versi mengizinkannya. Bisa menambah sedikit dan lebih mudah overfit."]],
    mistakes: [[["Reporting the score it climbed on", "Melaporkan skor tempat ia mendaki"], ["That number is always too good. Climb on half the rows and read the score on the other half.", "Angka itu selalu terlalu bagus. Daki di separuh baris dan baca skor di separuh lainnya."]], [["Deleting weak models before climbing", "Menghapus model lemah sebelum mendaki"], ["Leave them in. A weak but different one may be picked.", "Biarkan saja. Yang lemah tapi berbeda mungkin terpilih."]]],
    code: { title: ["Hill climbing you can reuse", "Hill climbing yang bisa dipakai ulang"], text: `import numpy as np
from sklearn.metrics import roc_auc_score

def hill_climb(oofs, y, metric, min_gain=1e-4, max_steps=50):
    """oofs: {name: out-of-fold predictions}. Returns how often each model was picked."""
    total, picks, best = 0, [], -np.inf
    for step in range(1, max_steps + 1):
        scores = {name: metric(y, (total + p) / step) for name, p in oofs.items()}
        name = max(scores, key=scores.get)
        if scores[name] < best + min_gain:
            break
        best, total = scores[name], total + oofs[name]
        picks.append(name)
    return {n: picks.count(n) for n in dict.fromkeys(picks)}, best

rng = np.random.default_rng(0)
y = rng.integers(0, 2, 4000)
signal = y + rng.normal(0, 1.2, 4000)
oofs = {"strong": signal + rng.normal(0, 0.6, 4000), "twin": signal + rng.normal(0, 0.7, 4000),
        "different": y + rng.normal(0, 1.8, 4000), "useless": rng.normal(0, 1, 4000)}
half = rng.random(4000) < 0.5  # climb on one half, judge on the other
picks, seen = hill_climb({n: p[half] for n, p in oofs.items()}, y[half], roc_auc_score)
blend = sum(oofs[n][~half] * k for n, k in picks.items())
print(picks, " climbed on", round(seen, 4), " new rows", round(roc_auc_score(y[~half], blend), 4))
`, result: ["Convert predictions to ranks first when your models use different scales.", "Ubah prediksi ke peringkat dulu kalau modelmu memakai skala berbeda."] },
    result: { key: "hill_climbing", title: ["Four picks did nearly all of it", "Empat pilihan sudah hampir semuanya"],
      text: [`We offered 17 loan models. On the rows it climbed, the score rose from ${num("hill_climbing", "seen", 1, 4)} to ${num("hill_climbing", "seen", 15, 4)} over 15 steps. On rows it had not seen, it went from ${num("hill_climbing", "new", 1, 4)} to ${num("hill_climbing", "new", 4, 4)} in 4 steps and then stopped improving. Using all rows, its third pick was LDA, well behind the leaders alone, but different.`, `Kami menawarkan 17 model pinjaman. Di baris tempat ia mendaki, skor naik dari ${num("hill_climbing", "seen", 1, 4)} ke ${num("hill_climbing", "seen", 15, 4)} dalam 15 langkah. Di baris yang belum dilihat, naik dari ${num("hill_climbing", "new", 1, 4)} ke ${num("hill_climbing", "new", 4, 4)} dalam 4 langkah lalu berhenti membaik. Dengan semua baris, pilihan ketiganya LDA, yang sendirian jauh di belakang, tapi berbeda.`],
      action: ["Stop early. After a few picks the climbing score still rises, and the real one does not.", "Berhenti lebih awal. Setelah beberapa pilihan, skor pendakian masih naik, tapi skor nyatanya tidak."] },
    quiz: [[["A model was picked three times out of six. What is its weight?", "Satu model terpilih tiga dari enam kali. Berapa bobotnya?"], [["One third", "Sepertiga"], ["One half", "Setengah"], ["One sixth", "Seperenam"]], 1, ["Every pick adds one equal share to the average.", "Tiap pilihan menambah satu bagian yang sama ke rata-rata."]],
      [["Its score rose by 0.0004 on the climbing rows. How do you know it is real?", "Skornya naik 0,0004 di baris pendakian. Bagaimana memastikan itu nyata?"], [["Check rows it did not climb on", "Periksa baris yang tidak dipakai mendaki"], ["Add more steps", "Tambah langkah"], ["It always is", "Pasti nyata"]], 0, ["Choosing among many models always finds a little luck.", "Memilih di antara banyak model selalu menemukan sedikit keberuntungan."]]],
    sources: { caruana },
  }),
  make({
    slug: "stacking", name: "Stacking",
    headline: ["Train a small model on the answers of the others", "Latih model kecil di atas jawaban model lain"],
    idea: [["Save the out-of-fold predictions of every model as columns. Train a second model on those columns. It learns whom to trust, and by how much.", "Simpan prediksi out-of-fold tiap model sebagai kolom. Latih model kedua di atas kolom itu. Ia belajar siapa yang dipercaya, dan seberapa besar."],
      ["Everything depends on the word out-of-fold. If a model predicts rows it was trained on, it looks brilliant, and the second model trusts it for the wrong reason.", "Semuanya bergantung pada kata out-of-fold. Kalau model memprediksi baris yang dipakai melatihnya, ia terlihat hebat, dan model kedua mempercayainya karena alasan yang salah."]],
    roles: ["ensemble"], verdict: ["How big ensembles are finished, usually with something simple such as ridge or logistic regression on top.", "Cara ensemble besar diselesaikan, biasanya dengan model sederhana seperti ridge atau regresi logistik di atasnya."],
    evidence: [["721", "Playground Season 6, 1st place: 60 models with a logistic regression on top.", "Playground Season 6, juara 1: 60 model dengan regresi logistik di atasnya."], ["657", "Playground Season 5, 1st place: the first-level models fed both a neural network and an XGBoost on the second level.", "Playground Season 5, juara 1: model tingkat pertama menjadi masukan jaringan saraf dan XGBoost di tingkat kedua."]],
    use: [["You have many models and thousands of rows", "Kamu punya banyak model dan ribuan baris"], ["Models are strong in different regions of the data", "Model kuat di bagian data yang berbeda"]],
    avoid: [["You have three similar models: an average is as good", "Kamu punya tiga model serupa: rata-rata sama bagusnya"], ["Your fold files do not line up", "File fold-mu tidak sejajar"]],
    settings: [["top model", "ridge or logistic", "Keep it simple and well penalised. A boosted model on top overfits easily.", "Buat sederhana dan cukup berpenalti. Boosting di atas mudah overfit."], ["inputs", "logits", "For probabilities, use log(p / (1 - p)).", "Untuk peluang, pakai log(p / (1 - p))."], ["folds", "same for all", "One fixed list of folds for every model in the project.", "Satu daftar fold tetap untuk semua model di proyek."]],
    mistakes: [[["Training the top model on in-sample predictions", "Melatih model atas pada prediksi in-sample"], ["Use cross_val_predict, or save predictions inside your fold loop.", "Pakai cross_val_predict, atau simpan prediksi di dalam loop fold-mu."]], [["Never comparing with a plain average", "Tidak pernah membandingkan dengan rata-rata biasa"], ["The average has nothing to overfit. The stack must earn its place.", "Rata-rata tidak bisa overfit. Stack harus membuktikan dirinya."]]],
    code: { title: ["A stack that does not leak", "Stack yang tidak bocor"], text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.datasets import make_classification
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split

X, y = make_classification(4000, 20, n_informative=8, flip_y=0.1, class_sep=0.7, random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, stratify=y, random_state=0)
models = {"trees": LGBMClassifier(n_estimators=150, learning_rate=0.05, num_leaves=8, verbose=-1),
          "extra": ExtraTreesClassifier(200, min_samples_leaf=3, random_state=0, n_jobs=2),
          "linear": LogisticRegression(max_iter=2000)}
folds = StratifiedKFold(5, shuffle=True, random_state=0)
logit = lambda p: np.log(np.clip(p, 1e-4, 1 - 1e-4) / (1 - np.clip(p, 1e-4, 1 - 1e-4)))

oof = np.column_stack([cross_val_predict(m, Xa, ya, cv=folds, method="predict_proba")[:, 1] for m in models.values()])
new = np.column_stack([m.fit(Xa, ya).predict_proba(Xb)[:, 1] for m in models.values()])
top = LogisticRegression(C=0.1).fit(logit(oof), ya)

for name, p in zip(models, new.T):
    print(f"{name:8} {roc_auc_score(yb, p):.4f}")
print(f"average  {roc_auc_score(yb, new.mean(axis=1)):.4f}")
print(f"stack    {roc_auc_score(yb, top.predict_proba(logit(new))[:, 1]):.4f}   weights {top.coef_[0].round(2)}")
`, result: ["The base models are trained again on all training rows before they predict the test rows.", "Model dasarnya dilatih ulang di semua baris latih sebelum memprediksi baris uji."] },
    result: { key: "stacking", title: ["A leaked stack looks perfect and comes last", "Stack yang bocor terlihat sempurna dan berakhir terakhir"],
      text: [`We stacked three loan models twice. With leaked predictions the local score was 0.999, and on new rows ${num("stacking", "leaky")}, worse than the best single model at ${num("stacking", "best")}. Done properly it reached ${num("stacking", "stack")}. A plain average got ${num("stacking", "average")}, just as good.`, `Kami membuat stack dari tiga model pinjaman dua kali. Dengan prediksi bocor skor lokalnya 0,999, dan di baris baru ${num("stacking", "leaky")}, lebih buruk dari model tunggal terbaik ${num("stacking", "best")}. Dikerjakan dengan benar hasilnya ${num("stacking", "stack")}. Rata-rata biasa mendapat ${num("stacking", "average")}, sama bagusnya.`],
      action: ["If your stack jumps far above every member, look for a leak before you submit.", "Kalau stack-mu melompat jauh di atas semua anggotanya, cari kebocoran sebelum mengirim."] },
    quiz: [[["Your models score 0.77 and the stack 0.99 locally. What happened?", "Model-modelmu 0,77 dan stack-nya 0,99 secara lokal. Apa yang terjadi?"], [["The stack found hidden patterns", "Stack menemukan pola tersembunyi"], ["In-sample predictions leaked into it", "Prediksi in-sample bocor ke dalamnya"], ["You need more models", "Butuh lebih banyak model"]], 1, ["Combining models gives small gains. A jump like that is almost always a leak.", "Menggabungkan model memberi kenaikan kecil. Lompatan seperti itu hampir selalu kebocoran."]],
      [["Why put a simple model on top?", "Mengapa model sederhana di atas?"], [["The inputs are already predictions, so there is little left to learn", "Masukannya sudah berupa prediksi, jadi tinggal sedikit yang dipelajari"], ["It trains on the GPU", "Dilatih di GPU"], ["Kaggle requires it", "Kaggle mewajibkannya"]], 0, ["A flexible model on top mostly learns the noise in your folds.", "Model yang fleksibel di atas sebagian besar belajar noise di fold-mu."]]],
    sources: { ensemble },
  }),
];
