import pandas as pd
import numpy as np
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.metrics import roc_auc_score
from xgboost import XGBClassifier
import joblib

# -------------------------
# 1. Load Dataset
# -------------------------
df = pd.read_csv("data/CollegeMockData.csv")

print("Dataset shape:", df.shape)

# -------------------------
# 2. Handle Missing Values
# -------------------------
df["Aptitude Marks"] = df["Aptitude Marks"].fillna(df["Aptitude Marks"].median())
df["Machine Test Marks"] = df["Machine Test Marks"].fillna(df["Machine Test Marks"].median())

# -------------------------
# 3. Create Target (70th percentile)
# -------------------------
threshold = np.percentile(df["Total Marks"], 70)
print("70th percentile threshold:", threshold)

df["Placed_mock"] = (df["Total Marks"] >= threshold).astype(int)

print("Target distribution:")
print(df["Placed_mock"].value_counts(normalize=True))

# -------------------------
# 4. Feature Selection (NO leakage)
# -------------------------
X = df[["Aptitude Marks", "Machine Test Marks", "Interview Marks"]]
y = df["Placed_mock"]

# -------------------------
# 5. Handle Imbalance
# -------------------------
neg, pos = np.bincount(y)
scale_pos_weight = neg / pos
print("Scale_pos_weight:", scale_pos_weight)

# -------------------------
# 6. XGBoost Model
# -------------------------
model = XGBClassifier(
    n_estimators=200,
    max_depth=4,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    scale_pos_weight=scale_pos_weight,
    eval_metric="logloss",
    random_state=42
)

# -------------------------
# 7. Cross Validation
# -------------------------
skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

scores = cross_val_score(model, X, y, cv=skf, scoring="roc_auc")

print("Mock XGBoost ROC-AUC scores:", scores)
print("Mean ROC-AUC:", scores.mean())
print("Std Dev:", scores.std())

# -------------------------
# 8. Train Final Model
# -------------------------
model.fit(X, y)

joblib.dump(model, "models/mock_model_xgb.pkl")
print("Mock XGBoost model saved successfully.")