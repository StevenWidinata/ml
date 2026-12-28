import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

d = pd.read_csv("customers.csv")
X = StandardScaler().fit_transform(d.drop(columns="customer"))

# No labels, so no accuracy. The silhouette compares distances inside and between groups.
for k in range(2, 9):
    print(k, "groups, silhouette", round(silhouette_score(X, KMeans(k, n_init=10, random_state=0).fit_predict(X)), 3))

d["segment"] = KMeans(5, n_init=10, random_state=0).fit_predict(X)
d[["customer", "segment"]].to_csv("submission.csv", index=False)
