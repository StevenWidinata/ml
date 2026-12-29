import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.model_selection import cross_val_score

train, sample = pd.read_csv("train.csv"), pd.read_csv("sample_submission.csv")
A, B = np.load("train.npz")["waves"], np.load("test.npz")["waves"]    # one second each, 2,000 values per second

def pitches(waves):
    """How loud each pitch is over the whole second: average, spread and loudest moment."""
    pieces = np.lib.stride_tricks.sliding_window_view(waves.astype(np.float32) / 127, 128, axis=1)[:, ::64] * np.hanning(128)
    s = np.log(np.abs(np.fft.rfft(pieces, axis=2))[:, :, 6:54] + 0.05)
    return np.concatenate([s.mean(1), s.std(1), s.max(1)], 1)

model = LGBMClassifier(n_estimators=120, learning_rate=0.05, num_leaves=8, colsample_bytree=0.3, verbose=-1, n_jobs=3)
print("local macro F1", cross_val_score(model, pitches(A), train.call, cv=5, scoring="f1_macro").mean().round(4))
sample.assign(call=model.fit(pitches(A), train.call).predict(pitches(B))).to_csv("submission.csv", index=False)
