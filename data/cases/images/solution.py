import numpy as np
import pandas as pd
import torch
from sklearn.model_selection import StratifiedKFold
from torch import nn

torch.set_num_threads(3)
train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
pixels = [f"p{i}" for i in range(256)]
names, y = np.unique(train["shape"], return_inverse=True)

def pictures(d):
    x = torch.tensor(d[pixels].to_numpy(np.float32)).reshape(-1, 1, 16, 16)
    return (x - x.mean((2, 3), keepdim=True)) / x.std((2, 3), keepdim=True)     # same contrast for every picture
A, B, y = pictures(train), pictures(test), torch.tensor(y)

def layer(i, o):
    return [nn.Conv2d(i, o, 3, padding=1, bias=False), nn.BatchNorm2d(o), nn.ReLU()]
def network():
    parts, i = [], 1
    for o in (16, 32, 64):
        parts += layer(i, o) + layer(o, o) + [nn.MaxPool2d(2)]
        i = o
    return nn.Sequential(*parts, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.2), nn.Linear(64, 5))

def turned(x):                                      # a turned or mirrored square is still a square
    x = torch.rot90(x, int(torch.randint(4, (1,))), (2, 3))
    return x.flip(3) if torch.rand(1) < 0.5 else x

def fit(X, t, seed, epochs=24):
    torch.manual_seed(seed)
    net = network()
    steps = epochs * -(-len(X) // 64)
    opt = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=0.02)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, 3e-3, total_steps=steps)
    for _ in range(epochs):
        for i in torch.randperm(len(X)).split(64):
            loss = nn.functional.cross_entropy(net(turned(X[i])), t[i], label_smoothing=0.05)
            opt.zero_grad(); loss.backward(); opt.step(); plan.step()
    return net.eval()

@torch.no_grad()
def predict(net, X):                                # look at each picture in four rotations and average
    return sum(net(torch.rot90(X, k, (2, 3))).softmax(1) for k in range(4)) / 4

oof, final = torch.zeros(len(y), 5), 0
for seed, (a, b) in enumerate(StratifiedKFold(3, shuffle=True, random_state=0).split(A, y)):
    net = fit(A[a], y[a], seed)
    oof[b] = predict(net, A[b])
    final = final + predict(net, B)
    print("fold", seed, "accuracy", round(float((oof[b].argmax(1) == y[b]).float().mean()), 4))
print("local accuracy", round(float((oof.argmax(1) == y).float().mean()), 4))
for i, name in enumerate(names):                    # which shapes get mixed up?
    print(f"{name:9}", {names[j]: int(((oof.argmax(1) == j) & (y == i)).sum()) for j in range(5)})
test[["id"]].assign(shape=names[final.argmax(1).numpy()]).to_csv("submission.csv", index=False)
