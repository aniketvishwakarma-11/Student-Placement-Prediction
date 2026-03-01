#Gradient boosting


import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)
import joblib

from preprocess import get_preprocessor

# -------------------------
# 1. Load Dataset
# -------------------------
df = pd.read_csv("data/collegePlace_extended_2000.csv")

# -------------------------
# 2. Split Input & Output
# -------------------------
X = df.drop("PlacedOrNot", axis=1)
y = df["PlacedOrNot"]

# -------------------------
# 3. Train-Test Split
# -------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# -------------------------
# 4. Create Pipeline
# -------------------------
model = Pipeline(
    steps=[
        ("preprocessor", get_preprocessor()),
        ("classifier", GradientBoostingClassifier(
            n_estimators=150,
            learning_rate=0.1,
            max_depth=3,
            random_state=42
        ))
    ]
)

# -------------------------
# 5. Train Model
# -------------------------
model.fit(X_train, y_train)

# -------------------------
# 6. Evaluate Model
# -------------------------
y_pred = model.predict(X_test)

print("\nAccuracy:")
print(accuracy_score(y_test, y_pred))

print("\nClassification Report:")
print(classification_report(y_test, y_pred))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))

