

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
- **Authentication & Role-based Access**

---

## 🧠 Key Features

### 👨‍🎓 Student Features
- Secure login using **Clerk Authentication**
- **Resume Upload & Analysis**
  - Upload resume in PDF/DOC format
  - AI-powered resume analysis using **Gemini AI**
  - Automatic extraction of skills, projects, and internships
  - **ATS Score** calculation (0-100)
  - Detailed feedback on strengths and weaknesses
  - Actionable suggestions for resume improvement
  - Missing keywords identification
- Placement prediction based on:
  - Resume data (skills, projects, internships)
  - SSC & HSC Percentage
  - CGPA
  - Attendance
  - Backlogs
  - Aptitude Score
  - Machine Test Score
  - Mock Interview Score
- **Placement Probability Trend Graph**
- Prediction history with date & time
- Downloadable **PDF placement report**
- Personalized improvement recommendations
- Learning video recommendations when scores are low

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
- **Clerk Authentication**

### Backend
- **Node.js**
- **Express.js**
- **MongoDB**
- **JWT Authentication**
- **Multer** (file upload)
- **Gemini AI** (resume analysis)
- **Affinda API** (resume parsing)
- REST APIs

### Machine Learning
- **Python**
- **Scikit-learn**
- **Pandas & NumPy**
- Trained model for placement prediction

---

## 📁 Project Structure

```
Student-Placement-Prediction/
│
├── backend/                     # Backend APIs & database logic
│   ├── controllers/
│   │   ├── predict.controller.js
│   │   ├── predict_ai.controller.js
│   │   ├── resume_controller.js       # Resume upload & analysis
│   │   ├── profile.controller.js
│   │   └── bi.controller.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Prediction.js
│   │   └── ResumeProfile.js           # Resume profile storage
│   ├── routes/
│   │   ├── predict.routes.js
│   │   ├── resume.routes.js           # Resume endpoints
│   │   └── ...
│   ├── services/
│   │   └── gemini.js                  # Gemini AI integration
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── role.js
│   │   └── upload.js                  # File upload handling
│   ├── config/
│   └── server.js
│
├── frontend/                    # Next.js frontend application
│   ├── app/
│   │   ├── student/
│   │   │   ├── dashboard/
│   │   │   ├── predict/
│   │   │   ├── predict-resume/       # Resume-based prediction
│   │   │   ├── profile/
│   │   │   ├── ats/                  # ATS score dashboard
│   │   │   └── result/
│   │   └── (auth)/
│   ├── components/
│   │   ├── ResumeUploadModal.tsx     # Resume upload component
│   │   └── PredictionHistoryChart.tsx
│   ├── lib/
│   ├── redux/
│   ├── public/
│   └── package.json
│
├── ml/                          # Machine Learning model
│   ├── training/
│   ├── model.pkl
│   └── predict.py
│
├── .env.example                 # Environment variables example
├── .gitignore
└── README.md

```

---

## 📸 Screenshots

### 🔐 Authentication
![Authentication Login Screen](./screenshots/login.png)

### 📝 Placement Prediction Form
![Placement Prediction Form](./screenshots/prediction-form.png)

### 📈 Student Dashboard & Graph
![Student Dashboard with Graphs](./screenshots/dashboard.png)

### 📄 Prediction Result & Recommendations
![Prediction Result Page](./screenshots/result.png)

### 📑 PDF Report
![PDF Report Download](./screenshots/pdf-report.png)

---

## 📊 Placement Probability Logic (Overview)

- Inputs are normalized
- ML model predicts a probability score
- Probability is converted to percentage
- Threshold logic determines:
  - **Placed**
  - **Not Placed**
- Weak areas trigger:
  - Improvement suggestions
  - Learning video recommendations

---

## 📄 Resume Analysis & ATS Score

### Features
- **Resume Upload**: Students can upload resumes in PDF or DOC format
- **AI-Powered Analysis**: Uses **Google Gemini AI** for intelligent resume parsing
- **ATS Score Calculation**: Automatically calculates ATS (Applicant Tracking System) score (0-100)
- **Profile Extraction**: Extracts:
  - Skills & technical competencies
  - Projects & achievements
  - Number of internships
  - Educational qualifications (SSC, HSC, CGPA)
  - Stream/specialization

### Analysis Report Includes
- **Overall ATS Score** (0-100 scale)
- **Section-wise Scores** (Skills, Experience, Projects, Education)
- **Strengths**: Top 3 impressive aspects of the resume
- **Weaknesses**: Top 3 critical gaps or red flags
- **Actionable Suggestions**: Top 4 highest-impact improvements
- **Keywords Found**: Strong ATS keywords already present
- **Missing Keywords**: High-value keywords that would boost the score

### Resume-Based Prediction
- Students can predict placement probability on resume alone
- Combines extracted resume data with historical benchmarks
- Provides targeted recommendations to improve placement chances

---

## 📄 PDF Report Includes

- Placement probability
- Prediction explanation
- Improvement recommendations
- Learning resources
- Date & time of prediction

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/aniketvishwakarma-11/Student-Placement-Prediction.git
cd Student-Placement-Prediction

2️⃣ Setup Frontend
cd frontend
npm install
npm run dev

3️⃣ Setup Backend
cd backend
npm install
npm run dev

4️⃣ Environment Variables

Create .env files using .env.example in both frontend & backend.

🎯 Future Enhancements

- Admin dashboard for analytics
- Real-time ML predictions via API
- College-wise placement analytics
- Company-specific prediction models
- Resume improvement suggestions with AI
- Industry-specific resume templates
- One-click resume enhancement feature
- Placement preparation roadmap generator

👨‍💻 Author

Aniket Vishwakarma
Student | Full-Stack Developer | Machine Learning Enthusiast

📌 This project is built for learning, real-world application, and academic demonstration.

⭐ If you like this project, don’t forget to star the repository!


---


