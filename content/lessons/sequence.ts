import { make, num } from "./make";

const arxiv = (id: string, title: string) => ({ title, url: `https://arxiv.org/abs/${id}` });
const fpp = (page: string, title: string) => ({ title: `Hyndman and Athanasopoulos, Forecasting: ${title}`, url: `https://otexts.com/fpp3/${page}.html` });
const f = (name: string, week: number) => num("forecast", name, week);

export const sequenceLessons = [
  make({
    slug: "arima", name: "ARIMA",
    headline: ["Predict the next value from the last few", "Prediksi nilai berikutnya dari beberapa nilai terakhir"],
    idea: [["AR means the next value is a weighted sum of recent values. I means you first take differences, so a trend disappears. MA corrects with recent forecast errors. ARIMA(p, d, q) says how many of each.", "AR berarti nilai berikutnya adalah jumlah berbobot dari nilai terakhir. I berarti kamu mengambil selisih dulu supaya trennya hilang. MA mengoreksi dengan kesalahan ramalan terakhir. ARIMA(p, d, q) menyebut berapa banyak masing-masing."],
      ["Each series gets its own small model. That is honest and explainable, but it cannot learn from the other thousand series.", "Tiap deret mendapat model kecilnya sendiri. Itu jujur dan mudah dijelaskan, tapi ia tidak bisa belajar dari seribu deret lain."]],
    roles: ["rare", "baseline"], verdict: ["Good for one long series. In competitions with many series it loses to boosting on lags.", "Bagus untuk satu deret panjang. Di kompetisi dengan banyak deret ia kalah dari boosting di lag."],
    evidence: [["559", "GoDaddy Microbusiness 2023, 1st place: tried several ARIMA libraries and called much of that time wasted.", "GoDaddy Microbusiness 2023, juara 1: mencoba beberapa pustaka ARIMA dan menyebut banyak waktunya terbuang."]],
    use: [["One or a few series with at least 100 values each", "Satu atau beberapa deret dengan minimal 100 nilai"], ["You must explain the forecast and its range", "Kamu harus menjelaskan ramalan dan rentangnya"], ["The next few steps matter, not the next quarter", "Yang penting beberapa langkah ke depan, bukan kuartal depan"]],
    avoid: [["Thousands of related series", "Ribuan deret yang saling terkait"], ["Prices, promotions and holidays drive the numbers", "Harga, promosi, dan hari libur yang menggerakkan angkanya"]],
    settings: [["d", "0 or 1", "Differences to take. Take one if the series wanders.", "Jumlah selisih yang diambil. Ambil satu kalau deretnya mengembara."], ["p", "up to one season", "Past values used. For daily data it must reach 7.", "Nilai lampau yang dipakai. Untuk data harian harus mencapai 7."], ["seasonal", "(1, 1, 1, 7)", "The same three ideas again, one week apart.", "Tiga gagasan yang sama, berjarak satu minggu."], ["choice", "lowest AICc", "Let auto-ARIMA search instead of reading plots.", "Biarkan auto-ARIMA mencari daripada membaca grafik."]],
    mistakes: [[["Leaving out the season", "Melupakan musimnya"], ["Plain ARIMA on daily sales forecasts a flat line. Add the weekly part.", "ARIMA biasa di penjualan harian meramal garis datar. Tambahkan bagian mingguan."]], [["Testing one step ahead when you need 28", "Menguji satu langkah ke depan padahal butuh 28"], ["Errors feed back into later steps. Test the full distance.", "Kesalahan masuk lagi ke langkah berikutnya. Uji jarak penuhnya."]]],
    code: { title: ["An autoregression that feeds itself", "Autoregresi yang memakan ramalannya sendiri"], text: `import numpy as np
from sklearn.linear_model import Ridge

rng = np.random.default_rng(0)
t = np.arange(400)
week = np.array([-9, -11, -7, -2, 6, 17, 6])
wander = np.zeros(400)
for i in range(1, 400):
    wander[i] = 0.8 * wander[i - 1] + rng.normal(0, 3)
y = 60 + 0.08 * t + week[t % 7] + wander

def forecast(past, ahead, p, d):
    """AR(p) on differences of order d. MA terms need a package, see the last line."""
    v = np.diff(past, d)
    X = np.stack([v[p - k - 1:len(v) - k - 1] for k in range(p)], 1)
    model = Ridge(1e-3).fit(X, v[p:])
    v = list(v)
    for _ in range(ahead):                                     # each forecast becomes an input of the next one
        v.append(model.predict([v[-1:-p - 1:-1]])[0])
    out = np.array(v[-ahead:])
    return past[-1] + np.cumsum(out) if d else out

ahead = 14
for p, d in [(1, 0), (7, 0), (14, 0), (14, 1)]:
    errors = []
    for end in range(250, 387, 14):                            # ten exams, each only sees its own past
        errors.append(np.mean((forecast(y[:end], ahead, p, d) - y[end:end + ahead]) ** 2))
    print(f"p={p:2} d={d}  typical error {np.mean(errors) ** 0.5:.1f}")
copy = [np.mean((np.tile(y[e - 7:e], 2) - y[e:e + ahead]) ** 2) for e in range(250, 387, 14)]
print(f"copy last week  typical error {np.mean(copy) ** 0.5:.1f}")
# Full version: statsmodels.tsa.arima.model.ARIMA(y, order=(1, 1, 1), seasonal_order=(1, 1, 1, 7)).fit().forecast(14)
`, result: ["p = 1 cannot see last week, so it is far worse than copying it. Only p = 14 with d = 1 beats the copy, and not by much.", "p = 1 tidak bisa melihat minggu lalu, jadi jauh lebih buruk dari menyalinnya. Hanya p = 14 dengan d = 1 yang mengalahkan salinan, dan selisihnya kecil."] },
    result: { key: "forecast", only: ["last-week", "autoregression", "lag-boosting"], title: ["Good for next week, less so for next month", "Bagus untuk minggu depan, kurang untuk bulan depan"],
      text: [`On the store sales, an autoregression per series had an error of ${f("autoregression", 1)} in the first week and ${f("autoregression", 4)} in the fourth. Copying the last week gave ${f("last-week", 1)} and ${f("last-week", 4)}.`, `Di penjualan toko, autoregresi per deret punya kesalahan ${f("autoregression", 1)} di minggu pertama dan ${f("autoregression", 4)} di minggu keempat. Menyalin minggu terakhir memberi ${f("last-week", 1)} dan ${f("last-week", 4)}.`],
      action: ["Report the error per week ahead. A model can win the first week and lose the month.", "Laporkan kesalahan per minggu ke depan. Sebuah model bisa menang di minggu pertama dan kalah sebulan."] },
    quiz: [[["Daily data with a weekly rhythm. The smallest useful p?", "Data harian dengan ritme mingguan. p terkecil yang berguna?"], [["1", "1"], ["7", "7"], ["365", "365"]], 1, ["It has to reach the same day last week.", "Ia harus mencapai hari yang sama minggu lalu."]],
      [["You have 30,000 store series. ARIMA?", "Kamu punya 30.000 deret toko. ARIMA?"], [["Yes, one each", "Ya, satu per deret"], ["No, one boosted model on lags for all", "Tidak, satu boosting di lag untuk semuanya"], ["Yes, on the sum", "Ya, di jumlahnya"]], 1, ["A shared model learns what promotions do from all stores.", "Model bersama belajar efek promosi dari semua toko."]]],
    sources: { fpp: fpp("arima", "ARIMA models") },
  }),
  make({
    slug: "exponential-smoothing", name: "Exponential smoothing",
    headline: ["An average that slowly forgets", "Rata-rata yang perlahan lupa"],
    idea: [["Keep one number, the level. Each day move it a little towards the new value. A small step gives a calm line, a big step a nervous one.", "Simpan satu angka, yaitu tingkatnya. Tiap hari geser sedikit ke arah nilai baru. Langkah kecil memberi garis tenang, langkah besar garis gelisah."],
      ["Holt-Winters keeps two more: a slope for the trend and one correction per weekday or month.", "Holt-Winters menyimpan dua lagi: kemiringan untuk tren dan satu koreksi per hari atau bulan."]],
    roles: ["baseline", "features"], verdict: ["No first-place post in our collection names it. It is still one of the hardest simple baselines to beat, and the smoothed level is a fine column for a boosted model.", "Tidak ada tulisan juara 1 di koleksi kami yang menyebutnya. Tetap saja ini salah satu baseline sederhana tersulit dikalahkan, dan tingkat yang dihaluskan adalah kolom bagus untuk boosting."],
    evidence: [["m4", "In the M4 competition of 100,000 series, a hybrid of exponential smoothing and a recurrent network came first.", "Di kompetisi M4 dengan 100.000 deret, gabungan exponential smoothing dan jaringan recurrent menjadi juara 1."]],
    use: [["Many short series and little time", "Banyak deret pendek dan waktu sedikit"], ["You need a baseline that takes seconds", "Kamu butuh baseline dalam hitungan detik"], ["A recent average for a feature", "Rata-rata terbaru untuk fitur"]],
    avoid: [["Known events decide the value, such as promotions", "Kejadian yang sudah diketahui menentukan nilainya, seperti promosi"], ["Several rhythms overlap, such as hour, weekday and year", "Beberapa ritme bertumpuk, seperti jam, hari, dan tahun"]],
    settings: [["alpha", "0.05 to 0.3", "How fast the level follows. High noise wants a small one.", "Seberapa cepat tingkatnya mengikuti. Noise tinggi butuh yang kecil."], ["trend", "damped", "A trend that slowly flattens beats one that runs on forever.", "Tren yang perlahan mendatar mengalahkan yang terus berlari."], ["season", "additive on logs", "Multiplies on the original scale, which suits sales.", "Berarti perkalian di skala asli, cocok untuk penjualan."]],
    mistakes: [[["Choosing alpha on the period you report", "Memilih alpha di periode yang kamu laporkan"], ["Choose it on earlier months, then test on the last.", "Pilih di bulan-bulan sebelumnya, lalu uji di yang terakhir."]], [["Letting a straight trend run for a year", "Membiarkan tren lurus berjalan setahun"], ["Damp it, or cap the distance.", "Redam, atau batasi jaraknya."]]],
    code: { title: ["Holt-Winters in fifteen lines", "Holt-Winters dalam lima belas baris"], text: `import numpy as np

def holt_winters(y, ahead, alpha, beta=0.02, gamma=0.1, damp=0.97, m=7):
    level = y[:2 * m].mean()
    trend, season = 0.0, (y[:m] + y[m:2 * m]) / 2 - level
    for t, value in enumerate(y):
        before, k = level, t % m
        level = alpha * (value - season[k]) + (1 - alpha) * (level + damp * trend)
        trend = beta * (level - before) + (1 - beta) * damp * trend
        season[k] = gamma * (value - level) + (1 - gamma) * season[k]
    steps = np.cumsum(damp ** np.arange(1, ahead + 1))           # a damped trend adds less each day
    return level + trend * steps + season[(len(y) + np.arange(ahead)) % m]

rng = np.random.default_rng(0)
t = np.arange(420)
sales = 60 + 0.05 * t + np.array([-9, -11, -7, -2, 6, 17, 6])[t % 7] + np.cumsum(rng.normal(0, 0.8, 420)) + rng.normal(0, 5, 420)

def error(alpha, exams):
    miss = [holt_winters(sales[:e], 28, alpha) - sales[e:e + 28] for e in exams]
    return np.sqrt(np.mean(np.square(miss)))
earlier, last = range(196, 365, 28), [392]
scores = {a: error(a, earlier) for a in (0.02, 0.05, 0.1, 0.2, 0.4, 0.8)}
for a, s in scores.items():
    print(f"alpha {a:<4} error on earlier months {s:.2f}")
best = min(scores, key=scores.get)
print(f"alpha {best} on the untouched last month: {error(best, last):.2f}")
`, result: ["Very small values react too late, large ones chase noise. The best sits between.", "Nilai sangat kecil bereaksi terlambat, nilai besar mengejar noise. Yang terbaik ada di antaranya."] },
    result: { key: "smoothing_rate", title: ["Calm beats nervous", "Tenang mengalahkan gelisah"],
      text: [`Over six hidden months of store sales, an alpha of 0.05 gave an error of ${num("smoothing_rate", "smoothing", 0.05)}. At 0.7 it was ${num("smoothing_rate", "smoothing", 0.7)}, no better than copying the last week (${num("smoothing_rate", "last-week", 0.7)}).`, `Selama enam bulan penjualan toko yang disembunyikan, alpha 0,05 memberi kesalahan ${num("smoothing_rate", "smoothing", 0.05)}. Pada 0,7 kesalahannya ${num("smoothing_rate", "smoothing", 0.7)}, tidak lebih baik dari menyalin minggu terakhir (${num("smoothing_rate", "last-week", 0.7)}).`],
      action: ["Use this score as the bar for every bigger forecasting model.", "Pakai skor ini sebagai batas untuk tiap model ramalan yang lebih besar."] },
    quiz: [[["alpha = 1. What is the level?", "alpha = 1. Berapa tingkatnya?"], [["The average of everything", "Rata-rata semuanya"], ["Just the last value", "Hanya nilai terakhir"], ["Zero", "Nol"]], 1, ["It forgets all history at once.", "Ia langsung lupa seluruh riwayat."]],
      [["Sales jump each time there is a promotion you know in advance. Enough?", "Penjualan melonjak tiap ada promosi yang sudah kamu ketahui. Cukup?"], [["Yes", "Ya"], ["No, use a model that takes the promotion as a column", "Tidak, pakai model yang menerima promosi sebagai kolom"], ["Yes with alpha 1", "Ya dengan alpha 1"]], 1, ["Smoothing only ever sees the series itself.", "Smoothing hanya melihat deret itu sendiri."]]],
    sources: { fpp: fpp("expsmooth", "Exponential smoothing"), m4: { title: "Smyl 2020: A hybrid method of exponential smoothing and recurrent neural networks", url: "https://doi.org/10.1016/j.ijforecast.2019.03.017" } },
  }),
  make({
    slug: "prophet", name: "Prophet",
    headline: ["Trend plus seasons plus holidays, fitted as a curve", "Tren ditambah musim ditambah hari libur, dipaskan sebagai kurva"],
    idea: [["Prophet does not look at yesterday. It draws a trend that may bend at a few dates, adds smooth yearly and weekly waves, and one bump per holiday.", "Prophet tidak melihat kemarin. Ia menggambar tren yang boleh menekuk di beberapa tanggal, menambah gelombang tahunan dan mingguan yang halus, dan satu tonjolan per hari libur."],
      ["Gaps in the data do not disturb it and the parts are easy to show. It is also slow to notice that this month is different.", "Data yang bolong tidak mengganggunya dan bagian-bagiannya mudah ditunjukkan. Ia juga lambat menyadari bahwa bulan ini berbeda."]],
    roles: ["rare", "features"], verdict: ["None of our first-place posts used it. Its parts, holidays and yearly waves, are useful columns for other models.", "Tidak ada tulisan juara 1 kami yang memakainya. Bagian-bagiannya, hari libur dan gelombang tahunan, berguna sebagai kolom untuk model lain."],
    evidence: [["paper", "Built at Facebook for business series with strong seasons and holidays, to be used by people who are not forecasters.", "Dibuat di Facebook untuk deret bisnis dengan musim dan hari libur yang kuat, untuk dipakai orang yang bukan ahli ramalan."]],
    use: [["A few business series with at least two years of data", "Beberapa deret bisnis dengan data minimal dua tahun"], ["You must show trend and season separately", "Kamu harus menunjukkan tren dan musim terpisah"], ["Many missing days", "Banyak hari yang hilang"]],
    avoid: [["Last week says a lot about next week", "Minggu lalu banyak bercerita tentang minggu depan"], ["Less than one full season of history", "Riwayatnya kurang dari satu musim penuh"]],
    settings: [["changepoint_prior_scale", "0.05", "Freedom of the trend. Too high and the last bend runs away.", "Kebebasan tren. Terlalu tinggi dan tekukan terakhirnya lari menjauh."], ["seasonality_mode", "multiplicative for sales", "Weekend peaks grow with the level.", "Puncak akhir pekan tumbuh bersama tingkatnya."], ["holidays", "your country", "Eid moves by about 11 days each year. Give the dates.", "Idulfitri bergeser sekitar 11 hari tiap tahun. Berikan tanggalnya."]],
    mistakes: [[["Using it as the only model because the chart looks good", "Memakainya sebagai satu-satunya model karena grafiknya bagus"], ["Compare with exponential smoothing on hidden months.", "Bandingkan dengan exponential smoothing di bulan yang disembunyikan."]], [["Fitting yearly waves on eight months", "Memasang gelombang tahunan di data delapan bulan"], ["It will invent the missing season.", "Ia akan mengarang musim yang tidak ada."]]],
    code: { title: ["The same idea with ridge regression", "Gagasan yang sama dengan ridge regression"], text: `import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge

rng = np.random.default_rng(0)
day = pd.date_range("2023-01-01", periods=1000)
t = np.arange(1000)
closed = pd.Series(day.strftime("%m-%d")).isin(["01-01", "08-17", "12-25"]).to_numpy()
level = 4 + 0.0006 * np.minimum(t, 700) + 0.15 * np.sin(2 * np.pi * t / 365.25) + 0.2 * (day.dayofweek >= 5) - 1.2 * closed
sales = np.exp(level + rng.normal(0, 0.1, 1000))

def columns(t, day, bends=(200, 400, 600), waves=3):
    parts = {"trend": np.stack([t / 100] + [np.maximum(0, t - b) / 100 for b in bends], 1),
             "week": np.eye(7)[day.dayofweek],
             "year": np.concatenate([[np.sin(2 * np.pi * k * t / 365.25), np.cos(2 * np.pi * k * t / 365.25)] for k in range(1, waves + 1)]).T,
             "holiday": pd.Series(day.strftime("%m-%d")).isin(["01-01", "08-17", "12-25"]).to_numpy()[:, None] * 1.0}
    return parts
parts = columns(t, day)
X, a, b = np.concatenate(list(parts.values()), 1), t < 915, t >= 915
model = Ridge(1).fit(X[a], np.log(sales[a]))                   # logs make every effect a percentage
guess = np.exp(model.predict(X[b]))
print("typical error, last 85 days:", round(float(np.sqrt(np.mean((np.log(guess) - np.log(sales[b])) ** 2))), 3))

at = 0
for name, part in parts.items():                                # each part can be shown on its own
    effect = part @ model.coef_[at:at + part.shape[1]]
    at += part.shape[1]
    print(f"{name:8} moves sales by up to {np.exp(effect.max() - effect.min()) - 1:.0%}")
# The package: Prophet(seasonality_mode="multiplicative").add_country_holidays("ID").fit(df[["ds", "y"]])
`, result: ["Four readable parts. This is a stand-in written for this lesson, not the prophet package itself.", "Empat bagian yang mudah dibaca. Ini versi pengganti yang ditulis untuk materi ini, bukan paket prophet itu sendiri."] },
    result: { key: "forecast", only: ["last-week", "trend-season", "lag-boosting"], title: ["It shines when the world matches its picture", "Ia bersinar kalau dunianya cocok dengan gambarannya"],
      text: [`A trend and season curve of this kind had the lowest error of all on our store sales: ${f("trend-season", 4)} in week four, against ${f("lag-boosting", 4)} for boosting on lags. We made that data from a smooth trend, seasons and promotions, which is exactly what this model assumes. Real sales are seldom that kind.`, `Kurva tren dan musim seperti ini punya kesalahan terendah di penjualan toko kami: ${f("trend-season", 4)} di minggu keempat, dibanding ${f("lag-boosting", 4)} untuk boosting di lag. Data itu kami buat dari tren halus, musim, dan promosi, persis seperti anggapan model ini. Penjualan sungguhan jarang sebaik itu.`],
      action: ["Try it, and believe the hidden months. Add its curve as a column for the boosted model.", "Coba, dan percayai bulan yang disembunyikan. Tambahkan kurvanya sebagai kolom untuk boosting."] },
    quiz: [[["Sales dropped by half last Monday and stayed there. What does this curve forecast?", "Penjualan turun setengah sejak Senin lalu dan bertahan. Apa ramalan kurva ini?"], [["The new low level", "Tingkat rendah yang baru"], ["Close to the old level", "Mendekati tingkat lama"], ["Zero", "Nol"]], 1, ["A week is too little to move the trend. Lags would react at once.", "Seminggu terlalu sedikit untuk menggerakkan tren. Lag langsung bereaksi."]],
      [["Eid is in the test month, but not in the same month last year. What helps?", "Idulfitri ada di bulan test, tapi tahun lalu di bulan lain. Apa yang membantu?"], [["A yearly wave", "Gelombang tahunan"], ["A holiday column with the real dates", "Kolom hari libur dengan tanggal sebenarnya"], ["More bends", "Lebih banyak tekukan"]], 1, ["The date moves, so only the calendar knows.", "Tanggalnya bergeser, jadi hanya kalender yang tahu."]]],
    sources: { paper: { title: "Taylor and Letham 2017: Forecasting at scale", url: "https://peerj.com/preprints/3190/" }, docs: { title: "Prophet documentation", url: "https://facebook.github.io/prophet/" } },
  }),
  make({
    slug: "lag-features", name: "Lag features",
    headline: ["Give a boosted model a memory", "Beri model boosting sebuah ingatan"],
    idea: [["Turn a series into a table. Each row is one day, and the columns say what happened 7, 14 or 28 days before, plus averages over recent weeks. Then train LightGBM as usual.", "Ubah deret menjadi tabel. Tiap baris satu hari, dan kolomnya menyebut apa yang terjadi 7, 14, atau 28 hari sebelumnya, ditambah rata-rata beberapa minggu terakhir. Lalu latih LightGBM seperti biasa."],
      ["One model learns from all stores and items together. It can also use price, promotions and holidays.", "Satu model belajar dari semua toko dan barang sekaligus. Ia juga bisa memakai harga, promosi, dan hari libur."]],
    roles: ["main"], verdict: ["The standard winner for sales, energy and other sets with many series.", "Juara standar untuk penjualan, energi, dan data lain dengan banyak deret."],
    evidence: [["390", "M5 Accuracy 2020, 1st place: LightGBM on lags, rolling means, prices and calendar, some models feeding on their own forecasts and some not.", "M5 Accuracy 2020, juara 1: LightGBM di lag, rata-rata bergerak, harga, dan kalender, sebagian model memakan ramalannya sendiri dan sebagian tidak."], ["605", "Enefit 2024, 1st place: about 600 columns, many of them lags, shared by XGBoost and a GRU.", "Enefit 2024, juara 1: sekitar 600 kolom, banyak di antaranya lag, dipakai bersama oleh XGBoost dan GRU."], ["479", "Playground March 2022, 1st place: one LightGBM on lags and averages per group.", "Playground Maret 2022, juara 1: satu LightGBM di lag dan rata-rata per kelompok."]],
    use: [["Many related series", "Banyak deret yang saling terkait"], ["Known future facts: price, promotion, holiday", "Fakta masa depan yang diketahui: harga, promosi, hari libur"]],
    avoid: [["A single short series", "Satu deret pendek saja"], ["The level will leave the range of the past, unless you predict changes", "Tingkatnya akan keluar dari rentang masa lalu, kecuali kamu memprediksi perubahan"]],
    settings: [["shortest lag", "the forecast distance", "28 days ahead means lag 28 or more, or one model per week.", "28 hari ke depan berarti lag 28 atau lebih, atau satu model per minggu."], ["rolling means", "7, 28, 56 days", "Shift first, then average.", "Geser dulu, baru rata-ratakan."], ["target", "change from the recent mean", "Trees cannot predict beyond what they saw.", "Pohon tidak bisa memprediksi di luar yang pernah dilihat."], ["folds", "3 or more hidden months", "Each as long as the real test.", "Masing-masing sepanjang test sebenarnya."]],
    mistakes: [[["A rolling mean that includes today", "Rata-rata bergerak yang memuat hari ini"], ["Use shift before rolling, or the answer sits in the column.", "Pakai shift sebelum rolling, atau jawabannya ada di kolom."]], [["Validating with lag 1 for a 28 day test", "Validasi dengan lag 1 untuk test 28 hari"], ["In the test you will not have yesterday. See the experiment above.", "Di test kamu tidak punya hari kemarin. Lihat eksperimen di atas."]]],
    code: { title: ["Safe lags for a 28-day forecast", "Lag yang aman untuk ramalan 28 hari"], text: `import lightgbm as lgb
import numpy as np
import pandas as pd

rng = np.random.default_rng(0)
AHEAD = 28
rows = []
for store in range(30):                                        # 30 made-up stores, 500 days each
    t = np.arange(500)
    promo = rng.random(500) < 0.15
    level = 3.5 + rng.normal(0, 0.4) + np.cumsum(rng.normal(0, 0.015, 500))
    sales = np.exp(level + 0.3 * (t % 7 >= 5) + 0.4 * promo + rng.normal(0, 0.12, 500))
    rows.append(pd.DataFrame({"store": store, "day": t, "promo": promo * 1, "sales": sales}))
d = pd.concat(rows, ignore_index=True)

y = np.log1p(d.sales)
g = y.groupby(d.store)
X = pd.DataFrame({"promo": d.promo, "weekday": d.day % 7, "store": d.store})
for lag in (28, 35):
    X[f"lag{lag}"] = g.shift(lag)
for width in (7, 28, 56):                                       # shift first: nothing newer than 28 days
    X[f"mean{width}"] = g.transform(lambda v: v.shift(AHEAD).rolling(width).mean())

def rmse(a, b): return float(np.sqrt(np.mean((a - b) ** 2)))
level, change, copy = [], [], []
for end in (416, 444, 472):                                     # three hidden months
    a, b = d.index[(d.day < end) & (d.day >= 84)], d.index[(d.day >= end) & (d.day < end + AHEAD)]
    fit = lambda goal: lgb.LGBMRegressor(n_estimators=300, learning_rate=0.05, num_leaves=15, verbose=-1, random_state=0).fit(X.loc[a], goal[a]).predict(X.loc[b])
    level.append(rmse(fit(y), y[b]))
    change.append(rmse(fit(y - X.mean28) + X.mean28[b], y[b]))  # predict the change, add the level back
    copy.append(rmse(X.lag28[b], y[b]))
print("copy from 28 days ago ", np.round(copy, 3))
print("predict the level     ", np.round(level, 3))
print("predict the change    ", np.round(change, 3))
`, result: ["Three hidden months, not one. Look at how much they differ before you trust a gain.", "Tiga bulan tersembunyi, bukan satu. Lihat seberapa besar bedanya sebelum percaya pada kenaikan."] },
    result: { key: "lag_leak", title: ["Yesterday looks great until it is missing", "Kemarin terlihat hebat sampai ia tidak ada"],
      text: [`With yesterday's sales as a column, the check promised an error of ${num("lag_leak", "promised")}. Run as it must run, day after day on its own forecasts, the same model gave ${num("lag_leak", "delivered")}. Lags of 28 days and more gave ${num("lag_leak", "safe")}, and the check told the truth.`, `Dengan penjualan kemarin sebagai kolom, pemeriksaan menjanjikan kesalahan ${num("lag_leak", "promised")}. Dijalankan sebagaimana mestinya, hari demi hari di atas ramalannya sendiri, model yang sama memberi ${num("lag_leak", "delivered")}. Lag 28 hari ke atas memberi ${num("lag_leak", "safe")}, dan pemeriksaannya jujur.`],
      action: ["Write the validation loop so that it only gets what you will have on the real day.", "Tulis loop validasi supaya ia hanya menerima apa yang kamu punya di hari sebenarnya."] },
    quiz: [[["The test is the next 14 days. Which lag is safe for all of them?", "Test-nya 14 hari ke depan. Lag mana yang aman untuk semuanya?"], [["1", "1"], ["7", "7"], ["14", "14"]], 2, ["On day 14 the newest known value is 14 days old.", "Di hari ke-14, nilai terbaru yang diketahui berumur 14 hari."]],
      [["Sales grow every year. The forecast stays flat. Why?", "Penjualan tumbuh tiap tahun. Ramalannya tetap datar. Mengapa?"], [["Too few trees", "Pohonnya kurang"], ["Trees cannot go above values seen in training", "Pohon tidak bisa melampaui nilai yang dilihat saat latihan"], ["Wrong seed", "Seed salah"]], 1, ["Predict the change from a recent mean.", "Prediksi perubahan dari rata-rata terbaru."]]],
    sources: { m5: { title: "Makridakis et al. 2022: M5 accuracy competition results", url: "https://doi.org/10.1016/j.ijforecast.2021.11.013" } },
  }),
  make({
    slug: "matrix-factorisation", name: "Matrix factorisation",
    headline: ["Describe people and items with the same few numbers", "Gambarkan orang dan barang dengan beberapa angka yang sama"],
    idea: [["A table of who bought what is mostly empty. Give every person and every item a short list of numbers, so that multiplying the two gives the known cells. The empty cells then fill themselves.", "Tabel siapa membeli apa sebagian besar kosong. Beri tiap orang dan barang daftar angka pendek, supaya perkaliannya menghasilkan sel yang diketahui. Sel kosong lalu terisi sendiri."],
      ["Nobody names the numbers. One may end up meaning outdoor gear, another price.", "Tidak ada yang menamai angkanya. Satu bisa berarti perlengkapan alam, yang lain harga."]],
    roles: ["features"], verdict: ["Rarely the final model. Its scores and vectors are strong columns for a ranker.", "Jarang menjadi model akhir. Skor dan vektornya adalah kolom kuat untuk ranker."],
    evidence: [["626", "Ariel Data Challenge 2024, 1st place: non-negative factorisation of the signals with rank 5 made up 20% of the blend.", "Ariel Data Challenge 2024, juara 1: faktorisasi non-negatif dari sinyal dengan rank 5 mengisi 20% blend."], ["487", "H&M 2022, 1st place: similarity between customers and items, learned from purchases alone, was a feature.", "H&M 2022, juara 1: kemiripan pelanggan dan barang, dipelajari dari pembelian saja, menjadi fitur."]],
    use: [["Two kinds of ids meet in one table: users and items, students and questions", "Dua jenis id bertemu di satu tabel: pengguna dan barang, siswa dan soal"], ["Most rows have at least five entries", "Sebagian besar baris punya minimal lima isian"]],
    avoid: [["New users or items appear in test. They have no numbers yet", "Pengguna atau barang baru muncul di test. Mereka belum punya angka"], ["Recent behaviour matters more than long-term taste", "Perilaku terbaru lebih penting dari selera jangka panjang"]],
    settings: [["factors", "8 to 64", "Few if the table is sparse.", "Sedikit kalau tabelnya banyak kosong."], ["regularisation", "tune first", "Keeps people with two purchases from getting wild numbers.", "Mencegah orang dengan dua pembelian mendapat angka liar."], ["counts", "log1p", "Twenty purchases are not twenty times the love.", "Dua puluh pembelian bukan berarti dua puluh kali lebih suka."]],
    mistakes: [[["Treating empty cells as dislikes in a rating table", "Menganggap sel kosong sebagai tidak suka di tabel rating"], ["Fit only the known cells. For purchases, use a method made for implicit data.", "Latih hanya di sel yang diketahui. Untuk pembelian, pakai metode untuk data implisit."]], [["Fitting on the full history, then building training rows from it", "Melatih di seluruh riwayat, lalu membuat baris latih darinya"], ["The vectors already know the purchase. Fit on days before the target only.", "Vektornya sudah tahu pembelian itu. Latih hanya di hari sebelum target."]]],
    code: { title: ["Fill in a rating table", "Mengisi tabel rating"], text: `import numpy as np

rng = np.random.default_rng(0)
people, films, true = 300, 80, 3
taste, trait = rng.normal(0, 0.8, (people, true)), rng.normal(0, 0.8, (films, true))
full = 3 + taste @ trait.T + rng.normal(0, 0.3, (people, films))
u, i = np.nonzero(rng.random((people, films)) < 0.2)            # one cell in five is known
r = full[u, i]
test = rng.random(len(r)) < 0.2
U, I, R = u[~test], i[~test], r[~test]

def als(k, penalty=2.0, rounds=15):
    """Fix the films and solve for the people, then the other way round."""
    mean = R.mean()
    P, Q = rng.normal(0, 0.1, (people, k + 1)), rng.normal(0, 0.1, (films, k + 1))
    P[:, 0] = 1                                                 # lets every film have its own average
    for _ in range(rounds):
        for A, B, own, other in ((P, Q, U, I), (Q, P, I, U)):
            for n in range(len(A)):
                m = own == n
                X = B[other[m]]
                A[n] = np.linalg.solve(X.T @ X + penalty * np.eye(k + 1), X.T @ (R[m] - mean))
    return mean + (P[u[test]] * Q[i[test]]).sum(1), mean + (P[U] * Q[I]).sum(1)

rmse = lambda a, b: np.sqrt(np.mean((a - b) ** 2))
print("everyone gets the average:", round(rmse(R.mean(), r[test]), 3))
for k in (1, 2, 3, 6, 12):
    new, seen = als(k)
    print(f"{k:2} factors  known cells {rmse(seen, R):.3f}  hidden cells {rmse(new, r[test]):.3f}")
`, result: ["The error on known cells keeps falling. The hidden cells tell you when to stop.", "Kesalahan di sel yang diketahui terus turun. Sel tersembunyi memberi tahu kapan berhenti."] },
    result: { key: "factors", title: ["It found the eight shelves on its own", "Ia menemukan delapan rak itu sendiri"],
      text: [`The shop case has eight categories, which the method never sees. It scored best with 8 factors (${num("factors", "factors", 8)}). With 2 it was at ${num("factors", "factors", 2)} and with 64 at ${num("factors", "factors", 64)}.`, `Kasus toko punya delapan kategori yang tidak pernah dilihat metode ini. Skornya terbaik dengan 8 faktor (${num("factors", "factors", 8)}). Dengan 2 skornya ${num("factors", "factors", 2)} dan dengan 64 ${num("factors", "factors", 64)}.`],
      action: ["Scan the number of factors in powers of two on a hidden fortnight.", "Uji jumlah faktor dalam kelipatan dua di dua minggu tersembunyi."] },
    quiz: [[["A new customer has bought nothing yet. What does the model say?", "Pelanggan baru belum membeli apa pun. Apa kata modelnya?"], [["Their exact taste", "Selera persisnya"], ["Nothing useful, fall back on popular items", "Tidak ada yang berguna, pakai barang populer"], ["The last customer's taste", "Selera pelanggan terakhir"]], 1, ["This is the cold start problem.", "Ini masalah cold start."]],
      [["How do most winners use the factors?", "Bagaimana kebanyakan juara memakai faktornya?"], [["As the submission", "Sebagai submission"], ["As columns for a ranking model", "Sebagai kolom untuk model ranking"], ["To delete rows", "Untuk menghapus baris"]], 1, ["The ranker can then mix taste with price and recency.", "Ranker lalu bisa mencampur selera dengan harga dan kebaruan."]]],
    sources: { koren: { title: "Koren, Bell and Volinsky 2009: Matrix factorization techniques for recommender systems", url: "https://doi.org/10.1109/MC.2009.263" }, nmf: { title: "scikit-learn: NMF", url: "https://scikit-learn.org/stable/modules/decomposition.html#nmf" } },
  }),
  make({
    slug: "ranking", name: "Ranking",
    headline: ["Learn the order, not the number", "Pelajari urutannya, bukan angkanya"],
    idea: [["A ranker compares items inside one group, such as all candidates for one customer. It is punished when a wanted item stands below an unwanted one, and more so near the top.", "Ranker membandingkan barang di dalam satu kelompok, misalnya semua kandidat untuk satu pelanggan. Ia dihukum kalau barang yang diinginkan ada di bawah yang tidak, dan lebih berat di dekat puncak."],
      ["In practice there are two stages. Simple rules pick 50 to 1,000 candidates, then the ranker sorts them.", "Dalam praktik ada dua tahap. Aturan sederhana memilih 50 sampai 1.000 kandidat, lalu ranker mengurutkannya."]],
    roles: ["main"], verdict: ["The second half of nearly every recommendation and search win.", "Paruh kedua dari hampir semua kemenangan rekomendasi dan pencarian."],
    evidence: [["532", "OTTO 2023, 1st place: about 1,200 candidates per session, sorted by a LightGBM ranker. One model scored 0.604, nine of them 0.605.", "OTTO 2023, juara 1: sekitar 1.200 kandidat per sesi, diurutkan ranker LightGBM. Satu model mendapat 0,604, sembilan model 0,605."], ["487", "H&M 2022, 1st place: called candidate generation the key, then boosted trees on user, item and pair features.", "H&M 2022, juara 1: menyebut pembuatan kandidat sebagai kunci, lalu boosting di fitur pengguna, barang, dan pasangannya."], ["632", "Eedi 2024, 1st place: the same two stages with language models as rankers.", "Eedi 2024, juara 1: dua tahap yang sama dengan model bahasa sebagai ranker."]],
    use: [["The metric is MAP@k, NDCG or recall@k", "Metriknya MAP@k, NDCG, atau recall@k"], ["Rows compete inside groups", "Barisnya bersaing di dalam kelompok"]],
    avoid: [["You need calibrated probabilities", "Kamu butuh peluang yang terkalibrasi"], ["Groups have a single candidate", "Kelompoknya hanya berisi satu kandidat"]],
    settings: [["objective", "lambdarank", "Compare with a plain binary classifier, which is often just as good.", "Bandingkan dengan pengklasifikasi biner biasa, yang sering sama baiknya."], ["group", "rows per customer, in order", "Sort the table by group first.", "Urutkan tabel menurut kelompok dulu."], ["candidates", "raise until recall flattens", "The ranker cannot find what is not in the list.", "Ranker tidak bisa menemukan yang tidak ada di daftar."], ["negatives", "sample 1 in 5 or fewer", "Saves memory with little loss.", "Menghemat memori dengan kerugian kecil."]],
    mistakes: [[["Tuning the ranker while candidates miss half the answers", "Tuning ranker saat kandidat melewatkan setengah jawaban"], ["Measure recall of the candidates first. It is the ceiling.", "Ukur recall kandidat dulu. Itulah batas atasnya."]], [["Building features from days that include the target", "Membuat fitur dari hari yang memuat target"], ["Features from before the cut, labels from after it.", "Fitur dari sebelum batas, label dari sesudahnya."]]],
    code: { title: ["A ranker, a classifier and the popular list", "Ranker, pengklasifikasi, dan daftar populer"], text: `import lightgbm as lgb
import numpy as np
from sklearn.metrics import ndcg_score

rng = np.random.default_rng(0)
people, items = 1200, 40                                        # 40 candidates for every person
price, popular = rng.normal(size=items), rng.normal(size=items)
budget, mood = rng.normal(size=people), rng.normal(size=people)  # mood shifts everything a person buys
P, I = np.repeat(np.arange(people), items), np.tile(np.arange(items), people)
fit = -np.abs(price[I] - budget[P]) + 0.5 * popular[I]
bought = (rng.random(len(P)) < 1 / (1 + np.exp(-(3 * fit + 2 * mood[P] - 1)))).astype(int)
X = np.c_[price[I], budget[P], popular[I], price[I] - budget[P]]

cut = 800 * items                                               # split by person, never inside a person
settings = dict(n_estimators=150, learning_rate=0.05, num_leaves=15, verbose=-1, random_state=0)
rank = lgb.LGBMRanker(**settings).fit(X[:cut], bought[:cut], group=[items] * 800)
label = lgb.LGBMClassifier(**settings).fit(X[:cut], bought[:cut])

Y = bought[cut:].reshape(-1, items)
keep = Y.sum(1) > 0
def score(s):
    return ndcg_score(Y[keep], np.asarray(s).reshape(-1, items)[keep], k=10)
print("most popular first", round(score(popular[I[cut:]]), 3))
print("classifier        ", round(score(label.predict_proba(X[cut:])[:, 1]), 3))
print("ranker            ", round(score(rank.predict(X[cut:])), 3))
`, result: ["The classifier is a serious rival. Always train both and keep the one your folds prefer.", "Pengklasifikasinya pesaing serius. Selalu latih keduanya dan simpan yang disukai fold-mu."] },
    result: { key: "candidates", title: ["More candidates raise the ceiling, not always the score", "Lebih banyak kandidat menaikkan batas atas, belum tentu skornya"],
      text: [`In the shop case, 20 candidates contained ${num("candidates", "reachable", 20, 2)} of the true purchases and 160 contained ${num("candidates", "reachable", 160, 2)}. The ranker's score only went from ${num("candidates", "ranker", 20)} to ${num("candidates", "ranker", 160)}, and stopped at 40.`, `Di kasus toko, 20 kandidat memuat ${num("candidates", "reachable", 20, 2)} pembelian asli dan 160 memuat ${num("candidates", "reachable", 160, 2)}. Skor ranker hanya naik dari ${num("candidates", "ranker", 20)} ke ${num("candidates", "ranker", 160)}, dan berhenti di 40.`],
      action: ["When the curve is flat, stop adding candidates and look for features that tell them apart.", "Saat kurvanya datar, berhenti menambah kandidat dan cari fitur yang membedakan mereka."] },
    quiz: [[["The right item is in place 11 and the metric is MAP@10. What is the score for that person?", "Barang yang benar ada di posisi 11 dan metriknya MAP@10. Berapa skor orang itu?"], [["1/11", "1/11"], ["0", "0"], ["1/10", "1/10"]], 1, ["Only the first ten places count.", "Hanya sepuluh posisi pertama yang dihitung."]],
      [["How do you make folds?", "Bagaimana kamu membuat fold?"], [["Random rows", "Baris acak"], ["Whole customers, or by time", "Pelanggan utuh, atau menurut waktu"], ["Per item", "Per barang"]], 1, ["Rows of one group must stay together.", "Baris dari satu kelompok harus tetap bersama."]]],
    sources: { burges: { title: "Burges 2010: From RankNet to LambdaRank to LambdaMART", url: "https://www.microsoft.com/en-us/research/publication/from-ranknet-to-lambdarank-to-lambdamart-an-overview/" }, lgbm: { title: "LightGBM: Parameters", url: "https://lightgbm.readthedocs.io/en/stable/Parameters.html" } },
  }),
  make({
    slug: "graph-networks", name: "Graph networks",
    headline: ["Each row asks its neighbours", "Tiap baris bertanya pada tetangganya"],
    idea: [["When rows are linked, such as papers that cite, atoms that bond or accounts that send money, the neighbours carry information. A graph layer averages the neighbours, mixes that with the row itself and repeats.", "Kalau barisnya bertaut, seperti makalah yang mengutip, atom yang berikatan, atau rekening yang mengirim uang, tetangganya membawa informasi. Lapisan graf merata-ratakan tetangga, mencampurnya dengan baris itu sendiri, lalu mengulang."],
      ["Two layers let a row hear from neighbours of neighbours. With too many layers, everyone hears everyone and all rows look alike.", "Dua lapisan membuat baris mendengar tetangga dari tetangganya. Dengan terlalu banyak lapisan, semua mendengar semua dan semua baris jadi mirip."]],
    roles: ["main", "features"], verdict: ["Wins when links are the data. Elsewhere, neighbour averages as columns for boosting do most of the work.", "Menang kalau tautannya adalah datanya. Di tempat lain, rata-rata tetangga sebagai kolom untuk boosting sudah mengerjakan sebagian besarnya."],
    evidence: [["581", "Google Fast or Slow 2023, 1st place: GraphSAGE layers with attention over the graph of a program.", "Google Fast or Slow 2023, juara 1: lapisan GraphSAGE dengan attention di graf sebuah program."], ["545", "IceCube 2023, 1st place: graph layers linking nearby sensors, followed by a transformer.", "IceCube 2023, juara 1: lapisan graf yang menghubungkan sensor berdekatan, diikuti transformer."], ["642", "CIBMTR 2025, 1st place: linked each patient to the 25 most similar ones. Useful in the blend, slightly weaker alone.", "CIBMTR 2025, juara 1: menghubungkan tiap pasien dengan 25 yang paling mirip. Berguna di blend, sedikit lebih lemah sendirian."]],
    use: [["Links come with the data: molecules, roads, citations, payments", "Tautannya ada di data: molekul, jalan, kutipan, pembayaran"], ["Linked rows often share the answer", "Baris yang bertaut sering punya jawaban sama"]],
    avoid: [["You would have to invent the links", "Kamu harus mengarang tautannya"], ["Label flow already scores the same", "Aliran label sudah mendapat skor yang sama"]],
    settings: [["layers", "2 or 3", "How far news travels.", "Seberapa jauh informasi berjalan."], ["self loop", "always", "Without it a row forgets itself.", "Tanpanya, baris melupakan dirinya sendiri."], ["dropout", "0.5", "Small graphs overfit fast.", "Graf kecil cepat overfit."], ["sampling", "10 to 25 neighbours", "Needed for graphs with millions of links.", "Dibutuhkan untuk graf dengan jutaan tautan."]],
    mistakes: [[["Making folds without thinking about links", "Membuat fold tanpa memikirkan tautan"], ["Copy the test: are test rows linked to train rows there? If not, split by connected parts.", "Tiru test-nya: apakah baris test bertaut dengan baris train di sana? Kalau tidak, bagi menurut bagian yang terhubung."]], [["Starting with the deepest network", "Mulai dengan jaringan terdalam"], ["Try label flow and neighbour averages first. They take minutes.", "Coba aliran label dan rata-rata tetangga dulu. Hanya butuh beberapa menit."]]],
    code: { title: ["A graph network without extra packages", "Jaringan graf tanpa paket tambahan"], text: `import numpy as np
import torch
from scipy import sparse
from torch import nn

rng = np.random.default_rng(0)
torch.manual_seed(0)
n = 900
y = rng.integers(0, 3, n)
X = np.eye(3)[y] * 0.8 + rng.normal(0, 1, (n, 3))                # weak clues of its own
a, b = rng.integers(0, n, (2, 40_000))
keep = (a != b) & (rng.random(40_000) < np.where(y[a] == y[b], 0.12, 0.02))   # links prefer the same class
a, b = a[keep], b[keep]
A = sparse.csr_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (n, n))
known = np.arange(n) < 200                                       # labels for 200 of 900

vote = np.where(known[:, None], np.eye(3)[y], 1 / 3)
for _ in range(10):                                              # labels flow, known ones stay fixed
    vote = np.where(known[:, None], np.eye(3)[y], A @ vote / np.maximum(1, A.sum(1)).A)

S = A + sparse.eye(n)                                            # a row also listens to itself
d = np.asarray(S.sum(1)).ravel() ** -0.5
S = (sparse.diags(d) @ S @ sparse.diags(d)).tocoo()
S = torch.sparse_coo_tensor(np.stack([S.row, S.col]).astype(np.int64), S.data.astype(np.float32), (n, n)).coalesce()
T, Y = torch.tensor(X, dtype=torch.float32), torch.tensor(y)

class GCN(nn.Module):
    def __init__(self, links):
        super().__init__()
        self.one, self.two, self.links = nn.Linear(3, 32), nn.Linear(32, 3), links
    def forward(self, x):
        pass_on = (lambda h: S @ h) if self.links else (lambda h: h)
        x = torch.relu(pass_on(self.one(x)))
        return pass_on(self.two(nn.functional.dropout(x, 0.5, self.training)))
def score(links):
    net = GCN(links)
    opt = torch.optim.Adam(net.parameters(), 0.01, weight_decay=5e-4)
    for _ in range(200):
        loss = nn.functional.cross_entropy(net(T)[known], Y[known])
        opt.zero_grad(); loss.backward(); opt.step()
    with torch.no_grad():
        return (net.eval()(T).argmax(1).numpy() == y)[~known].mean()
print(len(a), "links,", f"{(y[a] == y[b]).mean():.0%} inside one class")
print("own columns only ", round(score(False), 3))
print("labels flowing   ", round((vote.argmax(1) == y)[~known].mean(), 3))
print("graph network    ", round(score(True), 3))
`, result: ["The links are worth far more than the columns. Here simply letting the labels flow even beats the network, so always try it first.", "Tautannya jauh lebih berharga dari kolomnya. Di sini membiarkan label mengalir bahkan mengalahkan jaringannya, jadi selalu coba itu dulu."] },
    result: { key: "graph", title: ["Depth helps, then everything collapses", "Kedalaman membantu, lalu semuanya runtuh"],
      text: [`On the citation case, a network without links scored ${num("graph", "gcn", 0, 2)}. Two layers reached ${num("graph", "gcn", 2, 2)} and five ${num("graph", "gcn", 5, 2)}. With twelve it fell to ${num("graph", "gcn", 12, 2)}, the level of guessing one field for all.`, `Di kasus kutipan, jaringan tanpa tautan mendapat ${num("graph", "gcn", 0, 2)}. Dua lapisan mencapai ${num("graph", "gcn", 2, 2)} dan lima ${num("graph", "gcn", 5, 2)}. Dengan dua belas ia jatuh ke ${num("graph", "gcn", 12, 2)}, setara menebak satu bidang untuk semua.`],
      action: ["Try 1 to 5 layers. If you need more, add skips as in a ResNet.", "Coba 1 sampai 5 lapisan. Kalau butuh lebih, tambahkan sambungan lompat seperti di ResNet."] },
    quiz: [[["Linked rows share a label 25% of the time, with four equal classes. Do the links help?", "Baris bertaut punya label sama 25% dari waktu, dengan empat kelas seimbang. Apakah tautannya membantu?"], [["Yes, a lot", "Ya, banyak"], ["No, that is chance level", "Tidak, itu setingkat kebetulan"], ["Only with more layers", "Hanya dengan lebih banyak lapisan"]], 1, ["Measure this before you build anything.", "Ukur ini sebelum membangun apa pun."]],
      [["After ten layers all rows have the same output. What happened?", "Setelah sepuluh lapisan semua baris punya keluaran sama. Apa yang terjadi?"], [["Oversmoothing", "Oversmoothing"], ["A leak", "Kebocoran"], ["Too few epochs", "Epoch kurang"]], 0, ["Averages of averages end up equal.", "Rata-rata dari rata-rata akhirnya sama."]]],
    sources: { gcn: arxiv("1609.02907", "Kipf and Welling 2016: Graph convolutional networks"), sage: arxiv("1706.02216", "Hamilton et al. 2017: GraphSAGE") },
  }),
  make({
    slug: "reinforcement-learning", name: "Reinforcement learning",
    headline: ["Learn by playing, not from labels", "Belajar dengan bermain, bukan dari label"],
    idea: [["An agent sees a situation, chooses a move and gets points, often much later. It has to find out which move deserved them. Millions of games replace the training table.", "Agen melihat situasi, memilih gerakan, dan mendapat poin, sering kali jauh kemudian. Ia harus mencari tahu gerakan mana yang layak mendapatkannya. Jutaan permainan menggantikan tabel latih."],
      ["You only need it for simulation competitions, where you submit a player and not a file of predictions.", "Kamu hanya membutuhkannya di kompetisi simulasi, saat yang dikirim adalah pemain, bukan file prediksi."]],
    roles: ["main"], verdict: ["The way to the top in recent game competitions, if you have the computing power. Good rules still win some.", "Jalan ke puncak di kompetisi permainan terbaru, kalau kamu punya daya komputasi. Aturan yang bagus masih memenangkan sebagian."],
    evidence: [["722", "Kaggriculture 2026, 1st place of 10,148 teams: copied good players first, then improved by playing against itself with PPO.", "Kaggriculture 2026, juara 1 dari 10.148 tim: meniru pemain bagus dulu, lalu membaik dengan bermain melawan diri sendiri memakai PPO."], ["711", "Orbit Wars 2026, 1st place: one large transformer, 15 billion steps of self-play, no copying at all.", "Orbit Wars 2026, juara 1: satu transformer besar, 15 miliar langkah bermain melawan diri sendiri, tanpa meniru."], ["501", "Kore 2022, 1st place: joined to learn reinforcement learning, then won with hand-written rules and tuned numbers.", "Kore 2022, juara 1: ikut untuk belajar reinforcement learning, lalu menang dengan aturan tulisan tangan dan angka yang di-tuning."]],
    use: [["The competition gives you a simulator", "Kompetisinya memberi simulator"], ["Moves now change what happens later", "Gerakan sekarang mengubah kejadian nanti"]],
    avoid: [["You have labels. Supervised learning is far cheaper", "Kamu punya label. Supervised learning jauh lebih murah"], ["The simulator runs only a few games per second", "Simulatornya hanya bisa beberapa permainan per detik"]],
    settings: [["algorithm", "PPO", "The most forgiving choice.", "Pilihan yang paling pemaaf."], ["discount", "0.99 to 0.999", "How much later points count. Long games need a high one.", "Seberapa besar poin nanti dihitung. Permainan panjang butuh yang tinggi."], ["exploration", "high, then lower", "Too little, and it never sees the better way.", "Terlalu sedikit, dan ia tidak pernah melihat jalan yang lebih baik."], ["reward", "win or loss, plus small hints", "Agents exploit every hint. Watch their games.", "Agen mengakali tiap petunjuk. Tonton permainannya."]],
    mistakes: [[["Writing the network before the simulator is fast", "Menulis jaringan sebelum simulatornya cepat"], ["Speed of play decides the result. Rewrite the game in a fast language or in arrays first.", "Kecepatan bermain menentukan hasil. Tulis ulang permainannya dalam bahasa cepat atau array dulu."]], [["Judging an agent by its training points", "Menilai agen dari poin latihannya"], ["Let it play older versions of itself and simple rule players.", "Biarkan ia bermain melawan versi lamanya dan pemain dengan aturan sederhana."]]],
    code: { title: ["Q-learning on a frozen lake", "Q-learning di danau beku"], text: `import numpy as np

LAKE = ["S...", ".H.H", "...H", "H..G"]                          # H is a hole, G the goal
MOVE = [(-1, 0), (0, 1), (1, 0), (0, -1)]
rng = np.random.default_rng(0)

def step(s, a, slip=0.1):
    if rng.random() < slip:                                     # sometimes you slide in a random direction
        a = rng.integers(4)
    r, c = np.clip(divmod(s, 4) + np.array(MOVE[a]), 0, 3)
    kind = LAKE[r][c]
    return r * 4 + c, {"H": -1.0, "G": 1.0}.get(kind, -0.01), kind in "HG"

def play(Q, explore, learn=0.0, discount=0.98):
    s = 0
    for _ in range(100):
        a = rng.integers(4) if rng.random() < explore else int(Q[s].argmax())
        after, reward, done = step(s, a)
        goal = reward + (0 if done else discount * Q[after].max())
        Q[s, a] += learn * (goal - Q[s, a])                     # move the guess towards what happened
        s = after
        if done:
            return reward > 0
    return False

Q = np.zeros((16, 4))
for games in range(0, 5001):
    if games in (0, 100, 500, 2000, 5000):
        print(f"after {games:4} games: reaches the goal {np.mean([play(Q, 0) for _ in range(500)]):.0%} of the time")
    play(Q, explore=max(0.05, 1 - games / 1500), learn=0.1)
for r in range(4):
    print("".join(LAKE[r][c] if LAKE[r][c] in "HG" else "^>v<"[Q[4 * r + c].argmax()] for c in range(4)))
`, result: ["The arrows keep away from the holes, because it slides now and then.", "Panahnya menjauh dari lubang, karena ia kadang tergelincir."] },
    quiz: [[["You have 50,000 labelled rows and a CSV to submit. Reinforcement learning?", "Kamu punya 50.000 baris berlabel dan CSV untuk dikirim. Reinforcement learning?"], [["Yes, it is the most modern", "Ya, paling modern"], ["No, train a normal model", "Tidak, latih model biasa"], ["Yes, for the last 1%", "Ya, untuk 1% terakhir"]], 1, ["Labels already tell you the right answer for each row.", "Label sudah memberi tahu jawaban benar untuk tiap baris."]],
      [["Your agent never explores. What happens?", "Agenmu tidak pernah menjelajah. Apa yang terjadi?"], [["It learns faster", "Belajar lebih cepat"], ["It repeats the first thing that worked", "Ia mengulang hal pertama yang berhasil"], ["It plays randomly", "Ia bermain acak"]], 1, ["Better ways stay unseen.", "Jalan yang lebih baik tidak pernah terlihat."]]],
    sources: { sutton: { title: "Sutton and Barto: Reinforcement learning, an introduction", url: "http://incompleteideas.net/book/the-book-2nd.html" }, ppo: arxiv("1707.06347", "Schulman et al. 2017: PPO") },
  }),
];
