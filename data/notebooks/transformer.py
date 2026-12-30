# %% [en]
# # Text with a transformer
# Needs a GPU for real use. On Kaggle, choose a GPU in the notebook settings first. It is set up for the reviews practice case.
# %% [id]
# # Teks dengan transformer
# Butuh GPU untuk pemakaian sungguhan. Di Kaggle, pilih GPU di setelan notebook dulu. Setelannya untuk kasus latihan ulasan.
# %%
# pip install torch transformers sentencepiece
import os
import numpy as np, pandas as pd, torch
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import GroupKFold
from transformers import AutoModelForSequenceClassification, AutoTokenizer, get_cosine_schedule_with_warmup

ID, TEXT, TARGET = "id", "text", "positive"
MODEL = os.environ.get("MODEL", "microsoft/mdeberta-v3-base")  # reads many languages. For English only: microsoft/deberta-v3-base
LENGTH = 384                                                   # in tokens. Set it so that about 95% of your texts fit
EPOCHS, BATCH, RATE = 3, 16, 2e-5
FOLDS = int(os.environ.get("FOLDS", 5))
ROWS = int(os.environ.get("ROWS", 0))                          # a small number tests the whole notebook in a minute
device = "cuda" if torch.cuda.is_available() else "cpu"
train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
if ROWS:
    train, test = train.head(ROWS), test.head(ROWS)
y = train[TARGET].to_numpy()
tok = AutoTokenizer.from_pretrained(MODEL)
sizes = [len(t) for t in tok(train[TEXT].tolist())["input_ids"]]
print(device, "| tokens per text: median", int(np.median(sizes)), "95%", int(np.quantile(sizes, .95)))
# %% [en]
# ## Keep the start and the end of long texts
# A verdict often comes last. This keeps a quarter of the room for the start and the rest for the end.
# %% [id]
# ## Simpan awal dan akhir teks panjang
# Kesimpulan sering ada di akhir. Ini memberi seperempat ruang untuk awal dan sisanya untuk akhir.
# %%
def encode(texts):
    rows, room = [], LENGTH - tok.num_special_tokens_to_add()
    for ids in tok(list(texts), add_special_tokens=False)["input_ids"]:
        if len(ids) > room:
            head = room // 4
            ids = ids[:head] + ids[len(ids) - (room - head):]
        rows.append([tok.cls_token_id, *ids, tok.sep_token_id])
    return rows

def batches(rows, order, size):
    for i in range(0, len(order), size):
        part = [rows[j] for j in order[i:i + size]]
        width = max(map(len, part))
        ids = torch.tensor([r + [tok.pad_token_id] * (width - len(r)) for r in part])
        mask = torch.tensor([[1] * len(r) + [0] * (width - len(r)) for r in part])
        yield order[i:i + size], ids.to(device), mask.to(device)
# %% [en]
# ## Training loop
# Rising learning rate at the start, falling afterwards. The validation score is printed after every epoch: if it drops while the loss falls, use fewer epochs.
# %% [id]
# ## Loop latihan
# Learning rate naik di awal, lalu turun. Skor validasi dicetak tiap epoch: kalau turun saat loss juga turun, kurangi epoch.
# %%
@torch.no_grad()
def predict(model, rows):
    model.eval()
    out, order = np.zeros(len(rows)), np.argsort([len(r) for r in rows])  # similar lengths together, so less padding
    for part, ids, mask in batches(rows, order, BATCH * 4):
        out[part] = model(input_ids=ids, attention_mask=mask).logits.float().softmax(1)[:, 1].cpu().numpy()
    return out

def fit(rows, a, b, seed):
    torch.manual_seed(seed)
    pick = np.random.default_rng(seed)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL, num_labels=2, dtype=torch.float32).to(device)
    steps = EPOCHS * int(np.ceil(len(a) / BATCH))
    optimiser = torch.optim.AdamW(model.parameters(), lr=RATE, weight_decay=0.01)
    plan = get_cosine_schedule_with_warmup(optimiser, steps // 10, steps)
    scaler = torch.amp.GradScaler(device, enabled=device == "cuda")
    for epoch in range(EPOCHS):
        model.train()
        total = 0
        for part, ids, mask in batches(rows, pick.permutation(a), BATCH):
            with torch.autocast(device, dtype=torch.float16, enabled=device == "cuda"):
                logits = model(input_ids=ids, attention_mask=mask).logits
            loss = torch.nn.functional.cross_entropy(logits.float(), torch.tensor(y[part]).to(device))
            optimiser.zero_grad()
            scaler.scale(loss).backward()
            scaler.unscale_(optimiser)
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            scaler.step(optimiser)
            scaler.update()
            plan.step()
            total += loss.item() * len(part)
        print(f"  epoch {epoch + 1}  loss {total / len(a):.4f}  validation AUC {roc_auc_score(y[b], predict(model, [rows[i] for i in b])):.4f}")
    return model

rows, hidden = encode(train[TEXT]), encode(test[TEXT])
folds = list(GroupKFold(FOLDS).split(rows, y, train[TEXT].factorize()[0]))
oof, out = np.zeros(len(y)), np.zeros(len(hidden))
for k, (a, b) in enumerate(folds):
    print("fold", k + 1)
    model = fit(rows, a, b, seed=k)
    oof[b] = predict(model, [rows[i] for i in b])
    out += predict(model, hidden) / FOLDS
    del model
    torch.cuda.empty_cache()
print(f"all folds: AUC {roc_auc_score(y, oof):.4f}")
# %%
fold = np.sum([np.isin(np.arange(len(y)), b) * i for i, (_, b) in enumerate(folds)], axis=0)
pd.DataFrame({ID: train[ID], "fold": fold, "y": y, "p": oof}).to_csv("oof_transformer.csv", index=False)
pd.DataFrame({ID: test[ID], "p": out}).to_csv("test_transformer.csv", index=False)
pd.DataFrame({ID: test[ID], TARGET: out}).to_csv("submission.csv", index=False)
