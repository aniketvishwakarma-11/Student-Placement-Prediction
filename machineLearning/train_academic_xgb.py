import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import roc_auc_score

from xgboost import XGBClassifier

# =========================
# LOAD DATA
# =========================

df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")

# Drop unnamed column if exists
df = df.loc[:, ~df.columns.str.contains('^Unnamed')]

# =========================
# FEATURES & TARGET
# =========================

X = df.drop("PlacedOrNot", axis=1)
y = df["PlacedOrNot"]

# =========================
# HANDLE CLASS IMBALANCE
# =========================

negative = sum(y == 0)
positive = sum(y == 1)

scale_pos_weight = negative / positive
print("Scale_pos_weight:", scale_pos_weight)

# =========================
# CATEGORICAL + NUMERICAL
# =========================

categorical_cols = ["Gender", "Stream"]
numeric_cols = [col for col in X.columns if col not in categorical_cols]

preprocessor = ColumnTransformer(
    transformers=[
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols),
        ("num", "passthrough", numeric_cols)
    ]
)

# =========================
# MODEL
# =========================

model = XGBClassifier(
    n_estimators=300,
    learning_rate=0.05,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    scale_pos_weight=scale_pos_weight,
    eval_metric="logloss",
    random_state=42
)

pipeline = Pipeline(steps=[
    ("preprocessor", preprocessor),
    ("model", model)
])

# =========================
# CROSS VALIDATION
# =========================

skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

roc_scores = cross_val_score(
    pipeline,
    X,
    y,
    cv=skf,
    scoring="roc_auc"
)

print("Academic XGBoost ROC-AUC scores:", roc_scores)
print("Mean ROC-AUC:", roc_scores.mean())
print("Std Dev:", roc_scores.std())

# =========================
# TRAIN FULL MODEL
# =========================

pipeline.fit(X, y)

joblib.dump(pipeline, "models/academic_xgb.pkl")

print("Academic XGBoost model saved successfully.")