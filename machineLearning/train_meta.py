import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import roc_auc_score
from xgboost import XGBClassifier

# Load dataset
df = pd.read_csv("data/StudentPlacementKaggleDataset.csv")

# Define features
academic_features = [
    "Age","Gender","Stream","SSC_Percentage","HSC_Percentage",
    "CGPA","Internships","HistoryOfBacklogs"
]

mock_features = [
    "AptitudeScore","MachineTestScore","MockInterviewScore"
]

X_academic = df[academic_features]
X_mock = df[mock_features]
y = df["PlacedOrNot"]

# Prepare OOF arrays
academic_oof = np.zeros(len(df))
mock_oof = np.zeros(len(df))

skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

for train_idx, val_idx in skf.split(df, y):

    X_train_ac, X_val_ac = X_academic.iloc[train_idx], X_academic.iloc[val_idx]
    X_train_mk, X_val_mk = X_mock.iloc[train_idx], X_mock.iloc[val_idx]
    y_train, y_val = y.iloc[train_idx], y.iloc[val_idx]

    academic_model = XGBClassifier(
        eval_metric="logloss",
        use_label_encoder=False,
        random_state=42
    )

    mock_model = XGBClassifier(
        eval_metric="logloss",
        use_label_encoder=False,
        random_state=42
    )

    academic_model.fit(X_train_ac, y_train)
    mock_model.fit(X_train_mk, y_train)

    academic_oof[val_idx] = academic_model.predict_proba(X_val_ac)[:, 1]
    mock_oof[val_idx] = mock_model.predict_proba(X_val_mk)[:, 1]

# Combine OOF predictions
meta_X = np.column_stack((academic_oof, mock_oof))

# Train meta model
meta_model = XGBClassifier(
    eval_metric="logloss",
    use_label_encoder=False,
    random_state=42
)

meta_model.fit(meta_X, y)

meta_preds = meta_model.predict_proba(meta_X)[:, 1]

print("Meta ROC-AUC:", roc_auc_score(y, meta_preds))

# joblib.dump(meta_model, "meta_model_xgb.pkl")