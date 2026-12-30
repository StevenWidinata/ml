import { make, num, sk } from "./make";

const checked = "2026-12-30";
const cv = sk("cross_validation", "Cross-validation");

export const validationLessons = [
  make({
    slug: "k-fold", name: "K-fold", checked,
    headline: ["Every row gets one turn as the exam", "Tiap baris mendapat satu giliran menjadi ujian"],
    idea: [["Cut the training rows into five parts. Train on four, predict the fifth, and rotate. After five rounds each row has one prediction from a model that never saw it.", "Potong baris latih menjadi lima bagian. Latih di empat, prediksi yang kelima, lalu bergiliran. Setelah lima putaran, tiap baris punya satu prediksi dari model yang belum pernah melihatnya."],
      ["Those out-of-fold predictions are worth more than the score. You need them to choose a threshold, to blend models and to read which rows go wrong.", "Prediksi out-of-fold itu lebih berharga dari skornya. Kamu membutuhkannya untuk memilih ambang, menggabungkan model, dan membaca baris mana yang salah."]],
    roles: ["main"], verdict: ["The habit behind almost every winning solution, as long as the rows are independent.", "Kebiasaan di balik hampir semua solusi juara, selama barisnya saling bebas."],
    evidence: [["721", "Playground S6E9 2026, 1st place: every model used one saved 5-fold file, so 60 models could be compared and stacked.", "Playground S6E9 2026, juara 1: semua model memakai satu file 5 fold yang disimpan, jadi 60 model bisa dibandingkan dan ditumpuk."], ["633", "Problematic Internet Use 2024, 1st place: repeated the folds 10 to 20 times, because single splits gave unstable results.", "Problematic Internet Use 2024, juara 1: mengulang fold 10 sampai 20 kali, karena satu pembagian memberi hasil yang tidak stabil."], ["520", "TPS November 2022, 1st place: 10 or 20 stratified folds for every model.", "TPS November 2022, juara 1: 10 atau 20 fold berstrata untuk tiap model."]],
    use: [["Test rows are drawn like the training rows", "Baris test diambil dengan cara yang sama seperti baris latih"], ["You compare models or settings", "Kamu membandingkan model atau setelan"]],
    avoid: [["Rows share a person, place or source: use group folds", "Baris berbagi orang, tempat, atau sumber: pakai group folds"], ["The test set lies in the future: use time splits", "Test set ada di masa depan: pakai time splits"]],
    settings: [["n_splits", "5", "10 trains on more rows and costs twice as much.", "10 melatih di lebih banyak baris dan dua kali lebih mahal."], ["StratifiedKFold", "for classes", "Gives each fold the same share of every class.", "Memberi tiap fold porsi kelas yang sama."], ["random_state", "one fixed number", "All models must see the same folds, or you compare luck.", "Semua model harus melihat fold yang sama, atau kamu membandingkan keberuntungan."]],
    mistakes: [[["Using different folds for each model", "Memakai fold berbeda untuk tiap model"], ["Save the fold number of every row in one file and always load it.", "Simpan nomor fold tiap baris di satu file dan selalu muat dari sana."]], [["Stopping each fold at its own best round", "Menghentikan tiap fold di putaran terbaiknya sendiri"], ["The score is then a little too good. Use the average best round for all folds.", "Skornya jadi sedikit terlalu bagus. Pakai rata-rata putaran terbaik untuk semua fold."]]],
    code: { title: ["Save the folds and the predictions", "Simpan fold dan prediksinya"], text: `import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold

data = pd.read_csv("train.csv")                                # the loan case
y = data.pop("defaulted")
X = data.drop(columns=["id", "collection_calls"]).astype({"job_type": "category"})

fold = np.zeros(len(X), int)
for k, (_, part) in enumerate(StratifiedKFold(5, shuffle=True, random_state=0).split(X, y)):
    fold[part] = k
pd.Series(fold, name="fold").to_csv("folds.csv", index=False)  # every later model loads this file

oof = np.zeros(len(X))
for k in range(5):
    model = LGBMClassifier(n_estimators=150, num_leaves=7, learning_rate=0.05, verbose=-1)
    model.fit(X[fold != k], y[fold != k])
    oof[fold == k] = model.predict_proba(X[fold == k])[:, 1]
    print("fold", k, round(roc_auc_score(y[fold == k], oof[fold == k]), 4))
print("all rows", round(roc_auc_score(y, oof), 4))
print("worst mistakes:", np.abs(y - oof).nlargest(5).index.tolist())
`, result: ["Look at the spread between the folds. A new idea that gains less than that needs more repeats before you believe it.", "Lihat sebaran antar fold. Ide baru dengan kenaikan lebih kecil dari itu butuh lebih banyak pengulangan sebelum dipercaya."] },
    result: { key: "k_fold", title: ["One split misleads you about twice as far", "Satu pembagian menyesatkanmu sekitar dua kali lebih jauh"],
      text: [`How far is the local score from the score on 7,000 other rows? With 400 training rows a single 20% holdout is off by ${num("k_fold", "one-split", 400)} on average, five folds by ${num("k_fold", "five-folds", 400)}. Repeating the five folds five times changed little (${num("k_fold", "five-by-five", 400)}): what remains is the luck of the 400 rows.`, `Seberapa jauh skor lokal dari skor di 7.000 baris lain? Dengan 400 baris latih, satu holdout 20% meleset rata-rata ${num("k_fold", "one-split", 400)}, lima fold ${num("k_fold", "five-folds", 400)}. Mengulang lima fold sebanyak lima kali hampir tidak mengubah (${num("k_fold", "five-by-five", 400)}): yang tersisa adalah keberuntungan 400 baris itu.`],
      action: ["Use five folds from the first day. Repeat them when you compare two close models, not to learn the true score.", "Pakai lima fold sejak hari pertama. Ulangi saat membandingkan dua model yang berdekatan, bukan untuk mengetahui skor sebenarnya."] },
    quiz: [[["What is an out-of-fold prediction?", "Apa itu prediksi out-of-fold?"], [["A prediction for the test file", "Prediksi untuk file test"], ["A prediction for a training row by a model that did not see it", "Prediksi untuk baris latih oleh model yang tidak melihatnya"], ["A prediction outside the normal range", "Prediksi di luar rentang normal"]], 1, ["That is why you can use it to tune thresholds and blends.", "Karena itu kamu bisa memakainya untuk mencari ambang dan bobot blend."]],
      [["Model A scored 0.801 on your folds and model B 0.803 on a friend's folds. Which is better?", "Model A mendapat 0,801 di fold-mu dan model B 0,803 di fold temanmu. Mana yang lebih baik?"], [["B", "B"], ["Unknown until both use the same folds", "Belum diketahui sampai keduanya memakai fold yang sama"], ["A", "A"]], 1, ["Different splits move the score by more than 0.002.", "Pembagian berbeda menggeser skor lebih dari 0,002."]]],
    sources: { cv },
  }),
  make({
    slug: "group-folds", name: "Group folds", checked,
    headline: ["If the test set has new people, your folds need new people", "Kalau test set berisi orang baru, fold-mu butuh orang baru"],
    idea: [["Forty recordings of one patient look alike. Spread them over random folds and the model recognises the patient, not the illness. It has seen them before.", "Empat puluh rekaman satu pasien terlihat mirip. Sebar ke fold acak dan model mengenali pasiennya, bukan penyakitnya. Ia sudah pernah melihatnya."],
      ["Put all rows of a patient into the same fold. The score drops, often a lot. That lower number is the one you will get on new patients.", "Taruh semua baris satu pasien di fold yang sama. Skornya turun, sering jauh. Angka yang lebih rendah itulah yang akan kamu dapat di pasien baru."]],
    roles: ["main"], verdict: ["Standard in medical, user and document competitions.", "Standar di kompetisi medis, pengguna, dan dokumen."],
    evidence: [["551", "Parkinson's Progression 2023, 1st place: left out one patient at a time, so the score did not depend on random numbers.", "Parkinson's Progression 2023, juara 1: menyisihkan satu pasien per kali, jadi skornya tidak bergantung pada angka acak."], ["632", "Eedi Misconceptions 2024, 1st place: grouping by question was too optimistic, by subject too pessimistic, and by construct just right.", "Eedi Misconceptions 2024, juara 1: mengelompokkan menurut soal terlalu optimis, menurut mata pelajaran terlalu pesimis, dan menurut konstruk pas."], ["535", "Mammography 2023, 1st place: stratified group folds by patient.", "Mammography 2023, juara 1: stratified group folds menurut pasien."]],
    use: [["Test ids of people, shops or documents never appear in train", "Id orang, toko, atau dokumen di test tidak pernah muncul di train"], ["Several rows come from one photo, text or recording", "Beberapa baris berasal dari satu foto, teks, atau rekaman"]],
    avoid: [["The same people appear in train and test: then random folds copy the task", "Orang yang sama muncul di train dan test: maka fold acak meniru tugasnya"], ["There are only two or three groups: hold out each one and read the scores one by one", "Hanya ada dua atau tiga kelompok: sisihkan satu per satu dan baca skornya masing-masing"]],
    settings: [["groups", "the thing that is new in test", "Person, site, document. Compare the id columns of train and test to find it.", "Orang, lokasi, dokumen. Bandingkan kolom id train dan test untuk menemukannya."], ["StratifiedGroupKFold", "for classes", "Whole groups, with class shares as equal as possible.", "Kelompok utuh, dengan porsi kelas semirip mungkin."], ["n_splits", "5, or one per group", "With few groups the folds differ a lot. Use more of them.", "Dengan sedikit kelompok, fold-nya sangat berbeda. Pakai lebih banyak."]],
    mistakes: [[["Forgetting the groups inside a tuning tool", "Lupa kelompoknya di dalam alat tuning"], ["Pass groups to the search as well. Early stopping needs a grouped split too.", "Berikan groups ke pencariannya juga. Early stopping pun butuh pembagian berkelompok."]], [["Leaving the patient code in the features", "Membiarkan kode pasien di fitur"], ["On new patients it means nothing. Use it for groups and group statistics only.", "Di pasien baru kodenya tidak berarti. Pakai hanya untuk kelompok dan statistik kelompok."]]],
    code: { title: ["Is the id new in the test file?", "Apakah id-nya baru di file test?"], text: `import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold, cross_val_score

rng = np.random.default_rng(0)
def patients(first, count, rows=30):
    who = np.repeat(np.arange(first, first + count), rows)
    body = rng.normal(size=(count, 4)).repeat(rows, 0) + rng.normal(0, 0.1, (count * rows, 4))   # nearly the same in each row
    pulse = rng.normal(size=count * rows)
    level = rng.normal(0, 1.5, count).repeat(rows)                # this patient is ill more or less often
    y = rng.random(count * rows) < 1 / (1 + np.exp(-(pulse + level)))
    return pd.DataFrame(body, columns=list("abcd")).assign(pulse=pulse, patient=who), y.astype(int)

(X, y), (T, yt) = patients(0, 100), patients(1000, 200)
print("test patients seen in train:", T.patient.isin(X.patient).mean())

f = list("abcd") + ["pulse"]
model = LGBMClassifier(n_estimators=150, verbose=-1)
print("random folds  ", round(cross_val_score(model, X[f], y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc").mean(), 3))
print("whole patients", round(cross_val_score(model, X[f], y, groups=X.patient, cv=StratifiedGroupKFold(5, shuffle=True, random_state=0), scoring="roc_auc").mean(), 3))
print("new patients  ", round(roc_auc_score(yt, model.fit(X[f], y).predict_proba(T[f])[:, 1]), 3))
`, result: ["The first line decides everything. At 0.0, random folds answer a question nobody asked.", "Baris pertama menentukan segalanya. Pada 0,0, fold acak menjawab pertanyaan yang tidak ditanyakan siapa pun."] },
    result: { key: "group_folds", title: ["Random folds choose the wrong model", "Fold acak memilih model yang salah"],
      text: [`Tremor recordings, log loss, lower is better. Random folds rate LightGBM far ahead at ${num("group_folds", "lightgbm|random-folds")}, against ${num("group_folds", "logistic|random-folds")} for logistic regression. On new patients LightGBM is last with ${num("group_folds", "lightgbm|new-patients")} and logistic regression gets ${num("group_folds", "logistic|new-patients")}. Folds of whole patients put them in the right order.`, `Rekaman tremor, log loss, makin rendah makin baik. Fold acak menilai LightGBM jauh di depan dengan ${num("group_folds", "lightgbm|random-folds")}, melawan ${num("group_folds", "logistic|random-folds")} untuk regresi logistik. Di pasien baru LightGBM terakhir dengan ${num("group_folds", "lightgbm|new-patients")} dan regresi logistik mendapat ${num("group_folds", "logistic|new-patients")}. Fold berisi pasien utuh menaruhnya di urutan yang benar.`],
      action: ["For every id column, compute the share of test values that occur in train. Near zero means: group by it.", "Untuk tiap kolom id, hitung porsi nilai test yang muncul di train. Mendekati nol berarti: kelompokkan menurut kolom itu."] },
    quiz: [[["Photos of 300 plants, ten per plant. The test set shows other plants. How do you split?", "Foto 300 tanaman, sepuluh per tanaman. Test set menampilkan tanaman lain. Bagaimana membaginya?"], [["Random photos", "Foto acak"], ["All photos of a plant in one fold", "Semua foto satu tanaman di satu fold"], ["By the size of the file", "Menurut ukuran file"]], 1, ["Otherwise the model recognises the pot and the background.", "Kalau tidak, model mengenali pot dan latarnya."]],
      [["Group folds give 0.71, random folds 0.93, the leaderboard 0.72. Which score do you use to choose models?", "Group folds memberi 0,71, fold acak 0,93, leaderboard 0,72. Skor mana yang dipakai untuk memilih model?"], [["Random folds, they are higher", "Fold acak, lebih tinggi"], ["Group folds", "Group folds"], ["The average", "Rata-ratanya"]], 1, ["They agree with the exam that counts.", "Skornya cocok dengan ujian yang dihitung."]]],
    sources: { cv, group: { title: "scikit-learn: StratifiedGroupKFold", url: "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedGroupKFold.html" } },
  }),
  make({
    slug: "time-splits", name: "Time splits", checked,
    headline: ["Train on the past, test on what came after", "Latih di masa lalu, uji di yang datang setelahnya"],
    idea: [["If you hide a random Tuesday, the model can copy Monday and Wednesday. In the competition it has to predict a month for which there are no neighbours.", "Kalau kamu menyembunyikan hari Selasa acak, model bisa menyalin Senin dan Rabu. Di kompetisi ia harus memprediksi satu bulan tanpa tetangga."],
      ["So copy the exam. If the test set is the next 28 days, hide 28 days at the end of your data, then the 28 before those, and so on. Leave a gap if the real task has one.", "Jadi tiru ujiannya. Kalau test set adalah 28 hari berikutnya, sembunyikan 28 hari di akhir datamu, lalu 28 hari sebelumnya, dan seterusnya. Beri jarak kalau tugas aslinya juga punya."]],
    roles: ["main"], verdict: ["Required whenever the test set is later than the training set.", "Wajib setiap kali test set lebih baru dari data latih."],
    evidence: [["390", "M5 Accuracy 2020, 1st place: three folds of 28 days each, shaped exactly like the hidden month.", "M5 Accuracy 2020, juara 1: tiga fold masing-masing 28 hari, berbentuk persis seperti bulan tersembunyi."], ["598", "Trading at the Close 2024, 1st place: trained on 400 days, held out the last 81 and found that this score agreed with the leaderboard.", "Trading at the Close 2024, juara 1: melatih di 400 hari, menyisihkan 81 hari terakhir, dan skor itu cocok dengan leaderboard."], ["451", "Jane Street 2021, 1st place: five time folds with a gap of 31 days between training and validation.", "Jane Street 2021, juara 1: lima fold waktu dengan jarak 31 hari antara data latih dan validasi."]],
    use: [["The test dates are later than all training dates", "Tanggal test lebih baru dari semua tanggal latih"], ["Your columns use past values, such as lags", "Kolommu memakai nilai lampau, misalnya lag"]],
    avoid: [["Train and test cover the same days: check before you assume", "Train dan test mencakup hari yang sama: periksa dulu"], ["There is only one short period: one holdout at the end is all you can do", "Hanya ada satu periode pendek: satu holdout di akhir adalah batasnya"]],
    settings: [["test_size", "as long as the hidden period", "A forecast for day 28 is harder than for day 1.", "Ramalan untuk hari ke-28 lebih sulit dari hari ke-1."], ["gap", "as in the real task", "If data arrives a week late, leave a week out.", "Kalau datanya datang terlambat seminggu, kosongkan seminggu."], ["n_splits", "3", "More folds reach further back, where the world was different.", "Fold lebih banyak menjangkau lebih jauh ke belakang, saat dunianya berbeda."]],
    mistakes: [[["Computing lags over the hidden days", "Menghitung lag melewati hari tersembunyi"], ["In the test month yesterday is unknown. Use only lags as long as the horizon, or predict day by day.", "Di bulan test, kemarin tidak diketahui. Pakai hanya lag sepanjang horizon, atau ramal hari demi hari."]], [["Sending the model trained on the oldest fold", "Mengirim model yang dilatih di fold tertua"], ["Retrain on everything up to the last known day.", "Latih ulang di semua data sampai hari terakhir yang diketahui."]]],
    code: { title: ["Folds with the shape of the exam", "Fold berbentuk ujiannya"], text: `import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor
from sklearn.model_selection import KFold

rng = np.random.default_rng(3)
day = np.arange(500)
level = np.cumsum(rng.normal(0, 1.5, 500))                     # the level wanders, as sales do
data = pd.DataFrame({"day": day, "weekday": day % 7, "sales": 100 + level + 10 * (day % 7 >= 5) + rng.normal(0, 3, 500)})
old, hidden = data[:472], data[472:]                           # the competition hides the last 28 days
f = ["day", "weekday"]
miss = lambda a, b: np.abs(LGBMRegressor(n_estimators=150, min_child_samples=5, verbose=-1).fit(a[f], a.sales).predict(b[f]) - b.sales).mean()

print("random folds  ", round(np.mean([miss(old.iloc[a], old.iloc[b]) for a, b in KFold(5, shuffle=True, random_state=0).split(old)]), 2))
past = [miss(old[old.day < end - 28], old[(old.day >= end - 28) & (old.day < end)]) for end in (416, 444, 472)]
print("past months   ", np.round(past, 2), "mean", round(np.mean(past), 2))
print("hidden month  ", round(miss(old, hidden), 2))
`, result: ["Single months differ a lot from each other. Look at their mean and at the worst one.", "Tiap bulan sangat berbeda. Lihat rata-ratanya dan yang terburuk."] },
    result: { key: "time_splits", title: ["The faster the world moves, the more random folds lie", "Makin cepat dunia berubah, makin besar kebohongan fold acak"],
      text: [`Twelve made-up shops whose level wanders by a set amount per day. When it stands still, random folds are fine: ${num("time_splits", "random-folds", 0)} promised, ${num("time_splits", "hidden-month", 0)} real. At 4% per day they promise ${num("time_splits", "random-folds", 4)} and the hidden month gives ${num("time_splits", "hidden-month", 4)}. Three past months say ${num("time_splits", "past-exams", 4)}.`, `Dua belas toko buatan yang levelnya bergeser sekian persen per hari. Saat diam, fold acak baik-baik saja: janji ${num("time_splits", "random-folds", 0)}, kenyataan ${num("time_splits", "hidden-month", 0)}. Pada 4% per hari janjinya ${num("time_splits", "random-folds", 4)} dan bulan tersembunyi memberi ${num("time_splits", "hidden-month", 4)}. Tiga bulan lampau mengatakan ${num("time_splits", "past-exams", 4)}.`],
      action: ["Write down the last training day, the first test day and the last test day. Build your folds with the same distances.", "Tulis hari latih terakhir, hari test pertama, dan hari test terakhir. Buat fold dengan jarak yang sama."] },
    quiz: [[["The test set is weeks 101 to 104. Which fold copies it best?", "Test set adalah minggu 101 sampai 104. Fold mana yang paling menirunya?"], [["Train to week 96, test on 97 to 100", "Latih sampai minggu 96, uji di 97 sampai 100"], ["Random weeks", "Minggu acak"], ["Train on 50 to 100, test on 1 to 4", "Latih di 50 sampai 100, uji di 1 sampai 4"]], 0, ["Same length, same direction, no gap.", "Panjang sama, arah sama, tanpa jarak."]],
      [["Random folds say 0.16, time folds 0.24. A teammate wants to report 0.16.", "Fold acak berkata 0,16, fold waktu 0,24. Rekanmu ingin melaporkan 0,16."], [["Fine, it is also a valid split", "Boleh, itu juga pembagian yang sah"], ["No, choose and report by the time folds", "Tidak, pilih dan laporkan menurut fold waktu"], ["Take the average", "Ambil rata-ratanya"]], 1, ["Choosing by 0.16 favours models that copy neighbours.", "Memilih menurut 0,16 menguntungkan model yang menyalin tetangga."]]],
    sources: { cv: { title: "scikit-learn: Cross validation of time series data", url: "https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-of-time-series-data" } },
  }),
  make({
    slug: "nested-validation", name: "Nested validation", checked,
    headline: ["The best of 100 tries is partly luck. Measure how much", "Yang terbaik dari 100 percobaan sebagian adalah keberuntungan. Ukur seberapa besar"],
    idea: [["Try many settings on the same folds and keep the winner. Its score is the highest partly because the folds happened to suit it. The more you try, the larger that part.", "Coba banyak setelan di fold yang sama dan simpan pemenangnya. Skornya tertinggi sebagian karena fold-nya kebetulan cocok. Makin banyak mencoba, makin besar bagian itu."],
      ["Nested validation puts the whole search inside each fold. An inner set of folds picks the setting, the outer fold only grades the pick. Nobody chooses with the exam in hand.", "Nested validation menaruh seluruh pencarian di dalam tiap fold. Fold bagian dalam memilih setelan, fold luar hanya menilai pilihannya. Tidak ada yang memilih sambil memegang soal ujian."]],
    roles: ["rare"], verdict: ["Rare in full, because it is expensive. The idea behind it, never grade with the data that chose, is everywhere.", "Jarang dipakai penuh, karena mahal. Idenya, jangan menilai dengan data yang memilih, ada di mana-mana."],
    evidence: [["592", "Writing Quality 2024, 1st place: nested validation with six bags of five folds for the final submission.", "Writing Quality 2024, juara 1: nested validation dengan enam bag berisi lima fold untuk submission akhir."], ["360", "Data Science Bowl 2019, 1st place: used a slower nested check only when the ordinary group folds could not decide.", "Data Science Bowl 2019, juara 1: memakai pemeriksaan bersarang yang lebih lambat hanya saat group folds biasa tidak bisa memutuskan."]],
    use: [["You have few rows and many settings", "Kamu punya sedikit baris dan banyak setelan"], ["Someone needs an honest number, such as a paper or a client", "Seseorang butuh angka jujur, misalnya untuk makalah atau klien"]],
    avoid: [["You only need to choose, not to report: ordinary folds rank settings well enough", "Kamu hanya perlu memilih, bukan melaporkan: fold biasa cukup untuk mengurutkan setelan"], ["One training run takes hours", "Satu kali latihan memakan berjam-jam"]],
    settings: [["outer folds", "5", "They grade. Never look inside them.", "Mereka menilai. Jangan pernah mengintip isinya."], ["inner folds", "3", "They choose. Fewer folds keep the cost down.", "Mereka memilih. Fold lebih sedikit menekan biaya."], ["cost", "outer × inner × settings", "5 × 3 × 30 is already 450 trainings.", "5 × 3 × 30 sudah 450 kali latihan."]],
    mistakes: [[["Reporting best_score_ as the expected result", "Melaporkan best_score_ sebagai hasil yang diharapkan"], ["It is the maximum of many noisy numbers. Expect less.", "Itu nilai maksimum dari banyak angka berisik. Harapkan lebih rendah."]], [["Averaging the winning settings of the outer folds", "Merata-ratakan setelan pemenang tiap fold luar"], ["The outer folds grade the search, not a setting. Run the search once more on all rows for the final model.", "Fold luar menilai pencariannya, bukan setelannya. Jalankan pencarian sekali lagi di semua baris untuk model akhir."]]],
    code: { title: ["Best score against nested score", "Skor terbaik melawan skor bersarang"], text: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold, cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(6000, 20, n_informative=4, flip_y=0.3, random_state=0)
space = {"max_depth": range(1, 12), "min_samples_leaf": range(1, 30), "max_features": np.linspace(0.1, 1, 10), "random_state": range(1000)}
found, honest, real = [], [], []
for s in range(10):                                            # ten small competitions of 150 rows
    i = np.random.default_rng(s).permutation(6000)
    A, a, B, b = X[i[:150]], y[i[:150]], X[i[150:]], y[i[150:]]
    search = RandomizedSearchCV(DecisionTreeClassifier(), space, n_iter=40, cv=StratifiedKFold(5, shuffle=True, random_state=s), scoring="roc_auc", random_state=s)
    honest.append(cross_val_score(search, A, a, cv=StratifiedKFold(5, shuffle=True, random_state=s + 50), scoring="roc_auc").mean())
    search.fit(A, a)
    found.append(search.best_score_)
    real.append(roc_auc_score(b, search.predict_proba(B)[:, 1]))
print("best score of the search", round(np.mean(found), 3))
print("nested score            ", round(np.mean(honest), 3))
print("5,850 new rows          ", round(np.mean(real), 3))
`, result: ["The gap between the first and the last line is the price of choosing.", "Selisih baris pertama dan terakhir adalah harga dari memilih."] },
    result: { key: "nested", title: ["30 tries add luck and no skill", "30 percobaan menambah keberuntungan, bukan kemampuan"],
      text: [`150 loans, random forests with random settings. The best local score climbs from ${num("nested", "best-score", 1)} after one try to ${num("nested", "best-score", 30)} after 30. On 2,000 other loans the chosen model stays at ${num("nested", "new", 30)}. The nested score stays level too, at ${num("nested", "nested-score", 30)}. It sits lower because each of its models has seen only 120 loans.`, `150 pinjaman, hutan acak dengan setelan acak. Skor lokal terbaik naik dari ${num("nested", "best-score", 1)} setelah satu percobaan ke ${num("nested", "best-score", 30)} setelah 30. Di 2.000 pinjaman lain, model pilihannya tetap di ${num("nested", "new", 30)}. Skor bersarang juga tetap datar, di ${num("nested", "nested-score", 30)}. Angkanya lebih rendah karena tiap modelnya hanya melihat 120 pinjaman.`],
      action: ["Write down how many settings you tried next to every best score. With few rows, try fewer and average more.", "Tulis berapa setelan yang dicoba di samping tiap skor terbaik. Dengan sedikit baris, coba lebih sedikit dan rata-ratakan lebih banyak."] },
    quiz: [[["You tried 200 settings. The best has 0.742 on your folds. What do you expect on new rows?", "Kamu mencoba 200 setelan. Yang terbaik 0,742 di fold-mu. Apa yang kamu harapkan di baris baru?"], [["0.742", "0,742"], ["A bit less", "Sedikit lebih rendah"], ["A bit more", "Sedikit lebih tinggi"]], 1, ["You picked the maximum, so some of it is luck.", "Kamu mengambil nilai maksimum, jadi sebagian adalah keberuntungan."]],
      [["What do the outer folds tell you?", "Apa yang diberitahukan fold luar?"], [["The best settings", "Setelan terbaik"], ["How good your way of searching is on new rows", "Seberapa baik cara pencarianmu di baris baru"], ["The leaderboard score", "Skor leaderboard"]], 1, ["They grade the procedure, search included.", "Mereka menilai prosedurnya, termasuk pencarian."]]],
    sources: { sk: { title: "scikit-learn: Nested versus non-nested cross-validation", url: "https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html" }, cawley: { title: "Cawley and Talbot, 2010: On Over-fitting in Model Selection", url: "https://jmlr.org/papers/v11/cawley10a.html" } },
  }),
  make({
    slug: "adversarial-validation", name: "Adversarial validation", checked,
    headline: ["Ask a model which file a row came from", "Tanya sebuah model dari file mana baris itu berasal"],
    idea: [["Put train and test together, label the rows 0 and 1, and train a classifier. If it does no better than guessing, the files are alike. If it finds the difference easily, your folds may be testing the wrong thing.", "Gabungkan train dan test, beri label 0 dan 1, lalu latih classifier. Kalau tidak lebih baik dari menebak, kedua filenya mirip. Kalau perbedaannya mudah ditemukan, fold-mu mungkin menguji hal yang salah."],
      ["Then look at which columns gave it away. That is the useful part. An id or a date is expected. A shifted income column is news.", "Lalu lihat kolom mana yang membocorkannya. Itulah bagian yang berguna. Id atau tanggal memang wajar. Kolom penghasilan yang bergeser adalah kabar penting."]],
    roles: ["features"], verdict: ["A ten-minute check. It tells you that something moved, not what to do about it.", "Pemeriksaan sepuluh menit. Ia memberi tahu ada yang bergeser, bukan apa yang harus dilakukan."],
    evidence: [["343", "IEEE Fraud 2019, 1st place: the train-or-test model was perfect. The reason was new clients, not time, and that insight shaped the whole solution.", "IEEE Fraud 2019, juara 1: model train-atau-test sempurna. Penyebabnya klien baru, bukan waktu, dan pemahaman itu membentuk seluruh solusinya."], ["536", "Reservation Cancellation 2023, 1st place: used it to compare the extra original data with the competition data, and tried leaving out the part that looked least alike.", "Reservation Cancellation 2023, juara 1: memakainya untuk membandingkan data asli tambahan dengan data kompetisi, dan mencoba membuang bagian yang paling tidak mirip."]],
    use: [["Your local score and the leaderboard disagree", "Skor lokal dan leaderboard tidak cocok"], ["You want to add data from outside", "Kamu ingin menambah data dari luar"]],
    avoid: [["The files are a random split by design: the answer will be 0.5", "Kedua file memang pembagian acak: jawabannya akan 0,5"], ["The test rows are hidden", "Baris test tersembunyi"]],
    settings: [["AUC", "0.5 is alike", "Up to about 0.6 rarely matters. Near 1.0 usually means an id or a date is in the columns.", "Sampai sekitar 0,6 jarang berpengaruh. Mendekati 1,0 biasanya berarti ada id atau tanggal di kolomnya."], ["columns", "remove ids and dates first", "Then run it again. What is left is the real shift.", "Lalu jalankan lagi. Yang tersisa adalah pergeseran sebenarnya."], ["weights", "p / (1 − p), capped", "Count test-like rows more, in training or in the local score.", "Hitung baris yang mirip test lebih besar, di latihan atau di skor lokal."]],
    mistakes: [[["Dropping every column that differs", "Membuang semua kolom yang berbeda"], ["A shifted column can still be your best one. Drop it only if the grouped or timed folds improve.", "Kolom yang bergeser bisa tetap menjadi yang terbaik. Buang hanya kalau skor group atau time fold membaik."]], [["Leaving the id column in", "Membiarkan kolom id"], ["You get 1.0 and learn nothing.", "Kamu mendapat 1,0 dan tidak belajar apa pun."]]],
    code: { title: ["Find the column that moved", "Temukan kolom yang bergeser"], text: `import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict

rng = np.random.default_rng(0)
def customers(n, months):
    return pd.DataFrame({"months": rng.exponential(months, n), "age": rng.normal(40, 12, n), "fee": rng.normal(20, 4, n), "calls": rng.poisson(1.2, n)})
train, test = customers(3000, 24), customers(3000, 14)         # the test file has newer customers

both = pd.concat([train, test], ignore_index=True)
is_test = np.repeat([0, 1], [len(train), len(test)])
model = LGBMClassifier(n_estimators=100, num_leaves=7, verbose=-1)
folds = StratifiedKFold(5, shuffle=True, random_state=0)
p = cross_val_predict(model, both, is_test, cv=folds, method="predict_proba")[:, 1]
print("train or test, AUC:", round(roc_auc_score(is_test, p), 3))
for c in both:                                                 # one column at a time shows who is to blame
    q = cross_val_predict(model, both[[c]], is_test, cv=folds, method="predict_proba")[:, 1]
    print(f"   {c:7} {roc_auc_score(is_test, q):.3f}")

weight = np.clip(p[:len(train)] / (1 - p[:len(train)]), 0.1, 10)
print("months, train", train.months.mean().round(1), " weighted", np.average(train.months, weights=weight).round(1), " test", test.months.mean().round(1))
`, result: ["After weighting, the training rows have nearly the same average as the test rows.", "Setelah diberi bobot, baris latih punya rata-rata yang hampir sama dengan baris test."] },
    result: { key: "adversarial", title: ["Reweighted folds follow the real score", "Fold berbobot mengikuti skor sebenarnya"],
      text: [`Churn data, with test customers picked more and more among newcomers. When the train-or-test AUC is 0.82, ordinary folds still promise ${num("adversarial", "cv", 0.82)}. The real score is ${num("adversarial", "hidden-score", 0.82)}, and folds weighted towards test-like rows say ${num("adversarial", "weighted", 0.82)}.`, `Data churn, dengan pelanggan test yang makin banyak diambil dari pelanggan baru. Saat AUC train-atau-test 0,82, fold biasa tetap menjanjikan ${num("adversarial", "cv", 0.82)}. Skor sebenarnya ${num("adversarial", "hidden-score", 0.82)}, dan fold yang diberi bobot ke baris mirip test mengatakan ${num("adversarial", "weighted", 0.82)}.`],
      action: ["Run it on the first day without ids and dates. Above 0.7, plot the top column in both files before you do anything else.", "Jalankan di hari pertama tanpa id dan tanggal. Di atas 0,7, gambar kolom teratas di kedua file sebelum melakukan hal lain."] },
    quiz: [[["The train-or-test model scores 0.50. What does it tell you?", "Model train-atau-test mendapat 0,50. Apa artinya?"], [["The model is broken", "Modelnya rusak"], ["The files look alike, so random folds are plausible", "Kedua filenya mirip, jadi fold acak masuk akal"], ["The target is random", "Targetnya acak"]], 1, ["It says nothing about the target. It only compares the inputs.", "Ini tidak berkata apa pun tentang target. Hanya membandingkan kolom input."]],
      [["It scores 1.00 with the customer id included. Next step?", "Skornya 1,00 dengan id pelanggan di dalamnya. Langkah berikutnya?"], [["Stop, the data is unusable", "Berhenti, datanya tidak bisa dipakai"], ["Remove the id and run it again", "Buang id dan jalankan lagi"], ["Submit it", "Kirim saja"]], 1, ["Ids are different by design. The question is what remains.", "Id memang berbeda. Pertanyaannya apa yang tersisa."]]],
    sources: { fast: { title: "Pan and others, 2020: Adversarial Validation Approach to Concept Drift", url: "https://arxiv.org/abs/2004.03045" } },
  }),
  make({
    slug: "leakage", name: "Leakage", checked,
    headline: ["If the score looks too good, find out who told the model", "Kalau skornya terlalu bagus, cari tahu siapa yang memberi tahu modelnya"],
    idea: [["Leakage is information that your training rows have and the test rows will not. A column filled in after the event. A copy of a test row. A choice made while looking at all answers.", "Kebocoran adalah informasi yang dimiliki baris latihmu tapi tidak akan dimiliki baris test. Kolom yang diisi setelah kejadian. Salinan baris test. Pilihan yang dibuat sambil melihat semua jawaban."],
      ["Ask of each column: on the day of the prediction, would I know this value? Ask of each step: did it touch the validation rows? Everything else follows from these two questions.", "Tanyakan pada tiap kolom: di hari prediksi, apakah aku tahu nilai ini? Tanyakan pada tiap langkah: apakah ia menyentuh baris validasi? Sisanya mengikuti dua pertanyaan ini."]],
    roles: ["features"], verdict: ["In your own folds it is a disaster. In the competition's data it has been part of winning solutions.", "Di fold-mu sendiri ini bencana. Di data kompetisinya, ini pernah menjadi bagian dari solusi juara."],
    evidence: [["451", "Jane Street 2021, 1st place: saw that an autoencoder trained before splitting leaked labels, and moved it inside each fold.", "Jane Street 2021, juara 1: melihat autoencoder yang dilatih sebelum pembagian membocorkan label, lalu memindahkannya ke dalam tiap fold."], ["301", "PUBG Placement 2019, 1st place: one column revealed the finishing order among players with equal kills, and understanding it was the key step.", "PUBG Placement 2019, juara 1: satu kolom mengungkap urutan akhir di antara pemain dengan jumlah kill sama, dan memahaminya menjadi langkah kunci."], ["279", "Santander Value 2018, 1st place: replaced predictions with leaked values, and only where the match was unique.", "Santander Value 2018, juara 1: mengganti prediksi dengan nilai yang bocor, hanya kalau kecocokannya unik."]],
    use: [["A single column gives a near perfect score", "Satu kolom memberi skor hampir sempurna"], ["Local and leaderboard scores are far apart", "Skor lokal dan leaderboard berjauhan"]],
    avoid: [["The rules forbid using it: ask the hosts when in doubt", "Aturannya melarang: tanya penyelenggara kalau ragu"], ["The model must work in real life: a leak never does", "Modelnya harus bekerja di dunia nyata: kebocoran tidak pernah bisa"]],
    settings: [["Pipeline", "every learned step", "Scaler, imputer, encoder, selector and model in one object.", "Scaler, imputer, encoder, selektor, dan model dalam satu objek."], ["one-column scores", "each column alone", "Above 0.95 AUC needs an explanation.", "AUC di atas 0,95 butuh penjelasan."], ["shuffled target", "once per project", "The score must fall to chance.", "Skornya harus jatuh ke tebakan."]],
    mistakes: [[["Being pleased with a sudden jump", "Senang dengan lompatan mendadak"], ["Treat any gain above a few percent as a bug until you can explain it.", "Anggap kenaikan di atas beberapa persen sebagai bug sampai bisa kamu jelaskan."]], [["Trusting the column description", "Memercayai deskripsi kolom"], ["Ask when the value was written down. \"Number of collection calls\" comes after the default.", "Tanyakan kapan nilainya dicatat. \"Jumlah telepon penagihan\" datang setelah gagal bayar."]]],
    code: { title: ["Three tests for a leak", "Tiga tes kebocoran"], text: `import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score

data = pd.read_csv("train.csv")                                # the loan case, which has a leak built in
y = data.pop("defaulted")
X = data.drop(columns="id").select_dtypes("number")
model = LGBMClassifier(n_estimators=80, num_leaves=7, verbose=-1)
score = lambda X, y: round(cross_val_score(model, X, y, cv=5, scoring="roc_auc").mean(), 3)

print("1. each column on its own")
alone = {c: roc_auc_score(y, X[c].fillna(X[c].median())) for c in X}
for c, a in sorted(alone.items(), key=lambda p: -abs(p[1] - 0.5))[:4]:
    print(f"   {c:18} {max(a, 1 - a):.3f}")

print("2. without the strongest one:", score(X, y), "->", score(X.drop(columns="collection_calls"), y))
print("3. shuffled target, should be near 0.5:", score(X, y.sample(frac=1, random_state=0).reset_index(drop=True)))
`, result: ["Test 1 finds the column. Then think: the bank calls people because they have stopped paying.", "Tes 1 menemukan kolomnya. Lalu berpikirlah: bank menelepon orang karena mereka sudah berhenti membayar."] },
    result: { key: "leakage", title: ["Four mistakes, and they are not equally bad", "Empat kesalahan, dan tidak sama buruknya"],
      text: [`Loan data, 600 rows. Fitting a scaler on all rows is on every list of leaks, and it did no harm here: ${num("leakage", "leak-scaler|fold-score")} promised, ${num("leakage", "leak-scaler|new-score")} real. Choosing 20 of 2,000 noise columns on all rows: ${num("leakage", "leak-choice|fold-score")} promised, ${num("leakage", "leak-choice|new-score")} real. Copied rows: ${num("leakage", "leak-copies|fold-score")} and ${num("leakage", "leak-copies|new-score")}. A column from the future: ${num("leakage", "leak-future|fold-score")} and ${num("leakage", "leak-future|new-score")}.`, `Data pinjaman, 600 baris. Melatih scaler di semua baris ada di tiap daftar kebocoran, dan di sini tidak merugikan: janji ${num("leakage", "leak-scaler|fold-score")}, kenyataan ${num("leakage", "leak-scaler|new-score")}. Memilih 20 dari 2.000 kolom noise di semua baris: janji ${num("leakage", "leak-choice|fold-score")}, kenyataan ${num("leakage", "leak-choice|new-score")}. Baris tersalin: ${num("leakage", "leak-copies|fold-score")} dan ${num("leakage", "leak-copies|new-score")}. Kolom dari masa depan: ${num("leakage", "leak-future|fold-score")} dan ${num("leakage", "leak-future|new-score")}.`],
      action: ["Search in this order: columns from the future, copies, choices made with the answers in view. Worry about the scaler last.", "Cari dengan urutan ini: kolom dari masa depan, salinan, pilihan yang dibuat sambil melihat jawaban. Pikirkan scaler paling akhir."] },
    quiz: [[["You predict hospital stays. Which column is a leak?", "Kamu memprediksi lama rawat inap. Kolom mana yang bocor?"], [["Age at admission", "Umur saat masuk"], ["Total bill", "Total tagihan"], ["Day of admission", "Hari masuk"]], 1, ["The bill is known when the patient leaves. It contains the answer.", "Tagihan diketahui saat pasien pulang. Isinya memuat jawabannya."]],
      [["Which leak is the most harmless?", "Kebocoran mana yang paling tidak berbahaya?"], [["Scaling with the mean of all rows", "Scaling dengan rata-rata semua baris"], ["Selecting columns by the target on all rows", "Memilih kolom menurut target di semua baris"], ["Target averages including the row itself", "Rata-rata target yang memuat baris itu sendiri"]], 0, ["It never touches the target. The other two pass answers along.", "Ia tidak pernah menyentuh target. Dua lainnya meneruskan jawaban."]]],
    sources: { sk: { title: "scikit-learn: Common pitfalls, data leakage", url: "https://scikit-learn.org/stable/common_pitfalls.html#data-leakage" }, kapoor: { title: "Kapoor and Narayanan, 2023: Leakage and the reproducibility crisis in machine-learning-based science", url: "https://doi.org/10.1016/j.patter.2023.100804" } },
  }),
  make({
    slug: "leaderboard", name: "Public and private leaderboard", checked,
    headline: ["The public board is a small exam that everyone retakes", "Papan publik adalah ujian kecil yang diulang semua orang"],
    idea: [["During the competition you see a score on a part of the test set. The final ranking uses the rest. After fifty submissions the best public score is partly the one that got lucky on those few rows.", "Selama kompetisi kamu melihat skor di sebagian test set. Peringkat akhir memakai sisanya. Setelah lima puluh submission, skor publik terbaik sebagian adalah yang beruntung di sedikit baris itu."],
      ["So treat the public score as one more fold. Compare its row count with your training rows and trust the larger one.", "Jadi anggap skor publik sebagai satu fold tambahan. Bandingkan jumlah barisnya dengan baris latihmu dan percayai yang lebih besar."]],
    roles: ["main"], verdict: ["\"Trust your CV\" is the advice winners repeat most, with one condition: the folds have to copy the test set.", "\"Percaya CV-mu\" adalah nasihat yang sering diulang juara, dengan satu syarat: fold-nya harus meniru test set."],
    evidence: [["709", "Playground S6E6 2026, 1st place: refused to blend popular public notebooks, fell to place 344, and ended first.", "Playground S6E6 2026, juara 1: menolak mencampur notebook publik populer, turun ke peringkat 344, dan berakhir di posisi pertama."], ["539", "Concrete Strength 2023, 1st place: pointed out that the local score rests on 5,407 rows and the public board on 721.", "Concrete Strength 2023, juara 1: menunjukkan bahwa skor lokal bertumpu pada 5.407 baris dan papan publik pada 721."], ["407", "Mechanisms of Action 2020, 1st place: chose one final submission by local score and one by public score.", "Mechanisms of Action 2020, juara 1: memilih satu submission akhir menurut skor lokal dan satu menurut skor publik."]],
    use: [["You check that your folds move in the same direction as the board", "Kamu memeriksa apakah fold-mu bergerak searah dengan papan"], ["You choose your two final submissions", "Kamu memilih dua submission akhir"]],
    avoid: [["You would tune weights on the public score", "Kamu menyetel bobot di skor publik"], ["You would copy a notebook only because it ranks high", "Kamu menyalin notebook hanya karena peringkatnya tinggi"]],
    settings: [["public rows", "read the rules", "300 rows can move an AUC by several hundredths. 100,000 hardly at all.", "300 baris bisa menggeser AUC beberapa perseratus. 100.000 hampir tidak."], ["log", "local and public, every time", "After 5 to 10 pairs you see whether they rise together.", "Setelah 5 sampai 10 pasang kamu melihat apakah keduanya naik bersama."], ["final two", "best local, safest blend", "Two different bets. Two copies of the same idea waste one.", "Dua taruhan berbeda. Dua salinan ide yang sama membuang satu."]],
    mistakes: [[["Choosing the final submission by the highest public score", "Memilih submission akhir menurut skor publik tertinggi"], ["Sort by local score, then use the public score only to spot something broken.", "Urutkan menurut skor lokal, lalu pakai skor publik hanya untuk menemukan yang rusak."]], [["Ignoring a large gap between local and public", "Mengabaikan selisih besar antara lokal dan publik"], ["One side is wrong. Look for a leak, a shift or groups before you go on.", "Salah satunya keliru. Cari kebocoran, pergeseran, atau kelompok sebelum melanjutkan."]]],
    code: { title: ["A shake-up you can run", "Shake-up yang bisa dijalankan"], text: `import numpy as np

rng = np.random.default_rng(0)
teams = 500
skill = rng.normal(0.80, 0.004, teams)                         # what each model is really worth
def exam(rows):                                                # accuracy on that many random rows
    return rng.binomial(rows, skill) / rows
place = lambda s: (-s).argsort(kind="stable").argsort(kind="stable") + 1

for rows in (300, 3000, 30000):
    public, private = exam(rows), exam(50000)
    leader = public.argmax()
    gone = np.mean([place(private)[place(public) <= 10] > 50])
    print(f"public part {rows:5} rows: the leader ends at place {place(private)[leader]:3},"
          f" {gone:4.0%} of the public top 10 fall below 50, typical move {np.median(np.abs(place(private) - place(public))):.0f} places")
`, result: ["Nobody made a mistake here. The board is simply too small to rank models that are this close.", "Tidak ada yang berbuat salah di sini. Papannya terlalu kecil untuk mengurutkan model yang seketat ini."] },
    result: { key: "leaderboard", title: ["Your public score keeps rising after you stop improving", "Skor publikmu terus naik setelah kamu berhenti membaik"],
      text: [`200 real models on the churn case, with a public part of 300 rows. The best public score climbs from ${num("leaderboard", "public-best", 10)} after 10 submissions to ${num("leaderboard", "public-best", 100)} after 100. On the private rows that choice stays at ${num("leaderboard", "private-by-public", 10)} and ${num("leaderboard", "private-by-public", 100)}. Choosing by local score gave ${num("leaderboard", "private-by-cv", 10)} after 10, and with 100 models to pick from it lost its lead as well (${num("leaderboard", "private-by-cv", 100)}).`, `200 model nyata di kasus churn, dengan bagian publik 300 baris. Skor publik terbaik naik dari ${num("leaderboard", "public-best", 10)} setelah 10 submission ke ${num("leaderboard", "public-best", 100)} setelah 100. Di baris privat pilihan itu tetap di ${num("leaderboard", "private-by-public", 10)} dan ${num("leaderboard", "private-by-public", 100)}. Memilih menurut skor lokal memberi ${num("leaderboard", "private-by-cv", 10)} setelah 10, dan dengan 100 model pilihan keunggulannya juga hilang (${num("leaderboard", "private-by-cv", 100)}).`],
      action: ["Trust the score with more rows behind it, and do not pick single winners from a long list: average the best few.", "Percayai skor dengan baris lebih banyak di baliknya, dan jangan memilih satu pemenang dari daftar panjang: rata-ratakan beberapa yang terbaik."] },
    quiz: [[["Train has 5,000 rows, the public part 700. A change improves the local score and lowers the public one. What do you do?", "Train punya 5.000 baris, bagian publik 700. Sebuah perubahan menaikkan skor lokal dan menurunkan skor publik. Apa yang kamu lakukan?"], [["Undo it", "Batalkan"], ["Keep it, if the folds copy the test set", "Simpan, kalau fold-nya meniru test set"], ["Submit it five more times", "Kirim lima kali lagi"]], 1, ["The local score rests on seven times as many rows.", "Skor lokal bertumpu pada baris tujuh kali lebih banyak."]],
      [["Which pair of final submissions is the best bet?", "Pasangan submission akhir mana yang paling baik?"], [["The two highest public scores", "Dua skor publik tertinggi"], ["The best local score and a different, robust blend", "Skor lokal terbaik dan blend lain yang tahan banting"], ["The same file twice", "File yang sama dua kali"]], 1, ["If one assumption is wrong, the other file can still count.", "Kalau satu asumsi salah, file lainnya masih bisa diandalkan."]]],
    sources: { kaggle: { title: "Kaggle: Competitions documentation", url: "https://www.kaggle.com/docs/competitions" }, blum: { title: "Blum and Hardt, 2015: The Ladder, a reliable leaderboard", url: "https://arxiv.org/abs/1502.04585" } },
  }),
];
