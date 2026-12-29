import { make, num } from "./make";

const arxiv = (id: string, title: string) => ({ title, url: `https://arxiv.org/abs/${id}` });
const mlContests = { title: "ML Contests: State of ML competitions 2025", url: "https://mlcontests.com/state-of-machine-learning-competitions-2025" };
const hf = (page: string, title: string) => ({ title: `Hugging Face: ${title}`, url: `https://huggingface.co/docs/transformers/${page}` });
/** Fine-tuning code shared by the encoder lessons. Only the marked lines differ. */
const encoder = (model: string, length: number, rate: string, note: string) => `# pip install transformers accelerate. Run it on a Kaggle GPU with train.csv and test.csv of the reviews case.
import numpy as np, pandas as pd, torch
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold
from transformers import AutoModelForSequenceClassification, AutoTokenizer, DataCollatorWithPadding, Trainer, TrainingArguments, set_seed

NAME, LENGTH = "${model}", ${length}${note}
train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
tok = AutoTokenizer.from_pretrained(NAME)

def encode(text):
    ids = tok(text, add_special_tokens=False)["input_ids"]
    room = LENGTH - tok.num_special_tokens_to_add()
    if len(ids) > room:                                       # keep the start and the end, drop the middle
        ids = ids[:room // 2] + ids[-(room - room // 2):]
    ids = tok.build_inputs_with_special_tokens(ids)
    return {"input_ids": ids, "attention_mask": [1] * len(ids)}

X, T, y = [encode(t) for t in train.text], [encode(t) for t in test.text], train.positive.to_numpy()
oof, pred = np.zeros(len(X)), np.zeros(len(T))
folds = StratifiedGroupKFold(5, shuffle=True, random_state=0)
for fold, (a, b) in enumerate(folds.split(train, y, groups=train.text)):   # exact copies stay together
    set_seed(fold)
    net = AutoModelForSequenceClassification.from_pretrained(NAME, num_labels=1)
    args = TrainingArguments(f"out{fold}", learning_rate=${rate}, num_train_epochs=3, warmup_ratio=0.1, weight_decay=0.01,
                             per_device_train_batch_size=16, per_device_eval_batch_size=64, fp16=True, save_strategy="no", report_to="none")
    class Net(Trainer):
        def compute_loss(self, model, inputs, return_outputs=False, **_):
            goal = inputs.pop("labels").float()
            out = model(**inputs)
            loss = torch.nn.functional.binary_cross_entropy_with_logits(out.logits[:, 0].float(), goal)
            return (loss, out) if return_outputs else loss
    rows = [X[i] | {"labels": int(y[i])} for i in a]
    trainer = Net(net, args, train_dataset=rows, data_collator=DataCollatorWithPadding(tok))
    trainer.train()
    oof[b] = trainer.predict([X[i] | {"labels": 0} for i in b]).predictions[:, 0]
    pred += trainer.predict([t | {"labels": 0} for t in T]).predictions[:, 0] / 5
    print(fold, roc_auc_score(y[b], oof[b]))
print("all folds", roc_auc_score(y, oof))
pd.DataFrame({"id": test.id, "positive": pred}).to_csv("submission.csv", index=False)
`;

export const textLessons = [
  make({
    slug: "tfidf", name: "TF-IDF",
    headline: ["Count the words, and trust the rare ones more", "Hitung katanya, dan lebih percaya pada yang jarang"],
    idea: [["Every word becomes a column. A word scores high when it appears often in this text and in few other texts. \"The\" is worth almost nothing, \"flimsy\" a lot.", "Tiap kata menjadi kolom. Nilainya tinggi kalau sering muncul di teks ini dan jarang di teks lain. \"The\" hampir tidak bernilai, \"flimsy\" sangat bernilai."],
      ["It forgets the order of the words. A linear model on top still gets surprisingly far, in seconds and without a GPU.", "Ia lupa urutan katanya. Model linear di atasnya tetap bisa sangat jauh, dalam hitungan detik dan tanpa GPU."]],
    roles: ["baseline", "features"], verdict: ["Your first text submission, and still a source of columns for boosted trees.", "Submission teks pertamamu, dan masih menjadi sumber kolom untuk boosting."],
    evidence: [["592", "Writing Quality 2024, 1st place: tf-idf of typing events, words and characters, squeezed with SVD and given to boosted trees.", "Writing Quality 2024, juara 1: tf-idf dari kejadian mengetik, kata, dan karakter, diperas dengan SVD lalu diberikan ke boosting."], ["540", "Learning Equality 2023, 1st place: four-letter tf-idf helped find candidate pairs in many languages.", "Learning Equality 2023, juara 1: tf-idf empat huruf membantu mencari pasangan kandidat di banyak bahasa."], ["100", "Facebook Keyword Extraction 2013, 1st place: tf-idf with one linear model per tag.", "Facebook Keyword Extraction 2013, juara 1: tf-idf dengan satu model linear per tag."]],
    use: [["You need a score to beat on the first day", "Kamu butuh skor pembanding di hari pertama"], ["Single words or codes carry the answer", "Jawabannya ada di kata atau kode tertentu"], ["You want text columns inside a table model", "Kamu ingin kolom teks di dalam model tabel"]],
    avoid: [["Meaning depends on word order or on irony", "Artinya bergantung pada urutan kata atau ironi"], ["Train and test use different words for the same thing", "Train dan test memakai kata berbeda untuk hal yang sama"]],
    settings: [["ngram_range", "(1, 2)", "Pairs of words catch \"not good\". Triples rarely pay for their size.", "Pasangan kata menangkap \"tidak bagus\". Tiga kata jarang sepadan dengan ukurannya."], ["analyzer", "word, then char_wb", "Pieces of 2 to 5 letters survive typos and joined words.", "Potongan 2 sampai 5 huruf tahan typo dan kata yang menempel."], ["min_df", "2 to 5", "Drops words seen once, which a model can only memorise.", "Membuang kata yang muncul sekali, yang hanya bisa dihafal model."], ["sublinear_tf", "True", "The tenth \"great\" counts less than the first.", "\"Great\" kesepuluh dihitung lebih kecil dari yang pertama."]],
    mistakes: [[["Removing stop words out of habit", "Membuang stop word karena kebiasaan"], ["\"Not\" is on many stop word lists. In a sentiment task you would delete the answer.", "\"Not\" ada di banyak daftar stop word. Di tugas sentimen kamu menghapus jawabannya."]], [["Giving 100,000 sparse columns to a tree", "Memberi 100.000 kolom kosong ke pohon"], ["Use a linear model, or squeeze to 50 to 200 columns with SVD first.", "Pakai model linear, atau peras dulu ke 50 sampai 200 kolom dengan SVD."]]],
    code: { title: ["Words and pieces of words together", "Kata dan potongan kata bersama"], text: `import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline, make_union

rng = np.random.default_rng(0)
good, bad = ["great", "solid", "comfortable", "lovely", "bagus", "nyaman"], ["horrible", "flimsy", "broken", "useless", "buruk", "ringkih"]
things = ["strap", "battery", "screen", "colour", "button", "handle"]
def typo(w):                                                   # swap two letters in one word out of four
    i = rng.integers(0, len(w) - 1)
    return w[:i] + w[i + 1] + w[i] + w[i + 2:] if rng.random() < 0.25 else w
def review(label):
    lines = []
    for _ in range(rng.integers(1, 4)):
        said = label if rng.random() < 0.85 else 1 - label      # people contradict themselves
        no = rng.random() < 0.3
        word = rng.choice(good if said != no else bad)
        lines.append(f"the {rng.choice(things)} is {'not ' if no else ''}{typo(word)}")
    return ". ".join(lines)
y = rng.integers(0, 2, 1500)
texts = [review(k) for k in y]
print(texts[0], "|", y[0])

word = lambda n: TfidfVectorizer(ngram_range=(1, n), min_df=2, sublinear_tf=True)
char = lambda: TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=2, sublinear_tf=True)
for name, text_to_numbers in {"single words": word(1), "plus pairs": word(2), "pieces of words": char(), "pairs and pieces": make_union(word(2), char())}.items():
    model = make_pipeline(text_to_numbers, LogisticRegression(C=3, max_iter=1000))
    print(f"{name:18}", round(cross_val_score(model, texts, y, cv=5, scoring="roc_auc").mean(), 4))
`, result: ["Single words cannot tell \"solid\" from \"not solid\". Pairs can. The pieces add nothing here, because every typo also appears in training. The experiment above shows when they do.", "Kata tunggal tidak bisa membedakan \"solid\" dari \"not solid\". Pasangan bisa. Potongannya tidak menambah apa pun di sini, karena tiap typo juga muncul di data latih. Eksperimen di atas menunjukkan kapan ia membantu."] },
    result: { key: "tfidf", title: ["Words break when people mistype", "Kata rusak saat orang salah ketik"],
      text: [`Trained on the same reviews, whole words lead on the usual text (${num("tfidf", "words", 0)} against ${num("tfidf", "characters", 0)}). When 60 of 100 words in new reviews get a typo, words fall to ${num("tfidf", "words", 60)} and pieces of words only to ${num("tfidf", "characters", 60)}.`, `Dilatih di ulasan yang sama, kata utuh unggul di teks biasa (${num("tfidf", "words", 0)} lawan ${num("tfidf", "characters", 0)}). Saat 60 dari 100 kata di ulasan baru salah ketik, kata turun ke ${num("tfidf", "words", 60)} dan potongan kata hanya ke ${num("tfidf", "characters", 60)}.`],
      action: ["Check how messy the test text is. If it is worse than train, put pieces of words into the blend.", "Periksa seberapa kotor teks test. Kalau lebih parah dari train, masukkan potongan kata ke blend."] },
    quiz: [[["Which word gets a weight near the bottom in every review?", "Kata mana yang bobotnya hampir terendah di setiap ulasan?"], [["the", "the"], ["ringkih", "ringkih"], ["useless", "useless"]], 0, ["It appears in nearly every text, so it tells you nothing about this one.", "Ia muncul di hampir semua teks, jadi tidak memberi tahu apa pun tentang teks ini."]],
      [["You fit the vectoriser on train and test together. Is that cheating?", "Kamu melatih vectorizer di train dan test bersama. Curang?"], [["Yes, always", "Ya, selalu"], ["No labels are used, so it is fine if the rules allow using the test text", "Label tidak dipakai, jadi boleh kalau aturan mengizinkan memakai teks test"], ["Only for short texts", "Hanya untuk teks pendek"]], 1, ["In a hidden-test competition the test text may simply not be there, so write code that works without it.", "Di kompetisi dengan test tersembunyi, teks test bisa saja tidak tersedia, jadi tulis kode yang jalan tanpanya."]]],
    sources: { sk: { title: "scikit-learn: Text feature extraction", url: "https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction" } },
  }),
  make({
    slug: "word-vectors", name: "Word vectors",
    headline: ["Words used in the same places get the same numbers", "Kata yang dipakai di tempat sama mendapat angka yang mirip"],
    idea: [["Read a lot of text and note which words stand near each other. Give every word 100 to 300 numbers so that words with the same neighbours end up close.", "Baca banyak teks dan catat kata mana yang berdekatan. Beri tiap kata 100 sampai 300 angka supaya kata dengan tetangga yang sama jadi berdekatan."],
      ["Each word has one fixed vector, so \"bank\" by the river and \"bank\" with money share it. Transformers fixed that later.", "Tiap kata punya satu vektor tetap, jadi \"bisa\" yang berarti mampu dan \"bisa\" ular memakai yang sama. Transformer memperbaikinya kemudian."]],
    roles: ["features"], verdict: ["Won text competitions until 2019. Today mostly used on ids: items, pages, players.", "Memenangkan kompetisi teks sampai 2019. Sekarang lebih sering dipakai pada id: barang, halaman, pemain."],
    evidence: [["487", "H&M 2022, 1st place: word2vec on shopping histories measured how alike two items are.", "H&M 2022, juara 1: word2vec di riwayat belanja mengukur kemiripan dua barang."], ["303", "Quora Insincere Questions 2019, 1st place: a mix of two public vector sets, with as many words matched as possible.", "Quora Insincere Questions 2019, juara 1: campuran dua set vektor publik, dengan sebanyak mungkin kata yang cocok."], ["262", "Toxic Comments 2018, 1st place: fastText and GloVe vectors under recurrent networks.", "Toxic Comments 2018, juara 1: vektor fastText dan GloVe di bawah jaringan recurrent."]],
    use: [["You have long lists of ids in order: clicks, songs, purchases", "Kamu punya daftar id berurutan: klik, lagu, pembelian"], ["You need something light that runs in milliseconds", "Kamu butuh sesuatu yang ringan dan jalan dalam milidetik"]],
    avoid: [["You can afford a transformer for text", "Kamu sanggup memakai transformer untuk teks"], ["You would train the vectors on a few thousand short texts", "Vektornya akan dilatih di beberapa ribu teks pendek saja"]],
    settings: [["vector_size", "100", "More numbers need more text.", "Lebih banyak angka butuh lebih banyak teks."], ["window", "5", "Small windows learn grammar, large ones topics. For baskets use the whole basket.", "Jendela kecil belajar tata bahasa, besar belajar topik. Untuk keranjang, pakai seluruh keranjang."], ["min_count", "5", "Rare words get poor vectors.", "Kata langka mendapat vektor yang buruk."]],
    mistakes: [[["Cleaning before you check the vectors", "Membersihkan sebelum memeriksa vektornya"], ["Count how many of your words have a vector, then clean only what is missing. The Quora winners kept capitals for this reason.", "Hitung berapa katamu yang punya vektor, lalu bersihkan hanya yang tidak ada. Juara Quora mempertahankan huruf besar karena ini."]], [["Expecting opposites to be far apart", "Berharap lawan kata berjauhan"], ["\"Great\" and \"terrible\" fill the same slots in a sentence, so their vectors are close.", "\"Bagus\" dan \"buruk\" mengisi tempat yang sama di kalimat, jadi vektornya dekat."]]],
    code: { title: ["Vectors for products from shopping baskets", "Vektor produk dari keranjang belanja"], text: `import numpy as np
from scipy.sparse import csr_matrix
from sklearn.decomposition import TruncatedSVD

rng = np.random.default_rng(0)
shelf = {"tent": 0, "stove": 0, "sleeping bag": 0, "torch": 0, "flour": 1, "sugar": 1, "butter": 1, "eggs": 1, "ball": 2, "whistle": 2, "boots": 2, "shin pads": 2}
items = list(shelf); group = np.array(list(shelf.values()))
baskets = []
for _ in range(3000):                                          # most of a basket comes from one hobby
    own = rng.integers(0, 3)
    p = np.where(group == own, 0.9 / 4, 0.1 / 8)
    baskets.append(rng.choice(len(items), rng.integers(2, 5), replace=False, p=p))

near = np.zeros((len(items), len(items)))                      # how often two items share a basket
for b in baskets:
    for i in b:
        for j in b:
            near[i, j] += i != j
total, each = near.sum(), near.sum(1)
pmi = np.maximum(0, np.log((near * total + 1e-9) / np.outer(each, each)))   # more often than chance?
vec = TruncatedSVD(3, random_state=0).fit_transform(csr_matrix(pmi))
vec /= np.linalg.norm(vec, axis=1, keepdims=True)

alike = vec @ vec.T
np.fill_diagonal(alike, -1)
for name in ("tent", "sugar", "boots"):
    best = alike[items.index(name)].argsort()[::-1][:3]
    print(f"{name:7}->", ", ".join(f"{items[i]} {alike[items.index(name), i]:.2f}" for i in best))
print("nearest item is from the same hobby:", f"{(group[alike.argmax(1)] == group).mean():.0%}")
`, result: ["This counts neighbours and squeezes the table, which gives nearly the same result as word2vec. With the gensim package it is one line: Word2Vec(sentences).", "Ini menghitung tetangga lalu memeras tabelnya, hasilnya hampir sama dengan word2vec. Dengan paket gensim cukup satu baris: Word2Vec(sentences)."] },
    result: { key: "word_vectors", title: ["Home-made vectors lose to plain counting", "Vektor buatan sendiri kalah dari hitungan biasa"],
      text: [`Vectors learned from only 7,000 reviews reached ${num("word_vectors", "vectors", 3000)} with 3,000 labels. TF-IDF reached ${num("word_vectors", "tfidf", 3000)}. The averages mix good and bad words, because both appear in the same places.`, `Vektor yang dipelajari dari hanya 7.000 ulasan mencapai ${num("word_vectors", "vectors", 3000)} dengan 3.000 label. TF-IDF mencapai ${num("word_vectors", "tfidf", 3000)}. Rata-ratanya mencampur kata bagus dan buruk, karena keduanya muncul di tempat yang sama.`],
      action: ["Use vectors that someone trained on billions of words, or keep the idea for ids.", "Pakai vektor yang dilatih orang lain di miliaran kata, atau simpan idenya untuk id."] },
    quiz: [[["\"Great\" and \"awful\" have similar vectors. Why?", "\"Bagus\" dan \"buruk\" punya vektor mirip. Mengapa?"], [["The training failed", "Latihannya gagal"], ["They stand next to the same words", "Mereka berdiri di dekat kata yang sama"], ["They have the same length", "Panjangnya sama"]], 1, ["The method learns where a word fits, not if it is praise.", "Metodenya belajar di mana kata cocok, bukan apakah kata itu pujian."]],
      [["Where would you try word2vec in a shop competition?", "Di mana kamu mencoba word2vec di kompetisi toko?"], [["On the item ids in each customer's history", "Di id barang dalam riwayat tiap pelanggan"], ["On the prices", "Di harga"], ["On the row numbers", "Di nomor baris"]], 0, ["A history is a sentence and each item is a word.", "Riwayat adalah kalimat dan tiap barang adalah kata."]]],
    sources: { w2v: arxiv("1301.3781", "Mikolov et al. 2013: Efficient estimation of word representations"), fasttext: arxiv("1607.04606", "Bojanowski et al. 2016: Enriching word vectors with subword information") },
  }),
  make({
    slug: "rnn", name: "RNN, LSTM and GRU",
    headline: ["Read one step at a time and carry a memory", "Membaca selangkah demi selangkah sambil membawa ingatan"],
    idea: [["A recurrent network walks through a sequence. At each step it mixes the new value with a small memory of everything before it. LSTM and GRU add gates that decide what to keep and what to forget.", "Jaringan recurrent berjalan menyusuri urutan. Di tiap langkah ia mencampur nilai baru dengan ingatan kecil dari semua sebelumnya. LSTM dan GRU menambah gerbang yang menentukan apa yang disimpan dan dilupakan."],
      ["For text, transformers took over. For numbers over time, such as sensors, prices and energy, GRUs still win places in ensembles.", "Untuk teks, transformer mengambil alih. Untuk angka dari waktu ke waktu, seperti sensor, harga, dan energi, GRU masih mendapat tempat di ensemble."]],
    roles: ["ensemble"], verdict: ["The usual neural partner for boosted trees on time series.", "Pasangan saraf yang umum untuk boosting di deret waktu."],
    evidence: [["598", "Optiver 2024, 1st place: CatBoost, GRU and transformer blended with weights 0.5, 0.3 and 0.2.", "Optiver 2024, juara 1: CatBoost, GRU, dan transformer dicampur dengan bobot 0,5, 0,3, dan 0,2."], ["605", "Enefit 2024, 1st place: a very simple GRU over the 24 hours of a day. Alone it was worse than XGBoost, together they were better.", "Enefit 2024, juara 1: GRU yang sangat sederhana di 24 jam sehari. Sendirian ia lebih buruk dari XGBoost, bersama lebih baik."], ["586", "Sleep States 2023, 1st place: convolutions shorten the signal, a GRU reads it, convolutions stretch it back.", "Sleep States 2023, juara 1: konvolusi memendekkan sinyal, GRU membacanya, konvolusi meregangkannya lagi."]],
    use: [["Every row has a sequence of numbers", "Tiap baris punya urutan angka"], ["You already have a boosted model on lag columns", "Kamu sudah punya boosting di kolom lag"], ["Predictions must come out one step at a time", "Prediksi harus keluar selangkah demi selangkah"]],
    avoid: [["You need the best single model for text", "Kamu butuh model tunggal terbaik untuk teks"], ["Sequences have thousands of steps and you cannot shorten them", "Urutannya ribuan langkah dan tidak bisa dipendekkan"]],
    settings: [["hidden size", "64 to 256", "Raise it only while validation improves.", "Naikkan hanya selama validasi membaik."], ["bidirectional", "True if the future is known", "Reads from both ends. Never use it when later steps would leak the answer.", "Membaca dari dua arah. Jangan dipakai kalau langkah berikutnya membocorkan jawaban."], ["gradient clipping", "1.0", "Stops a single batch from blowing up the weights.", "Mencegah satu batch membuat bobot meledak."]],
    mistakes: [[["Taking the last state of a padded sequence", "Mengambil keadaan terakhir dari urutan yang diisi nol"], ["The last steps are filler. Average or take the maximum over the real steps.", "Langkah terakhirnya hanya pengisi. Ambil rata-rata atau maksimum dari langkah asli."]], [["Leaving numbers unscaled", "Membiarkan angka tanpa scaling"], ["One large channel fills the memory. Standardise with training rows only.", "Satu kanal besar memenuhi ingatannya. Standardisasi hanya dengan baris train."]]],
    code: { title: ["A GRU that notices the order of events", "GRU yang memperhatikan urutan kejadian"], text: `import lightgbm as lgb
import numpy as np
import torch
from sklearn.metrics import roc_auc_score
from torch import nn

rng = np.random.default_rng(0)
torch.manual_seed(0)
n, steps = 4000, 40
X = rng.normal(0, 1, (n, steps, 2)).astype(np.float32)
y = rng.integers(0, 2, n)
for i in range(n):                                             # class 1: channel A spikes before channel B
    first, second = np.sort(rng.choice(steps, 2, replace=False))
    X[i, first, 1 - y[i]] += 4
    X[i, second, y[i]] += 4
a, b = slice(0, 3000), slice(3000, n)

class Net(nn.Module):
    def __init__(self, width=32):
        super().__init__()
        self.gru = nn.GRU(2, width, batch_first=True, bidirectional=True)
        self.out = nn.Linear(4 * width, 1)
    def forward(self, x):
        h, _ = self.gru(x)                                     # one memory per step
        return self.out(torch.cat([h.mean(1), h.amax(1)], 1))[:, 0]

T, Y = torch.tensor(X), torch.tensor(y, dtype=torch.float32)
net = Net()
opt = torch.optim.AdamW(net.parameters(), 3e-3)
for epoch in range(12):
    for i in torch.randperm(3000).split(64):
        loss = nn.functional.binary_cross_entropy_with_logits(net(T[i]), Y[i])
        opt.zero_grad(); loss.backward()
        nn.utils.clip_grad_norm_(net.parameters(), 1.0)
        opt.step()
with torch.no_grad():
    print("GRU                      ", round(roc_auc_score(y[b], net(T[b])), 3))

flat = X.reshape(n, -1)
tree = lgb.LGBMClassifier(n_estimators=200, verbose=-1, random_state=0)
print("LightGBM on all 80 values", round(roc_auc_score(y[b], tree.fit(flat[a], y[a]).predict_proba(flat[b])[:, 1]), 3))
order = np.c_[X[:, :, 0].argmax(1) - X[:, :, 1].argmax(1)]      # the feature a person would build
print("LightGBM on one good one ", round(roc_auc_score(y[b], tree.fit(order[a], y[a]).predict_proba(order[b])[:, 1]), 3))
`, result: ["The GRU finds the pattern by itself. The trees do better on one well chosen column than on all 80 values, but stay behind.", "GRU menemukan polanya sendiri. Pohon lebih baik dengan satu kolom yang dipilih tepat daripada dengan 80 nilai mentah, tapi tetap di belakang."] },
    result: { key: "rnn", title: ["On short reviews, word order adds little", "Di ulasan pendek, urutan kata menambah sedikit"],
      text: [`Trained on 3,500 reviews, a bidirectional GRU reached ${num("rnn", "gru")}. Logistic regression on single words reached ${num("rnn", "one-word")} and on pairs of words ${num("rnn", "word-pairs")}. The GRU leads by a hair and its seeds differ more than that.`, `Dilatih di 3.500 ulasan, GRU dua arah mencapai ${num("rnn", "gru")}. Regresi logistik di kata tunggal mencapai ${num("rnn", "one-word")} dan di pasangan kata ${num("rnn", "word-pairs")}. GRU unggul tipis dan beda antar seed-nya lebih besar dari itu.`],
      action: ["Do not expect a recurrent network to beat good counting on small text data. Blend the two.", "Jangan berharap jaringan recurrent mengalahkan hitungan yang baik di data teks kecil. Campurkan keduanya."] },
    quiz: [[["You forecast tomorrow from a series. Bidirectional or not?", "Kamu meramal besok dari sebuah deret. Dua arah atau tidak?"], [["Yes, over the days before today", "Ya, di hari-hari sebelum hari ini"], ["Yes, including tomorrow", "Ya, termasuk besok"], ["Never", "Tidak pernah"]], 0, ["Reading the known past from both ends is safe. Including the target day is a leak.", "Membaca masa lalu yang diketahui dari dua arah itu aman. Memasukkan hari targetnya adalah kebocoran."]],
      [["The GRU alone is worse than XGBoost. What did the Enefit winner do?", "GRU sendirian lebih buruk dari XGBoost. Apa yang dilakukan juara Enefit?"], [["Dropped it", "Membuangnya"], ["Averaged the two", "Merata-ratakan keduanya"], ["Made it ten times larger", "Memperbesar sepuluh kali"]], 1, ["Different mistakes cancel.", "Kesalahan yang berbeda saling menghapus."]]],
    sources: { gru: arxiv("1406.1078", "Cho et al. 2014: RNN encoder-decoder (introduces the GRU)"), torch: { title: "PyTorch: GRU", url: "https://docs.pytorch.org/docs/stable/generated/torch.nn.GRU.html" } },
  }),
  make({
    slug: "bert", name: "BERT",
    headline: ["Learn a language first, your task second", "Belajar bahasanya dulu, tugasmu kemudian"],
    idea: [["BERT is a transformer that read books and Wikipedia with 15% of the words hidden, and learned to fill them in. Every word looks at every other word, in both directions.", "BERT adalah transformer yang membaca buku dan Wikipedia dengan 15% katanya disembunyikan, lalu belajar mengisinya. Tiap kata melihat semua kata lain, ke dua arah."],
      ["You then train it a little more on your own labels. This step is called fine-tuning and takes 2 to 5 passes over the data.", "Lalu kamu melatihnya sedikit lagi dengan labelmu sendiri. Langkah ini disebut fine-tuning dan butuh 2 sampai 5 putaran data."]],
    roles: ["baseline", "ensemble"], verdict: ["The original. DeBERTa and language models have replaced it at the top, but language-specific versions still help.", "Yang pertama. DeBERTa dan model bahasa sudah menggantikannya di puncak, tapi versi khusus bahasa masih membantu."],
    evidence: [["432", "Shopee 2021, 1st place: two BERT models trained on Indonesian text sat next to multilingual ones.", "Shopee 2021, juara 1: dua model BERT yang dilatih di teks Indonesia berdampingan dengan model multibahasa."], ["361", "TensorFlow 2.0 Question Answering 2020, 1st place: one BERT-base, two BERT-large and two ALBERT models.", "TensorFlow 2.0 Question Answering 2020, juara 1: satu BERT-base, dua BERT-large, dan dua model ALBERT."], ["mlContests", "Of the 2025 winners in text competitions, only one team used BERT-style encoders.", "Di antara juara kompetisi teks 2025, hanya satu tim yang memakai encoder gaya BERT."]],
    use: [["The text is Indonesian and a model trained on Indonesian exists", "Teksnya bahasa Indonesia dan ada model yang dilatih di bahasa itu"], ["You have a few hundred to a few hundred thousand labels", "Labelmu ratusan sampai ratusan ribu"], ["Predictions must be fast", "Prediksinya harus cepat"]],
    avoid: [["TF-IDF already scores near the ceiling", "TF-IDF sudah hampir di batas atas"], ["Texts are longer than 512 pieces and the middle matters", "Teksnya lebih dari 512 potongan dan bagian tengahnya penting"]],
    settings: [["learning rate", "2e-5", "A hundred times smaller than for a fresh network, or it forgets what it read.", "Seratus kali lebih kecil dari jaringan baru, atau ia melupakan bacaannya."], ["epochs", "2 to 4", "Check after each one.", "Periksa setelah tiap epoch."], ["max length", "cover 95% of texts", "Cost grows quickly with length. Try start plus end before you go longer.", "Biaya naik cepat dengan panjang. Coba awal plus akhir sebelum memperpanjang."], ["warm-up", "10% of steps", "Starts with tiny updates while the new last layer is still random.", "Mulai dengan langkah kecil selama lapisan akhir yang baru masih acak."]],
    mistakes: [[["Cleaning the text as for TF-IDF", "Membersihkan teks seperti untuk TF-IDF"], ["It was trained on normal sentences. Stemming and removing stop words destroys what it knows.", "Ia dilatih dengan kalimat biasa. Stemming dan membuang stop word merusak pengetahuannya."]], [["Using an uncased English model on Indonesian", "Memakai model bahasa Inggris untuk teks Indonesia"], ["Words fall apart into letters. Pick a model whose tokenizer knows your language.", "Katanya hancur menjadi huruf. Pilih model yang tokenizer-nya mengenal bahasamu."]]],
    code: { title: ["Fine-tune BERT on the reviews case", "Fine-tune BERT di kasus ulasan"], text: encoder("bert-base-multilingual-cased", 160, "2e-5", "              # for Indonesian only: indobenchmark/indobert-base-p1"), untested: true, result: ["Compare the fold score with the TF-IDF solution of the case. Then change the model name and nothing else.", "Bandingkan skor fold-nya dengan solusi TF-IDF di kasus itu. Lalu ganti nama modelnya saja."] },
    result: { key: "bert", title: ["What the reading is worth depends on how much it read", "Nilai bacaannya bergantung pada banyaknya bacaan"],
      text: [`Our own tiny transformer read only the 7,000 reviews of this case. With 100 labels it scored ${num("bert", "pretrained", 100)}, behind the same network without any reading (${num("bert", "from-zero", 100)}) and TF-IDF (${num("bert", "tfidf", 100)}). With 3,000 labels it was level with both. Filling gaps in so little text taught it grammar, not which words are praise.`, `Transformer mini buatan kami hanya membaca 7.000 ulasan di kasus ini. Dengan 100 label skornya ${num("bert", "pretrained", 100)}, di bawah jaringan yang sama tanpa bacaan (${num("bert", "from-zero", 100)}) dan TF-IDF (${num("bert", "tfidf", 100)}). Dengan 3.000 label ia setara dengan keduanya. Mengisi celah di teks sesedikit itu mengajarkannya tata bahasa, bukan kata mana yang pujian.`],
      action: ["Always start from a public model that read billions of words. Never pretrain from zero on competition data.", "Selalu mulai dari model publik yang membaca miliaran kata. Jangan pernah pretrain dari nol di data kompetisi."] },
    quiz: [[["Your fine-tuned model predicts the same value for every text. First suspect?", "Model hasil fine-tuning memprediksi nilai sama untuk semua teks. Tersangka pertama?"], [["The learning rate is too high", "Learning rate terlalu tinggi"], ["Too few layers", "Lapisannya kurang"], ["The seed", "Seed-nya"]], 0, ["At 1e-3 it forgets everything within a few steps. Go back to 2e-5.", "Di 1e-3 ia melupakan semuanya dalam beberapa langkah. Kembali ke 2e-5."]],
      [["What did BERT learn from hidden words?", "Apa yang dipelajari BERT dari kata tersembunyi?"], [["The labels of your competition", "Label kompetisimu"], ["How words fit together in a language", "Bagaimana kata saling cocok dalam bahasa"], ["Which texts are positive", "Teks mana yang positif"]], 1, ["The task comes from your labels.", "Tugasnya datang dari labelmu."]]],
    sources: { paper: arxiv("1810.04805", "Devlin et al. 2018: BERT"), sun: arxiv("1905.05583", "Sun et al. 2019: How to fine-tune BERT for text classification"), mlContests },
  }),
  make({
    slug: "roberta", name: "RoBERTa",
    headline: ["The same network as BERT, trained properly", "Jaringan yang sama dengan BERT, dilatih dengan benar"],
    idea: [["RoBERTa changed almost nothing in the design. It read about ten times more text, in larger batches, with different words hidden on each pass. That alone beat BERT on every benchmark of its time.", "RoBERTa hampir tidak mengubah desainnya. Ia membaca sekitar sepuluh kali lebih banyak teks, dalam batch lebih besar, dengan kata tersembunyi yang berbeda di tiap putaran. Itu saja sudah mengalahkan BERT di semua tolok ukur masanya."],
      ["XLM-RoBERTa is the version for 100 languages, Indonesian included. For mixed English and Indonesian text it is a sensible first encoder.", "XLM-RoBERTa adalah versi untuk 100 bahasa, termasuk Indonesia. Untuk teks campuran Inggris dan Indonesia, ini encoder pertama yang masuk akal."]],
    roles: ["ensemble"], verdict: ["Rarely the best single model now. It earns its place through a different tokenizer and different mistakes.", "Sekarang jarang jadi model tunggal terbaik. Ia berguna karena tokenizer dan kesalahannya berbeda."],
    evidence: [["432", "Shopee 2021, 1st place: XLM-RoBERTa large and base were two of the five text encoders.", "Shopee 2021, juara 1: XLM-RoBERTa large dan base adalah dua dari lima encoder teksnya."], ["478", "Feedback Prize 2022, 1st place: RoBERTa-large blended with Longformer, DeBERTa and BART models.", "Feedback Prize 2022, juara 1: RoBERTa-large dicampur dengan model Longformer, DeBERTa, dan BART."], ["443", "Coleridge 2021, 1st place: a biomedical RoBERTa together with SciBERT, both trained on scientific papers.", "Coleridge 2021, juara 1: RoBERTa biomedis bersama SciBERT, keduanya dilatih di makalah ilmiah."]],
    use: [["Your text mixes languages, then use XLM-RoBERTa", "Teksmu campuran bahasa, pakai XLM-RoBERTa"], ["You need a second encoder for the blend", "Kamu butuh encoder kedua untuk blend"], ["A version trained on your field exists", "Ada versi yang dilatih di bidangmu"]],
    avoid: [["You can only run one English encoder. Try DeBERTa v3 first", "Kamu hanya bisa menjalankan satu encoder bahasa Inggris. Coba DeBERTa v3 dulu"], ["Your GPU is small and you want the large version", "GPU-mu kecil dan kamu ingin versi besar"]],
    settings: [["learning rate", "1e-5 to 3e-5", "Lower for the large version.", "Lebih kecil untuk versi large."], ["layer-wise decay", "0.9", "Lower layers learn more slowly, so general knowledge stays.", "Lapisan bawah belajar lebih lambat, jadi pengetahuan umumnya bertahan."], ["pooling", "average of all pieces", "Often steadier than using only the first token.", "Sering lebih stabil daripada hanya token pertama."]],
    mistakes: [[["Passing token_type_ids from BERT code", "Memakai token_type_ids dari kode BERT"], ["RoBERTa has only one segment type. Let the tokenizer build the inputs.", "RoBERTa hanya punya satu jenis segmen. Biarkan tokenizer menyusun masukannya."]], [["Blending two RoBERTa seeds and calling it diverse", "Mencampur dua seed RoBERTa dan menyebutnya beragam"], ["Different tokenizers and sizes differ much more than seeds do.", "Tokenizer dan ukuran yang berbeda jauh lebih beragam daripada seed."]]],
    code: { title: ["XLM-RoBERTa on the reviews case", "XLM-RoBERTa di kasus ulasan"], text: encoder("xlm-roberta-base", 160, "2e-5", "                          # reads English and Indonesian"), untested: true, result: ["The only change from the BERT lesson is the name. Keep the folds identical, so you can blend the two.", "Satu-satunya beda dari materi BERT adalah namanya. Pakai fold yang sama, supaya keduanya bisa dicampur."] },
    quiz: [[["What made RoBERTa better than BERT?", "Apa yang membuat RoBERTa lebih baik dari BERT?"], [["A new kind of layer", "Jenis lapisan baru"], ["More text and better training", "Lebih banyak teks dan latihan yang lebih baik"], ["More languages", "Lebih banyak bahasa"]], 1, ["A useful reminder: training choices can beat new designs.", "Pengingat yang berguna: pilihan latihan bisa mengalahkan desain baru."]],
      [["Reviews are half Indonesian. Which first?", "Setengah ulasan berbahasa Indonesia. Mana dulu?"], [["roberta-base", "roberta-base"], ["xlm-roberta-base", "xlm-roberta-base"], ["A model for scientific papers", "Model untuk makalah ilmiah"]], 1, ["roberta-base read English only.", "roberta-base hanya membaca bahasa Inggris."]]],
    sources: { paper: arxiv("1907.11692", "Liu et al. 2019: RoBERTa"), xlmr: arxiv("1911.02116", "Conneau et al. 2019: XLM-RoBERTa") },
  }),
  make({
    slug: "deberta", name: "DeBERTa",
    headline: ["The encoder that won Kaggle's text competitions", "Encoder yang memenangkan kompetisi teks Kaggle"],
    idea: [["DeBERTa keeps two things apart that BERT mixes: what a word is and where it stands. Attention can then ask \"is there a negation two words to the left\".", "DeBERTa memisahkan dua hal yang dicampur BERT: kata apa itu dan di mana letaknya. Attention lalu bisa bertanya \"apakah ada negasi dua kata di kiri\"."],
      ["Version 3 also trains differently. A second network swaps words, and DeBERTa must spot the swapped ones. It learns from every word instead of only the hidden ones.", "Versi 3 juga berlatih dengan cara lain. Jaringan kedua menukar kata, dan DeBERTa harus menemukan yang ditukar. Ia belajar dari setiap kata, bukan hanya yang tersembunyi."]],
    roles: ["main", "ensemble"], verdict: ["The standard encoder of 2022 to 2024. If the test runs offline with a time limit, still the first to try.", "Encoder standar 2022 sampai 2024. Kalau test berjalan offline dengan batas waktu, masih yang pertama dicoba."],
    evidence: [["574", "CommonLit Summaries 2023, 1st place: the final submission was a single deberta-v3-large with 4 folds.", "CommonLit Summaries 2023, juara 1: submission akhirnya satu deberta-v3-large dengan 4 fold."], ["504", "Predicting Effective Arguments 2022, 1st place: one deberta-v3-large, trained on soft labels from the ensemble, ran in 5 minutes 40 seconds.", "Predicting Effective Arguments 2022, juara 1: satu deberta-v3-large, dilatih dengan label halus dari ensemble, berjalan dalam 5 menit 40 detik."], ["604", "PII Detection 2024, 1st place: several DeBERTa variations, chosen for speed and score, with a learning rate of 1e-5.", "PII Detection 2024, juara 1: beberapa variasi DeBERTa, dipilih karena cepat dan skornya baik, dengan learning rate 1e-5."], ["615", "Essay Scoring 2.0 2024, 1st place: a DeBERTa ensemble with 1,024 pieces of context. Shorter texts did not help.", "Essay Scoring 2.0 2024, juara 1: ensemble DeBERTa dengan konteks 1.024 potongan. Teks lebih pendek tidak membantu."]],
    use: [["English classification, scoring or finding spans of text", "Klasifikasi, penilaian, atau mencari potongan teks bahasa Inggris"], ["You have between 1,000 and 100,000 labelled texts", "Kamu punya 1.000 sampai 100.000 teks berlabel"], ["Submission time is limited", "Waktu submission terbatas"]],
    avoid: [["The task needs reasoning or knowledge. Use a language model", "Tugasnya butuh penalaran atau pengetahuan. Pakai model bahasa"], ["Texts have many thousands of pieces", "Teksnya ribuan potongan"]],
    settings: [["model", "deberta-v3-base, then large", "Settle everything on base. Move to large at the end.", "Tentukan semuanya di base. Pindah ke large di akhir."], ["learning rate", "1e-5 to 2e-5", "Large diverges easily above that.", "Large mudah kacau di atas itu."], ["dropout", "0 for scores", "Winners often switch it off when the target is a number.", "Juara sering mematikannya kalau targetnya angka."], ["precision", "bf16, or fp16 with care", "Half precision can turn the loss into NaN.", "Presisi setengah bisa mengubah loss menjadi NaN."]],
    mistakes: [[["Loading the tokenizer without sentencepiece", "Memuat tokenizer tanpa sentencepiece"], ["Install it and add it to the offline files, or the submission fails.", "Pasang dan masukkan ke file offline, atau submission-nya gagal."]], [["Training five folds of large before anything else works", "Melatih lima fold large sebelum yang lain beres"], ["One fold of base tells you nearly the same in a tenth of the time.", "Satu fold base memberi tahu hampir hal yang sama dalam sepersepuluh waktu."]]],
    code: { title: ["DeBERTa v3 on the reviews case", "DeBERTa v3 di kasus ulasan"], text: encoder("microsoft/deberta-v3-base", 192, "2e-5", "   # mdeberta-v3-base for Indonesian and other languages"), untested: true, result: ["The reviews are 40% Indonesian, so run mdeberta-v3-base as well and compare per language.", "Ulasannya 40% berbahasa Indonesia, jadi jalankan juga mdeberta-v3-base dan bandingkan per bahasa."] },
    quiz: [[["You have one GPU week. Where do you tune?", "Kamu punya satu minggu GPU. Di mana kamu tuning?"], [["On deberta-v3-large", "Di deberta-v3-large"], ["On deberta-v3-base, then retrain large once", "Di deberta-v3-base, lalu latih large sekali"], ["On both in full", "Di keduanya sepenuhnya"]], 1, ["What helps base mostly helps large, and you can test ten times more ideas.", "Yang membantu base biasanya membantu large, dan kamu bisa menguji sepuluh kali lebih banyak ide."]],
      [["The loss suddenly shows NaN. What do you try first?", "Loss tiba-tiba NaN. Apa yang dicoba dulu?"], [["Another seed", "Seed lain"], ["Full or bf16 precision and a lower learning rate", "Presisi penuh atau bf16 dan learning rate lebih kecil"], ["More epochs", "Lebih banyak epoch"]], 1, ["DeBERTa v3 is known to overflow in fp16.", "DeBERTa v3 dikenal sering meluap di fp16."]]],
    sources: { paper: arxiv("2006.03654", "He et al. 2020: DeBERTa"), v3: arxiv("2111.09543", "He et al. 2021: DeBERTaV3") },
  }),
  make({
    slug: "modernbert", name: "ModernBERT",
    headline: ["An encoder with room for the whole text", "Encoder dengan ruang untuk seluruh teks"],
    idea: [["ModernBERT rebuilt the old design in late 2024 with what language models had taught since: better position handling, faster attention, and room for 8,192 pieces instead of 512.", "ModernBERT membangun ulang desain lama di akhir 2024 dengan pelajaran dari model bahasa: penanganan posisi lebih baik, attention lebih cepat, dan ruang 8.192 potongan, bukan 512."],
      ["Long documents no longer have to be cut. It read English and code, so Indonesian needs a multilingual model.", "Dokumen panjang tidak perlu dipotong lagi. Ia membaca bahasa Inggris dan kode, jadi bahasa Indonesia butuh model multibahasa."]],
    roles: ["main", "ensemble"], verdict: ["New and promising, with winners on unusual text such as molecules and table rows.", "Baru dan menjanjikan, dengan juara di teks yang tidak biasa seperti molekul dan baris tabel."],
    evidence: [["667", "Open Polymer Prediction 2025, 1st place: ModernBERT-base had the best private score of its models. The larger version and DeBERTa were worse.", "Open Polymer Prediction 2025, juara 1: ModernBERT-base punya skor private terbaik di antara modelnya. Versi lebih besar dan DeBERTa lebih buruk."], ["724", "Playground Season 6 Episode 10, 1st place: used a ModernBERT that reads each table row as a set of words.", "Playground Season 6 Episode 10, juara 1: memakai ModernBERT yang membaca tiap baris tabel sebagai kumpulan kata."]],
    use: [["Texts are longer than 512 pieces and the whole text matters", "Teksnya lebih dari 512 potongan dan seluruhnya penting"], ["The text is code, formulas or molecule strings", "Teksnya kode, rumus, atau untaian molekul"]],
    avoid: [["The text is not English", "Teksnya bukan bahasa Inggris"], ["Texts are short. DeBERTa v3 is at least as good there", "Teksnya pendek. DeBERTa v3 minimal sama baiknya di sana"]],
    settings: [["max length", "1,024 first", "Time and memory grow with length. Prove that more text helps before paying for it.", "Waktu dan memori naik dengan panjang. Buktikan teks lebih panjang membantu sebelum membayarnya."], ["learning rate", "2e-5 to 8e-5", "Often likes slightly higher rates than BERT.", "Sering menyukai nilai sedikit lebih tinggi dari BERT."], ["attention", "flash_attention_2", "Needed for its speed on long texts.", "Dibutuhkan untuk kecepatannya di teks panjang."]],
    mistakes: [[["Assuming longer input means a better score", "Mengira masukan lebih panjang berarti skor lebih baik"], ["Look where the answer sits. See the experiment above.", "Lihat di mana jawabannya berada. Lihat eksperimen di atas."]], [["Taking the large version because it is larger", "Mengambil versi large karena lebih besar"], ["The polymer winner found base better than large. Test it.", "Juara polimer menemukan base lebih baik dari large. Uji dulu."]]],
    code: { title: ["ModernBERT with the full review", "ModernBERT dengan ulasan penuh"], text: encoder("answerdotai/ModernBERT-base", 512, "3e-5", " # long enough for every review, so nothing is cut"), untested: true, result: ["Expect it to do well on the English reviews and poorly on the Indonesian ones. Score them apart.", "Harapkan hasil baik di ulasan Inggris dan buruk di ulasan Indonesia. Nilai keduanya terpisah."] },
    result: { key: "cut", only: ["ends", "head", "middle"], title: ["Which part of a long text you keep matters more than how much", "Bagian mana yang disimpan lebih penting dari seberapa banyak"],
      text: [`We wrote these reviews so that the verdict sits at the start and the end. A small transformer that saw only 16 pieces, half from each side, scored ${num("cut", "ends", 16, 2)}. With 96 pieces it scored ${num("cut", "ends", 96, 2)}, no better. The first 96 pieces alone gave ${num("cut", "head", 96, 2)}, and the middle was close to guessing at ${num("cut", "middle", 96, 2)}.`, `Kami menulis ulasan ini dengan penilaian di awal dan di akhir. Transformer kecil yang hanya melihat 16 potongan, separuh dari tiap sisi, mendapat ${num("cut", "ends", 16, 2)}. Dengan 96 potongan skornya ${num("cut", "ends", 96, 2)}, tidak lebih baik. 96 potongan pertama saja memberi ${num("cut", "head", 96, 2)}, dan bagian tengah hampir sama dengan menebak, ${num("cut", "middle", 96, 2)}.`],
      action: ["Test start, end and both on your own data before you pay for a longer input. Real texts may hide the answer elsewhere.", "Uji awal, akhir, dan keduanya di datamu sendiri sebelum membayar masukan lebih panjang. Teks sungguhan bisa menyimpan jawabannya di tempat lain."] },
    quiz: [[["Your texts have 200 pieces. Does the 8,192 limit help?", "Teksmu 200 potongan. Apakah batas 8.192 membantu?"], [["Yes, more is better", "Ya, lebih banyak lebih baik"], ["No, nothing was being cut", "Tidak, tidak ada yang terpotong"], ["Only with more epochs", "Hanya dengan lebih banyak epoch"]], 1, ["Choose it for long texts, or for its different mistakes in a blend.", "Pilih untuk teks panjang, atau karena kesalahannya berbeda di blend."]],
      [["Half of the text is Indonesian. Good choice?", "Setengah teksnya bahasa Indonesia. Pilihan bagus?"], [["Yes", "Ya"], ["No, use a multilingual encoder", "Tidak, pakai encoder multibahasa"], ["Only the large one", "Hanya yang large"]], 1, ["It was trained on English and code.", "Ia dilatih di bahasa Inggris dan kode."]]],
    sources: { paper: arxiv("2412.13663", "Warner et al. 2024: ModernBERT"), docs: hf("model_doc/modernbert", "ModernBERT") },
  }),
  make({
    slug: "sentence-embeddings", name: "Sentence embeddings",
    headline: ["One vector per text, so you can search by meaning", "Satu vektor per teks, supaya bisa mencari berdasarkan arti"],
    idea: [["An encoder is trained so that texts with the same meaning land close together. You turn every document into a vector once and store it. A search is then a quick look for the nearest ones.", "Encoder dilatih supaya teks dengan arti sama mendarat berdekatan. Kamu mengubah tiap dokumen menjadi vektor sekali saja dan menyimpannya. Pencarian lalu hanya melihat yang terdekat dengan cepat."],
      ["In competitions this is the first of two stages. It finds 25 to 100 candidates, and a slower model puts them in order.", "Di kompetisi ini adalah tahap pertama dari dua. Ia menemukan 25 sampai 100 kandidat, lalu model yang lebih lambat mengurutkannya."]],
    roles: ["features"], verdict: ["The retrieval step in most matching and question answering wins.", "Langkah pencarian di sebagian besar kemenangan pencocokan dan tanya jawab."],
    evidence: [["573", "LLM Science Exam 2023, 1st place: five public embedding models fetched Wikipedia passages for each question.", "LLM Science Exam 2023, juara 1: lima model embedding publik mengambil bagian Wikipedia untuk tiap pertanyaan."], ["632", "Eedi 2024, 1st place: candidates were fetched by embeddings, then sorted by rankers of 14, 32 and 72 billion weights.", "Eedi 2024, juara 1: kandidat diambil dengan embedding, lalu diurutkan ranker berbobot 14, 32, dan 72 miliar."], ["432", "Shopee 2021, 1st place: text and image vectors together found listings of the same product.", "Shopee 2021, juara 1: vektor teks dan gambar bersama menemukan iklan dari produk yang sama."]],
    use: [["Match, group or remove near-duplicates among many texts", "Mencocokkan, mengelompokkan, atau membuang teks yang hampir sama"], ["Find passages to show a language model", "Mencari bagian teks untuk ditunjukkan ke model bahasa"], ["Give a boosted model a few columns that carry meaning", "Memberi boosting beberapa kolom yang membawa arti"]],
    avoid: [["Exact codes or names decide. Combine with tf-idf", "Kode atau nama persis yang menentukan. Gabungkan dengan tf-idf"], ["You only have 50 candidates. Compare each pair directly", "Kandidatnya hanya 50. Bandingkan tiap pasangan langsung"]],
    settings: [["model", "a small e5, gte or bge", "Try three on your folds. Rankings on public lists rarely carry over.", "Coba tiga di fold-mu. Peringkat di daftar publik jarang terbawa."], ["prefix", "as the model card says", "Some models need \"query: \" and \"passage: \" in front.", "Sebagian model butuh \"query: \" dan \"passage: \" di depan."], ["candidates", "25 to 100", "Measure recall: how often is the right one in the list?", "Ukur recall: seberapa sering yang benar ada di daftar?"]],
    mistakes: [[["Judging the search by its first result", "Menilai pencarian dari hasil pertamanya"], ["The ranker fixes the order. It cannot fix a missing candidate, so watch recall.", "Ranker memperbaiki urutan. Ia tidak bisa memperbaiki kandidat yang hilang, jadi pantau recall."]], [["Comparing vectors of different length", "Membandingkan vektor yang panjangnya berbeda"], ["Normalise them first, then a dot product is the cosine.", "Normalkan dulu, lalu dot product sama dengan cosine."]]],
    code: { title: ["Find candidates, then rerank them", "Cari kandidat, lalu urutkan ulang"], text: `# pip install sentence-transformers
from sentence_transformers import CrossEncoder, SentenceTransformer

docs = ["The battery is empty after an hour", "Baterai cepat habis", "The strap broke on day two", "Lovely colour, feels solid"]
query = "short battery life"

finder = SentenceTransformer("intfloat/multilingual-e5-small")        # reads both languages
D = finder.encode(["passage: " + d for d in docs], normalize_embeddings=True)
q = finder.encode("query: " + query, normalize_embeddings=True)
near = (D @ q).argsort()[::-1][:3]                                    # fast: one multiplication per document

judge = CrossEncoder("BAAI/bge-reranker-v2-m3")                       # slow and precise: reads both texts together
score = judge.predict([(query, docs[i]) for i in near])
for s, i in sorted(zip(score, near), reverse=True):
    print(round(float(s), 3), docs[i])
`, untested: true, result: ["Both battery reviews should come first, although one is in Indonesian and shares no word with the query.", "Kedua ulasan baterai seharusnya di atas, walau salah satunya bahasa Indonesia dan tidak berbagi satu kata pun dengan kuerinya."] },
    quiz: [[["The right answer is in your 50 candidates for 70% of the questions. How good can the final score get?", "Jawaban benar ada di 50 kandidat untuk 70% pertanyaan. Seberapa baik skor akhirnya?"], [["Up to 100% with a good ranker", "Sampai 100% dengan ranker yang baik"], ["At most 70%", "Paling tinggi 70%"], ["Exactly 50%", "Tepat 50%"]], 1, ["Raise recall first.", "Naikkan recall dulu."]],
      [["Users search for \"SKU-4471\". What do you add?", "Pengguna mencari \"SKU-4471\". Apa yang kamu tambahkan?"], [["A larger embedding model", "Model embedding lebih besar"], ["Word matching such as tf-idf", "Pencocokan kata seperti tf-idf"], ["Nothing", "Tidak ada"]], 1, ["Embeddings blur exact codes.", "Embedding mengaburkan kode persis."]]],
    sources: { paper: arxiv("1908.10084", "Reimers and Gurevych 2019: Sentence-BERT"), docs: { title: "Sentence Transformers: Retrieve and rerank", url: "https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html" } },
  }),
  make({
    slug: "llm", name: "LLMs with LoRA",
    headline: ["Take a large language model and train a thin slice of it", "Ambil model bahasa besar dan latih selapis tipis darinya"],
    idea: [["A model with 8 billion weights does not fit in training memory on a normal GPU. LoRA freezes all of them and adds small matrices next to each layer. Only those learn, usually below 1% of the weights.", "Model dengan 8 miliar bobot tidak muat di memori latihan GPU biasa. LoRA membekukan semuanya dan menambah matriks kecil di samping tiap lapisan. Hanya itu yang belajar, biasanya di bawah 1% bobotnya."],
      ["For classification you do not let it write. You read the score of the possible answers, or put a small output layer on top.", "Untuk klasifikasi kamu tidak menyuruhnya menulis. Kamu membaca skor dari jawaban yang mungkin, atau memasang lapisan keluaran kecil di atasnya."]],
    roles: ["main"], verdict: ["The current way to win text competitions. In 2025 almost all winners used Qwen models.", "Cara memenangkan kompetisi teks saat ini. Di 2025 hampir semua juara memakai model Qwen."],
    evidence: [["673", "MAP Math Misunderstandings 2025, 1st place: Qwen3-8B and similar models. Scores moved so much between seeds that they validated with three.", "MAP Math Misunderstandings 2025, juara 1: Qwen3-8B dan model serupa. Skor antar seed begitu berbeda sehingga validasinya memakai tiga."], ["632", "Eedi 2024, 1st place: fine-tuned Qwen2.5 rankers, each larger one looking at fewer candidates.", "Eedi 2024, juara 1: ranker Qwen2.5 hasil fine-tuning, makin besar modelnya makin sedikit kandidat yang dilihat."], ["593", "Detect AI Generated Text 2024, 1st place: Mistral 7B trained with LoRA next to DeBERTa.", "Detect AI Generated Text 2024, juara 1: Mistral 7B dilatih dengan LoRA di samping DeBERTa."], ["mlContests", "Counts of the models used by 2025 winners.", "Hitungan model yang dipakai juara 2025."]],
    use: [["The task needs reasoning, knowledge or long context", "Tugasnya butuh penalaran, pengetahuan, atau konteks panjang"], ["You have a GPU with 16 GB or more", "Kamu punya GPU 16 GB atau lebih"], ["Few labels, but you can write clear instructions", "Label sedikit, tapi kamu bisa menulis instruksi yang jelas"]],
    avoid: [["The submission limit is minutes on a CPU", "Batas submission-nya beberapa menit di CPU"], ["TF-IDF and DeBERTa already agree at a high score", "TF-IDF dan DeBERTa sudah sama-sama tinggi"]],
    settings: [["rank r", "16", "Size of the added matrices. 8 to 64 covers nearly all winners.", "Ukuran matriks tambahan. 8 sampai 64 mencakup hampir semua juara."], ["learning rate", "1e-4 to 2e-4", "Higher than for full fine-tuning, because only small parts move.", "Lebih tinggi dari fine-tuning penuh, karena hanya bagian kecil yang bergerak."], ["epochs", "1 to 3", "Large models memorise fast.", "Model besar cepat menghafal."], ["quantization", "4 bit", "Fits 7 to 14 billion weights on a 16 to 24 GB card.", "Memuat 7 sampai 14 miliar bobot di kartu 16 sampai 24 GB."]],
    mistakes: [[["Trusting a single seed", "Percaya pada satu seed"], ["Average at least three runs before you believe a gain.", "Rata-ratakan minimal tiga run sebelum percaya pada kenaikan."]], [["Letting it write the answer and parsing the text", "Menyuruhnya menulis jawaban lalu mengurai teksnya"], ["Compare the scores of the answer tokens. That is faster and gives probabilities.", "Bandingkan skor token jawabannya. Lebih cepat dan memberi peluang."]], [["Forgetting that the test may already be in its memory", "Lupa bahwa test mungkin sudah ada di ingatannya"], ["Old public datasets may have been read during pretraining. Do not judge it on those.", "Dataset publik lama mungkin sudah dibaca saat pretraining. Jangan menilainya dengan itu."]]],
    code: { title: ["Classify with a 4-bit model and LoRA", "Klasifikasi dengan model 4 bit dan LoRA"], text: `# pip install transformers peft bitsandbytes accelerate. Needs a GPU with about 16 GB.
import pandas as pd, torch
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from transformers import AutoModelForSequenceClassification, AutoTokenizer, BitsAndBytesConfig, DataCollatorWithPadding, Trainer, TrainingArguments

NAME = "Qwen/Qwen3-8B"
tok = AutoTokenizer.from_pretrained(NAME, padding_side="right")
net = AutoModelForSequenceClassification.from_pretrained(
    NAME, num_labels=2, device_map="auto",
    quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16))
net.config.pad_token_id = tok.pad_token_id
net = get_peft_model(prepare_model_for_kbit_training(net), LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05, task_type="SEQ_CLS",
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"]))
net.print_trainable_parameters()                               # should be below 1%

train = pd.read_csv("train.csv")
prompt = "Is this shop review positive or negative overall? The text may contain typos.\\n\\nReview: {}\\n\\nAnswer:"
rows = [tok(prompt.format(t), truncation=True, max_length=512) | {"labels": int(k)} for t, k in zip(train.text, train.positive)]
args = TrainingArguments("out", learning_rate=1e-4, num_train_epochs=2, per_device_train_batch_size=8, gradient_accumulation_steps=2,
                         warmup_ratio=0.05, bf16=True, gradient_checkpointing=True, save_strategy="no", report_to="none")
Trainer(net, args, train_dataset=rows[:-500], data_collator=DataCollatorWithPadding(tok)).train()
net.save_pretrained("adapter")                                 # a small file, easy to attach to a notebook
`, untested: true, result: ["Save only the adapter. Keep the last 500 rows for scoring here, and use the same folds as your other models before you blend.", "Simpan adapter-nya saja. 500 baris terakhir disisihkan untuk menilai, dan pakai fold yang sama dengan model lain sebelum blending."] },
    quiz: [[["What does LoRA train?", "Apa yang dilatih LoRA?"], [["All weights, slowly", "Semua bobot, perlahan"], ["Small extra matrices next to frozen weights", "Matriks kecil tambahan di samping bobot beku"], ["Only the prompt", "Hanya prompt-nya"]], 1, ["That is why the saved file is small.", "Itulah sebabnya file yang disimpan kecil."]],
      [["Seeds 1, 2 and 3 score 0.944, 0.941 and 0.948. A new prompt scores 0.946 with one seed. Better?", "Seed 1, 2, dan 3 mendapat 0,944, 0,941, dan 0,948. Prompt baru mendapat 0,946 dengan satu seed. Lebih baik?"], [["Yes", "Ya"], ["You cannot tell yet", "Belum bisa dipastikan"], ["No", "Tidak"]], 1, ["It is inside the spread. Run the same three seeds.", "Itu masih di dalam sebarannya. Jalankan tiga seed yang sama."]]],
    sources: { lora: arxiv("2106.09685", "Hu et al. 2021: LoRA"), qlora: arxiv("2305.14314", "Dettmers et al. 2023: QLoRA"), mlContests },
  }),
];
