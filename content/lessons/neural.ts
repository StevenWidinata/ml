import { make, num } from "./make";

const revisiting = { title: "Gorishniy et al. 2021: Revisiting deep learning models for tabular data", url: "https://arxiv.org/abs/2106.11959" };
const tabmPaper = { title: "Gorishniy et al. 2024: TabM", url: "https://arxiv.org/abs/2410.24210" };

export const neuralLessons = [
  make({
    slug: "mlp", name: "MLP",
    headline: ["Layers of weighted sums, bent at every step", "Lapisan jumlah berbobot, dibengkokkan di tiap langkah"],
    idea: [["A multilayer perceptron mixes all columns, bends the result, and mixes again. It learns by making a prediction, measuring the error and nudging every weight a little.", "Multilayer perceptron mencampur semua kolom, membengkokkan hasilnya, lalu mencampur lagi. Ia belajar dengan memprediksi, mengukur kesalahan, dan menggeser tiap bobot sedikit."],
      ["On tables one good network seldom beats a boosted model. It makes different mistakes, though, and that is why nearly every recent winning ensemble has one.", "Di tabel, satu jaringan yang bagus jarang mengalahkan boosting. Tapi kesalahannya berbeda, dan itulah sebabnya ensemble juara belakangan ini hampir selalu memilikinya."]],
    roles: ["ensemble"], verdict: ["The standard partner for boosted trees, and a good final layer in a stack.", "Pasangan standar untuk boosting, dan lapisan akhir yang baik di stack."],
    evidence: [["547", "Playground Season 3 Episode 13, 1st place: a plain average of LightGBM, a small network and an autoencoder beat each of them.", "Playground Season 3 Episode 13, juara 1: rata-rata biasa dari LightGBM, jaringan kecil, dan autoencoder mengalahkan masing-masing."], ["709", "Playground Season 6 Episode 6, 1st place: a simple MLP was one of the two best models for combining the others.", "Playground Season 6 Episode 6, juara 1: MLP sederhana adalah satu dari dua model terbaik untuk menggabungkan yang lain."], ["721", "Playground Season 6 Episode 9, 1st place: 60 models, mostly XGBoost and neural networks.", "Playground Season 6 Episode 9, juara 1: 60 model, sebagian besar XGBoost dan jaringan saraf."]],
    use: [["You already have a boosted model and want a partner", "Kamu sudah punya model boosting dan ingin pasangan"], ["The pattern is smooth, or many columns act together", "Polanya halus, atau banyak kolom bekerja bersama"], ["You have tens of thousands of rows or more", "Barisnya puluhan ribu atau lebih"]],
    avoid: [["You have a few hundred rows", "Barisnya hanya ratusan"], ["You have not scaled the columns or filled the gaps", "Kolomnya belum di-scale atau sel kosongnya belum diisi"]],
    settings: [["learning rate", "0.001", "The first thing to tune, in steps of three: 0.0003, 0.001, 0.003.", "Yang pertama di-tuning, dengan langkah kali tiga: 0,0003, 0,001, 0,003."], ["epochs", "early stopping", "Stop when the validation score has not improved for a while.", "Berhenti saat skor validasi tidak membaik beberapa lama."], ["width, layers", "256, 2 or 3", "Bigger is rarely the answer on tables.", "Lebih besar jarang menjadi jawaban di tabel."], ["dropout", "0.1 to 0.3", "Switches off random units while training, which slows overfitting.", "Mematikan unit acak saat latihan, sehingga overfitting melambat."]],
    mistakes: [[["Feeding it raw columns", "Memberinya kolom mentah"], ["A column in thousands drowns the others. Standardise, or map to a bell shape by rank.", "Kolom bernilai ribuan menenggelamkan yang lain. Standardisasi, atau ubah ke bentuk lonceng menurut peringkat."]], [["Judging it after one seed", "Menilainya dari satu seed"], ["Networks vary more between seeds than boosted trees. Average three to five.", "Jaringan lebih bervariasi antar seed dibanding boosting. Rata-ratakan tiga sampai lima."]]],
    code: { title: ["A training loop with early stopping", "Training loop dengan early stopping"], text: `import copy
import torch
from sklearn.datasets import make_classification
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from torch import nn

X, y = make_classification(4000, 20, n_informative=8, flip_y=0.15, random_state=0)
A, B, a, b = train_test_split(X, y, stratify=y, random_state=0)
scaler = StandardScaler().fit(A)                              # learn the scale from training rows only
A, B = (torch.tensor(scaler.transform(v), dtype=torch.float32) for v in (A, B))
a = torch.tensor(a, dtype=torch.float32)

def train(seed, epochs=60, patience=8, batch=256):
    torch.manual_seed(seed)
    net = nn.Sequential(nn.Linear(20, 256), nn.ReLU(), nn.Dropout(0.2), nn.Linear(256, 256), nn.ReLU(), nn.Dropout(0.2), nn.Linear(256, 1))
    opt = torch.optim.AdamW(net.parameters(), lr=1e-3, weight_decay=0.01)
    best, state, waited = 0, None, 0
    for epoch in range(epochs):
        net.train()
        for i in torch.randperm(len(A)).split(batch):
            loss = nn.functional.binary_cross_entropy_with_logits(net(A[i])[:, 0], a[i])
            opt.zero_grad(); loss.backward(); opt.step()
        net.eval()
        with torch.no_grad():
            score = roc_auc_score(b, net(B)[:, 0])
        if score > best:
            best, state, waited, at = score, copy.deepcopy(net.state_dict()), 0, epoch + 1
        elif (waited := waited + 1) == patience:
            break
    net.load_state_dict(state); net.eval()
    with torch.no_grad():
        return torch.sigmoid(net(B)[:, 0]).numpy(), best, at

runs = [train(seed) for seed in range(4)]
for seed, (_, best, at) in enumerate(runs):
    print(f"seed {seed}: AUC {best:.4f} at epoch {at}")
print(f"average of the four: {roc_auc_score(b, sum(p for p, _, _ in runs)):.4f}")
`, result: ["Early stopping chooses the epoch on these same rows, so the score is slightly too kind. Use folds, and keep a final set for the truth.", "Early stopping memilih epoch di baris yang sama, jadi skornya sedikit terlalu baik. Pakai fold, dan simpan satu set akhir untuk skor sebenarnya."] },
    result: { key: "mlp_scaling", title: ["Scaling was worth more than any model choice", "Scaling lebih berharga dari pilihan model apa pun"],
      text: [`The same network predicted house prices with an error of ${num("mlp_scaling", "raw")} on raw columns and ${num("mlp_scaling", "standard")} after standardising. LightGBM, which needs no scaling, reached ${num("mlp_scaling", "lightgbm")}.`, `Jaringan yang sama memprediksi harga rumah dengan kesalahan ${num("mlp_scaling", "raw")} di kolom mentah dan ${num("mlp_scaling", "standard")} setelah standardisasi. LightGBM, yang tidak butuh scaling, mencapai ${num("mlp_scaling", "lightgbm")}.`],
      action: ["If your network is far behind the trees, check the inputs before the architecture.", "Kalau jaringanmu jauh di belakang pohon, periksa masukannya sebelum arsitekturnya."] },
    quiz: [[["Training loss falls, validation loss has risen for ten epochs. What now?", "Loss latih turun, loss validasi naik selama sepuluh epoch. Lalu?"], [["Train longer", "Latih lebih lama"], ["Go back to the epoch with the best validation score", "Kembali ke epoch dengan skor validasi terbaik"], ["Double the width", "Gandakan lebarnya"]], 1, ["Everything after that epoch was memorising.", "Semua setelah epoch itu hanya menghafal."]],
      [["The network is slightly worse than LightGBM. Throw it away?", "Jaringannya sedikit lebih buruk dari LightGBM. Buang?"], [["Yes", "Ya"], ["No, first test a blend", "Tidak, uji campurannya dulu"], ["No, submit it instead", "Tidak, kirim saja jaringannya"]], 1, ["A weaker model that errs elsewhere can still raise the average.", "Model lebih lemah dengan kesalahan berbeda tetap bisa menaikkan rata-rata."]]],
    sources: { revisiting, pytorch: { title: "PyTorch: optimizing model parameters", url: "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html" } },
  }),
  make({
    slug: "embeddings", name: "Embeddings",
    headline: ["Give every category its own small list of numbers", "Beri tiap kategori daftar angka kecilnya sendiri"],
    idea: [["A network cannot read the word Jakarta. An embedding gives each city a short list of numbers, random at first, and trains those numbers along with everything else.", "Jaringan tidak bisa membaca kata Jakarta. Embedding memberi tiap kota daftar angka pendek, acak pada awalnya, dan melatihnya bersama yang lain."],
      ["Cities that behave alike end up with similar numbers. You can also take the lists out and use them in another model.", "Kota yang berperilaku mirip mendapat angka yang mirip. Daftarnya juga bisa diambil dan dipakai di model lain."]],
    roles: ["features", "ensemble"], verdict: ["The normal way to put categories into a network, and at its best with thousands of ids.", "Cara biasa memasukkan kategori ke jaringan, dan paling berguna dengan ribuan id."],
    evidence: [["562", "Student Performance 2023, 1st place: the four category columns of each game event went through an embedding layer of width 24.", "Student Performance 2023, juara 1: empat kolom kategori di tiap kejadian game melewati lapisan embedding selebar 24."], ["274", "Avito 2018, 1st place: started from numbers plus category embeddings and added text and images later.", "Avito 2018, juara 1: mulai dari angka dan embedding kategori, lalu menambah teks dan gambar."]],
    use: [["A column has dozens to millions of values", "Satu kolom punya puluhan sampai jutaan nilai"], ["The same id appears in several columns, such as sender and receiver", "Id yang sama muncul di beberapa kolom, seperti pengirim dan penerima"]],
    avoid: [["The column has three values. One-hot is enough", "Kolomnya hanya punya tiga nilai. One-hot cukup"], ["Most values appear once or twice", "Sebagian besar nilai muncul sekali atau dua kali"]],
    settings: [["width", "min(50, values / 2)", "A common starting rule. Wide lists on rare values overfit.", "Aturan awal yang umum. Daftar lebar pada nilai langka akan overfit."], ["unknown", "index 0", "Reserve a place for values that only appear in test.", "Sediakan tempat untuk nilai yang hanya muncul di test."]],
    mistakes: [[["Numbering categories on train and test separately", "Memberi nomor kategori train dan test secara terpisah"], ["Then city 5 means two different places. Build one mapping from train.", "Kota 5 jadi berarti dua tempat berbeda. Buat satu pemetaan dari train."]], [["Feeding the numbers straight into the network", "Memasukkan nomornya langsung ke jaringan"], ["City 20 is not twice city 10.", "Kota 20 bukan dua kali kota 10."]]],
    code: { title: ["Categories and numbers in one network", "Kategori dan angka dalam satu jaringan"], text: `import numpy as np
import torch
from torch import nn

rng = np.random.default_rng(0)
torch.manual_seed(0)
effect = rng.normal(0, 1, 40)                                 # 40 cities, each with its own hidden effect
city, x = rng.integers(0, 40, 3000), rng.normal(size=3000)
y = torch.tensor(effect[city] + 0.5 * x + rng.normal(0, 0.3, 3000), dtype=torch.float32)

seen = {c: i + 1 for i, c in enumerate(np.unique(city[:2000]))}       # 0 is kept for unknown cities
code = torch.tensor([seen.get(c, 0) for c in city])
x = torch.tensor(x, dtype=torch.float32)[:, None]

class Net(nn.Module):
    def __init__(self, values, width):
        super().__init__()
        self.table = nn.Embedding(values, width)
        self.rest = nn.Sequential(nn.Linear(width + 1, 64), nn.ReLU(), nn.Linear(64, 1))
    def forward(self, code, x):
        return self.rest(torch.cat([self.table(code), x], 1))[:, 0]

net = Net(len(seen) + 1, 8)
opt = torch.optim.Adam(net.parameters(), 3e-3)
for epoch in range(40):
    for i in torch.randperm(2000).split(128):
        loss = ((net(code[i], x[i]) - y[i]) ** 2).mean()
        opt.zero_grad(); loss.backward(); opt.step()
with torch.no_grad():
    print("test error", round(float(((net(code[2000:], x[2000:]) - y[2000:]) ** 2).mean() ** 0.5), 3), "(the noise alone is 0.3)")
    v = net.table.weight[1:]
    near = torch.cdist(v, v).fill_diagonal_(9).argmin(1).numpy()
names = np.array(list(seen))
print("effect gap to the most similar city:", round(float(np.abs(effect[names] - effect[names[near]]).mean()), 2),
      " to a random city:", round(float(np.abs(effect[names] - rng.permutation(effect[names])).mean()), 2))
`, result: ["The network was never told which cities are alike. It worked that out from the target.", "Jaringan tidak pernah diberi tahu kota mana yang mirip. Ia menemukannya dari target."] },
    result: { key: "embeddings", title: ["Any real encoding beats raw codes", "Encoding apa pun mengalahkan kode mentah"],
      text: [`A network predicting house prices had an error of ${num("embeddings", "numbers")} when districts were plain numbers. One-hot gave ${num("embeddings", "onehot")} and an embedding ${num("embeddings", "embedding")}. With only 32 districts the last two are equal within the spread.`, `Jaringan yang memprediksi harga rumah punya kesalahan ${num("embeddings", "numbers")} saat distrik berupa angka biasa. One-hot memberi ${num("embeddings", "onehot")} dan embedding ${num("embeddings", "embedding")}. Dengan hanya 32 distrik, dua yang terakhir setara dalam rentangnya.`],
      action: ["Use one-hot below about 50 values and embeddings above.", "Pakai one-hot di bawah sekitar 50 nilai dan embedding di atasnya."] },
    quiz: [[["A test row has a city you never saw. What should happen?", "Baris test berisi kota yang belum pernah muncul. Apa yang seharusnya terjadi?"], [["The code crashes", "Kodenya gagal"], ["It uses the slot kept for unknown values", "Ia memakai slot untuk nilai tak dikenal"], ["It uses city 1", "Ia memakai kota 1"]], 1, ["Plan that slot before training.", "Siapkan slot itu sebelum latihan."]],
      [["Where do the numbers in an embedding come from?", "Dari mana angka di embedding berasal?"], [["From a dictionary", "Dari kamus"], ["They are trained with the network", "Dilatih bersama jaringan"], ["From the row count", "Dari jumlah baris"]], 1, ["They are weights like any other.", "Mereka adalah bobot seperti yang lain."]]],
    sources: { entity: { title: "Guo and Berkhahn 2016: Entity embeddings of categorical variables", url: "https://arxiv.org/abs/1604.06737" } },
  }),
  make({
    slug: "tabnet", name: "TabNet",
    headline: ["A network that picks a few columns at each step", "Jaringan yang memilih beberapa kolom di tiap langkah"],
    idea: [["TabNet looks at a row in several steps. At each step a mask chooses a handful of columns, a bit like the questions in a tree.", "TabNet melihat satu baris dalam beberapa langkah. Di tiap langkah, sebuah topeng memilih segelintir kolom, mirip pertanyaan di pohon."],
      ["The masks can be read afterwards. It is slow to tune, and newer networks are usually the better first choice.", "Topengnya bisa dibaca sesudahnya. Tuning-nya lambat, dan jaringan yang lebih baru biasanya pilihan pertama yang lebih baik."]],
    roles: ["ensemble", "rare"], verdict: ["Mixed record. It has been inside winning blends, and other winners list it under what did not work.", "Catatannya campuran. Ia pernah ada di campuran juara, dan juara lain menulisnya di daftar yang tidak berhasil."],
    evidence: [["500", "Ubiquant 2022, 1st place: the solution was LightGBM plus TabNet.", "Ubiquant 2022, juara 1: solusinya LightGBM ditambah TabNet."], ["608", "Home Credit 2024, 1st place: TabNet and similar transformers did not work.", "Home Credit 2024, juara 1: TabNet dan transformer serupa tidak berhasil."], ["592", "Writing Quality 2024, 1st place: it had the largest error in the winner's table, 0.609 against 0.580 for XGBoost.", "Writing Quality 2024, juara 1: kesalahannya terbesar di tabel sang juara, 0,609 dibanding 0,580 untuk XGBoost."]],
    use: [["You have a large table and want one more kind of model in the blend", "Tabelnya besar dan kamu ingin satu jenis model lagi di campuran"], ["You want to pre-train on rows without labels", "Kamu ingin pre-training di baris tanpa label"]],
    avoid: [["You have fewer than about ten thousand rows", "Barisnya kurang dari sekitar sepuluh ribu"], ["You have time for only one network. Try TabM or an MLP first", "Waktumu cukup untuk satu jaringan saja. Coba TabM atau MLP dulu"]],
    settings: [["n_d, n_a", "8 to 64, equal", "Width. The package suggests keeping both the same.", "Lebar. Paketnya menyarankan keduanya sama."], ["n_steps", "3 to 10", "How many times it looks at the row.", "Berapa kali ia melihat barisnya."], ["batch_size", "1024 or more", "The package recommends large batches.", "Paketnya menyarankan batch besar."]],
    mistakes: [[["Reading the masks as causes", "Membaca topeng sebagai penyebab"], ["They show what this model used, and they change between seeds.", "Topeng menunjukkan apa yang dipakai model ini, dan berubah antar seed."]], [["Trusting the default patience on a noisy score", "Memercayai patience bawaan pada skor yang berisik"], ["Ten epochs without a gain may be too short. Plot the curve first.", "Sepuluh epoch tanpa kenaikan bisa terlalu singkat. Gambar kurvanya dulu."]]],
    code: { untested: true, title: ["A first TabNet", "TabNet pertama"], text: `import numpy as np
from pytorch_tabnet.tab_model import TabNetClassifier          # pip install pytorch-tabnet
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(20000, 30, n_informative=8, random_state=0)
X = X.astype(np.float32)
A, B, a, b = train_test_split(X, y, stratify=y, random_state=0)
model = TabNetClassifier(n_d=16, n_a=16, n_steps=4, seed=0)
model.fit(A, a, eval_set=[(B, b)], eval_metric=["auc"], max_epochs=100, patience=20, batch_size=1024, virtual_batch_size=128)
print(model.best_cost, model.feature_importances_.round(2))
`, result: ["Write its out-of-fold predictions to disk and let the blend decide whether it stays.", "Simpan prediksi out-of-fold-nya dan biarkan campuran menentukan apakah ia bertahan."] },
    quiz: [[["What does the mask do?", "Apa fungsi topengnya?"], [["Hides wrong labels", "Menyembunyikan label salah"], ["Chooses which columns count at that step", "Memilih kolom yang dihitung di langkah itu"], ["Removes rows", "Menghapus baris"]], 1, ["Each step may choose different columns.", "Tiap langkah boleh memilih kolom berbeda."]],
      [["Two winners disagree about TabNet. What do you do?", "Dua juara tidak sepakat soal TabNet. Apa yang kamu lakukan?"], [["Follow the newer one", "Ikuti yang lebih baru"], ["Test it on your own folds within a time limit", "Uji di fold-mu sendiri dengan batas waktu"], ["Avoid all networks", "Hindari semua jaringan"]], 1, ["Both were right about their own data.", "Keduanya benar tentang datanya sendiri."]]],
    sources: { paper: { title: "Arik and Pfister 2019: TabNet", url: "https://arxiv.org/abs/1908.07442" }, package: { title: "pytorch-tabnet: model parameters", url: "https://github.com/dreamquark-ai/tabnet" } },
  }),
  make({
    slug: "ft-transformer", name: "FT-Transformer",
    headline: ["Treat every column as a word, and let the columns talk", "Anggap tiap kolom sebagai kata, dan biarkan kolom saling bicara"],
    idea: [["Each cell becomes a list of numbers. Attention layers then let every column look at every other one, so the meaning of one can depend on another.", "Tiap sel menjadi daftar angka. Lapisan attention lalu membiarkan tiap kolom melihat semua kolom lain, sehingga arti satu kolom bisa bergantung pada yang lain."],
      ["It is a strong, slow network. The work grows with the square of the number of columns.", "Ia jaringan yang kuat dan lambat. Kerjanya tumbuh dengan kuadrat jumlah kolom."]],
    roles: ["ensemble"], verdict: ["A member that adds variety to large blends. Not a model to rely on alone.", "Anggota yang menambah keragaman di campuran besar. Bukan model yang diandalkan sendirian."],
    evidence: [["678", "Playground Season 5 Episode 11, 1st place: one of 100 models. Alone it scored 0.9253, behind the best networks.", "Playground Season 5 Episode 11, juara 1: satu dari 100 model. Sendirian skornya 0,9253, di belakang jaringan terbaik."], ["608", "Home Credit 2024, 1st place: did not work there.", "Home Credit 2024, juara 1: tidak berhasil di sana."]],
    use: [["You have a GPU and fewer than about 100 columns", "Kamu punya GPU dan kurang dari sekitar 100 kolom"], ["You suspect that columns matter in combination", "Kamu menduga kolomnya berpengaruh dalam kombinasi"]],
    avoid: [["Hundreds of columns: time and memory grow fast", "Ratusan kolom: waktu dan memori naik cepat"], ["You have only a CPU and a deadline", "Kamu hanya punya CPU dan tenggat"]],
    settings: [["width per column", "64 to 192", "Length of the list for each cell.", "Panjang daftar untuk tiap sel."], ["blocks", "2 or 3", "Number of attention layers.", "Jumlah lapisan attention."], ["learning rate", "0.0001", "Lower than for an MLP. Attention is easily upset.", "Lebih rendah dari MLP. Attention mudah terganggu."]],
    mistakes: [[["Comparing it untuned with a tuned LightGBM", "Membandingkannya tanpa tuning dengan LightGBM yang sudah di-tuning"], ["Give both the same number of trials, or say that you did not.", "Beri keduanya jumlah percobaan yang sama, atau katakan kalau tidak."]], [["Decaying every weight", "Memberi weight decay pada semua bobot"], ["The paper leaves the column tokens, biases and layer norms out.", "Paper-nya mengecualikan token kolom, bias, dan layer norm."]]],
    code: { title: ["The idea in plain PyTorch", "Idenya dalam PyTorch biasa"], text: `import torch
from sklearn.datasets import make_classification
from sklearn.metrics import roc_auc_score
from sklearn.preprocessing import StandardScaler
from torch import nn

class FTTransformer(nn.Module):
    def __init__(self, columns, width=32, blocks=2):
        super().__init__()
        self.weight = nn.Parameter(torch.randn(columns, width) * 0.02)     # one direction per column
        self.bias = nn.Parameter(torch.randn(columns, width) * 0.02)
        self.cls = nn.Parameter(torch.randn(1, 1, width) * 0.02)           # an extra token that collects the answer
        layer = nn.TransformerEncoderLayer(width, 4, width * 2, dropout=0.1, activation="gelu", batch_first=True, norm_first=True)
        self.blocks = nn.TransformerEncoder(layer, blocks, enable_nested_tensor=False)
        self.head = nn.Sequential(nn.LayerNorm(width), nn.Linear(width, 1))
    def forward(self, x):
        tokens = x[..., None] * self.weight + self.bias                    # rows x columns x width
        tokens = torch.cat([self.cls.expand(len(x), -1, -1), tokens], 1)
        return self.head(self.blocks(tokens)[:, 0])[:, 0]

torch.manual_seed(0)
X, y = make_classification(4000, 12, n_informative=6, random_state=0)
X, t = torch.tensor(StandardScaler().fit_transform(X), dtype=torch.float32), torch.tensor(y, dtype=torch.float32)
net = FTTransformer(12)
opt = torch.optim.AdamW(net.parameters(), 1e-3)
for epoch in range(8):
    net.train()
    for i in torch.randperm(3000).split(128):
        loss = nn.functional.binary_cross_entropy_with_logits(net(X[i]), t[i])
        opt.zero_grad(); loss.backward(); opt.step()
    net.eval()
    with torch.no_grad():
        print(epoch + 1, "AUC", round(roc_auc_score(y[3000:], net(X[3000:])), 4))
`, result: ["A small model like this may use a higher learning rate than the full one.", "Model kecil seperti ini boleh memakai learning rate lebih tinggi dari versi penuh."] },
    result: { key: "ft_transformer", title: ["Ahead by less than the noise", "Unggul lebih kecil dari noise"],
      text: [`On 3,000 loans our small version averaged ${num("ft_transformer", "ft-transformer")} AUC, LightGBM ${num("ft_transformer", "lightgbm")} and an MLP ${num("ft_transformer", "mlp")}. The difference is smaller than the spread between folds, so this is a tie, reached with far more computing.`, `Di 3.000 pinjaman, versi kecil kami rata-rata mendapat AUC ${num("ft_transformer", "ft-transformer")}, LightGBM ${num("ft_transformer", "lightgbm")}, dan MLP ${num("ft_transformer", "mlp")}. Selisihnya lebih kecil dari sebaran antar fold, jadi ini seri, dengan komputasi jauh lebih besar.`],
      action: ["Add it only after the boosted models and an MLP are in the blend.", "Tambahkan hanya setelah boosting dan MLP ada di campuran."] },
    quiz: [[["You double the number of columns. Attention work grows by about?", "Jumlah kolom digandakan. Kerja attention naik sekitar?"], [["Two times", "Dua kali"], ["Four times", "Empat kali"], ["Not at all", "Tidak naik"]], 1, ["Every column looks at every other one.", "Tiap kolom melihat semua kolom lain."]],
      [["It beats LightGBM by 0.005 on one split. What is that worth?", "Ia mengalahkan LightGBM 0,005 di satu pembagian. Apa nilainya?"], [["A clear win", "Kemenangan jelas"], ["Nothing until you see the spread over folds", "Belum ada sebelum melihat sebaran antar fold"], ["A leak", "Kebocoran"]], 1, ["On our data the folds differed by more than that.", "Di data kami, beda antar fold lebih besar dari itu."]]],
    sources: { revisiting },
  }),
  make({
    slug: "tabm", name: "TabM",
    headline: ["Many networks for nearly the price of one", "Banyak jaringan dengan harga hampir satu"],
    idea: [["TabM trains, say, 32 small networks at once that share almost all weights. Each has only a few numbers of its own, and the prediction is their average.", "TabM melatih, misalnya, 32 jaringan kecil sekaligus yang berbagi hampir semua bobot. Masing-masing hanya punya sedikit angka sendiri, dan prediksinya adalah rata-ratanya."],
      ["You get much of the calm of an ensemble inside a single training run. It appears in many recent winning blends.", "Kamu mendapat sebagian besar ketenangan ensemble dalam satu kali latihan. Ia muncul di banyak campuran juara belakangan ini."]],
    roles: ["ensemble", "main"], verdict: ["The network to try first on tables today, next to boosted trees.", "Jaringan yang pertama dicoba di tabel saat ini, di samping boosting."],
    evidence: [["631", "Board game strength 2024, 1st place: the best single model in local validation, 0.352 against 0.357 for LightGBM and 0.362 for CatBoost. On the final board CatBoost was slightly better.", "Kekuatan bermain papan 2024, juara 1: model tunggal terbaik di validasi lokal, 0,352 dibanding 0,357 untuk LightGBM dan 0,362 untuk CatBoost. Di papan akhir CatBoost sedikit lebih baik."], ["642", "Transplant survival 2025, 1st place: used beside three boosted models, a plain network and a graph network, all within 0.003 AUC.", "Transplant survival 2025, juara 1: dipakai bersama tiga boosting, jaringan biasa, dan jaringan graf, semuanya dalam rentang AUC 0,003."], ["721", "Playground Season 6 Episode 9, 1st place: among the networks in a stack of 60.", "Playground Season 6 Episode 9, juara 1: salah satu jaringan di stack berisi 60 model."]],
    use: [["You want one strong network without training ten seeds", "Kamu ingin satu jaringan kuat tanpa melatih sepuluh seed"], ["Your boosted models are done and you want variety", "Model boosting-mu sudah selesai dan kamu ingin keragaman"]],
    avoid: [["You have a few hundred rows", "Barisnya hanya ratusan"], ["The columns are not scaled or still have gaps", "Kolomnya belum di-scale atau masih kosong"]],
    settings: [["k", "32", "Number of members. The default in the paper.", "Jumlah anggota. Nilai bawaan di paper."], ["learning rate", "0.002", "Tune first, as for any network.", "Tuning ini dulu, seperti jaringan lain."], ["number embeddings", "on", "Turning each number into a short list often helps.", "Mengubah tiap angka menjadi daftar pendek sering membantu."]],
    mistakes: [[["Averaging the members before the loss", "Merata-ratakan anggota sebelum loss"], ["Each member needs its own loss. Average only when you predict.", "Tiap anggota butuh loss sendiri. Rata-ratakan hanya saat memprediksi."]], [["Skipping seeds because it is already an ensemble", "Melewatkan seed karena sudah berupa ensemble"], ["The members share weights, so separate runs still differ. Average a few.", "Anggotanya berbagi bobot, jadi run terpisah tetap berbeda. Rata-ratakan beberapa."]]],
    code: { title: ["Shared weights, private scales", "Bobot bersama, skala pribadi"], text: `import torch
from sklearn.datasets import make_regression
from sklearn.preprocessing import StandardScaler
from torch import nn

class Shared(nn.Module):
    """One linear layer used by k members. Each member only owns a scale for its inputs and outputs."""
    def __init__(self, k, a, b):
        super().__init__()
        self.linear = nn.Linear(a, b, bias=False)
        self.r = nn.Parameter(torch.randint(0, 2, (k, a)) * 2.0 - 1)
        self.s = nn.Parameter(torch.ones(k, b))
        self.bias = nn.Parameter(torch.zeros(k, b))
    def forward(self, x):                                      # rows x members x columns
        return self.linear(x * self.r) * self.s + self.bias

def run(k):
    torch.manual_seed(0)
    net = nn.Sequential(Shared(k, 15, 128), nn.ReLU(), Shared(k, 128, 128), nn.ReLU(), Shared(k, 128, 1))
    opt = torch.optim.AdamW(net.parameters(), 2e-3)
    for epoch in range(40):
        for i in torch.randperm(1000).split(128):
            out = net(X[i][:, None].expand(-1, k, -1))[..., 0]
            loss = ((out - y[i][:, None]) ** 2).mean()         # every member has its own error
            opt.zero_grad(); loss.backward(); opt.step()
    with torch.no_grad():
        p = net(X[1000:][:, None].expand(-1, k, -1))[..., 0].mean(1)
    return float(((p - y[1000:]) ** 2).mean() ** 0.5), sum(v.numel() for v in net.parameters())

X, y = make_regression(3000, 15, n_informative=8, noise=40, random_state=0)
y = y + 60 * abs(X[:, 0]) * (X[:, 1] > 0)                     # something a line cannot follow
X, y = (torch.tensor(StandardScaler().fit_transform(v), dtype=torch.float32) for v in (X, y[:, None]))
y = y[:, 0]
for k in (1, 4, 16, 32):
    error, size = run(k)
    print(f"{k:2} members: error {error:.3f} with {size:,} weights")
`, result: ["This is the idea in short. For a competition use the authors' package, tabm, which adds number embeddings.", "Ini ringkasan idenya. Untuk kompetisi, pakai paket tabm dari penulisnya, yang menambahkan embedding angka."] },
    result: { key: "tabm", title: ["A few members already helped", "Beberapa anggota saja sudah membantu"],
      text: [`On house prices our small version went from an error of ${num("tabm", "tabm", 1)} with one member to ${num("tabm", "tabm", 16)} with 16. LightGBM stayed ahead at ${num("tabm", "lightgbm", 16)}. Two members were no better than one, so the curve is not perfectly smooth.`, `Di harga rumah, versi kecil kami turun dari kesalahan ${num("tabm", "tabm", 1)} dengan satu anggota ke ${num("tabm", "tabm", 16)} dengan 16. LightGBM tetap unggul di ${num("tabm", "lightgbm", 16)}. Dua anggota tidak lebih baik dari satu, jadi kurvanya tidak sepenuhnya mulus.`],
      action: ["Blend it with your best boosted model. That is how the winners used it.", "Campur dengan boosting terbaikmu. Begitulah para juara memakainya."] },
    quiz: [[["What do the members of TabM share?", "Apa yang dibagi anggota TabM?"], [["Nothing", "Tidak ada"], ["Nearly all weights", "Hampir semua bobot"], ["Only the data", "Hanya datanya"]], 1, ["That is why 32 members cost far less than 32 networks.", "Itu sebabnya 32 anggota jauh lebih murah dari 32 jaringan."]],
      [["When are the members averaged?", "Kapan anggotanya dirata-ratakan?"], [["Before the loss", "Sebelum loss"], ["Only for the prediction", "Hanya untuk prediksi"], ["Never", "Tidak pernah"]], 1, ["Separate losses keep them different.", "Loss terpisah menjaga mereka tetap berbeda."]]],
    sources: { tabmPaper, package: { title: "TabM: official code", url: "https://github.com/yandex-research/tabm" } },
  }),
  make({
    slug: "tabpfn", name: "TabPFN",
    headline: ["A network that has already seen millions of tables", "Jaringan yang sudah melihat jutaan tabel"],
    idea: [["TabPFN was trained once, on a huge number of made-up tables. You hand it your training rows and it predicts the new ones in a single pass, without training on your data.", "TabPFN dilatih sekali, pada sangat banyak tabel buatan. Kamu memberinya baris latih dan ia memprediksi baris baru dalam sekali jalan, tanpa berlatih di datamu."],
      ["This makes it a very different kind of model from boosted trees, which is what a blend wants.", "Itu membuatnya jenis model yang sangat berbeda dari boosting, dan itulah yang dicari sebuah campuran."]],
    roles: ["ensemble", "main"], verdict: ["Rising fast. In a 2026 first-place post it was the best single model on raw columns.", "Naik cepat. Di tulisan juara 1 tahun 2026, ia model tunggal terbaik di kolom mentah."],
    evidence: [["724", "Playground Season 6 Episode 10, 1st place: 0.96115 AUC alone, against 0.95985 for a tuned XGBoost. 26 models of this family still added to a pool of 219 others.", "Playground Season 6 Episode 10, juara 1: AUC 0,96115 sendirian, dibanding 0,95985 untuk XGBoost yang di-tuning. 26 model keluarga ini tetap menambah pada kumpulan 219 model lain."], ["649", "Playground Season 5 Episode 4, 1st place: an older version on samples of 10,000 rows had an error of 13.2, clearly behind XGBoost at 11.8.", "Playground Season 5 Episode 4, juara 1: versi lama di sampel 10.000 baris punya kesalahan 13,2, jelas di belakang XGBoost di 11,8."]],
    use: [["You have a small or medium table and a GPU", "Tabelmu kecil atau sedang dan kamu punya GPU"], ["You want a strong first score with no tuning", "Kamu ingin skor awal yang kuat tanpa tuning"]],
    avoid: [["The rules or a prize need a licence the weights do not give", "Aturan atau hadiahnya membutuhkan lisensi yang tidak diberikan bobotnya"], ["The notebook must run offline and you have not packed the weights", "Notebook-nya harus jalan offline dan bobotnya belum kamu sertakan"]],
    settings: [["model version", "write it down", "Results differ a lot between versions. Note which one you used.", "Hasil antar versi sangat berbeda. Catat yang kamu pakai."], ["training rows", "all, then a sample", "They are the model's memory. Sample them only when it runs out of space.", "Baris latih adalah ingatannya. Ambil sampel hanya kalau memorinya habis."]],
    mistakes: [[["Not reading the licence", "Tidak membaca lisensinya"], ["The code is open, but the weights of versions 2.5 to 3.5 are for non-commercial use. Check that against the competition rules.", "Kodenya terbuka, tapi bobot versi 2.5 sampai 3.5 untuk pemakaian non-komersial. Cocokkan dengan aturan kompetisi."]], [["Scoring it on the rows you gave it", "Menilainya di baris yang kamu berikan"], ["It has them in view. Use folds as for any model.", "Baris itu ada di depannya. Pakai fold seperti model lain."]]],
    code: { untested: true, title: ["Out-of-fold predictions next to LightGBM", "Prediksi out-of-fold di samping LightGBM"], text: `import numpy as np
from lightgbm import LGBMClassifier
from sklearn.datasets import load_breast_cancer
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from tabpfn import TabPFNClassifier                            # pip install tabpfn, a GPU is recommended

X, y = load_breast_cancer(return_X_y=True)
folds = StratifiedKFold(5, shuffle=True, random_state=0)
p = {"tabpfn": cross_val_predict(TabPFNClassifier(), X, y, cv=folds, method="predict_proba")[:, 1],
     "lightgbm": cross_val_predict(LGBMClassifier(verbose=-1), X, y, cv=folds, method="predict_proba")[:, 1]}
p["average"] = np.mean(list(p.values()), axis=0)
for name, v in p.items():
    print(name, round(roc_auc_score(y, v), 4))
`, result: ["The first run downloads the weights and may ask you to accept a licence.", "Jalan pertama mengunduh bobotnya dan mungkin memintamu menyetujui lisensi."] },
    quiz: [[["What happens when you call fit?", "Apa yang terjadi saat kamu memanggil fit?"], [["Millions of weights are trained", "Jutaan bobot dilatih"], ["It stores your rows to look at when predicting", "Ia menyimpan barismu untuk dilihat saat memprediksi"], ["It builds trees", "Ia membangun pohon"]], 1, ["The learning was done before you arrived.", "Belajarnya sudah selesai sebelum kamu datang."]],
      [["Why did 26 such models help a pool of 219 others?", "Mengapa 26 model seperti ini membantu 219 model lain?"], [["They were all better", "Semuanya lebih baik"], ["They err in different places", "Kesalahannya ada di tempat berbeda"], ["They were faster", "Mereka lebih cepat"]], 1, ["The author says their way of working differs from trees, so they stack well.", "Penulisnya menyebut cara kerjanya berbeda dari pohon, jadi cocok di stack."]]],
    sources: { readme: { title: "TabPFN: README and licence", url: "https://github.com/PriorLabs/TabPFN" }, nature: { title: "Hollmann et al. 2025: Accurate predictions on small data with a tabular foundation model", url: "https://www.nature.com/articles/s41586-024-08328-6" } },
  }),
  make({
    slug: "autogluon", name: "AutoGluon",
    headline: ["Train, bag and stack many models with one call", "Latih, bagging, dan stack banyak model dengan satu perintah"],
    idea: [["AutoGluon trains boosted trees, networks and more on the same folds, stacks them in layers and weighs them by hill climbing. You give it a table and a time limit.", "AutoGluon melatih boosting, jaringan, dan lainnya di fold yang sama, menumpuknya berlapis, dan memberi bobot dengan hill climbing. Kamu memberi tabel dan batas waktu."],
      ["It will not find a leak, choose the right folds or invent a feature. That part is still yours, and it is where competitions are won.", "Ia tidak akan menemukan kebocoran, memilih fold yang tepat, atau menciptakan fitur. Bagian itu tetap tugasmu, dan di situlah kompetisi dimenangkan."]],
    roles: ["main", "ensemble"], verdict: ["Winners use it openly, as a strong member or to combine their own models.", "Para juara memakainya terang-terangan, sebagai anggota kuat atau untuk menggabungkan model mereka sendiri."],
    evidence: [["629", "Playground Season 4 Episode 11, 1st place: two AutoGluon models had the best local scores, and AutoGluon also combined everything at the end.", "Playground Season 4 Episode 11, juara 1: dua model AutoGluon punya skor lokal terbaik, dan AutoGluon juga menggabungkan semuanya di akhir."], ["702", "This winner tried nine ways to combine models and found AutoGluon the best, closely followed by logistic regression.", "Juara ini mencoba sembilan cara menggabungkan model dan AutoGluon yang terbaik, disusul tipis oleh regresi logistik."], ["667", "Open Polymer 2025, 1st place: covered the table part, beside BERT and Uni-Mol.", "Open Polymer 2025, juara 1: mengurus bagian tabel, di samping BERT dan Uni-Mol."]],
    use: [["You want to know early what a strong score looks like", "Kamu ingin tahu sejak awal seperti apa skor yang kuat"], ["You have out-of-fold predictions and want a good stack", "Kamu punya prediksi out-of-fold dan ingin stack yang baik"]],
    avoid: [["You want to learn why something works", "Kamu ingin belajar mengapa sesuatu berhasil"], ["The notebook has little time or no internet", "Notebook-nya punya sedikit waktu atau tanpa internet"]],
    settings: [["presets", "best", "Bags and stacks. With a GPU the documentation suggests extreme.", "Melakukan bagging dan stacking. Dengan GPU, dokumentasinya menyarankan extreme."], ["time_limit", "3600", "Seconds. More time usually means more models.", "Dalam detik. Lebih banyak waktu biasanya berarti lebih banyak model."], ["eval_metric", "the competition's", "It tunes and weighs for whatever you name here.", "Ia melakukan tuning dan pembobotan untuk metrik yang kamu sebut di sini."]],
    mistakes: [[["Letting it make random folds on grouped or timed data", "Membiarkannya membuat fold acak di data berkelompok atau berwaktu"], ["Pass your own fold column through the groups argument.", "Berikan kolom fold-mu sendiri lewat argumen groups."]], [["Leaving the id column in", "Membiarkan kolom id"], ["Drop it. Ids often follow the order of collection.", "Buang. Id sering mengikuti urutan pengumpulan data."]]],
    code: { untested: true, title: ["A strong baseline over lunch", "Baseline kuat selama makan siang"], text: `import pandas as pd
from autogluon.tabular import TabularPredictor                 # pip install autogluon.tabular[all]

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
predictor = TabularPredictor(label="churned", eval_metric="roc_auc").fit(
    train.drop(columns="id"), presets="best", time_limit=3600)
print(predictor.leaderboard()[["model", "score_val", "fit_time"]])   # score_val is the local score

p = predictor.predict_proba(test.drop(columns="id"))[1]
pd.DataFrame({"id": test["id"], "churned": p}).to_csv("submission.csv", index=False)
`, result: ["Try it on our churn case after your own attempt, and see which of its models earned the weight.", "Coba di kasus churn kami setelah usahamu sendiri, dan lihat model mana yang mendapat bobot."] },
    quiz: [[["What will AutoGluon not do for you?", "Apa yang tidak dilakukan AutoGluon untukmu?"], [["Stack models", "Menumpuk model"], ["Notice that a column leaks the answer", "Menyadari bahwa satu kolom membocorkan jawaban"], ["Weigh them", "Memberi bobot"]], 1, ["It will happily use the leak and report a great score.", "Ia akan memakai kebocoran itu dan melaporkan skor hebat."]],
      [["Your data has several rows per patient. What do you pass?", "Datamu punya beberapa baris per pasien. Apa yang kamu berikan?"], [["Nothing special", "Tidak ada yang khusus"], ["A fold column that keeps patients together", "Kolom fold yang menjaga pasien tetap bersama"], ["A longer time limit", "Batas waktu lebih lama"]], 1, ["Otherwise it validates on patients it already knows.", "Kalau tidak, ia memvalidasi di pasien yang sudah dikenalnya."]]],
    sources: { docs: { title: "AutoGluon: tabular essentials", url: "https://auto.gluon.ai/stable/tutorials/tabular/tabular-essentials.html" }, paper: { title: "Erickson et al. 2020: AutoGluon-Tabular", url: "https://arxiv.org/abs/2003.06505" } },
  }),
];
