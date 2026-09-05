# FastAPI in Your Project - Complete Explanation

---

## 🎯 WHAT IS FASTAPI?

**FastAPI** is a modern Python web framework for building REST APIs.

**Key Features:**
- Fast (as the name suggests!) - uses async/await for high performance
- Auto-generates API documentation (Swagger UI)
- Data validation using Pydantic models
- Easy to build and deploy
- Perfect for machine learning model serving

**Think of it as:**
- Python version of Express.js (but built for APIs specifically)
- Faster than Flask, easier to use than Django

---

## 🏗️ HOW IT'S USED IN YOUR PROJECT

Your project has **TWO separate systems** that communicate via HTTP:

```
Frontend (React)
    ↓ HTTP
Backend (Express.js)
    ├→ MongoDB (database)
    ├→ Firebase (auth, storage)
    └→ ML Service (FastAPI) ← HERE
         ↓ HTTP
    FastAPI App (Python)
         ↓
    Loaded ML Models
         ↓
    Returns Probability
```

---

## 📁 FASTAPI SETUP IN YOUR PROJECT

### **File Locations:**
- `machineLearning/` - **ACTIVE** ML Service (FastAPI, resume parsing, ATS scoring)
  - `api.py` - Main FastAPI app with all endpoints
  - `resume_parser.py` - Resume text extraction & parsing logic
  - `ats_score.py` - ATS score calculation
  - `requirements.txt` - Dependencies
  
- `ml/` - **OLD/NOT USED** - Legacy folder (ignore this)
  - `api.py` - Older version (outdated)
  - Not actively used in production

### **Dependencies:**
```
fastapi==0.115.0          # The framework
uvicorn==0.30.6           # Server to run FastAPI
pandas==2.2.3             # Data processing
scikit-learn==1.6.1       # ML models
joblib==1.4.2             # Load saved models
```

---

## 💻 HOW FASTAPI APP WORKS IN YOUR PROJECT

### **Step 1: Initialize App**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Student Placement Prediction API",
    description="Hybrid Academic + Mock Ensemble Model",
    version="2.0.0"
)

# Allow requests from Express backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```
**What this does:**
- Creates FastAPI app
- Adds CORS (allows Express backend to call it)

### **Step 2: Load Models**
```python
import joblib

academic_model = joblib.load("models/academic_model.pkl")
mock_model = joblib.load("models/mock_model.pkl")
meta_model = joblib.load("models/meta_model.pkl")
```
**What this does:**
- Loads pre-trained ML models from disk (only once, at startup)
- Models are ready to use for predictions

### **Step 3: Define Input Schema (Validation)**
```python
from pydantic import BaseModel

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
```
**What this does:**
- Defines what data the API expects
- Automatically validates: is it the right type? is it a number?
- If validation fails, returns 400 Bad Request automatically

### **Step 4: Create Endpoints**
```python
@app.get("/")
def health_check():
    return {"status": "ML API running", "model_loaded": True}

@app.post("/predict")
def predict(data: StudentInput):
    # Convert input to DataFrame
    input_df = pd.DataFrame([data.dict()])
    
    # Predict probability (0-1)
    probability = academic_model.predict_proba(input_df)[0][1]
    
    # Decision logic
    result = "Placed" if probability >= 0.6 else "Not Placed"
    
    return {
        "probability": round(float(probability), 4),
        "result": result
    }
```

**Two endpoints:**
1. `GET /` → Health check (is API running?)
2. `POST /predict` → Get prediction probability

---

## 🔗 HOW BACKEND (Express) CALLS FASTAPI

### **In Backend Controller (predict.controller.js):**

```javascript
const axios = require("axios");

exports.predictPlacement = async (req, res) => {
  try {
    // 1. Build payload with student data
    const mlPayload = {
      Age: user.age,
      Gender: user.gender,
      Stream: user.stream,
      SSC_Percentage: user.sscMarks,
      HSC_Percentage: user.hscMarks,
      CGPA: req.body.cgpa,
      Attendance: req.body.attendance,
      Internships: req.body.internships,
      HistoryOfBacklogs: req.body.historyOfBacklogs,
      AptitudeScore: req.body.aptitudeScore,
      MachineTestScore: req.body.machineTestScore,
      MockInterviewScore: req.body.mockInterviewScore,
      Hostel: user.hostel ? 1 : 0,
    };

    // 2. Call FastAPI endpoint
    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL}/predict`,  // e.g., http://localhost:8000/predict
      mlPayload,
      { timeout: 30000 }  // Wait max 30 seconds
    );

    // 3. Extract results
    const { probability, result } = mlResponse.data;

    // 4. Store in MongoDB
    const prediction = await Prediction.create({
      clerkUserId,
      cgpa: req.body.cgpa,
      probability,
      result,
      createdAt: new Date()
    });

    // 5. Return to frontend
    res.json({
      success: true,
      prediction: {
        id: prediction._id,
        probability: probability,
        verdict: result
      }
    });

  } catch (error) {
    console.error("ML service unavailable");
    res.status(500).json({ message: "Prediction failed" });
  }
};
```

---

## 📊 COMPLETE FLOW: Student Gets Prediction

```
1. Student fills form in React
   ↓ Sends POST /api/predict/create

2. Backend receives request
   ├ Validates data
   ├ Fetches user profile from MongoDB
   ├ Builds ML payload
   ↓

3. Backend calls FastAPI
   POST http://localhost:8000/predict
   { Age: 20, CGPA: 7.5, ... }
   ↓

4. FastAPI (Python)
   ├ Validates input (Pydantic)
   ├ Loads ML model (from disk)
   ├ Converts to DataFrame
   ├ Calls model.predict_proba()
   ├ Gets probability (e.g., 0.765)
   ↓
   Returns: { probability: 76.5, result: "Placed" }

5. Backend receives response
   ├ Stores prediction in MongoDB
   ├ Calls AI (Gemini) to explain result
   ├ Returns final response to frontend
   ↓

6. Frontend displays
   ├ Probability chart
   ├ Verdict (Placed/Not Placed)
   ├ AI explanation
   └ Recommendations
```

---

## � RESUME PARSING (Also Uses FastAPI!)

Your project also uses FastAPI for **resume parsing and analysis**. This is another important feature!

### **Resume Parsing Flow:**

```
Frontend: User uploads resume (PDF/DOCX)
    ↓
Backend (Express): Receives file in /api/resume/upload or /api/resume/upload-with-ai
    ├ Sends file to FastAPI
    └ Processes response
    ↓
FastAPI Service (machineLearning/api.py):
    ├ POST /analyze-resume
    │   ├ Extract text from PDF/DOCX
    │   ├ Find skills using regex patterns
    │   ├ Parse education, projects, certifications
    │   ├ Calculate ATS score
    │   └ Return structured data
    │
    └ POST /parse-resume
        ├ Extract text from PDF/DOCX
        ├ Parse education, projects, summary
        └ Return data for AI analysis
    ↓
Backend: 
    ├ Path 1 (ML only): Store in MongoDB
    └ Path 2 (AI): Send to Gemini AI for deeper analysis
    ↓
Frontend: Display skills, projects, ATS score, recommendations
```

### **Two Resume Endpoints in FastAPI:**

**Endpoint 1: Analyze Resume (ML Path)**
```python
@app.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):
    # 1. Extract text from PDF/DOCX
    parsed = parse_resume(file.file, filename=file.filename)
    
    # 2. Calculate ATS score (0-100)
    ats = calculate_ats(parsed)
    
    # 3. Return all data
    return {
        "name": "John Doe",
        "skills": ["Python", "React", "MongoDB"],
        "projects": ["Project 1", "Project 2"],
        "education": ["B.Tech CS"],
        "ats_score": 78,
        "contact_info": {...}
    }
```

**Endpoint 2: Parse Resume (AI Path)**
```python
@app.post("/parse-resume")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    # 1. Extract text from PDF/DOCX
    parsed = parse_resume(file.file, filename=file.filename)
    
    # 2. Format for AI analysis
    return {
        "data": {
            "candidateName": {"raw": name},
            "email": [{"raw": email}],
            "phoneNumber": [{"raw": phone}],
            "summary": {"raw": summary},
            "project": [{"raw": project} for project in projects],
            "education": [{"raw": edu} for edu in education],
            "rawText": full_resume_text
        }
    }
```

### **How Backend Calls Resume Endpoints:**

**Path 1: ML-Only Resume Analysis** (backend/src/controllers/resume_controller.js)
```javascript
exports.uploadResume = async (req, res) => {
  const formData = new FormData();
  formData.append("file", req.file.buffer, req.file.originalname);

  // Call FastAPI /analyze-resume endpoint
  const response = await axios.post(
    `${process.env.ML_SERVICE_URL}/analyze-resume`,
    formData,
    { headers: formData.getHeaders() }
  );

  // Response includes: skills, projects, education, ats_score
  const data = response.data;
  
  // Store in MongoDB ResumeProfile
  const resumeProfile = await ResumeProfile.findOneAndUpdate(
    { clerkUserId: userId },
    { ...data, atsScore: data.ats_score },
    { upsert: true, new: true }
  );

  res.json({ message: "Resume analyzed", data: resumeProfile });
};
```

**Path 2: AI-Powered Resume Analysis** (with Gemini)
```javascript
exports.uploadResumeWithAI = async (req, res) => {
  const formData = new FormData();
  formData.append("file", req.file.buffer, req.file.originalname);

  // Step 1: Call FastAPI /parse-resume endpoint
  const parsed = await axios.post(
    `${process.env.ML_SERVICE_URL}/parse-resume`,
    formData,
    { headers: formData.getHeaders() }
  );

  // Step 2: Extract text for AI analysis
  const extractedText = [
    parsed.data.data.summary.raw,
    parsed.data.data.project.map(p => p.raw).join("\n"),
    parsed.data.data.education.map(e => e.raw).join("\n"),
    parsed.data.data.rawText
  ].filter(Boolean).join("\n\n");

  // Step 3: Send to Gemini AI (with Cloudflare fallback)
  const { result: aiResult, model } = await orchestrateAnalyzeResume({
    text: extractedText,
    name: parsed.data.data.candidateName.raw,
    education: parsed.data.data.education
  });

  // AI returns: strengths, weaknesses, ATS score, recommendations, keywords
  res.json({ message: "AI analysis complete", analysis: aiResult });
};
```

---

## 📊 WHAT RESUME PARSER EXTRACTS

The `resume_parser.py` file uses **regex patterns** to find and extract:

### **Skills Detection** (with 100+ skill patterns)
```python
SKILL_PATTERNS = {
    "python": [r"\bpython\b"],
    "javascript": [r"\bjavascript\b", r"\bjs\b"],
    "react": [r"\breact(?:\.js)?\b"],
    "mongodb": [r"\bmongodb\b"],
    "fastapi": [r"\bfastapi\b"],  # ← Your tech!
    "node.js": [r"\bnode(?:\.js)?\b"],
    # ... 100+ more skills
}
```

### **Education Detection**
- Extracts degrees, institutions, graduation dates
- Looks for patterns like "B.Tech", "M.Tech", "Bachelor", etc.

### **Projects & Experience**
- Finds project names and descriptions
- Parses work experience, internships

### **Certifications**
- Looks for AWS, Azure, Kubernetes, Scrum Master, etc.

### **Contact Info**
- Extracts email, phone number
- Identifies location

### **Academic Stream** (For your project!)
- Detects: IT, CSE, AIML, AIDS, Electronics, Mechanical, etc.
- Uses patterns like `\bcomputer science\b`, `\bcse\b`

---

## 🎯 ATS SCORE CALCULATION

The `ats_score.py` calculates placement likelihood (0-100):

```python
def calculate_ats(data):
    score = 0
    
    # Skills (max 30 points)
    # Each skill adds 3 points (capped at 30)
    score += min(len(data["skills"]) * 3, 30)
    
    # Projects (max 20 points)
    # Each project adds 4 points (capped at 20)
    score += min(data["projects"] * 4, 20)
    
    # Internships (max 20 points)
    # Each internship adds 10 points (capped at 20)
    score += min(data["internships"] * 10, 20)
    
    # Academic Profile (max 30 points)
    if data.get("cgpa"):
        score += 10  # Has CGPA
    
    if data.get("ssc_percentage"):
        score += 10  # Has SSC percentage
    
    if data.get("hsc_percentage"):
        score += 10  # Has HSC percentage
    
    return min(score, 100)  # Max 100
```

**Example:**
- Skills: 8 → 8 × 3 = 24 points
- Projects: 3 → 3 × 4 = 12 points
- Internships: 1 → 1 × 10 = 10 points
- Has CGPA: 10 points
- **Total: 56/100** ✅

---

## 💻 FILE FORMAT SUPPORT

The resume parser supports:
- ✅ PDF files (using `pdfplumber`)
- ✅ DOCX files (using `python-docx`)
- ❌ DOC files (not supported)

### **Text Extraction Process:**

**For PDF:**
```python
def extract_text_from_pdf(file):
    with pdfplumber.open(file) as pdf:
        pages = []
        for page in pdf.pages:
            pages.append(page.extract_text())  # Extract all text
        return "\n".join(pages)
```

**For DOCX:**
```python
def extract_text_from_docx(file):
    document = Document(file)
    lines = [
        paragraph.text
        for paragraph in document.paragraphs
        if paragraph.text.strip()
    ]
    return "\n".join(lines)
```

---

## 🔗 COMPLETE RESUME UPLOAD FLOW

### **Terminal 1: Start FastAPI**
```bash
cd machineLearning
python -m uvicorn api:app --reload --port 8000
```

**Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

### **Access FastAPI Docs:**
- Open browser: `http://localhost:8000/docs`
- See interactive API documentation
- Try endpoints directly from browser!

### **Terminal 2: Start Backend**
```bash
cd backend
npm run dev
```

**Backend will now successfully call FastAPI** at `http://localhost:8000/predict`

---

## 🎯 WHY USE FASTAPI FOR ML PREDICTIONS?

| Reason | Benefit |
|--------|---------|
| **Async/Await** | Handle multiple predictions simultaneously |
| **Data Validation** | Automatic validation of student input |
| **Auto Documentation** | Swagger UI at `/docs` |
| **Performance** | Very fast (important for ML inference) |
| **Easy to Deploy** | Can run on any server with Python |
| **Separation of Concerns** | ML code separate from web framework code |

---

---

## � ALL FASTAPI ENDPOINTS IN YOUR PROJECT

Your FastAPI app has **4 main endpoints**:

### **1. Health Check**
```
GET http://localhost:8000/
Response: { "status": "Hybrid ML API running", "academic_model": true, "mock_model": true }
```
**Purpose:** Check if FastAPI is running

---

### **2. Predict Placement** (Prediction Endpoint)
```
POST http://localhost:8000/predict
Headers: Content-Type: application/json

Request Body:
{
  "Age": 20,
  "Gender": "Male",
  "Stream": "CSE",
  "SSC_Percentage": 85.5,
  "HSC_Percentage": 88.0,
  "CGPA": 7.8,
  "Attendance": 92,
  "Internships": 2,
  "HistoryOfBacklogs": 0,
  "AptitudeScore": 85,
  "MachineTestScore": 78,
  "MockInterviewScore": 82,
  "Hostel": 0
}

Response:
{
  "probability": 0.8245,
  "result": "Placed",
  "academic_probability": 0.78,
  "mock_probability": 0.87
}
```
**Purpose:** Get ML placement probability from student data

---

### **3. Analyze Resume** (Resume ML Path)
```
POST http://localhost:8000/analyze-resume
Headers: Content-Type: multipart/form-data

Body:
- file: <resume.pdf or resume.docx>

Response:
{
  "name": "John Doe",
  "email": "john@example.com",
  "skills": ["Python", "React", "MongoDB", "Node.js", "Express"],
  "projects": [
    {"raw": "E-commerce platform using MERN"},
    {"raw": "Chat application with WebSockets"}
  ],
  "education": [
    {"raw": "B.Tech Computer Science, VPPCOE, 2023"}
  ],
  "achievements": ["First class", "Merit Scholar"],
  "ats_score": 76,
  "contact_info": {
    "email": "john@example.com",
    "phone": "+91-9876543210"
  }
}
```
**Purpose:** Parse resume and return structured data + ATS score

---

### **4. Parse Resume** (Resume AI Path)
```
POST http://localhost:8000/parse-resume
Headers: Content-Type: multipart/form-data

Body:
- file: <resume.pdf or resume.docx>

Response:
{
  "data": {
    "candidateName": {"raw": "John Doe"},
    "email": [{"raw": "john@example.com"}],
    "phoneNumber": [{"raw": "+91-9876543210"}],
    "location": {"raw": "CSE"},
    "summary": {"raw": "Experienced developer with 2 years..."},
    "project": [
      {"raw": "E-commerce platform using MERN"},
      {"raw": "Chat application with WebSockets"}
    ],
    "education": [
      {"raw": "B.Tech Computer Science"}
    ],
    "rawText": "<full resume text>"
  }
}
```
**Purpose:** Parse resume for AI analysis (returns structured data for Gemini)

---

## �🔧 KEY CONCEPTS EXPLAINED

### **Pydantic Model (Input Validation)**
```python
class StudentInput(BaseModel):
    CGPA: float  # Must be a number
    Age: int     # Must be an integer
```
- If you send `CGPA: "abc"` → FastAPI returns **400 Bad Request**
- If you send `CGPA: 7.8` → ✅ Accepted

### **@app.post() Decorator**
```python
@app.post("/predict")
def predict(data: StudentInput):
```
- Says: "This endpoint accepts POST requests"
- Data is automatically converted from JSON to StudentInput object
- Data is automatically validated

### **joblib Model Loading**
```python
model = joblib.load("models/placement_model.pkl")
model.predict_proba(data)  # Get probability
```
- `.pkl` file contains trained ML model
- `joblib` is used because scikit-learn/XGBoost use pickle format
- Model stays in memory after loading (fast predictions)

### **CORS Middleware**
```python
app.add_middleware(CORSMiddleware, allow_origins=["*"])
```
- Allows Express backend (different origin) to call FastAPI
- Without this: Requests blocked (CORS error)

---

## 🎤 INTERVIEW QUESTION: "Explain FastAPI in Your Project"

**Answer Framework:**

"FastAPI is a Python web framework used in our project to serve ML predictions. Here's how it works:

1. **ML Service**: Separate Python application (runs on port 8000)
2. **Models**: Pre-trained models (academic, mock, ensemble) loaded at startup
3. **Endpoint**: POST /predict accepts student data and returns probability
4. **Validation**: Uses Pydantic to validate input automatically
5. **Backend Integration**: Express backend calls FastAPI via HTTP
   - Sends student data
   - Gets probability (0-100%)
   - Stores in MongoDB
6. **Advantages**: 
   - Separates ML code from web framework
   - Async/performance optimized
   - Auto-documentation with Swagger UI
   - Easy to scale separately

Example flow: Frontend → Express → FastAPI → ML Model → Probability → MongoDB → Frontend Display"

---

## 🔐 ENVIRONMENT VARIABLES

In your `.env` file (backend):
```
ML_SERVICE_URL=http://localhost:8000
```

Backend uses this to know where to call FastAPI:
```javascript
axios.post(`${process.env.ML_SERVICE_URL}/predict`, ...)
```

---

## 📊 COMPARISON: Express vs FastAPI

| Aspect | Express (Backend) | FastAPI (ML) |
|--------|-------------------|--------------|
| **Language** | JavaScript | Python |
| **Purpose** | Web server, APIs, routing | ML predictions, data processing |
| **Performance** | Good for web | Excellent for numerical computing |
| **Models** | N/A | Can load scikit-learn, XGBoost |
| **Port** | 5000 | 8000 |
| **Framework Type** | General web framework | API framework |

---

## � INTERVIEW READY: Resume Parsing Edition

### **Q: I see FastAPI handles both predictions AND resume parsing. Tell me about resume parsing.**
**A:** 
"Yes! The FastAPI service has two major functions:

**1. Placement Prediction** - Uses ML models (academic + mock scores)
**2. Resume Parsing** - Extracts skills, education, projects, calculates ATS score

For resume parsing, we have two paths:

**Path A: `/analyze-resume`** (ML only)
- Student uploads resume (PDF/DOCX)
- FastAPI extracts text
- Finds skills using 100+ regex patterns (Python, React, MongoDB, etc.)
- Parses education, projects, certifications
- **Calculates ATS score** (0-100) based on:
  - Skills (max 30 points)
  - Projects (max 20 points)
  - Internships (max 20 points)
  - Education (max 30 points)
- Stores in MongoDB for later use

**Path B: `/parse-resume`** (AI-enhanced)
- Same parsing, but returns structured data
- Backend sends to Gemini AI
- AI provides deeper analysis: strengths, weaknesses, recommendations
- Doesn't store in DB (just returns analysis)

The skill detection uses regex patterns, so 'Python', 'python', 'PYTHON' all get detected correctly."

### **Q: Why does the project need both prediction and resume parsing in FastAPI?**
**A:**
"Great question! They serve different purposes:

1. **Prediction** = Uses structured student data (CGPA, test scores)
2. **Resume Parsing** = Analyzes unstructured resume text

The system gives students two ways to get placement feedback:
- **Academic Path**: Enter scores, get ML prediction + AI explanation
- **Resume Path**: Upload resume, get ATS score + AI recommendations

Both feed into the final placement counseling system."

### **Q: How do you handle different resume formats (PDF vs DOCX)?**
**A:**
"Two different libraries:
- **PDF**: `pdfplumber` - page-by-page text extraction
- **DOCX**: `python-docx` - paragraph-level extraction
- **DOC**: Not supported (too complex)

After extraction, we normalize the text (clean whitespace, handle line breaks) and then apply regex patterns for skills, education, etc."

---

## 🎓 QUICK SUMMARY FOR INTERVIEW

**FastAPI in your project = TWO services:**

| Feature | Endpoint | Input | Output |
|---------|----------|-------|--------|
| **Prediction** | POST /predict | Student scores (CGPA, Aptitude, etc.) | Probability, Verdict |
| **Resume Analysis** | POST /analyze-resume | PDF/DOCX file | Skills, Education, ATS Score |
| **Resume Parsing** | POST /parse-resume | PDF/DOCX file | Structured data for AI |

**Resume Parsing Details:**
- ✅ Supports PDF and DOCX
- ✅ Detects 100+ skills using regex
- ✅ Extracts education, projects, certifications
- ✅ Calculates ATS score (0-100)
- ✅ Two paths: ML-only or AI-enhanced

---

**You now know EVERYTHING about FastAPI in this project!** 🚀

Key points to memorize:
1. ✅ FastAPI is Python framework for ML APIs
2. ✅ Used for predictions (ML models) AND resume parsing
3. ✅ Validates input with Pydantic
4. ✅ Resume parsing uses regex patterns for skills
5. ✅ ATS score calculated from skills, projects, education
6. ✅ Two resume paths: fast (ML) or smart (AI)
7. ✅ Backend calls FastAPI via HTTP (axios)
8. ✅ machineLearning/ is active, ml/ is old

Good luck with your interview! 🎓
