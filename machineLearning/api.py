from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
from fastapi import UploadFile, File
from resume_parser import parse_resume
from ats_score import calculate_ats
meta_model = joblib.load("models/meta_model.pkl")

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

print("Models loaded successfully.")


# -------------------------
# Input Schema (FULL)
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
# Academic-only schema
# -------------------------
class AcademicOnlyInput(BaseModel):
    Age: int
    Gender: str
    Stream: str
    SSC_Percentage: float
    HSC_Percentage: float
    CGPA: float
    Attendance: float
    Internships: int
    HistoryOfBacklogs: int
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
# Full Prediction
# -------------------------
from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
meta_model = joblib.load("models/meta_model.pkl")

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

print("Models loaded successfully.")


# -------------------------
# Input Schema (FULL)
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
# Academic-only schema
# -------------------------
class AcademicOnlyInput(BaseModel):
    Age: int
    Gender: str
    Stream: str
    SSC_Percentage: float
    HSC_Percentage: float
    CGPA: float
    Attendance: float
    Internships: int
    HistoryOfBacklogs: int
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
# Full Prediction
# -------------------------
@app.post("/predict")
def predict(data: StudentInput):

    input_df = pd.DataFrame([data.dict()])

    # Academic Features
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

    # Mock Features
    mock_features = input_df[[
        "AptitudeScore",
        "MachineTestScore",
        "MockInterviewScore"
    ]]

    mock_features.columns = [
        "Aptitude Marks",
        "Machine Test Marks",
        "Interview Marks"
    ]

    # print(academic_features)
    # print(mock_features)
    mock_prob = mock_model.predict_proba(mock_features)[0][1]

    final_prob = 0.4 * academic_prob + 0.6 * mock_prob

    result = "Placed" if final_prob >= 0.55 else "Not Placed"

    # print(mock_prob)
    # print(final_prob)
    # print(result)
    return {
        "academic_probability": round(float(academic_prob), 4),
        "mock_probability": round(float(mock_prob), 4),
        "probability": round(float(final_prob), 4),
        "result": result
    }



# -------------------------
# Academic-only Prediction
# -------------------------
@app.post("/predict-academic")
def predict_academic(data: AcademicOnlyInput):

    input_df = pd.DataFrame([data.dict()])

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

    result = "Placed" if academic_prob >= 0.65 else "Not Placed"

    return {
        "academic_probability": round(float(academic_prob), 4),
        "mock_probability": None,
        "probability": round(float(academic_prob), 4),
        "result": result,
        "mode": "academic-only"
    }


# # -------------------------
# # Academic-only Prediction
# # -------------------------
# @app.post("/predict-academic")
# def predict_academic(data: AcademicOnlyInput):

#     input_df = pd.DataFrame([data.dict()])

#     academic_features = input_df[[
#         "Age",
#         "Gender",
#         "Stream",
#         "SSC_Percentage",
#         "HSC_Percentage",
#         "CGPA",
#         "Attendance",
#         "Internships",
#         "HistoryOfBacklogs",
#         "Hostel"
#     ]]

#     academic_prob = academic_model.predict_proba(academic_features)[0][1]

#     result = "Placed" if academic_prob >= 0.6 else "Not Placed"

#     return {
#         "academic_probability": round(float(academic_prob), 4),
#         "mock_probability": None,
#         "probability": round(float(academic_prob), 4),
#         "result": result,
#         "mode": "academic-only"
#     }




@app.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):
    try:
        parsed = parse_resume(file.file, filename=file.filename)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Resume parsing failed: {exc}") from exc

    ats = calculate_ats(parsed)

    return {
        **parsed,
        "ats_score": ats
    }


# -------------------------
# Resume Parsing (for AI analysis)
# -------------------------
@app.post("/parse-resume")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    """Parse resume and return structured data for AI analysis"""
    try:
        parsed = parse_resume(file.file, filename=file.filename)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Resume parsing failed: {exc}") from exc

    contact_info = parsed.get("contact_info", {})
    education_entries = parsed.get("education", [])
    project_entries = parsed.get("projects_list", [])
    summary_text = " ".join(parsed.get("skills", []))
    objective_text = " ".join(parsed.get("achievements", []))
    if not summary_text:
        summary_text = parsed.get("raw_text", "")[:600]

    return {
        "data": {
            "candidateName": {"raw": parsed.get("name")},
            "email": [{"raw": contact_info.get("email")}] if contact_info.get("email") else [],
            "phoneNumber": [{"raw": contact_info.get("phone")}] if contact_info.get("phone") else [],
            "location": {"raw": parsed.get("stream")},
            "summary": {"raw": summary_text},
            "objective": {"raw": objective_text},
            "project": [{"raw": project} for project in project_entries],
            "education": [{"raw": row} for row in education_entries],
            "rawText": parsed.get("raw_text", ""),
        }
    }
