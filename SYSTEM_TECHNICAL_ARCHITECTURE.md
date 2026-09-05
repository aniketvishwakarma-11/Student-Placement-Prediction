# 🏛️ Complete System Technical Architecture & Reference Manual
**Project Name:** Smart Student Placement Prediction & Career Readiness System  
**Institution/Context:** PVPPCOE (Padmabhushan Vasantdada Patil College of Engineering)  
**Author/Developer:** Aniket Vishwakarma  
**Document Version:** 2.5.0 (Production Architecture)

---

## 📑 Table of Contents
1. [Executive Summary & Architectural Vision](#1-executive-summary--architectural-vision)
2. [End-to-End System Architecture](#2-end-to-end-system-architecture)
3. [Comprehensive Tech Stack Breakdown](#3-comprehensive-tech-stack-breakdown)
4. [Authentication, Security & Session Management](#4-authentication-security--session-management)
5. [Database Architecture & MongoDB Schemas](#5-database-architecture--mongodb-schemas)
6. [Machine Learning Engine & Ensemble Pipeline](#6-machine-learning-engine--ensemble-pipeline)
7. [ATS Resume Parsing & Scoring Engine](#7-ats-resume-parsing--scoring-engine)
8. [Multi-Tier AI Orchestrator (Gemini + Cloudflare)](#8-multi-tier-ai-orchestrator-gemini--cloudflare)
9. [Role-Based Feature Specifications](#9-role-based-feature-specifications)
   - [Visitor Role (Gate Protection)](#visitor-role)
   - [Student Role](#student-role)
   - [Mentor Role](#mentor-role)
   - [Training & Placement Officer (TPO) Role](#tpo-training--placement-officer-role)
   - [System Administrator Role](#system-administrator-role)
10. [Business Intelligence (BI) & Departmental Analytics](#10-business-intelligence-bi--departmental-analytics)
11. [Complete REST API Reference](#11-complete-rest-api-reference)
12. [Environment Configuration & Deployment Topology](#12-environment-configuration--deployment-topology)

---

## 1. Executive Summary & Architectural Vision

The **Smart Student Placement Predictor** is an enterprise-grade, distributed AI and Machine Learning platform engineered to bridge the gap between academic performance, mock assessment evaluations, and real-world corporate recruitment readiness for engineering students.

### Core Problems Solved:
1. **The Academic Myopia:** Traditional academic metrics (CGPA, semester marks) fail to accurately correlate with hiring success in tech companies, where algorithmic problem-solving, live coding, and behavioral skills dominate.
2. **Late-Stage Placement Surprises:** Students discover their technical deficiencies during the 7th/8th semester on-campus drives when remedial action is nearly impossible.
3. **Manual TPO Workload:** Placement cells manually curate Excel sheets, compute cutoff percentages, match eligibility, and coordinate mentorships with no data pipeline automation.
4. **Resume Black Holes:** Students submit generic, unoptimized resumes that fail Automated Applicant Tracking Systems (ATS) keyword screening.

### Solution Approach:
A **3-Tier Microservices Architecture**:
- **Tier 1 (Frontend Client):** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Redux Toolkit.
- **Tier 2 (Core Application Backend & Orchestrator):** Node.js / Express.js REST API Gateway with Firebase Admin SDK, MongoDB Mongoose ODM, and a resilient dual-LLM Orchestrator.
- **Tier 3 (ML & NLP Microservice):** Python 3.10+ FastAPI service executing hybrid ensemble models (Scikit-Learn, Gradient Boosting), document parsing (`pdfplumber`, `python-docx`), and algorithmic ATS scoring.

---

## 2. End-to-End System Architecture

```mermaid
graph TD
    subgraph Client Tier ["Frontend (Next.js 16 / React 19 / App Router)"]
        UI[User Interface & Dashboards]
        Gate[Visitor Session Gate Cookie]
        MW[Next.js Edge Middleware RBAC]
        ClientState[Redux Toolkit + React Hooks]
    end

    subgraph Auth Provider ["Authentication & Identity Provider"]
        FirebaseAuth[Firebase Authentication]
        FirebaseAdmin[Firebase Admin SDK Verify Token]
    end

    subgraph Backend Tier ["API Gateway & Core Backend (Node.js / Express)"]
        ExpressApp[Express REST API Gateway]
        AuthCtrl[Auth Controller & Profile Mapper]
        PredictCtrl[Prediction Controller]
        CompanyCtrl[Company & Opportunity Engine]
        MockCtrl[Bulk Mock Result Processor]
        MentorCtrl[Mentorship Triage System]
        AdminCtrl[RBAC Account & System Manager]
        BICtrl[Aggregation Pipeline Analytics Engine]
        
        subgraph OrchestratorEngine ["AI Orchestrator Service"]
            Orch[aiOrchestrator.js]
            RateLimiter[Token/Quota Throttling & 429 Interceptor]
            CacheMem[In-Memory TTL Resource Cache]
        end
    end

    subgraph ML Microservice ["ML Microservice (FastAPI / Python)"]
        FastAPIApp[FastAPI Server :8000]
        AcademicModel[Academic Logistic Regression Model]
        MockModel[Mock Assessment Gradient Boosting Model]
        MetaEnsemble[Weighted Probability Blender 0.4 / 0.6]
        ResumeParser[Regex NLP Resume Extractor]
        ATSScorer[ATS Mathematical Scoring Engine]
    end

    subgraph External LLMs ["External AI Services"]
        Gemini[Google Gemini 2.5 Flash Lite Primary]
        Cloudflare[Cloudflare Workers AI Llama-3-8B Fallback]
    end

    subgraph Storage Tier ["Database Tier (MongoDB Atlas)"]
        MongoDB[(MongoDB Atlas Multi-Collection Cluster)]
    end

    %% Connections
    UI --> Gate
    Gate --> MW
    MW --> ExpressApp
    UI --> FirebaseAuth
    FirebaseAuth -.-> UI
    ExpressApp --> FirebaseAdmin
    ExpressApp --> MongoDB
    PredictCtrl --> FastAPIApp
    MockCtrl --> FastAPIApp
    PredictCtrl --> Orch
    CompanyCtrl --> Orch
    Orch --> Gemini
    Gemini -.->|Quota Exceeded / 429| Orch
    Orch -->|Fallback| Cloudflare
```

---

## 3. Comprehensive Tech Stack Breakdown

| Layer | Technology | Version | Purpose in Architecture |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | `16.1.3` | Server-side rendering (SSR), layout grouping `(auth)`, edge middleware routing, SEO metadata. |
| **Core UI Library** | React | `19.2.3` | Reactive components, Server Components, client components (`"use client"`), hooks (`useTransition`, `useOptimistic`). |
| **Styling Engine** | Tailwind CSS | `v4.0.0` | Modern CSS engine utilizing `@tailwindcss/postcss` for lightning-fast styling, fluid responsive layouts, dark/light contrast. |
| **State Management** | Redux Toolkit | `^2.11.2` | Global application state management across multi-step forms and cached dashboard data. |
| **Client Auth** | Firebase JS SDK | `^12.11.0` | Handles Google OAuth & Email/Password login, token lifecycle management. |
| **Data Visualization** | Recharts | `^3.6.0` | Responsive SVG/Canvas rendering for placement trends, department distribution, probability bell curves. |
| **PDF Generation** | jsPDF + html2canvas | `^4.0.0` / `^1.4.1` | Generates vector-sharp, downloadable placement readiness evaluation dossiers directly in-browser. |
| **CSV Parsing** | PapaParse | `^5.5.3` | Client-side spreadsheet validation for previewing TPO bulk drive score uploads. |
| **Icons & Design** | Lucide React | `^1.0.1` | Modern icon system for student, mentor, and TPO visual affordances. |
| **Backend Runtime** | Node.js | `>= 18.0.0` | Non-blocking asynchronous I/O event loop for handling concurrent API traffic. |
| **Web Server** | Express.js | `^4.19.2` | Robust HTTP middleware architecture, CORS configuration, centralized error handling. |
| **ODM / Database** | Mongoose / MongoDB Atlas | `^8.5.0` | Schema-based document modeling, compound indexes, aggregation pipelines. |
| **Server Auth** | Firebase Admin SDK | `^12.2.0` | Decodes & cryptographically verifies Firebase JWT tokens on every authenticated request. |
| **ML Runtime** | Python | `3.10+` | High-performance execution runtime for numerical analysis and machine learning. |
| **ML Web Server** | FastAPI & Uvicorn | `^0.110.0` | Asynchronous Python ASGI microservice providing low-latency REST endpoints for inference. |
| **Data Science Stack** | Scikit-Learn / Pandas / NumPy | Latest | Pipeline construction, ColumnTransformers, StandardScaler, OneHotEncoder, LogisticRegression, GradientBoostingClassifier. |
| **Document Parsers** | `pdfplumber` / `python-docx` | Latest | Low-level text extraction from binary PDF byte streams and Word documents. |
| **Primary LLM** | Google Gemini API | `@google/generative-ai` | Highly intelligent placement advice, root-cause diagnostic feedback, contextual chat counselor. |
| **Secondary LLM** | Cloudflare Workers AI | Direct REST API | High-throughput (10,000 req/day free tier) fallback using Llama-3-8B-Instruct when Gemini rate limits occur. |

---

## 4. Authentication, Security & Session Management

### 4.1. Double-Layer Protection Paradigm
The system enforces security at two distinct layers:
1. **Visitor Session Gate (Institutional Privacy Layer):**
   - Every visitor hitting the domain must submit the institutional session password (`vppcoe2026`).
   - Handled via `frontend/app/api/verify-visitor-password/route.ts` which sets a strict HTTP-only session cookie `visitorSessionPasswordVerified=true` (omits `maxAge` and `expires` so it automatically invalidates when the browser session terminates).
   - Enforced by Next.js Edge Middleware `frontend/middleware.ts`.
2. **User Identity & Role-Based Access Control (RBAC):**
   - Managed via Firebase Authentication tokens.
   - Upon login, client receives Firebase ID token (JWT) and writes it into the `firebaseToken` cookie, with user role stored in `userRole`.
   - Node.js backend verifies the token via `firebase-admin.auth().verifyIdToken(token)` inside `backend/src/middleware/auth.middleware.js`.
   - Legacy Schema Resilience: The database field is named `clerkUserId` for schema backwards compatibility, but stores the unique `firebaseUID`.

```mermaid
sequenceDiagram
    autonumber
    actor User as Browser / Client
    participant MW as Next.js Edge Middleware
    participant Gate as Visitor Gate (/visitor-password)
    participant Auth as Firebase Auth
    participant API as Express API Gateway
    participant DB as MongoDB Atlas

    User->>MW: GET /student/dashboard
    alt Visitor cookie missing?
        MW-->>User: Redirect to /visitor-password
        User->>Gate: POST { password: "vppcoe2026" }
        Gate-->>User: Set-Cookie: visitorSessionPasswordVerified=true
        User->>MW: GET /student/dashboard (Cookie present)
    end
    alt Firebase token missing?
        MW-->>User: Redirect to /sign-in
        User->>Auth: Authenticate (Email / Google)
        Auth-->>User: Returns Firebase ID Token
        User->>User: Set Cookie: firebaseToken & userRole
    end
    MW-->>User: Next() -> Render Page
    User->>API: GET /api/predict (Authorization: Bearer <Token>)
    API->>Auth: firebaseAdmin.verifyIdToken(Token)
    Auth-->>API: Validated UID & Claims
    API->>DB: Query Predictions WHERE clerkUserId == UID
    DB-->>API: Return Records
    API-->>User: Return 200 OK JSON
```

### 4.2. Role Hierarchy & Access Rules
- **Student:** Can access `/student/*`. Restricted from `/mentor`, `/tpo`, `/admin`.
- **Mentor:** Can access `/mentor/*`. Can view only assigned students.
- **TPO:** Can access `/tpo/*`. Can view college-wide batch analytics, upload drive results, manage company cutoff criteria.
- **Admin:** Can access `/admin/*`. Can manage user accounts, assign mentors, view system-wide BI reports.

---

## 5. Database Architecture & MongoDB Schemas

All schemas are housed in `backend/src/models/`.

### 5.1. `User` Schema (`User.js`)
Serves as the single source of truth for accounts across all 4 roles.
```javascript
{
  clerkUserId: { type: String, required: true, unique: true }, // Stores Firebase UID
  role: { type: String, enum: ["student", "tpo", "mentor", "admin"], required: true },
  profileCompleted: { type: Boolean, default: false },
  displayName: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  createdBy: { type: String }, // Admin UID who provisioned account
  
  // Mentor-specific
  mentorName: { type: String },
  
  // Student Demographic & Academic Baseline
  age: { type: Number },
  gender: { type: String, enum: ["Male", "Female"] },
  stream: { type: String }, // CS, IT, MECHATRONICS, AIML, ECS
  hostel: { type: Boolean },
  isDiplomaStudent: { type: Boolean, default: false },
  sscMarks: { type: Number },
  hscMarks: { type: Number },
  diplomaMarks: { type: Number },
  
  // Permanent Academic Performance (Immutable Source of Truth)
  cgpa: { type: Number, min: 0, max: 10 },
  attendance: { type: Number, min: 0, max: 100 },
  internships: { type: Number, min: 0, max: 10 },
  historyOfBacklogs: { type: Number, min: 0, max: 20 },
  collegeEmail: { type: String, match: /@pvppcoe\.ac\.in$/ },
  assignedMentor: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}
// Indexes: { role: 1 }, { status: 1 }, { role: 1, status: 1 }
```

### 5.2. `Prediction` Schema (`Prediction.js`)
Captures an immutable point-in-time snapshot of the student's inputs alongside the exact ML probabilities.
```javascript
{
  clerkUserId: { type: String, required: true, index: true },
  
  // Profile Snapshot (Frozen at moment of prediction)
  cgpa: Number,
  attendance: Number,
  internships: Number,
  historyOfBacklogs: Number,
  stream: String,
  gender: String,
  hostel: Boolean,

  // Assessment Scores
  aptitudeScore: Number,      // 0 - 30
  machineTestScore: Number,   // 0 - 10
  mockInterviewScore: Number, // 0 - 100

  // Prediction Metadata & ML Output
  predictionMode: { type: String, enum: ["full", "academic-only"], required: true },
  probability: { type: Number, required: true },          // Blended final score (0.0000 - 1.0000)
  academic_probability: { type: Number, required: true }, // Baseline academic sub-score
  mock_probability: { type: Number, default: null },       // Mock performance sub-score
  result: { type: String, enum: ["Placed", "Not Placed"], required: true },

  // Provenance & Linkages
  source: { type: String, enum: ["manual", "mock"], default: "manual", index: true },
  mockResultId: { type: mongoose.Schema.Types.ObjectId, ref: "MockResult", default: null },
  batchId: { type: mongoose.Schema.Types.ObjectId, ref: "MockResultBatch", default: null }
}
// Indexes: { clerkUserId: 1, source: 1, createdAt: -1 }, { clerkUserId: 1, createdAt: -1 }
```

### 5.3. `Company` Schema (`Company.js`)
Configures campus recruitment drives and criteria for matching.
```javascript
{
  name: { type: String, required: true, trim: true },
  visitDate: { type: Date, required: true },
  salary: { type: Number, default: null }, // CTC in LPA
  description: { type: String },
  website: { type: String },
  contactEmail: { type: String },
  eligibilityCriteria: {
    cgpaMin: { type: Number, default: 0 },
    cgpaMax: { type: Number, default: 10 },
    sscMin: { type: Number, default: null },
    hscMin: { type: Number, default: null },
    streams: [{ type: String, enum: ["CS", "IT", "MECHATRONICS", "AIML", "ECS"] }],
    attendanceMin: { type: Number, default: 0 },
    maxBacklogsAllowed: { type: Number, default: 0 },
    minInternships: { type: Number, default: 0 }
  },
  status: { type: String, enum: ["active", "closed", "archived"], default: "active" },
  createdBy: { type: String, required: true, index: true }
}
```

### 5.4. Additional Schemas
- **`MockResultBatch` & `MockResult`:** Stores metadata for mass-uploaded Excel drives. States include `matched`, `unmatched`, `needs_profile`, `completed`.
- **`MentorStudent`:** Manages 1-to-many mentorship mappings with unique compound index `{ mentorId: 1, studentId: 1 }` and status lifecycle (`pending` $\to$ `active`).
- **`StudentOpportunity`:** Pre-calculated eligibility cache matching students with companies to eliminate runtime $O(N \times M)$ query bottlenecks.
- **`ResumeProfile`:** Stores extracted skills, parsed project counts, and ATS scores for student profiles.

---

## 6. Machine Learning Engine & Ensemble Pipeline

Housed in `machineLearning/`.

### 6.1. The Hybrid Ensemble Rationale
Single monolithic models fail in academic settings because:
1. Students may have excellent academic credentials (9.2 CGPA) but fail technical mock coding interviews.
2. Students with average academic credentials (6.8 CGPA) can excel in aptitude and system coding.

To resolve this, the system splits feature space into **two distinct models** and blends their posterior probabilities.

```mermaid
graph LR
    subgraph Academic Pipeline
        A1[Age, Gender, Stream, Hostel, SSC, HSC, CGPA, Attendance, Internships, Backlogs]
        A2[ColumnTransformer: OneHotEncoder + StandardScaler]
        A3[Logistic Regression with Balanced Weights]
        A4[P_academic]
        A1 --> A2 --> A3 --> A4
    end

    subgraph Mock Assessment Pipeline
        M1[Aptitude Marks 0-30, Machine Test Marks 0-10, Interview Marks 0-100]
        M2[StandardScaler]
        M3[Gradient Boosting Classifier 150 Estimators]
        M4[P_mock]
        M1 --> M2 --> M3 --> M4
    end

    subgraph Decision Layer
        A4 -->|Weight: 0.40| Blender((Weighted Ensemble))
        M4 -->|Weight: 0.60| Blender
        Blender --> FinalProb["Final Placement Probability = 0.4*P_acad + 0.6*P_mock"]
        FinalProb --> Threshold{"Prob >= 0.55?"}
        Threshold -->|True| Placed["PLACED"]
        Threshold -->|False| NotPlaced["NOT PLACED"]
    end
```

### 6.2. Mathematical Formulas & Feature Preprocessing

#### Academic Model:
$$\vec{X}_{\text{academic}} = [\text{Age}, \text{Gender}, \text{Stream}, \text{SSC\_Percentage}, \text{HSC\_Percentage}, \text{CGPA}, \text{Attendance}, \text{Internships}, \text{HistoryOfBacklogs}, \text{Hostel}]$$
- Categorical features (`Gender`, `Stream`) $\to$ `OneHotEncoder(handle_unknown="ignore")`.
- Numerical features $\to$ `StandardScaler()` (Z-score normalization: $z = \frac{x - \mu}{\sigma}$).
- Classifier: `LogisticRegression(max_iter=1000, class_weight="balanced")`.
- Optimization: 5-Fold Cross-Validation ROC-AUC score $\approx 0.88 - 0.91$.

#### Mock Assessment Model:
$$\vec{X}_{\text{mock}} = [\text{Aptitude Marks}, \text{Machine Test Marks}, \text{Interview Marks}]$$
- Missing values imputed using the median.
- Model: `GradientBoostingClassifier(n_estimators=150, learning_rate=0.1, max_depth=3, random_state=42)`.
- Mean ROC-AUC $\approx 0.92+$.

#### Blending Formulation:
$$P_{\text{final}} = (0.40 \times P_{\text{academic}}) + (0.60 \times P_{\text{mock}})$$

$$\text{Decision}(P_{\text{final}}) = \begin{cases} \text{"Placed"}, & P_{\text{final}} \ge 0.55 \\ \text{"Not Placed"}, & P_{\text{final}} < 0.55 \end{cases}$$

*(For students without mock test records, Academic-Only mode triggers with decision cutoff $P_{\text{academic}} \ge 0.65$.)*

---

## 7. ATS Resume Parsing & Scoring Engine

Housed in `machineLearning/resume_parser.py` and `machineLearning/ats_score.py`.

### 7.1. Extraction Mechanics
1. **File Ingestion:** Accepts `.pdf` (parsed using `pdfplumber` character boundary maps) and `.docx` (parsed using `python-docx` paragraph trees).
2. **Regex-Based NLP Extraction:**
   - **Skills:** Matches against a curated token catalog of 100+ technical keywords across categories:
     - Languages: Python, Java, C++, TypeScript, Go, Rust, etc.
     - Databases: PostgreSQL, MongoDB, Redis, Cassandra, MySQL.
     - Frameworks: React, Next.js, Django, FastAPI, Spring Boot, Express.
     - Cloud & DevOps: AWS, Docker, Kubernetes, CI/CD, Terraform.
     - AI/Data: PyTorch, TensorFlow, Pandas, DSA, Scikit-learn.
   - **Contact Details:** Email regex `[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+`, phone regex with standard Indian prefixes `(?:\+91|0)?[6-9]\d{9}`.
   - **Academics & CGPA:** Heuristic parsing of CGPA (`(?:cgpa|gpa)[\s:]*([0-9]+\.?[0-9]*)`), SSC/HSC percentages.

### 7.2. Algorithmic ATS Scoring Formula
The raw ATS score evaluates four pillars out of 100 points:

$$\text{ATS Score} = \min(S_{\text{skills}} + S_{\text{projects}} + S_{\text{internships}} + S_{\text{academics}}, 100)$$

Where:
- **Skills Score ($S_{\text{skills}}$):** $\min(\text{Count}(\text{Skills}) \times 3, 30)$ *(Max 30 pts)*
- **Projects Score ($S_{\text{projects}}$):** $\min(\text{Count}(\text{Projects}) \times 4, 20)$ *(Max 20 pts)*
- **Internships Score ($S_{\text{internships}}$):** $\min(\text{Count}(\text{Internships}) \times 10, 20)$ *(Max 20 pts)*
- **Academic Presence ($S_{\text{academics}}$):**
  - $+10\text{ pts}$ if CGPA present
  - $+10\text{ pts}$ if SSC percentage present
  - $+10\text{ pts}$ if HSC/Diploma percentage present *(Max 30 pts)*

---

## 8. Multi-Tier AI Orchestrator (Gemini + Cloudflare)

Implemented in `backend/src/services/aiOrchestrator.js`.

### 8.1. Problem Statement: Free-Tier LLM Bottlenecks
Google Gemini's free tier has strict rate limits:
- 15 Requests Per Minute (RPM)
- 20 Requests Per Day on certain models (e.g. `gemini-2.5-flash-lite`)
- Frequent `HTTP 429 Too Many Requests` when whole classes predict simultaneously.

### 8.2. Orchestrator Solution & Failover Circuit
The AI Orchestrator abstracts Gemini and Cloudflare into a unified resilient interface:
1. **Primary Provider:** Google Gemini API (`gemini-2.5-flash-lite` / `gemini-1.5-flash`).
2. **Secondary Fallback Provider:** Cloudflare Workers AI (`@cf/meta/llama-3-8b-instruct`), which provides 10,000 free requests per day.
3. **Regex Rate-Limit Extraction:** Automatically reads `"Please retry in 18.4s"` from error bodies and sets an internal cooldown timer.
4. **Sliding Window Request Throttler:** Enforces minimum 500ms intervals between calls to avoid bursting.
5. **In-Memory TTL Caching (`RESOURCE_CACHE`):** Caches generated preparation resources for companies for 1 hour (`TTL = 3,600,000 ms`).
6. **URL & Domain Sanitizer:** Cleanses suggested preparation links, ensuring URLs belong to safe whitelist platforms (LeetCode, GeeksForGeeks, HackerRank, GitHub, MDN).

```mermaid
flowchart TD
    Req[Incoming AI Request] --> CacheCheck{Found in In-Memory Cache?}
    CacheCheck -->|Yes & Valid TTL| RetCache[Return Cached Response]
    CacheCheck -->|No| Throttle[Request Throttler: Min 500ms Delay]
    Throttle --> CheckRL{Gemini in Rate-Limit Cooldown?}
    CheckRL -->|Cooldown Active| CFCall[Invoke Cloudflare Workers AI Llama-3-8B]
    CheckRL -->|Available| GemCall[Invoke Google Gemini API]
    GemCall -->|Success 200| ResSanitize[Sanitize & Parse Structured JSON]
    GemCall -->|Error 429 / Quota| ExtractRetry[Extract Wait Seconds & Set Cooldown]
    ExtractRetry --> CFCall
    CFCall -->|Success 200| ResSanitize
    CFCall -->|Failure| FallbackErr[Return Graceful Degradation Error]
    ResSanitize --> SaveCache[Save to TTL Cache]
    SaveCache --> Out[Deliver Response to Client with Model Badge]
```

---

## 9. Role-Based Feature Specifications

### Visitor Role
- Intercepted by `visitor-password/page.tsx`.
- Must enter institutional password (`vppcoe2026`).
- Once verified, the entire site opens up with normal authentication. Prevents public scrapers or unauthorized indexing.

### Student Role
1. **Smart Placement Predictor:**
   - Fetches validated profile data directly from MongoDB (CGPA, attendance, internships, backlogs cannot be altered in request body).
   - Inputs assessment marks: Aptitude (0-30), Machine Test (0-10), Mock Interview (0-100).
   - Receives probability breakdown (Academic sub-score vs Mock sub-score).
2. **Diagnostic Result Screen (`ResultClient.tsx`):**
   - Circular probability gauge and risk category badge.
   - **AI Diagnostic Report:** Generates placement verdict, key contributing factors, single biggest risk, and actionable 30-day quick wins.
   - **Interactive AI Counselor Chat:** Multi-turn conversational counselor explaining how to overcome weaknesses.
   - **Curated Video Recommendations:** Automatically maps student's weakest scores to filtered YouTube playlists (Beginner, Intermediate, Advanced).
   - **PDF Placement Dossier:** Single-click client-side download generating a multi-page resume readiness summary with graphs.
3. **Resume ATS Analyzer (`ats/page.tsx`):**
   - Uploads `.pdf` / `.docx`.
   - Displays 0-100 score bar, section-by-section breakdown (Skills, Experience, Projects, Education), keyword gap audit, and high-priority recommendations.
4. **Eligible Opportunities Board:**
   - Real-time matching against active TPO companies.
   - Displays CTC, visit date, criteria status (Eligible vs Ineligible with reason tags).

### Mentor Role
1. **Assigned Students Roster:**
   - View only assigned mentees via `MentorStudent` relation.
   - Triage mentees into High Risk ($< 40\%$), Medium Risk ($40\% - 65\%$), and Ready ($> 65\%$).
2. **Detailed Mentee Drilldown (`students/[id]/page.tsx`):**
   - Full timeline of student's prediction attempts over time.
   - Access to student's parsed resume and test scores.
   - Direct feedback logging: Mentors append persistent guidance notes stored in MongoDB.

### TPO (Training & Placement Officer) Role
1. **Central Placement Command Dashboard:**
   - College-wide placement conversion metric ($P \ge 55\%$).
   - Real-time departmental metrics and readiness ratios.
2. **Bulk Mock Results Processor (`mock-results/page.tsx`):**
   - Drag-and-drop CSV/Excel drive results.
   - Validates scores, performs automatic matching against registered students via College ID or College Email.
   - Automatically executes ML predictions for matched students and creates notifications.
3. **Recruitment Drive Management (`companies/page.tsx`):**
   - Add/edit company drives with granular criteria (minimum CGPA, allowed streams, maximum backlogs, minimum attendance).
   - **AI Company Prep Kit:** One-click generation of interview prep resources, DSA topics, and mock questions tailored to the company.
4. **Departmental Deep-Dive (`stream-details/page.tsx`):**
   - Detailed analytics for Computer, IT, AI-ML, Mechatronics, ECS.

### System Administrator Role
1. **User Account Governance (`admin/users/page.tsx`):**
   - Create and provision Mentor, TPO, or Student accounts.
   - Enforces administrative authorization codes (`ADMIN_SECRET_CODE`, `TPO_SECRET_CODE`, `MENTOR_SECRET_CODE`).
   - Activate or deactivate student/mentor logins.
2. **Mentorship Allocation Engine (`admin/mentors/page.tsx`):**
   - Map students to faculty mentors.
   - Balance mentee loads across faculty.

---

## 10. Business Intelligence (BI) & Departmental Analytics

Implemented via high-performance MongoDB Aggregation Pipelines in `backend/src/controllers/bi.controller.js`.

### Pipeline Highlights:
- **Stream-Wise Placement:** `$lookup` with `users` collection, `$unwind`, and `$group` by branch to calculate percentage placed.
- **Attendance vs. Placement Impact:** Groups attendance into bins ($<60\%$, $60-75\%$, $75-85\%$, $>85\%$) and computes conditional placement probability.
- **Backlog Penalties:** Correlates backlogs ($0, 1, 2, 3+$) with placement drop-off curves.
- **Probability Distribution:** Histogram buckets (e.g., $0-20\%$, $20-40\%$, $40-60\%$, $60-80\%$, $80-100\%$) for batch readiness.

---

## 11. Complete REST API Reference

### Auth & Profile (`/api`)
- `POST /api/auth/create-user` - Creates user record linked to Firebase UID.
- `GET /api/profile` - Fetches authenticated user's full profile and role.
- `PUT /api/profile` - Updates academic baseline (CGPA, attendance, backlogs).
- `POST /api/profile/mentor/verify` - Verifies mentor access code.

### Predictions & AI (`/api/predict` & `/api/ai`)
- `POST /api/predict` - Executes hybrid ML placement prediction.
- `GET /api/predict` - Retrieves prediction history for the authenticated student.
- `GET /api/predict/latest` - Returns latest prediction record.
- `POST /api/predict/ai/analyze` - Generates AI root-cause diagnostic critique.
- `POST /api/predict/ai/chat` - Multi-turn conversational placement counselor.

### Resume & ATS (`/api/resume`)
- `POST /api/resume/upload` - Uploads resume for ML parsing & ATS scoring.
- `POST /api/resume/ai-upload` - Uploads resume for Gemini + Cloudflare AI evaluation.
- `GET /api/resume/me` - Retrieves existing parsed resume profile.

### Company & Drives (`/api/companies`)
- `GET /api/companies` - Lists all drives.
- `POST /api/companies` - (TPO only) Creates new company drive.
- `GET /api/companies/eligible` - Fetches eligible companies for logged-in student.
- `GET /api/companies/:id/resources` - Returns AI-generated preparation kit.

### Mock Drives & Bulk Upload (`/api/mock-results`)
- `POST /api/mock-results/upload` - (TPO only) Processes bulk CSV/Excel mock drive.
- `GET /api/mock-results/latest` - Retrieves recent batch results.

### Mentorship (`/api/mentor`)
- `GET /api/mentor/my-students` - Lists all assigned students for logged-in mentor.
- `GET /api/mentor/student/:id` - Detailed student drilldown with prediction timeline.
- `POST /api/mentor/feedback` - Appends mentor guidance notes.

### Administration (`/api/admin`)
- `GET /api/admin/users` - Paginated user management table.
- `POST /api/admin/users` - Provisions user account.
- `PATCH /api/admin/users/:id/status` - Toggles active/inactive state.
- `POST /api/admin/assign-mentor` - Maps student to mentor.

---

## 12. Environment Configuration & Deployment Topology

### Backend Configuration (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/smart-student-predictor
FIREBASE_ADMIN_KEY_PATH=./student-placement-vppcoe-firebase-adminsdk.json
ML_SERVICE_URL=http://localhost:8000
GEMINI_API_KEY=AIzaSy...
CLOUDFLARE_ACCOUNT_ID=a86c7d37b2e...
CLOUDFLARE_API_TOKEN=DzWH06...
TPO_SECRET_CODE=TPO@COLLEGE2026
MENTOR_SECRET_CODE=MENTOR@VPPCOE2026
ADMIN_SECRET_CODE=ADMIN@VPPCOE2026
```

### Frontend Configuration (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
SESSION_PASSWORD=vppcoe2026
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=student-placement-vppcoe.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=student-placement-vppcoe
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=student-placement-vppcoe.firebasestorage.app
```
