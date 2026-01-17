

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
- Placement prediction based on:
  - SSC & HSC Percentage
  - CGPA
  - Attendance
  - Internships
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
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── frontend/                    # Next.js frontend application
│   ├── app/
│   │   └── student/
│   │       ├── dashboard/
│   │       ├── predict/
│   │       └── result/
│   ├── components/
│   ├── lib/
│   ├── redux/
│   ├── public/
│   ├── package.json
│   └── README.md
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

## 📸 Screenshots (Add Images Here)

### 🔐 Authentication
<!-- Add image -->


/screenshots/login.png


### 📝 Placement Prediction Form
<!-- Add image -->


/screenshots/prediction-form.png


### 📈 Student Dashboard & Graph
<!-- Add image -->


/screenshots/dashboard.png


### 📄 Prediction Result & Recommendations
<!-- Add image -->


/screenshots/result.png


### 📑 PDF Report
<!-- Add image -->


/screenshots/pdf-report.png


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

Admin dashboard

Real-time ML predictions via API

Resume analysis integration

College-wise placement analytics

Company-specific prediction models

👨‍💻 Author

Aniket Vishwakarma
Student | Full-Stack Developer | Machine Learning Enthusiast

📌 This project is built for learning, real-world application, and academic demonstration.

⭐ If you like this project, don’t forget to star the repository!


---


