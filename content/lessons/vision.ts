import { make, num } from "./make";

const arxiv = (id: string, title: string) => ({ title, url: `https://arxiv.org/abs/${id}` });
const timm = { title: "timm: PyTorch image models", url: "https://huggingface.co/docs/timm/index" };
/** Made-up 16 by 16 pictures used by several snippets. */
const shapes = `import numpy as np
import torch
from torch import nn

rng = np.random.default_rng(0)
torch.manual_seed(0)
r, c = np.mgrid[:16, :16]
def picture(kind):                                             # 0 disc, 1 ring, 2 cross, anywhere in the picture
    y, x, size = *rng.uniform(5, 11, 2), rng.uniform(3, 4.5)
    d = np.hypot(r - y, c - x)
    mask = [d < size, abs(d - size) < 1, ((abs(r - y) < 1) | (abs(c - x) < 1)) & (d < size)][kind]
    return mask * rng.uniform(0.6, 1) + rng.normal(0, 0.35, (16, 16))
y = rng.integers(0, 3, 2400)
X = torch.tensor(np.stack([picture(k) for k in y]), dtype=torch.float32)[:, None]
Y = torch.tensor(y)

def train(net, epochs=8, rate=3e-3):
    opt = torch.optim.AdamW(net.parameters(), rate, weight_decay=0.02)
    for _ in range(epochs):
        net.train()
        for i in torch.randperm(1800).split(64):
            loss = nn.functional.cross_entropy(net(X[i]), Y[i])
            opt.zero_grad(); loss.backward(); opt.step()
    net.eval()
    with torch.no_grad():
        return (net(X[1800:]).argmax(1) == Y[1800:]).float().mean().item()
weights = lambda net: sum(p.numel() for p in net.parameters())
`;
const finetune = (name: string, size: number, note: string) => `# pip install timm. Needs a GPU for real photos. Expects a table with the columns path and label (0, 1, 2 ...).
import pandas as pd, timm, torch
from PIL import Image
from torch.utils.data import DataLoader, Dataset

NAME, SIZE = "${name}", ${size}${note}
table = pd.read_csv("train.csv")
net = timm.create_model(NAME, pretrained=True, num_classes=table.label.nunique(), drop_path_rate=0.1).cuda()
info = timm.data.resolve_model_data_config(net) | {"input_size": (3, SIZE, SIZE)}
look = {True: timm.data.create_transform(**info, is_training=True, auto_augment="rand-m7-mstd0.5", scale=(0.6, 1.0)),
        False: timm.data.create_transform(**info, is_training=False)}

class Photos(Dataset):
    def __init__(self, rows, training): self.rows, self.look = rows.reset_index(drop=True), look[training]
    def __len__(self): return len(self.rows)
    def __getitem__(self, i): return self.look(Image.open(self.rows.path[i]).convert("RGB")), int(self.rows.label[i])

part = table.sample(frac=1, random_state=0)                    # use grouped folds if photos share a person or place
a, b = part[len(part) // 5:], part[:len(part) // 5]
A = DataLoader(Photos(a, True), 32, shuffle=True, num_workers=2, drop_last=True)
B = DataLoader(Photos(b, False), 64, num_workers=2)
EPOCHS = 8
opt = torch.optim.AdamW(net.parameters(), 1e-4, weight_decay=0.05)
plan = torch.optim.lr_scheduler.OneCycleLR(opt, 1e-4, total_steps=EPOCHS * len(A), pct_start=0.1)
scaler = torch.amp.GradScaler()
for epoch in range(EPOCHS):
    net.train()
    for x, y in A:
        with torch.autocast("cuda"):
            loss = torch.nn.functional.cross_entropy(net(x.cuda()), y.cuda(), label_smoothing=0.05)
        opt.zero_grad(); scaler.scale(loss).backward(); scaler.step(opt); scaler.update(); plan.step()
    net.eval()
    with torch.no_grad(), torch.autocast("cuda"):              # average each picture with its mirror image
        right = sum(((net(x.cuda()) + net(x.flip(3).cuda())).argmax(1).cpu() == y).sum().item() for x, y in B)
    print(epoch, right / len(b))
`;

export const visionLessons = [
  make({
    slug: "cnn", name: "CNN",
    headline: ["Small filters that slide over the picture", "Filter kecil yang bergeser di atas gambar"],
    idea: [["A convolutional network looks at a 3 by 3 patch, multiplies it by nine learned numbers and moves on. The same filter works everywhere, so a cross is found in any corner.", "Jaringan konvolusi melihat petak 3 kali 3, mengalikannya dengan sembilan angka yang dipelajari, lalu bergeser. Filter yang sama berlaku di mana saja, jadi silang ditemukan di sudut mana pun."],
      ["Stack the layers and shrink the picture in between. The first layers see edges, later ones corners, then whole objects.", "Tumpuk lapisannya dan perkecil gambar di antaranya. Lapisan awal melihat tepi, berikutnya sudut, lalu benda utuh."]],
    roles: ["main"], verdict: ["The base of most image and audio wins, nearly always starting from a network trained on millions of photos.", "Dasar sebagian besar kemenangan gambar dan audio, hampir selalu dimulai dari jaringan yang sudah dilatih di jutaan foto."],
    evidence: [["704", "BirdCLEF+ 2026, 1st place: an ensemble of CNNs reading 5-second sound clips as pictures.", "BirdCLEF+ 2026, juara 1: ensemble CNN yang membaca klip suara 5 detik sebagai gambar."], ["586", "Sleep States 2023, 1st place: convolutions over a wrist sensor signal.", "Sleep States 2023, juara 1: konvolusi di sinyal sensor pergelangan tangan."], ["612", "BirdCLEF 2024, 1st place: simple backbones beat more complicated designs.", "BirdCLEF 2024, juara 1: backbone sederhana mengalahkan desain yang lebih rumit."]],
    use: [["Nearby values belong together: pixels, spectrograms, sensor signals", "Nilai yang berdekatan saling terkait: piksel, spektrogram, sinyal sensor"], ["The thing you look for can be anywhere", "Benda yang dicari bisa ada di mana saja"]],
    avoid: [["The columns of a table have no natural order", "Kolom tabelnya tidak punya urutan alami"], ["You have 200 photos and no pretrained weights", "Kamu punya 200 foto dan tidak ada bobot pretrained"]],
    settings: [["learning rate", "1e-4 pretrained, 3e-3 fresh", "Find it first.", "Cari ini lebih dulu."], ["image size", "224, then 384 to 512", "Often worth more than a bigger network when details are small.", "Sering lebih berharga dari jaringan lebih besar kalau detailnya kecil."], ["augmentation", "flips, crops, colour", "Only changes that keep the label true.", "Hanya perubahan yang membuat labelnya tetap benar."], ["epochs", "5 to 30", "Stronger augmentation needs more of them.", "Augmentasi lebih kuat butuh lebih banyak epoch."]],
    mistakes: [[["Splitting photos of one patient or place over folds", "Membagi foto satu pasien atau tempat ke beberapa fold"], ["The network recognises the background. Keep each group in one fold.", "Jaringan mengenali latar belakangnya. Simpan tiap kelompok di satu fold."]], [["Resizing before looking at the details", "Mengecilkan gambar sebelum melihat detailnya"], ["If the clue is 10 pixels wide in a 2,000 pixel photo, crop first.", "Kalau petunjuknya 10 piksel di foto 2.000 piksel, potong dulu."]]],
    code: { title: ["A small CNN against a plain network", "CNN kecil melawan jaringan biasa"], text: `${shapes}
def block(i, o):
    return nn.Sequential(nn.Conv2d(i, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU(), nn.MaxPool2d(2))
cnn = nn.Sequential(block(1, 16), block(16, 32), block(32, 64), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, 3))
plain = nn.Sequential(nn.Flatten(), nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 64), nn.ReLU(), nn.Linear(64, 3))
for name, net in {"CNN": cnn, "plain network": plain}.items():
    print(f"{name:14} {weights(net):6} weights, accuracy {train(net):.3f}")
`, result: ["Fewer weights and a better score, because the filters are shared over the whole picture.", "Bobot lebih sedikit dan skor lebih baik, karena filternya dipakai bersama di seluruh gambar."] },
    result: { key: "cnn", title: ["The right shape of model beats more data", "Bentuk model yang tepat mengalahkan data lebih banyak"],
      text: [`With 300 pictures the CNN named ${num("cnn", "cnn", 300, 2)} of the shapes correctly. With ten times as many, the plain network got ${num("cnn", "mlp", 3000, 2)} and LightGBM ${num("cnn", "lightgbm", 3000, 2)}.`, `Dengan 300 gambar CNN menyebut ${num("cnn", "cnn", 300, 2)} bentuk dengan benar. Dengan sepuluh kali lebih banyak, jaringan biasa mendapat ${num("cnn", "mlp", 3000, 2)} dan LightGBM ${num("cnn", "lightgbm", 3000, 2)}.`],
      action: ["If neighbouring values belong together, turn the data into a picture and use a CNN.", "Kalau nilai yang berdekatan saling terkait, ubah datanya menjadi gambar dan pakai CNN."] },
    quiz: [[["Why does a CNN need fewer weights than a plain network?", "Mengapa CNN butuh bobot lebih sedikit dari jaringan biasa?"], [["It ignores most pixels", "Ia mengabaikan sebagian besar piksel"], ["One filter is reused at every position", "Satu filter dipakai ulang di setiap posisi"], ["It has fewer classes", "Kelasnya lebih sedikit"]], 1, ["That is also why position does not matter to it.", "Itu juga sebabnya posisi tidak berpengaruh baginya."]],
      [["You classify handwritten digits. Which augmentation is wrong?", "Kamu mengklasifikasi angka tulisan tangan. Augmentasi mana yang salah?"], [["Shift by two pixels", "Geser dua piksel"], ["Rotate by 180 degrees", "Putar 180 derajat"], ["Slightly thicker lines", "Garis sedikit lebih tebal"]], 1, ["A turned 6 is a 9.", "Angka 6 yang diputar menjadi 9."]]],
    sources: { cs231n: { title: "Stanford CS231n: Convolutional networks", url: "https://cs231n.github.io/convolutional-networks/" }, timm },
  }),
  make({
    slug: "resnet", name: "ResNet",
    headline: ["Let every layer add a correction instead of starting over", "Biarkan tiap lapisan menambah koreksi, bukan mulai dari awal"],
    idea: [["Very deep networks used to get worse, even on their own training pictures. ResNet adds the input of each block back to its output. A block that has nothing to add can simply do nothing.", "Dulu jaringan yang sangat dalam malah memburuk, bahkan di gambar latihnya sendiri. ResNet menambahkan masukan tiap blok ke keluarannya. Blok yang tidak punya tambahan cukup diam saja."],
      ["This skip connection is now inside nearly every network, transformers included.", "Sambungan lompat ini sekarang ada di hampir semua jaringan, termasuk transformer."]],
    roles: ["baseline", "ensemble"], verdict: ["A dependable first model, and the usual encoder inside 3D and segmentation networks.", "Model pertama yang bisa diandalkan, dan encoder yang umum di jaringan 3D dan segmentasi."],
    evidence: [["653", "BYU Flagellar Motors 2025, 1st place: a pretrained 3D ResNet as the encoder of a U-Net. A deeper one scored better.", "BYU Flagellar Motors 2025, juara 1: ResNet 3D pretrained sebagai encoder U-Net. Yang lebih dalam skornya lebih baik."], ["639", "CZII CryoET 2025, 1st place: 3D U-Nets with ResNet encoders in the ensemble.", "CZII CryoET 2025, juara 1: U-Net 3D dengan encoder ResNet di ensemble-nya."], ["723", "RSNA Knee 2026, 1st place: a small ResNet18 decided which side a scan showed, right 99.3% of the time.", "RSNA Knee 2026, juara 1: ResNet18 kecil menentukan sisi lutut di hasil pindai, benar 99,3%."]],
    use: [["First image model, to test the data and the folds", "Model gambar pertama, untuk menguji data dan fold"], ["You need pretrained weights for 3D or video", "Kamu butuh bobot pretrained untuk 3D atau video"], ["Small helper tasks: which side, is it upside down", "Tugas bantu kecil: sisi mana, apakah terbalik"]],
    avoid: [["You are polishing the final score. Try ConvNeXt or DINO too", "Kamu sedang memoles skor akhir. Coba juga ConvNeXt atau DINO"], ["You have a few hundred ordinary photos. Frozen DINO features are a stronger start", "Fotomu hanya beberapa ratus dan biasa saja. Fitur DINO beku adalah awal yang lebih kuat"]],
    settings: [["depth", "18 or 34, then 50", "Start small enough to run ten experiments a day.", "Mulai cukup kecil untuk sepuluh eksperimen sehari."], ["variant", "resnet50d, resnetrs", "Modern training recipes add a lot to the same design.", "Resep latihan modern menambah banyak pada desain yang sama."]],
    mistakes: [[["Using the 2015 weights", "Memakai bobot tahun 2015"], ["Newer weights of the same network are several points better. Look at the tag after the dot in timm.", "Bobot yang lebih baru untuk jaringan yang sama beberapa poin lebih baik. Lihat tanda setelah titik di timm."]], [["Batch norm with batches of 2", "Batch norm dengan batch berisi 2"], ["Its averages become noise. Freeze it or use group norm.", "Rata-ratanya menjadi noise. Bekukan atau pakai group norm."]]],
    code: { title: ["The same depth with and without the skip", "Kedalaman sama dengan dan tanpa lompatan"], text: `${shapes}
class Block(nn.Module):
    def __init__(self, width, skip):
        super().__init__()
        self.skip = skip
        self.body = nn.Sequential(nn.Conv2d(width, width, 3, padding=1), nn.BatchNorm2d(width), nn.ReLU(),
                                  nn.Conv2d(width, width, 3, padding=1), nn.BatchNorm2d(width))
    def forward(self, x):
        return torch.relu(self.body(x) + x if self.skip else self.body(x))
def net(depth, skip, width=12):
    half = [Block(width, skip) for _ in range((depth - 2) // 4)]
    rest = [Block(width, skip) for _ in range((depth - 2) // 4)]
    return nn.Sequential(nn.Conv2d(1, width, 3, padding=1), nn.MaxPool2d(2), *half, nn.MaxPool2d(2), *rest, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(width, 3))
for depth in (10, 42):
    for skip in (False, True):
        print(f"{depth} layers, {'with' if skip else 'without'} skips: {train(net(depth, skip), epochs=5):.3f}")
`, result: ["Compare the two deep rows. The weights are the same, only the plus sign is different.", "Bandingkan dua baris yang dalam. Bobotnya sama, hanya tanda tambahnya yang berbeda."] },
    result: { key: "resnet", title: ["Without the plus sign, depth destroys the score", "Tanpa tanda tambah, kedalaman merusak skor"],
      text: [`The same small pictures and 12 epochs for every network. From 8 to 50 layers the plain network fell from ${num("resnet", "plain", 8, 2)} to ${num("resnet", "plain", 50, 2)}. With skips it rose from ${num("resnet", "skip", 8, 2)} to ${num("resnet", "skip", 50, 2)}. At 8 layers the skip did not help yet.`, `Gambar kecil yang sama dan 12 epoch untuk tiap jaringan. Dari 8 ke 50 lapisan, jaringan polos turun dari ${num("resnet", "plain", 8, 2)} ke ${num("resnet", "plain", 50, 2)}. Dengan sambungan lompat naik dari ${num("resnet", "skip", 8, 2)} ke ${num("resnet", "skip", 50, 2)}. Di 8 lapisan, sambungannya belum membantu.`],
      action: ["Almost all of the gain was there at 14 layers. Go deeper only when your folds show a reason.", "Hampir semua kenaikan sudah ada di 14 lapisan. Tambah kedalaman hanya kalau fold-mu menunjukkan alasannya."] },
    quiz: [[["What can a residual block learn most easily?", "Apa yang paling mudah dipelajari blok residual?"], [["To do nothing", "Tidak berbuat apa-apa"], ["To invert the picture", "Membalik gambar"], ["To sort the pixels", "Mengurutkan piksel"]], 0, ["All weights at zero pass the input straight through.", "Semua bobot nol meneruskan masukannya begitu saja."]],
      [["Your first day with a new image set. Which model?", "Hari pertama dengan data gambar baru. Model mana?"], [["The largest you can fit", "Yang terbesar yang muat"], ["A small pretrained ResNet", "ResNet kecil pretrained"], ["One you design yourself", "Rancangan sendiri"]], 1, ["You want to find problems in the data, and quickly.", "Kamu ingin menemukan masalah di data, dan cepat."]]],
    sources: { paper: arxiv("1512.03385", "He et al. 2015: Deep residual learning"), recipe: arxiv("2110.00476", "Wightman et al. 2021: ResNet strikes back") },
  }),
  make({
    slug: "efficientnet", name: "EfficientNet",
    headline: ["More accuracy per weight", "Akurasi lebih banyak per bobot"],
    idea: [["EfficientNet splits each filter in two cheap steps: one filter per channel, then a 1 by 1 mix over all channels. It also grows depth, width and picture size together, by a fixed recipe called B0 to B7.", "EfficientNet membagi tiap filter menjadi dua langkah murah: satu filter per kanal, lalu campuran 1 kali 1 di semua kanal. Ia juga memperbesar kedalaman, lebar, dan ukuran gambar bersama-sama, dengan resep tetap B0 sampai B7."],
      ["That makes it popular when a submission must finish on a CPU in limited time.", "Itu membuatnya populer saat submission harus selesai di CPU dengan waktu terbatas."]],
    roles: ["main", "ensemble"], verdict: ["The workhorse of image and bird sound competitions since 2020, now sharing the stage with ConvNeXt and DINO.", "Andalan kompetisi gambar dan suara burung sejak 2020, sekarang berbagi panggung dengan ConvNeXt dan DINO."],
    evidence: [["612", "BirdCLEF 2024, 1st place: efficientnet_b0 and a small RegNet. The run had to finish on a CPU.", "BirdCLEF 2024, juara 1: efficientnet_b0 dan RegNet kecil. Prosesnya harus selesai di CPU."], ["575", "RSNA Abdominal Trauma 2023, 1st place: EfficientNet v2 small feeding a GRU across the slices of a scan.", "RSNA Abdominal Trauma 2023, juara 1: EfficientNet v2 small yang memberi GRU irisan demi irisan hasil pindai."], ["420", "Cassava Leaf 2021, 1st place: an EfficientNet B4 was one of four models. It was on par with the others, and the mix won.", "Cassava Leaf 2021, juara 1: EfficientNet B4 adalah satu dari empat model. Ia setara dengan yang lain, dan campurannya yang menang."]],
    use: [["Time or memory is limited", "Waktu atau memori terbatas"], ["Spectrograms and medium photos", "Spektrogram dan foto ukuran sedang"], ["You want a CNN in the blend beside a transformer", "Kamu ingin CNN di blend di samping transformer"]],
    avoid: [["You need fast GPU training. Its split filters are slow there", "Kamu butuh latihan GPU yang cepat. Filter terpisahnya lambat di sana"], ["The data is tiny and noisy, where it overfits quickly", "Datanya kecil dan berisik, ia cepat overfit"]],
    settings: [["version", "tf_efficientnetv2_s", "Version 2 trains several times faster.", "Versi 2 berlatih beberapa kali lebih cepat."], ["image size", "that of the weights", "B0 expects 224 pixels, B4 380. Higher sizes at test time often help a little.", "B0 mengharapkan 224 piksel, B4 380. Ukuran lebih besar saat test sering sedikit membantu."], ["drop path", "0.1 to 0.3", "Skips whole blocks at random while training.", "Melewati seluruh blok secara acak saat latihan."]],
    mistakes: [[["Counting weights to guess the speed", "Menghitung bobot untuk menebak kecepatan"], ["Measure seconds per batch on the machine that will run the submission.", "Ukur detik per batch di mesin yang akan menjalankan submission."]], [["Stopping at the first epoch with a good score", "Berhenti di epoch pertama dengan skor baik"], ["Validation accuracy jumps around with noisy labels. Average the last few checkpoints.", "Akurasi validasi naik turun dengan label berisik. Rata-ratakan beberapa checkpoint terakhir."]]],
    code: { title: ["What the split filter saves", "Yang dihemat filter terpisah"], text: `${shapes}
def normal(i, o):
    return nn.Sequential(nn.Conv2d(i, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU(), nn.MaxPool2d(2))
def split(i, o):
    return nn.Sequential(nn.Conv2d(i, i, 3, padding=1, groups=i), nn.Conv2d(i, o, 1), nn.BatchNorm2d(o), nn.ReLU(), nn.MaxPool2d(2))
for name, block in {"normal filters": normal, "split filters": split}.items():
    net = nn.Sequential(normal(1, 24), block(24, 48), block(48, 96), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(96, 3))
    print(f"{name}: {weights(net)} weights, accuracy {train(net):.3f}")
# For real photos: timm.create_model("tf_efficientnetv2_s.in21k_ft_in1k", pretrained=True, num_classes=...)
`, result: ["A sixth to an eighth of the weights for most of the score.", "Seperenam sampai seperdelapan bobotnya untuk sebagian besar skornya."] },
    result: { key: "separable", title: ["With the same number of weights, a tie", "Dengan jumlah bobot yang sama, seri"],
      text: [`A narrow network with normal filters and a wide one with split filters, both with 10,700 weights, scored ${num("separable", "normal-small", undefined, 2)} and ${num("separable", "separable", undefined, 2)}. A normal network seven times as large reached ${num("separable", "normal-large", undefined, 2)}.`, `Jaringan sempit dengan filter biasa dan jaringan lebar dengan filter terpisah, keduanya 10.700 bobot, mendapat ${num("separable", "normal-small", undefined, 2)} dan ${num("separable", "separable", undefined, 2)}. Jaringan biasa yang tujuh kali lebih besar mencapai ${num("separable", "normal-large", undefined, 2)}.`],
      action: ["Choose it for the pretrained weights and the CPU speed. The design alone is not magic.", "Pilih karena bobot pretrained dan kecepatannya di CPU. Desainnya sendiri bukan sihir."] },
    quiz: [[["The submission runs on a CPU for at most 90 minutes. Good candidate?", "Submission berjalan di CPU paling lama 90 menit. Kandidat yang baik?"], [["EfficientNet B0", "EfficientNet B0"], ["ViT-Large", "ViT-Large"], ["EfficientNet B7", "EfficientNet B7"]], 0, ["Few multiplications and a small picture.", "Perkaliannya sedikit dan gambarnya kecil."]],
      [["What does the 1 by 1 filter do?", "Apa yang dilakukan filter 1 kali 1?"], [["Finds edges", "Menemukan tepi"], ["Mixes the channels at one position", "Mencampur kanal di satu posisi"], ["Shrinks the picture", "Mengecilkan gambar"]], 1, ["The 3 by 3 step looks around, the 1 by 1 step combines.", "Langkah 3 kali 3 melihat sekitar, langkah 1 kali 1 menggabungkan."]]],
    sources: { paper: arxiv("1905.11946", "Tan and Le 2019: EfficientNet"), v2: arxiv("2104.00298", "Tan and Le 2021: EfficientNetV2") },
  }),
  make({
    slug: "vit", name: "ViT and DINOv2",
    headline: ["Cut the picture into tiles and read them like words", "Potong gambar menjadi ubin dan baca seperti kata"],
    idea: [["A vision transformer cuts a photo into tiles of 14 or 16 pixels. Every tile looks at every other tile from the first layer on, so far apart things can be compared at once.", "Vision transformer memotong foto menjadi ubin 14 atau 16 piksel. Tiap ubin melihat semua ubin lain sejak lapisan pertama, jadi hal yang berjauhan bisa langsung dibandingkan."],
      ["It knows nothing about neighbours and must learn that from data. DINOv2 and DINOv3 did so on over a hundred million photos without labels. Their features often work without any fine-tuning.", "Ia tidak tahu apa-apa tentang tetangga dan harus belajar dari data. DINOv2 dan DINOv3 melakukannya di lebih dari seratus juta foto tanpa label. Fiturnya sering berguna tanpa fine-tuning."]],
    roles: ["main"], verdict: ["With DINO weights, the strongest start for photos of nature, plants and materials.", "Dengan bobot DINO, awal terkuat untuk foto alam, tanaman, dan bahan."],
    evidence: [["687", "CSIRO Biomass 2026, 1st place: DINOv3 as the backbone. Larger pictures helped more than the larger version.", "CSIRO Biomass 2026, juara 1: DINOv3 sebagai backbone. Gambar lebih besar lebih membantu daripada versi lebih besar."], ["610", "PlantTraits 2024, 1st place: DINOv2 base and large, weights first trained on plant species.", "PlantTraits 2024, juara 1: DINOv2 base dan large, bobotnya lebih dulu dilatih di spesies tanaman."], ["612", "BirdCLEF 2024, 1st place, reports the opposite for sound: vision transformers worked much worse.", "BirdCLEF 2024, juara 1, melaporkan kebalikannya untuk suara: vision transformer bekerja jauh lebih buruk."]],
    use: [["Real photos and few labels", "Foto sungguhan dan label sedikit"], ["You want good features without training", "Kamu ingin fitur bagus tanpa latihan"], ["The whole scene matters, not one detail", "Seluruh pemandangan penting, bukan satu detail"]],
    avoid: [["You would train it from zero on a few thousand pictures", "Kamu akan melatihnya dari nol di beberapa ribu gambar"], ["Spectrograms, unless the weights come from sound", "Spektrogram, kecuali bobotnya berasal dari suara"]],
    settings: [["start", "frozen features plus ridge", "Takes minutes and shows what the features are worth.", "Butuh beberapa menit dan menunjukkan nilai fiturnya."], ["learning rate", "1e-5 on the body, 1e-3 on the head", "Protects the pretrained weights.", "Melindungi bobot pretrained."], ["image size", "a multiple of the tile", "518 for DINOv2 with 14 pixel tiles.", "518 untuk DINOv2 dengan ubin 14 piksel."]],
    mistakes: [[["Fine-tuning everything at once with one rate", "Fine-tuning semuanya sekaligus dengan satu rate"], ["Train the head on frozen features first, then unfreeze with a small rate. The CSIRO winner did exactly that.", "Latih head di fitur beku dulu, lalu cairkan dengan rate kecil. Juara CSIRO melakukan persis itu."]], [["Squashing wide photos into a square", "Memipihkan foto lebar menjadi persegi"], ["Cut them into two or more squares and combine the outputs.", "Potong menjadi dua persegi atau lebih dan gabungkan keluarannya."]]],
    code: { title: ["Frozen DINOv2 features with a simple model", "Fitur DINOv2 beku dengan model sederhana"], text: `# pip install timm. A GPU helps but is not required for a few hundred photos.
import numpy as np, pandas as pd, timm, torch
from PIL import Image
from sklearn.linear_model import LogisticRegressionCV
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

table = pd.read_csv("train.csv")                               # columns: path, label
net = timm.create_model("vit_small_patch14_dinov2.lvd142m", pretrained=True, num_classes=0).eval()
look = timm.data.create_transform(**timm.data.resolve_model_data_config(net), is_training=False)
device = "cuda" if torch.cuda.is_available() else "cpu"
net.to(device)

found = []
with torch.no_grad():
    for i in range(0, len(table), 16):
        x = torch.stack([look(Image.open(p).convert("RGB")) for p in table.path[i:i + 16]]).to(device)
        found.append(((net(x) + net(x.flip(3))) / 2).cpu().numpy())   # the photo and its mirror image
F = np.concatenate(found)
np.save("dino.npy", F)                                         # compute once, reuse in every experiment
model = make_pipeline(StandardScaler(), LogisticRegressionCV(Cs=[1e-4, 1e-3, 1e-2, 0.1], max_iter=2000))
print(F.shape, cross_val_score(model, F, table.label, cv=5).mean())
`, untested: true, result: ["Often this alone beats a small CNN trained for hours. The saved columns can also go into LightGBM.", "Sering kali ini saja sudah mengalahkan CNN kecil yang dilatih berjam-jam. Kolom yang disimpan juga bisa masuk ke LightGBM."] },
    result: { key: "vit", title: ["From zero, the CNN wins at every size", "Dari nol, CNN menang di setiap ukuran"],
      text: [`Both models started without any training. With 300 small pictures the ViT scored ${num("vit", "vit", 300, 2)} and the CNN ${num("vit", "cnn", 300, 2)}. With 12,000 it was ${num("vit", "vit", 12000, 2)} against ${num("vit", "cnn", 12000, 2)}. Forty times more pictures did not close the gap.`, `Kedua model mulai tanpa latihan apa pun. Dengan 300 gambar kecil, ViT mendapat ${num("vit", "vit", 300, 2)} dan CNN ${num("vit", "cnn", 300, 2)}. Dengan 12.000 gambar, ${num("vit", "vit", 12000, 2)} lawan ${num("vit", "cnn", 12000, 2)}. Gambar empat puluh kali lebih banyak tidak menutup selisihnya.`],
      action: ["Never train a ViT from zero in a competition. Its strength is in the pretrained weights, so load DINO first.", "Jangan pernah melatih ViT dari nol di kompetisi. Kekuatannya ada di bobot pretrained, jadi muat DINO dulu."] },
    quiz: [[["400 leaf photos with labels. What first?", "400 foto daun berlabel. Apa dulu?"], [["Train a ViT from zero", "Latih ViT dari nol"], ["Frozen DINO features and a linear model", "Fitur DINO beku dan model linear"], ["Label more photos", "Beri label lebih banyak foto"]], 1, ["You will have a strong baseline in minutes.", "Kamu punya baseline kuat dalam beberapa menit."]],
      [["What does a ViT lack that a CNN has built in?", "Apa yang tidak dimiliki ViT tapi sudah ada di CNN?"], [["Colour", "Warna"], ["The idea that neighbouring pixels belong together", "Gagasan bahwa piksel bertetangga saling terkait"], ["An output layer", "Lapisan keluaran"]], 1, ["So it needs more data or good pretraining.", "Jadi ia butuh lebih banyak data atau pretraining yang baik."]]],
    sources: { paper: arxiv("2010.11929", "Dosovitskiy et al. 2020: Vision transformer"), dino: arxiv("2304.07193", "Oquab et al. 2023: DINOv2"), timm },
  }),
  make({
    slug: "swin", name: "Swin",
    headline: ["A transformer that looks through small windows", "Transformer yang melihat lewat jendela kecil"],
    idea: [["When every tile looks at every other tile, cost explodes with picture size. Swin lets tiles look only inside a window of 7 by 7, and shifts the windows in the next layer so news can travel.", "Kalau tiap ubin melihat semua ubin lain, biayanya meledak seiring ukuran gambar. Swin membuat ubin hanya melihat di dalam jendela 7 kali 7, lalu menggeser jendelanya di lapisan berikut supaya informasi menyebar."],
      ["It also shrinks the picture step by step like a CNN. That suits detection and segmentation, where small and large things appear together.", "Ia juga mengecilkan gambar bertahap seperti CNN. Itu cocok untuk deteksi dan segmentasi, saat benda kecil dan besar muncul bersama."]],
    roles: ["ensemble"], verdict: ["A strong partner next to ConvNeXt or EfficientNet at 384 pixels. Results differ a lot between tasks.", "Pasangan kuat di samping ConvNeXt atau EfficientNet di 384 piksel. Hasilnya sangat berbeda antar tugas."],
    evidence: [["560", "Benetech Graphs 2023, 1st place: Swin-Large and ConvNeXt-Large at 384 pixels, blended with weights.", "Benetech Graphs 2023, juara 1: Swin-Large dan ConvNeXt-Large di 384 piksel, dicampur dengan bobot."], ["493", "Herbarium 2022, 1st place: Swin-B from 224 to 384 pixels, then Swin V2, each step raising the score.", "Herbarium 2022, juara 1: Swin-B dari 224 ke 384 piksel, lalu Swin V2, tiap langkah menaikkan skor."], ["483", "Happywhale 2022, 1st place, lists Swin among the things that did not work.", "Happywhale 2022, juara 1, mencatat Swin di antara hal yang tidak berhasil."]],
    use: [["Pictures of 384 pixels or more", "Gambar 384 piksel atau lebih"], ["You have a good CNN and want a different second model", "Kamu punya CNN bagus dan ingin model kedua yang berbeda"]],
    avoid: [["The input size must change freely. Windows fix it", "Ukuran masukan harus bebas berubah. Jendela mengikatnya"], ["The GPU is small. Try the tiny version or a CNN", "GPU-nya kecil. Coba versi tiny atau CNN"]],
    settings: [["model", "swin_base_patch4_window12_384", "Choose weights trained on ImageNet-22k.", "Pilih bobot yang dilatih di ImageNet-22k."], ["learning rate", "2e-5 to 5e-5", "Lower than for a CNN.", "Lebih kecil dari CNN."], ["epochs", "10 to 20 with warm-up", "Without warm-up the first steps can ruin the weights.", "Tanpa warm-up, langkah pertama bisa merusak bobotnya."]],
    mistakes: [[["Comparing it with a CNN at another picture size", "Membandingkannya dengan CNN di ukuran gambar lain"], ["Most of the gain may come from the size. Change one thing.", "Sebagian besar kenaikannya mungkin dari ukuran. Ubah satu hal saja."]], [["Dropping it because it scores 0.002 lower", "Membuangnya karena skornya 0,002 lebih rendah"], ["Check the blend first. Different designs err on different pictures.", "Periksa blend-nya dulu. Desain berbeda salah di gambar yang berbeda."]]],
    code: { title: ["Fine-tune Swin on your photos", "Fine-tune Swin di fotomu"], text: finetune("swin_base_patch4_window12_384.ms_in22k_ft_in1k", 384, "   # try swin_tiny_patch4_window7_224 first"), untested: true, result: ["Swap the name for tf_efficientnetv2_s.in21k_ft_in1k or convnext_tiny.fb_in22k_ft_in1k and compare on the same split.", "Ganti namanya dengan tf_efficientnetv2_s.in21k_ft_in1k atau convnext_tiny.fb_in22k_ft_in1k dan bandingkan di pembagian yang sama."] },
    quiz: [[["What do the shifted windows do?", "Apa gunanya jendela yang digeser?"], [["Make the picture larger", "Memperbesar gambar"], ["Let information cross window borders", "Membuat informasi melewati batas jendela"], ["Save memory", "Menghemat memori"]], 1, ["Without the shift each window would stay alone.", "Tanpa geseran, tiap jendela akan terisolasi."]],
      [["One winner praises Swin, another says it failed. What do you conclude?", "Satu juara memuji Swin, yang lain bilang gagal. Apa kesimpulanmu?"], [["One of them is wrong", "Salah satunya keliru"], ["Test it on your folds", "Uji di fold-mu"], ["Never use it", "Jangan pernah pakai"]], 1, ["Backbone rankings do not carry over between tasks.", "Peringkat backbone tidak terbawa antar tugas."]]],
    sources: { paper: arxiv("2103.14030", "Liu et al. 2021: Swin transformer"), timm },
  }),
  make({
    slug: "yolo", name: "YOLO",
    headline: ["Find every object in a single look", "Menemukan semua benda dalam sekali lihat"],
    idea: [["A detector answers two questions together: what is it and where. YOLO lays a grid over the picture, and each cell proposes boxes with a confidence, all in one pass.", "Detektor menjawab dua pertanyaan sekaligus: apa itu dan di mana. YOLO menaruh kisi di atas gambar, dan tiap sel mengusulkan kotak dengan tingkat keyakinan, semua dalam sekali jalan."],
      ["Many boxes land on the same object. Non-maximum suppression keeps the most confident one and removes the rest that overlap it.", "Banyak kotak jatuh di benda yang sama. Non-maximum suppression menyimpan yang paling yakin dan membuang sisanya yang tumpang tindih."]],
    roles: ["main", "features"], verdict: ["Main model when boxes are the answer. Even more often a helper that crops the picture for the real model.", "Model utama kalau jawabannya kotak. Lebih sering lagi menjadi pembantu yang memotong gambar untuk model utamanya."],
    evidence: [["476", "Great Barrier Reef 2022, 1st place: six YOLOv5 models, then a classifier that checked every box.", "Great Barrier Reef 2022, juara 1: enam model YOLOv5, lalu pengklasifikasi yang memeriksa tiap kotak."], ["535", "RSNA Mammography 2023, 1st place: a tiny YOLOX cut out the breast, so more detail fitted into the picture.", "RSNA Mammography 2023, juara 1: YOLOX mungil memotong bagian payudara, jadi lebih banyak detail muat di gambar."], ["565", "HuBMAP 2023, 1st place: boxes from RTMDet, YOLOX and Mask R-CNN merged by weighted fusion.", "HuBMAP 2023, juara 1: kotak dari RTMDet, YOLOX, dan Mask R-CNN digabung dengan weighted fusion."]],
    use: [["Count or locate things", "Menghitung atau mencari letak benda"], ["The object is small in a large photo, so crop before you classify", "Bendanya kecil di foto besar, jadi potong sebelum mengklasifikasi"]],
    avoid: [["You need exact outlines. Use a segmentation network", "Kamu butuh garis tepi yang tepat. Pakai jaringan segmentasi"], ["There is one centred object per picture", "Hanya ada satu benda di tengah tiap gambar"]],
    settings: [["image size", "640, then 1280 and more", "The strongest setting for small objects.", "Setelan terkuat untuk benda kecil."], ["confidence", "0.001 when scoring mAP", "mAP rewards low-confidence boxes. For counting, choose the threshold on your folds.", "mAP menghargai kotak dengan keyakinan rendah. Untuk menghitung, pilih ambangnya di fold."], ["overlap", "0.5 to 0.7", "Lower it when objects never touch.", "Turunkan kalau bendanya tidak pernah bersentuhan."], ["mosaic", "off for the last epochs", "Glued pictures help early and confuse late.", "Gambar tempelan membantu di awal dan membingungkan di akhir."]],
    mistakes: [[["Splitting video frames at random", "Membagi frame video secara acak"], ["Neighbouring frames are nearly copies. Split by video, as the reef winners did.", "Frame bersebelahan hampir sama. Bagi per video, seperti juara terumbu karang."]], [["Averaging boxes of two models like probabilities", "Merata-ratakan kotak dua model seperti peluang"], ["Match overlapping boxes first. Weighted boxes fusion does this.", "Cocokkan kotak yang tumpang tindih dulu. Weighted boxes fusion melakukannya."]]],
    code: { title: ["Overlap, suppression and fusion by hand", "Tumpang tindih, suppression, dan fusion buatan sendiri"], text: `import numpy as np

def overlap(a, b):                                             # boxes are x1, y1, x2, y2
    w = np.minimum(a[2], b[:, 2]) - np.maximum(a[0], b[:, 0])
    h = np.minimum(a[3], b[:, 3]) - np.maximum(a[1], b[:, 1])
    both = np.clip(w, 0, None) * np.clip(h, 0, None)
    area = lambda v: (v[..., 2] - v[..., 0]) * (v[..., 3] - v[..., 1])
    return both / (area(a) + area(b) - both)

def suppress(boxes, score, same=0.5):                          # keep the best box, drop what overlaps it
    order, keep = score.argsort()[::-1], []
    while len(order):
        i, order = order[0], order[1:]
        keep.append(i)
        order = order[overlap(boxes[i], boxes[order]) <= same]
    return keep

def fuse(boxes, score, models, same=0.5):                      # average overlapping boxes of several models
    order, groups = score.argsort()[::-1], []
    for i in order:
        for g in groups:
            if overlap(np.average(boxes[g], 0, score[g]), boxes[i][None])[0] > same:
                g.append(i)
                break
        else:
            groups.append([i])
    return [(np.average(boxes[g], 0, score[g]).round(1), round(score[g].mean() * min(len(g), models) / models, 2)) for g in groups]

truth = np.array([10, 10, 50, 50.])
one = np.array([[12, 9, 53, 49], [70, 70, 90, 95.]]); s1 = np.array([0.9, 0.3])      # model 1
two = np.array([[7, 12, 48, 52], [11, 11, 52, 50.]]); s2 = np.array([0.8, 0.5])      # model 2
B, S = np.r_[one, two], np.r_[s1, s2]
print("kept by suppression:", [B[i].tolist() for i in suppress(B, S)])
for box, sure in fuse(B, S, models=2):
    print("fused", box, "confidence", sure, "overlap with the truth", overlap(truth, box[None])[0].round(3))
print("best single box overlaps the truth by", overlap(truth, B).max().round(3))
# Training: pip install ultralytics, then YOLO("yolo11s.pt").train(data="data.yaml", imgsz=1280, epochs=50)
`, result: ["The fused box beats the first model's box, and the stray box that only one model saw loses confidence.", "Kotak gabungan mengalahkan kotak model pertama, dan kotak nyasar yang hanya dilihat satu model kehilangan keyakinan."] },
    quiz: [[["Two people hug in a photo and only one is found. Which setting?", "Dua orang berpelukan di foto dan hanya satu yang ditemukan. Setelan mana?"], [["Raise the allowed overlap", "Naikkan tumpang tindih yang diizinkan"], ["Lower the allowed overlap", "Turunkan tumpang tindih yang diizinkan"], ["Raise the confidence", "Naikkan keyakinan"]], 0, ["Their boxes overlap, so suppression removed one.", "Kotaknya tumpang tindih, jadi suppression membuang salah satunya."]],
      [["Tumours cover 1% of a scan. How can a detector help the classifier?", "Tumor menutupi 1% hasil pindai. Bagaimana detektor membantu pengklasifikasi?"], [["It cannot", "Tidak bisa"], ["Crop to the region first, then classify", "Potong ke area itu dulu, lalu klasifikasi"], ["Use its confidence as the only feature", "Pakai keyakinannya sebagai satu-satunya fitur"]], 1, ["The clue then fills the picture.", "Petunjuknya lalu memenuhi gambar."]]],
    sources: { paper: arxiv("1506.02640", "Redmon et al. 2015: You only look once"), wbf: arxiv("1910.13302", "Solovyev et al. 2019: Weighted boxes fusion"), docs: { title: "Ultralytics documentation", url: "https://docs.ultralytics.com/" } },
  }),
  make({
    slug: "unet", name: "U-Net",
    headline: ["A label for every pixel", "Label untuk setiap piksel"],
    idea: [["The first half shrinks the picture to understand what is in it. The second half grows it back to say where. Skips carry the fine detail of each size straight across.", "Paruh pertama mengecilkan gambar untuk memahami isinya. Paruh kedua membesarkannya lagi untuk menunjukkan letaknya. Sambungan lompat membawa detail halus tiap ukuran langsung ke seberang."],
      ["The encoder can be any pretrained network, and the pictures can be 3D volumes or signals over time.", "Encoder-nya bisa jaringan pretrained apa pun, dan gambarnya bisa volume 3D atau sinyal dari waktu ke waktu."]],
    roles: ["main"], verdict: ["The default for segmentation, and a common way to locate points in scans by predicting a heatmap.", "Pilihan standar untuk segmentasi, dan cara umum mencari titik di hasil pindai dengan memprediksi heatmap."],
    evidence: [["720", "Biohub Cell Tracking 2026, 1st place: a plain 3D U-Net with 3.1 million weights found the cells.", "Biohub Cell Tracking 2026, juara 1: U-Net 3D biasa dengan 3,1 juta bobot menemukan selnya."], ["653", "BYU Flagellar Motors 2025, 1st place: a 3D U-Net with heavy augmentation.", "BYU Flagellar Motors 2025, juara 1: U-Net 3D dengan augmentasi berat."], ["639", "CZII CryoET 2025, 1st place: 3D U-Nets together with detection models.", "CZII CryoET 2025, juara 1: U-Net 3D bersama model deteksi."], ["596", "SenNet Vasculature 2024, 1st place: two U-Nets with a ConvNeXt-tiny encoder.", "SenNet Vasculature 2024, juara 1: dua U-Net dengan encoder ConvNeXt-tiny."]],
    use: [["The answer is a mask, an outline or a set of points", "Jawabannya mask, garis tepi, atau kumpulan titik"], ["Few labelled pictures, since every pixel is a lesson", "Gambar berlabel sedikit, karena tiap piksel adalah pelajaran"]],
    avoid: [["You only need one label per picture", "Kamu hanya butuh satu label per gambar"], ["Boxes are enough", "Kotak sudah cukup"]],
    settings: [["encoder", "pretrained, small", "resnet34 or convnext_tiny first.", "resnet34 atau convnext_tiny dulu."], ["loss", "cross-entropy plus dice", "Dice keeps small objects from being ignored.", "Dice menjaga benda kecil tidak diabaikan."], ["threshold", "tune on the folds", "0.5 is seldom the best cut for dice or overlap scores.", "0,5 jarang menjadi batas terbaik untuk skor dice atau overlap."], ["tiles", "overlap by a quarter", "Predictions near tile borders are worse. Average the overlap.", "Prediksi di dekat tepi ubin lebih buruk. Rata-ratakan bagian tumpang tindihnya."]],
    mistakes: [[["Resizing masks with smooth interpolation", "Mengubah ukuran mask dengan interpolasi halus"], ["That invents half labels. Use the nearest pixel.", "Itu menciptakan label setengah. Pakai piksel terdekat."]], [["Leaving out pictures without any object", "Membuang gambar tanpa benda"], ["The network then finds something everywhere. Keep a share of empty ones.", "Jaringan lalu menemukan sesuatu di mana-mana. Simpan sebagian gambar kosong."]]],
    code: { title: ["A small U-Net with a dice loss", "U-Net kecil dengan dice loss"], text: `import numpy as np
import torch
from scipy.ndimage import gaussian_filter
from torch import nn

rng = np.random.default_rng(0)
torch.manual_seed(0)
r, c = np.mgrid[:32, :32]
def scene():                                                   # two to four thin ellipses under noise
    m = np.zeros((32, 32), bool)
    for _ in range(rng.integers(2, 5)):
        y, x, a, b, t = *rng.uniform(5, 27, 2), rng.uniform(3, 6), rng.uniform(1, 2.5), rng.uniform(0, np.pi)
        u, v = (c - x) * np.cos(t) + (r - y) * np.sin(t), (r - y) * np.cos(t) - (c - x) * np.sin(t)
        m |= (u / a) ** 2 + (v / b) ** 2 < 1
    return gaussian_filter(m * 1.0, 0.6) + rng.normal(0, 0.35, (32, 32)), m
pairs = [scene() for _ in range(700)]
X, M = (torch.tensor(np.stack(v), dtype=torch.float32)[:, None] for v in zip(*pairs))

def block(i, o):
    return nn.Sequential(nn.Conv2d(i, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU(), nn.Conv2d(o, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU())
class UNet(nn.Module):
    def __init__(self, w=16):
        super().__init__()
        self.down1, self.down2, self.middle = block(1, w), block(w, 2 * w), block(2 * w, 4 * w)
        self.up2, self.up1, self.out = block(6 * w, 2 * w), block(3 * w, w), nn.Conv2d(w, 1, 1)
        self.shrink, self.grow = nn.MaxPool2d(2), nn.Upsample(scale_factor=2)
    def forward(self, x):
        a = self.down1(x)
        b = self.down2(self.shrink(a))
        z = self.middle(self.shrink(b))
        z = self.up2(torch.cat([self.grow(z), b], 1))         # the skip brings back the detail
        return self.out(self.up1(torch.cat([self.grow(z), a], 1)))

def loss_of(z, m):
    p = torch.sigmoid(z)
    dice = 1 - (2 * (p * m).sum() + 1) / (p.sum() + m.sum() + 1)
    return nn.functional.binary_cross_entropy_with_logits(z, m) + dice
net = UNet()
opt = torch.optim.AdamW(net.parameters(), 3e-3)
for epoch in range(10):
    net.train()
    for i in torch.randperm(500).split(32):
        loss = loss_of(net(X[i]), M[i])
        opt.zero_grad(); loss.backward(); opt.step()
net.eval()
with torch.no_grad():
    p, m = torch.sigmoid(net(X[500:])), M[500:] > 0
def dice(cut): return (2 * ((p > cut) & m).sum() / ((p > cut).sum() + m.sum())).item()
for cut in (0.3, 0.4, 0.5, 0.6, 0.7):
    print("threshold", cut, "dice", round(dice(cut), 3))
# With pretrained encoders: segmentation_models_pytorch.Unet("resnet34", encoder_weights="imagenet", in_channels=3, classes=1)
`, result: ["Choose the threshold on validation pictures, never on the ones you report.", "Pilih ambangnya di gambar validasi, jangan di gambar yang skornya kamu laporkan."] },
    result: { key: "unet", title: ["The skips pay on every seed", "Sambungan lompat berguna di setiap seed"],
      text: [`Mark every pixel of a few soft blobs in a noisy picture. With skips the mask overlapped the truth by ${num("unet", "unet", undefined, 2)}, without them by ${num("unet", "no-skips", undefined, 2)}. The worst seed with skips beat the best seed without.`, `Tandai tiap piksel dari beberapa bercak lembut di gambar yang berisik. Dengan sambungan lompat, mask-nya tumpang tindih ${num("unet", "unet", undefined, 2)} dengan jawaban, tanpanya ${num("unet", "no-skips", undefined, 2)}. Seed terburuk dengan sambungan mengalahkan seed terbaik tanpanya.`],
      action: ["Start from a U-Net with skips and spend your time on the encoder and the data. Leave this part alone.", "Mulai dari U-Net dengan sambungan lompat dan pakai waktumu untuk encoder dan data. Bagian ini jangan diubah."] },
    quiz: [[["What goes wrong without the skips?", "Apa yang salah tanpa sambungan lompat?"], [["Training crashes", "Latihannya gagal"], ["Outlines turn blurry", "Garis tepinya kabur"], ["The classes are swapped", "Kelasnya tertukar"]], 1, ["Fine detail is lost when the picture is made small.", "Detail halus hilang saat gambarnya dikecilkan."]],
      [["2% of the pixels are tumour. The network predicts none and has 98% accuracy. What do you change?", "2% pikselnya tumor. Jaringan tidak memprediksi apa pun dan akurasinya 98%. Apa yang diubah?"], [["Nothing", "Tidak ada"], ["Add dice to the loss", "Tambahkan dice ke loss"], ["Use fewer layers", "Kurangi lapisan"]], 1, ["Dice is zero when the object is missed.", "Dice bernilai nol kalau bendanya terlewat."]]],
    sources: { paper: arxiv("1505.04597", "Ronneberger et al. 2015: U-Net"), smp: { title: "Segmentation Models PyTorch", url: "https://smp.readthedocs.io/" } },
  }),
  make({
    slug: "whisper", name: "Whisper",
    headline: ["Speech to text in 99 languages, ready to use", "Ucapan ke teks dalam 99 bahasa, siap pakai"],
    idea: [["Whisper turns 30 seconds of sound into a picture of pitch over time, reads it with a transformer, and writes the words one by one. It learned from 680,000 hours of audio found on the web.", "Whisper mengubah 30 detik suara menjadi gambar nada dari waktu ke waktu, membacanya dengan transformer, lalu menulis katanya satu per satu. Ia belajar dari 680.000 jam audio di internet."],
      ["Fine-tuning helps for rare languages, accents and technical words. Its encoder is also a good source of features for other speech tasks.", "Fine-tuning membantu untuk bahasa langka, aksen, dan istilah teknis. Encoder-nya juga sumber fitur yang baik untuk tugas suara lain."]],
    roles: ["main"], verdict: ["The start for speech. For birds, machines or music, use a CNN on spectrograms.", "Awal untuk ucapan. Untuk burung, mesin, atau musik, pakai CNN di spektrogram."],
    evidence: [["576", "Bengali Speech Recognition 2023, 1st place: whisper-medium, trained in rounds on real, generated and pseudo-labelled speech.", "Bengali Speech Recognition 2023, juara 1: whisper-medium, dilatih bertahap di ucapan asli, buatan, dan berlabel semu."]],
    use: [["Transcribe speech, Indonesian included", "Menyalin ucapan, termasuk bahasa Indonesia"], ["You want text columns from recordings", "Kamu ingin kolom teks dari rekaman"]],
    avoid: [["There is no speech in the sound", "Tidak ada ucapan di suaranya"], ["Every word must have an exact time stamp", "Tiap kata harus punya waktu yang tepat"]],
    settings: [["size", "small, then medium or large-v3", "Turbo is nearly as good as large and much faster.", "Turbo hampir sebaik large dan jauh lebih cepat."], ["learning rate", "1e-5", "What the Bengali winner used for whisper-medium.", "Yang dipakai juara Bengali untuk whisper-medium."], ["language", "set it yourself", "Guessing goes wrong on short clips.", "Tebakannya sering salah di klip pendek."], ["beams", "5", "Slower, usually a little better.", "Lebih lambat, biasanya sedikit lebih baik."]],
    mistakes: [[["Feeding it silence", "Memberinya keheningan"], ["It invents sentences. Cut silent parts out first.", "Ia mengarang kalimat. Buang bagian sunyi dulu."]], [["Recordings at another sample rate", "Rekaman dengan sample rate lain"], ["It expects 16,000 values per second. Resample.", "Ia mengharapkan 16.000 nilai per detik. Resample dulu."]]],
    code: { title: ["Transcribe a folder", "Menyalin satu folder"], text: `# pip install transformers accelerate. Also needs ffmpeg to open mp3 and ogg files.
from pathlib import Path
import pandas as pd, torch
from transformers import pipeline

gpu = torch.cuda.is_available()
listen = pipeline("automatic-speech-recognition", "openai/whisper-small", device=0 if gpu else -1,
                  dtype=torch.float16 if gpu else torch.float32, chunk_length_s=30)
files = sorted(str(p) for p in Path("clips").glob("*.*"))
rows = [{"file": f, "text": out["text"].strip()} for f, out in zip(files, listen(
    files, batch_size=8, generate_kwargs={"language": "indonesian", "task": "transcribe", "num_beams": 5}))]
pd.DataFrame(rows).to_csv("transcripts.csv", index=False)
`, untested: true, result: ["Read twenty results next to the sound before you use the column. Watch for repeated or invented lines.", "Baca dua puluh hasil sambil mendengar suaranya sebelum memakai kolomnya. Waspadai baris yang berulang atau dikarang."] },
    quiz: [[["You must recognise frogs in recordings. Whisper?", "Kamu harus mengenali katak di rekaman. Whisper?"], [["Yes, it knows 99 languages", "Ya, ia tahu 99 bahasa"], ["No, a CNN on spectrograms", "Tidak, CNN di spektrogram"], ["Yes, after translating", "Ya, setelah diterjemahkan"]], 1, ["Whisper learned speech and tends to write words where there are none.", "Whisper belajar ucapan dan cenderung menulis kata yang tidak ada."]],
      [["The language has few recordings with text. What did the Bengali winner add?", "Bahasanya punya sedikit rekaman berteks. Apa yang ditambahkan juara Bengali?"], [["Nothing", "Tidak ada"], ["Generated speech and labels from an earlier model", "Ucapan buatan dan label dari model sebelumnya"], ["English speech", "Ucapan bahasa Inggris"]], 1, ["More training speech, made in rounds.", "Lebih banyak ucapan latihan, dibuat bertahap."]]],
    sources: { paper: arxiv("2212.04356", "Radford et al. 2022: Whisper"), docs: { title: "Hugging Face: Whisper", url: "https://huggingface.co/docs/transformers/model_doc/whisper" } },
  }),
];
