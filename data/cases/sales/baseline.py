import numpy as np
import pandas as pd

train, test = (pd.read_csv(f, parse_dates=["date"]) for f in ("train.csv", "test.csv"))
for d in (train, test):
    d["weekday"] = d.date.dt.dayofweek
key = ["store", "item", "weekday"]

def forecast(past, future):
    """The middle value of the last eight Mondays, Tuesdays and so on, for each store and item."""
    recent = past[past.date > past.date.max() - pd.Timedelta(days=56)]
    return future[key].merge(recent.groupby(key).sales.median().reset_index(), how="left").sales.to_numpy()

# Hide the last 28 days of train and pretend they are the test.
cut = train.date.max() - pd.Timedelta(days=28)
past, exam = train[train.date <= cut], train[train.date > cut]
print("local RMSLE", np.sqrt(np.mean((np.log1p(forecast(past, exam)) - np.log1p(exam.sales)) ** 2)).round(4))

test[["id"]].assign(sales=forecast(train, test)).to_csv("submission.csv", index=False)
