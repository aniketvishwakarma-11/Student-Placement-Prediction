# import pandas as pd
# import numpy as np
# from sklearn.model_selection import cross_val_score
# from sklearn.linear_model import LogisticRegression
# from sklearn.pipeline import Pipeline
# from sklearn.preprocessing import StandardScaler


# mock_df = pd.read_csv("data/CollegeMockData.csv")

# print(mock_df.shape)

# mock_df["Aptitude Marks"] = mock_df["Aptitude Marks"].fillna(
#     mock_df["Aptitude Marks"].median()
# )

# mock_df["Machine Test Marks"] = mock_df["Machine Test Marks"].fillna(
#     mock_df["Machine Test Marks"].median()
# )

# threshold = mock_df["Total Marks"].quantile(0.7)

# mock_df["Placed_mock"] = (
#     mock_df["Total Marks"] >= threshold
# ).astype(int)

# print(mock_df["Placed_mock"].value_counts(normalize=True))


# X = mock_df[
#     ["Aptitude Marks", "Machine Test Marks", "Interview Marks"]
# ]

# y = mock_df["Placed_mock"]

# model = Pipeline(
#     steps=[
#         ("scaler", StandardScaler()),
#         ("classifier", LogisticRegression(max_iter=1000))
#     ]
# )

# roc_scores = cross_val_score(
#     model,
#     X,
#     y,
#     cv=5,
#     scoring="roc_auc"
# )

# print("Mock ROC-AUC scores:", roc_scores)
# print("Mean ROC-AUC:", roc_scores.mean())



# train_mock.py

import pandas as pd
import joblib
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier

# -------------------------
# 1. Load Dataset
# -------------------------
mock_df = pd.read_csv("data/CollegeMockData.csv")

print("Dataset shape:", mock_df.shape)

# -------------------------
# 2. Handle Missing Values
# -------------------------
mock_df["Aptitude Marks"] = mock_df["Aptitude Marks"].fillna(
    mock_df["Aptitude Marks"].median()
)

mock_df["Machine Test Marks"] = mock_df["Machine Test Marks"].fillna(
    mock_df["Machine Test Marks"].median()
)

# -------------------------
# 3. Define Target (70th percentile)
# -------------------------
threshold = mock_df["Total Marks"].quantile(0.7)
print("70th percentile threshold:", threshold)

mock_df["Placed_mock"] = (
    mock_df["Total Marks"] >= threshold
).astype(int)

print("Target distribution:")
print(mock_df["Placed_mock"].value_counts(normalize=True))

# -------------------------
# 4. Prepare Features
# -------------------------
X = mock_df[
    ["Aptitude Marks", "Machine Test Marks", "Interview Marks"]
]

y = mock_df["Placed_mock"]

# -------------------------
# 5️⃣ Logistic Regression
# -------------------------
log_model = Pipeline(
    steps=[
        ("scaler", StandardScaler()),
        ("classifier", LogisticRegression(max_iter=1000))
    ]
)

log_roc = cross_val_score(
    log_model,
    X,
    y,
    cv=5,
    scoring="roc_auc"
)

print("\nLogistic ROC-AUC:", log_roc)
print("Mean Logistic ROC-AUC:", log_roc.mean())

# -------------------------
# 6️⃣ Gradient Boosting
# -------------------------
gb_model = GradientBoostingClassifier(
    n_estimators=150,
    learning_rate=0.1,
    max_depth=3,
    random_state=42
)

gb_roc = cross_val_score(
    gb_model,
    X,
    y,
    cv=5,
    scoring="roc_auc"
)

print("\nGradient Boosting ROC-AUC:", gb_roc)
print("Mean Gradient Boosting ROC-AUC:", gb_roc.mean())

# -------------------------
# 7️⃣ Select Better Model
# -------------------------
if gb_roc.mean() > log_roc.mean():
    print("\nGradient Boosting selected.")
    gb_model.fit(X, y)
    joblib.dump(gb_model, "models/mock_model.pkl")
else:
    print("\nLogistic Regression selected.")
    log_model.fit(X, y)
    joblib.dump(log_model, "models/mock_model.pkl")

print("Mock model saved successfully.")