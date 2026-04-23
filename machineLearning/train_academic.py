# from sklearn.preprocessing import OneHotEncoder, StandardScaler
# from sklearn.compose import ColumnTransformer
# from sklearn.linear_model import LogisticRegression
# from sklearn.pipeline import Pipeline
# from sklearn.model_selection import cross_val_score
# import pandas as pd 


# df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")

# # Drop useless column
# df = df.drop(columns=["Unnamed: 9"])

# X = df.drop("PlacedOrNot", axis=1)
# y = df["PlacedOrNot"]


# categorical_cols = ["Gender", "Stream"]

# numerical_cols = [
#     "Age",
#     "SSC_Percentage",
#     "HSC_Percentage",
#     "CGPA",
#     "Attendance",
#     "Internships",
#     "HistoryOfBacklogs",
#     "Hostel"
# ]

# preprocessor = ColumnTransformer(
#     transformers=[
#         ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols),
#         ("num", StandardScaler(), numerical_cols)
#     ]
# )


# model = Pipeline(
#     steps=[
#         ("preprocessor", preprocessor),
#         ("classifier", LogisticRegression(
#             max_iter=1000,
#             class_weight="balanced"
#         ))
#     ]
# )



# roc_scores = cross_val_score(
#     model,
#     X,
#     y,
#     cv=5,
#     scoring="roc_auc"
# )

# print("ROC-AUC scores:", roc_scores)
# print("Mean ROC-AUC:", roc_scores.mean())



# train_academic.py

import pandas as pd
import joblib
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

# -------------------------
# 1. Load Dataset
# -------------------------
df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")

# Drop useless column
df = df.drop(columns=["Unnamed: 9"])

# -------------------------
# 2. Split Features & Target
# -------------------------
X = df.drop("PlacedOrNot", axis=1)
y = df["PlacedOrNot"]

# -------------------------
# 3. Preprocessing
# -------------------------
categorical_cols = ["Gender", "Stream"]

numerical_cols = [
    "Age",
    "SSC_Percentage",
    "HSC_Percentage",
    "CGPA",
    "Attendance",
    "Internships",
    "HistoryOfBacklogs",
    "Hostel"
]

preprocessor = ColumnTransformer(
    transformers=[
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols),
        ("num", StandardScaler(), numerical_cols)
    ]
)

# -------------------------
# 4. Model (Logistic Regression)
# -------------------------
model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("classifier", LogisticRegression(
            max_iter=1000,
            class_weight="balanced"
        ))
    ]
)

# -------------------------
# 5. Cross Validation
# -------------------------
roc_scores = cross_val_score(
    model,
    X,
    y,
    cv=5,
    scoring="roc_auc"
)

print("Academic ROC-AUC scores:", roc_scores)
print("Mean ROC-AUC:", roc_scores.mean())

# -------------------------
# 6. Train Final Model
# -------------------------
model.fit(X, y)

# # # Save model
# joblib.dump(model, "models/academic_model.pkl")

print("Academic model saved successfully.")