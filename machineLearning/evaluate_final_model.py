import joblib
import pandas as pd
from sklearn.metrics import confusion_matrix, classification_report, roc_auc_score

# Load data
df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")

X = df.drop("PlacedOrNot", axis=1)
y = df["PlacedOrNot"]

# Load model
model = joblib.load("models/academic_xgb.pkl")

# Predict
y_pred = model.predict(X)
y_prob = model.predict_proba(X)[:, 1]

print("\n=== Academic Model Evaluation ===")
print("ROC-AUC:", roc_auc_score(y, y_prob))
print("\nConfusion Matrix:\n", confusion_matrix(y, y_pred))
print("\nClassification Report:\n", classification_report(y, y_pred))

