import numpy as np
import pandas as pd
import torch
from sklearn.metrics import f1_score
from sklearn.model_selection import StratifiedKFold
from torch import nn

torch.set_num_threads(3)
train, sample = pd.read_csv("train.csv"), pd.read_csv("sample_submission.csv")
names, y = np.unique(train.call, return_inverse=True)

def picture(file):
    """Time runs to the right, pitch runs upwards, brightness is loudness."""
    waves = np.load(file)["waves"].astype(np.float32) / 127
    pieces = np.lib.stride_tricks.sliding_window_view(waves, 128, axis=1)[:, ::64] * np.hanning(128)
    s = np.log(np.abs(np.fft.rfft(pieces, axis=2)).transpose(0, 2, 1)[:, 6:54] + 0.05)
    s = s - np.median(s, axis=2, keepdims=True)                       # a hum is there all the time, so its median is the hum
    return torch.tensor(s / s.std((1, 2), keepdims=True), dtype=torch.float32)[:, None]
A, B, y = picture("train.npz"), picture("test.npz"), torch.tensor(y)

def layer(i, o):
    return [nn.Conv2d(i, o, 3, padding=1, bias=False), nn.BatchNorm2d(o), nn.ReLU()]
def network():
    parts, i = [], 1
    for o in (16, 32, 64):
        parts += layer(i, o) + layer(o, o) + [nn.MaxPool2d(2)]
        i = o
    return nn.Sequential(*parts, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.2), nn.Linear(64, len(names)))

def fit(X, t, seed, epochs=14):
    torch.manual_seed(seed)
    net = network()
    opt = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=0.02)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, 3e-3, total_steps=epochs * -(-len(X) // 64))
    for _ in range(epochs):
        for i in torch.randperm(len(X)).split(64):
            x = torch.roll(X[i], int(torch.randint(-4, 5, (1,))), 3)  # the same call, a little earlier or later
            loss = nn.functional.cross_entropy(net(x), t[i], label_smoothing=0.05)
            opt.zero_grad(); loss.backward(); opt.step(); plan.step()
    return net.eval()

oof, final = torch.zeros(len(y), len(names)), 0
for seed, (a, b) in enumerate(StratifiedKFold(3, shuffle=True, random_state=0).split(A, y)):
    net = fit(A[a], y[a], seed)
    with torch.no_grad():
        oof[b] = net(A[b]).softmax(1)
        final = final + net(B).softmax(1)
guess = oof.argmax(1).numpy()
print("local macro F1", round(f1_score(y, guess, average="macro"), 4))
print("each call", dict(zip(names, f1_score(y, guess, average=None).round(3).tolist())))
sample.assign(call=names[final.argmax(1).numpy()]).to_csv("submission.csv", index=False)
