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
    description="Hybrid Academic + Mock Ensemble Model",
    version="2.0.0"
)

# -------------------------
# CORS
# -------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# Load Models
# -------------------------
academic_model = joblib.load("models/academic_model.pkl")
mock_model = joblib.load("models/mock_model.pkl")

# academic_model = joblib.load("models/academic_xgb.pkl")
# mock_model = joblib.load("models/mock_model_xgb.pkl")

print("Models loaded successfully.")

# -------------------------
# Input Schema (UNCHANGED)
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
    Hostel: int


# -------------------------
# Health Check
# -------------------------
@app.get("/")
def health_check():
    return {
        "status": "Hybrid ML API running",
        "academic_model": True,
        "mock_model": True
    }


# -------------------------
# Prediction Endpoint
# -------------------------
@app.post("/predict")
def predict(data: StudentInput):

    # Convert input to DataFrame
    input_df = pd.DataFrame([data.dict()])

    # -------------------------
    # Academic Features
    # -------------------------
    academic_features = input_df[[
        "Age",
        "Gender",
        "Stream",
        "SSC_Percentage",
        "HSC_Percentage",
        "CGPA",
        "Attendance",
        "Internships",
        "HistoryOfBacklogs",
        "Hostel"
    ]]

    academic_prob = academic_model.predict_proba(academic_features)[0][1]

    # -------------------------
    # Mock Features
    # -------------------------
    mock_features = input_df[[
        "AptitudeScore",
        "MachineTestScore",
        "MockInterviewScore"
    ]]

    # Rename to match training column names
    mock_features.columns = [
        "Aptitude Marks",
        "Machine Test Marks",
        "Interview Marks"
    ]

    mock_prob = mock_model.predict_proba(mock_features)[0][1]

    # -------------------------
    # Hybrid Combination
    # -------------------------
    final_prob = 0.4 * academic_prob + 0.6 * mock_prob

    result = "Placed" if final_prob >= 0.6 else "Not Placed"

    return {
        "academic_probability": round(float(academic_prob), 4),
        "mock_probability": round(float(mock_prob), 4),
        "probability": round(float(final_prob), 4),
        "result": result
    }