import pandas as pd
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

# -------------------------
# Load base models
# -------------------------
academic_model = joblib.load("models/academic_model.pkl")
mock_model = joblib.load("models/mock_model.pkl")

# -------------------------
# Load datasets
# -------------------------
academic_df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")
mock_df = pd.read_csv("data/CollegeMockData.csv")

# Clean academic dataset
academic_df = academic_df.drop(columns=["Unnamed: 9"])

# Clean mock dataset
mock_df = mock_df.drop_duplicates(subset=["College ID"])

# -------------------------
# Academic Features
# -------------------------
X_academic = academic_df.drop("PlacedOrNot", axis=1)
y = academic_df["PlacedOrNot"]

# Academic probabilities
academic_probs = academic_model.predict_proba(X_academic)[:,1]

# -------------------------
# Mock Features
# -------------------------


mock_df = mock_df.drop(columns=["Sr No","College ID","Name","Branch"])

# Fill missing values
mock_df["Aptitude Marks"] = mock_df["Aptitude Marks"].fillna(
    mock_df["Aptitude Marks"].median()
)

mock_df["Machine Test Marks"] = mock_df["Machine Test Marks"].fillna(
    mock_df["Machine Test Marks"].median()
)

mock_df["Interview Marks"] = mock_df["Interview Marks"].fillna(
    mock_df["Interview Marks"].median()
)

mock_X = mock_df[
    ["Aptitude Marks","Machine Test Marks","Interview Marks"]
]
score = (
    0.3 * mock_df["Aptitude Marks"] +
    0.3 * mock_df["Machine Test Marks"] +
    0.4 * mock_df["Interview Marks"]
)

threshold = score.quantile(0.65)

mock_df["Placed_mock"] = (score >= threshold).astype(int)

mock_probs = mock_model.predict_proba(mock_X)[:,1]

# -------------------------
# Align dataset sizes
# -------------------------
min_len = min(len(academic_probs), len(mock_probs))

academic_probs = academic_probs[:min_len]
mock_probs = mock_probs[:min_len]
y = y[:min_len]

# -------------------------
# Create meta dataset
# -------------------------
meta_X = pd.DataFrame({
    "academic_prob": academic_probs,
    "mock_prob": mock_probs
})

meta_y = y

# -------------------------
# Train meta model
# -------------------------
X_train, X_test, y_train, y_test = train_test_split(
    meta_X,
    meta_y,
    test_size=0.2,
    random_state=42
)

meta_model = LogisticRegression()

meta_model.fit(X_train, y_train)

pred = meta_model.predict_proba(X_test)[:,1]

roc = roc_auc_score(y_test, pred)

print("Meta Model ROC-AUC:", roc)

# -------------------------
# Save model
# -------------------------
joblib.dump(meta_model, "models/meta_model.pkl")

print("Meta model saved successfully.")