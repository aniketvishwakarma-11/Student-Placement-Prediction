import pandas as pd
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
import joblib

def get_preprocessor():
    categorical_cols = ["Gender", "Stream"]
    numerical_cols = [
        "Age",
        "SSC_Percentage",
        "HSC_Percentage",
        "CGPA",
        "Attendance",
        "Internships",
        "HistoryOfBacklogs",
        "AptitudeScore",
        "MachineTestScore",
        "MockInterviewScore",
        "Hostel"
    ]

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols),
            ("num", StandardScaler(), numerical_cols),
        ]
    )

    return preprocessor
