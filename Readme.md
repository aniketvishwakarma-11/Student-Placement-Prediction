

# 🎓 Student Placement Prediction System

A full-stack **Student Placement Prediction System** that predicts a student’s placement probability using academic, aptitude, and interview-related data.  
The system provides **visual insights**, **personalized recommendations**, and **historical prediction tracking** through an interactive dashboard.

---

## 🚀 Project Overview

The **Student Placement Prediction System** helps students understand their placement readiness by:
- Predicting **placement probability (%)**
- Explaining **why a prediction was made**
- Suggesting **improvement areas**
- Recommending **learning resources**
- Tracking **past predictions over time using graphs**

This project combines:
- **Modern Web Development**
- **Machine Learning**
- **Data Visualization**
- **Firebase Authentication & Role-based Access**
- **Role-specific workflows** for admins, mentors, TPO, and students

---

## 🧠 Key Features

### 👨‍🎓 Student Features
- Secure login using **Firebase Authentication** (ID token persisted via HTTP-only cookie)
- **Resume Upload & Analysis (Two Pathways)**
  - **ML-Based Path**: Upload resume for ML model analysis
  - **AI-Based Path**: Upload resume for intelligent AI analysis using **Gemini AI** (with Cloudflare fallback)
    - Powered by **Affinda Resume Parser** + AI orchestrator
    - Automatic extraction of skills, projects, education, and internships
    - **ATS Score** calculation (0-100 scale, strict and realistic)
    - Section-wise scores (Skills, Experience, Projects, Education)
    - Detailed feedback on strengths and weaknesses
    - Top 4 highest-impact, actionable suggestions
    - Keywords analysis (found and missing high-value ATS keywords)
    - Realtime model selection (Gemini or Cloudflare with automatic fallback)
- **Two Prediction Modes**:
  - **Standard Prediction**: Using academic + test data
  - **Resume-Based Prediction**: Using extracted resume data combined with assessment scores
- Placement prediction based on:
  - Resume data (skills, projects, internships)
  - SSC & HSC Percentage
  - CGPA
  - Attendance
  - Backlogs
  - Aptitude Score
  - Machine Test Score
  - Mock Interview Score
- **AI-Powered Result Analysis**
  - Intelligent verdict on placement chances
  - Key factors explaining the prediction
  - Biggest risk identification
  - Quick wins (30-day actionable items)
  - Realistic timeline estimate
  - Handles cases with missing assessment data gracefully
- **Contextual Chat Interface**
  - Ask follow-up questions about your prediction
  - Get personalized placement counselor responses
  - Chat history persists during session
  - Powered by AI orchestrator with fallback support
- **Placement Probability Trend Graph**
- Prediction history with date & time
- Downloadable **PDF placement report** with AI analysis
- Personalized improvement recommendations
- Learning video recommendations by score level
  - Aptitude, Machine Test, and Interview videos (Beginner/Intermediate/Advanced)
  - YouTube integration with categorized resources

### 🧭 Role-Specific Dashboards
- **Admin**: create and manage users, assign mentors to students, and control account status.
- **Mentor**: monitor assigned students, view assessment histories, and log feedback/notes that persist per student.
- **TPO**: view multi-chart analytics, upload mock results in bulk, and manage company eligibility data.

### 📊 Visualization
- Interactive **line graph** for prediction history
- Tooltip showing **date, time & probability**
- Mobile-friendly and responsive design

---

## 🏗️ Tech Stack

### Frontend
- **Next.js (App Router)**
- **TypeScript**
- **Tailwind CSS**
- **Recharts** (for graphs)
- **Axios**
- **Firebase Authentication (Web SDK)**

### Backend
- **Node.js**
- **Express.js**
- **MongoDB**
- **Firebase Admin Authentication** (ID token verification)
- **Multer** (file upload)
- **AI Integrations**:
  - **Google Gemini AI 2.5** (primary AI model for analysis & chat)
  - **Cloudflare Workers AI** (fallback AI with Mistral-7B model)
  - **AI Orchestrator** (intelligent fallback system)
  - **Custom ML Resume Parser** (resume parsing & extraction)
- REST APIs
- Intelligent error handling and graceful fallback mechanisms

### Machine Learning
- **Python**
- **Scikit-learn**
- **Pandas & NumPy**
- Trained model for placement prediction

### Roles & Access Control
- **Authentication**: Firebase client SDK issues ID tokens; backend verifies tokens with Firebase Admin and syncs profile data.
- **Roles**: `admin`, `mentor`, `tpo`, `student` persisted in MongoDB; middleware gates each protected route set.
- **Protected Routes**: All API routes expect a valid Firebase bearer token; `/api/auth/set-cookie` bridges client token to HTTP-only cookies for SSR requests.

---

## 📁 Project Structure

```
Student-Placement-Prediction/
│
├── backend/                     # Backend APIs & database logic
│   ├── controllers/
│   │   ├── predict.controller.js              # Placement prediction logic
│   │   ├── predict_ai.controller.js           # AI analysis & chat (NEW)
│   │   ├── resume_controller.js               # Resume upload (ML & AI paths)
│   │   ├── profile.controller.js
│   │   └── bi.controller.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Prediction.js
│   │   └── ResumeProfile.js                   # Resume profile storage
│   ├── routes/
│   │   ├── predict.routes.js                  # Now includes AI endpoints
│   │   ├── resume.routes.js                   # ML & AI upload endpoints
│   │   ├── ai.js                              # AI routes (NEW)
│   │   └── ...
│   ├── services/
│   │   ├── aiOrchestrator.js                  # AI fallback orchestration (NEW)
│   │   ├── cloudflare.js                      # Cloudflare AI integration (NEW)
│   │   └── gemini.js                          # Gemini AI integration
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── role.js
│   │   └── upload.js                          # File upload handling
│   ├── config/
│   └── server.js
│
├── frontend/                    # Next.js frontend application
│   ├── app/
│   │   ├── student/
│   │   │   ├── dashboard/
│   │   │   ├── predict/
│   │   │   ├── predict-resume/                # Resume-based prediction (NEW)
│   │   │   ├── profile/
│   │   │   ├── ats/
│   │   │   └── result/
│   │   │       ├── page.tsx
│   │   │       └── ResultClient.tsx           # AI analysis & chat UI (UPDATED)
│   │   └── (auth)/
│   ├── components/
│   │   ├── ResumeUploadModal.tsx              # Resume upload modal
│   │   └── PredictionHistoryChart.tsx
│   ├── lib/
│   ├── redux/
│   ├── public/
│   └── package.json
│
├── ml/                          # Machine Learning model
│   ├── training scripts
│   ├── model.pkl
│   └── predict.py
│
├── .env.example                 # Environment variables example
├── .gitignore
└── README.md

```

---

## 🤖 AI Orchestration System (Smart Fallback)

The system implements an **intelligent AI orchestrator** that ensures reliability through automatic fallback:

### How It Works
```
User Request
    ↓
Try Gemini AI (Primary - Free tier: 15 RPM)
    ├─→ Success ✓ → Return result + "gemini" tag
    ├─→ Failure ↓
Try Cloudflare Workers AI (Fallback - Free tier: 10k req/day)
    ├─→ Success ✓ → Return result + "cloudflare" tag
    ├─→ Failure ↓
Return Error (with helpful retry message)
```

### AI Models Used
- **Gemini 2.5 Flash Lite**: Primary model, optimized for creative & analytical tasks
- **Cloudflare Mistral-7B**: Fallback model, running on edge infrastructure

### When Which Model Is Used
- **Result Analysis**: Determines placement prediction explanation
- **Resume Analysis**: Calculates ATS score and provides feedback
- **Contextual Chat**: Answers follow-up questions about predictions
- **Model Logging**: Every response includes which model was used for debugging

---

## 📊 Placement Probability Logic (Enhanced)

- Inputs are normalized and processed
- ML model predicts base probability score
- AI orchestrator explains the prediction with:
  - Honest verdict on placement chances
  - Specific factors influencing the score
  - Biggest risk factor identification
  - 30-day quick wins list
  - Realistic timeline to be placement-ready
- Special handling for missing data (zero scores on assessments)
- PDF report includes AI-generated insights

---

## 📄 Resume Analysis & ATS Score

### Two Upload Pathways

#### Path 1: ML-Based Analysis
- Endpoint: `POST /api/resume/upload`
- Uses custom ML model for resume scoring
- Results saved to database
- Uses your existing ML service

#### Path 2: AI-Based Analysis (Smart)
- Endpoint: `POST /api/resume/upload-ai`
- Uses **ML Resume Parser** + **AI Orchestrator** for analysis
- Temporary analysis (not saved to DB for privacy)
- Provides comprehensive AI-powered insights

### AI Analysis Report Includes
- **ATS Score** (0-100): Realistic, strict scoring based on placement criteria
- **Section Scores** (out of 10): Skills, Experience, Projects, Education
- **Top 3 Strengths**: Specific, impressive aspects of the resume
- **Top 3 Weaknesses**: Critical gaps and red flags
- **Top 4 Suggestions**: Highest-impact, specific improvements (no generic advice)
- **Keywords Analysis**:
  - Found: Strong ATS keywords already present
  - Missing: High-value keywords to add for boost
- **Overall Feedback**: 2-sentence summary of strongest & weakest areas

### Resume-Based Prediction
- Students can predict placement probability on resume alone
- Combines extracted resume data with assessment scores
- Provides targeted recommendations to improve placement chances

---

## 💬 Contextual Chat Feature

Students can have a natural conversation with an AI placement counselor:
- Ask questions about their prediction
- Request specific improvement strategies
- Discuss next steps and timeline
- Chat history maintains context within session
- Powered by AI orchestrator with fallback support

---

## 🎥 Video Recommendations

Automatically curated learning resources based on assessment scores:
- **Aptitude Videos**: 3 difficulty levels (Beginner 0-10, Intermediate 11-20, Advanced 21-30)
- **Machine Test Videos**: 3 difficulty levels (DSA to Advanced Coding)
- **Interview Videos**: 3 difficulty levels (HR to Advanced Mock Interview)
- **YouTube Integration**: Direct links to placement preparation channels

---

## 📄 PDF Report Includes

- Placement probability with AI analysis
- AI-generated prediction explanation
- 30-day quick wins for improvement
- Biggest risk factors identified by AI
- Realistic timeline estimate
- Learning resource recommendations
- Date & time of prediction

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/aniketvishwakarma-11/Student-Placement-Prediction.git
cd Student-Placement-Prediction
```

### 2️⃣ Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3️⃣ Setup Backend
```bash
cd backend
npm install
npm run dev
```

### 4️⃣ Environment Variables

Create `.env` files in both **frontend** and **backend** directories.

#### Backend `.env` file:
```env
# ─── Server Configuration ───
PORT=5000
NODE_ENV=development

# ─── Authentication (Firebase Admin) ───
# Provide either the full JSON string or a path to the service account file
FIREBASE_ADMIN_KEY_JSON={"type":"service_account",...}
# FIREBASE_ADMIN_KEY_PATH=/absolute/path/to/serviceAccount.json

# ─── Database (MongoDB) ───
MONGODB_URI=your_mongodb_connection_string

# ─── Primary AI (Google Gemini) ───
GEMINI_API_KEY=your_gemini_api_key

# ─── Fallback AI (Cloudflare Workers) ───
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token

# ─── ML Service ───
ML_SERVICE_URL=http://localhost:8000

# ─── Frontend ───
FRONTEND_URL=http://localhost:3000
```

#### Frontend `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

### 5️⃣ Get API Keys

1. **Firebase**: https://console.firebase.google.com (Web app config + service account key)
2. **Google Gemini**: https://makersuite.google.com/app/apikey
3. **Cloudflare**: https://dash.cloudflare.com/ (Account ID & API Token)
4. **MongoDB**: https://www.mongodb.com/cloud/atlas

---


## 🎯 Future Enhancements

- Admin dashboard for placement analytics
- Real-time ML predictions via streaming API
- College-wise and stream-wise placement statistics
- Company-specific prediction models
- Interview preparation roadmap generator
- Auto-generated resume optimization suggestions
- Placement mock test platform integration
- Email notifications for prediction updates
- Resume improvement checklist with real-time scoring

---

## 👨‍💻 Author

**Aniket Vishwakarma**
- Student | Full-Stack Developer | Machine Learning Enthusiast

📌 This project is built for learning, real-world application, and academic demonstration.

⭐ If you like this project, don’t forget to star the repository!


---


