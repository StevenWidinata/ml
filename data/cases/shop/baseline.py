import numpy as np
import pandas as pd

d, items = pd.read_csv("purchases.csv"), pd.read_csv("items.csv")
d = d.merge(items[["item", "category"]])

def suggest(past, now):
    """The items that sell best right now, inside the categories each customer likes."""
    weight = np.exp(-(now - past.day) / 14)         # a sale two weeks ago counts for about a third
    hot = weight.groupby(past["item"]).sum()
    taste = past.groupby(["customer", "category"]).size().unstack(fill_value=0) + 0.3
    taste = taste.div(taste.sum(axis=1), axis=0)
    of = items.set_index("item").category.loc[hot.index]
    score = taste[of].to_numpy() * hot.to_numpy()
    best = np.argsort(-score, axis=1)[:, :10]
    return pd.Series([" ".join(hot.index[row]) for row in best], index=taste.index)

def map10(truth, guess):
    total = 0
    for customer, wanted in truth.items():
        hits = found = 0
        for rank, item in enumerate(guess[customer].split(), 1):
            if item in wanted:
                found += 1
                hits += found / rank
        total += hits / min(10, len(wanted))
    return total / len(truth)

# Hide the last two weeks and try to predict them.
exam = d[d.day >= 106].groupby("customer")["item"].apply(set)
print("local MAP@10", round(map10(exam, suggest(d[d.day < 106], 106)), 4))
suggest(d, 120).rename("items").reset_index().to_csv("submission.csv", index=False)
