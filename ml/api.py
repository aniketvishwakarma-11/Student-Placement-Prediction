from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd

app = FastAPI()

model = joblib.load("models/placement_model.pkl")

class StudentInput(BaseModel):
    Age: int
    Gender: str
    Stream: str
    SSC_Percentage: float
    HSC_Percentage: float
    CGPA: float
    Attendance: float
    Internships: int
    HistoryOfBacklogs: int
    AptitudeScore: float
    MachineTestScore: float
    MockInterviewScore: float
    Hostel: int  # 0 or 1

@app.post("/predict")
def predict(data: StudentInput):
    input_df = pd.DataFrame([data.dict()])

    probability = model.predict_proba(input_df)[0][1]
    result = "Placed" if probability >= 0.6 else "Not Placed"

    return {
        "probability": float(probability),
        "result": result
    }
