import joblib
import numpy as np
import pandas as pd

model = joblib.load("models/placement_model.pkl")

def predict_placement(input_data: dict):
    df = pd.DataFrame([input_data])

    probability = model.predict_proba(df)[0][1]
    result = "Placed" if probability >= 0.5 else "Not Placed"

    return {
        "probability": float(probability),
        "result": result
    }
