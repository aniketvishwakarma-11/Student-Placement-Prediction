import pandas as pd

df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")

print(df.shape)
print(df.info())
print(df.head())


print(df["PlacedOrNot"].value_counts(normalize=True))

import seaborn as sns
import matplotlib.pyplot as plt

corr = df.corr(numeric_only=True)
plt.figure(figsize=(10,8))
sns.heatmap(corr, annot=True, cmap="coolwarm")
plt.show()

df.hist(figsize=(12,10))
plt.show()

df.hist(figsize=(12,10))
plt.show()


print("CollegeMockData")
mock_df = pd.read_csv("data/CollegeMockData.csv")

print(mock_df.shape)
print(mock_df.info())
print(mock_df.head())

print(mock_df["Name"].nunique())
print(mock_df.shape[0])


print((mock_df["Aptitude Marks"] +
       mock_df["Machine Test Marks"] +
       mock_df["Interview Marks"] -
       mock_df["Total Marks"]).abs().max())


threshold = mock_df["Total Marks"].quantile(0.7)
print("70th percentile threshold:", threshold)

mock_df["Placed_mock"] = (mock_df["Total Marks"] >= threshold).astype(int)

print(mock_df["Placed_mock"].value_counts())