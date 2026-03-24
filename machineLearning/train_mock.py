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

print("Original dataset shape:", mock_df.shape)

# -------------------------
# 2. Remove Duplicate Students
# -------------------------
mock_df = mock_df.drop_duplicates(subset=["College ID"])

print("After removing duplicates:", mock_df.shape)

# -------------------------
# 3. Drop Unnecessary Columns
# -------------------------
mock_df = mock_df.drop(columns=[
    "Sr No",
    "College ID",
    "Name",
    "Branch"
])

# -------------------------
# 4. Handle Missing Values
# -------------------------
mock_df["Aptitude Marks"] = mock_df["Aptitude Marks"].fillna(
    mock_df["Aptitude Marks"].median()
)

mock_df["Machine Test Marks"] = mock_df["Machine Test Marks"].fillna(
    mock_df["Machine Test Marks"].median()
)

mock_df["Interview Marks"] = mock_df["Interview Marks"].fillna(
    mock_df["Interview Marks"].median()
)

# -------------------------
# 5. Create Better Placement Label
# -------------------------
score = (
    0.35 * mock_df["Aptitude Marks"] +
    0.35 * mock_df["Machine Test Marks"] +
    0.3 * mock_df["Interview Marks"]
)

threshold = score.quantile(0.65)

mock_df["Placed_mock"] = (score >= threshold).astype(int)

print("\nTarget distribution:")
print(mock_df["Placed_mock"].value_counts(normalize=True))

# -------------------------
# 6. Prepare Features
# -------------------------
X = mock_df[
    ["Aptitude Marks", "Machine Test Marks", "Interview Marks"]
]

y = mock_df["Placed_mock"]

# -------------------------
# 7. Logistic Regression Model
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
# 8. Gradient Boosting Model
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

# # -------------------------
# # 9. Select Best Model
# # -------------------------
# if gb_roc.mean() > log_roc.mean():
#     print("\nGradient Boosting selected.")
#     gb_model.fit(X, y)
#     joblib.dump(gb_model, "models/mock_model.pkl")
# else:
#     print("\nLogistic Regression selected.")
#     log_model.fit(X, y)
#     joblib.dump(log_model, "models/mock_model.pkl")

print("\nMock model saved successfully.")