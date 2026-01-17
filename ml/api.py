from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware

# -------------------------
# App Initialization
# -------------------------
app = FastAPI(
    title="Student Placement Prediction API",
    description="Predicts placement probability using ML model",
    version="1.0.0"
)

# -------------------------
# CORS (safe to keep)
# -------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # tighten later if needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# Load ML Model (ONCE)
# -------------------------
model = joblib.load("models/placement_model.pkl")

# -------------------------
# Input Schema
# -------------------------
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

# -------------------------
# Health Check
# -------------------------
@app.get("/")
def health_check():
    return {
        "status": "ML API running",
        "model_loaded": True
    }

# -------------------------
# Prediction Endpoint
# -------------------------
@app.post("/predict")
def predict(data: StudentInput):
    # Convert input to DataFrame
    input_df = pd.DataFrame([data.dict()])

    # Predict probability
    probability = model.predict_proba(input_df)[0][1]

    # Decision logic (UNCHANGED)
    result = "Placed" if probability >= 0.6 else "Not Placed"

    return {
        "probability": round(float(probability), 4),
        "result": result
    }