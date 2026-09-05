# 📋 Interview Prep - 20 Minutes
## Full Stack Developer Intern - Smart Student Predictor

---

## 🎯 PROJECT OVERVIEW (2 min)

**What is it?**
A full-stack web application that predicts student placement probability using:
- Student academic data (CGPA, attendance, backlogs, test scores)
- AI-powered analysis of predictions
- Resume upload & ATS scoring
- Role-based dashboards (Student, Mentor, Admin, TPO)

**Key Features:**
- ML prediction model (% placement probability)
- AI analysis explaining why (Gemini AI with Cloudflare fallback)
- Resume parsing & intelligent feedback
- Prediction history with charts
- Role-specific workflows
- Notifications & recommendations

**Who uses it?**
- Students: Get predictions, upload resume, view recommendations
- Mentors: Monitor assigned students, provide feedback
- Admin: Create users, manage accounts
- TPO: View analytics, upload mock results

---

## 🛠️ TECH STACK (1 min)

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js, React 19, TypeScript, Tailwind CSS, Recharts |
| **Backend** | Node.js, Express.js, Firebase Admin SDK |
| **Database** | MongoDB (Mongoose), Firebase Firestore |
| **Authentication** | Firebase Auth (JWT + HTTP-only cookies) |
| **ML** | FastAPI (Python), scikit-learn |
| **AI** | Google Gemini + Cloudflare Workers AI (fallback) |
| **Storage** | Firebase Cloud Storage |

---

## 🏗️ ARCHITECTURE (1 min)

```
Browser (Next.js)
    ↓ REST API
Backend (Express)
    ├→ MongoDB (predictions, users, results)
    ├→ Firebase (auth, storage)
    ├→ ML API (FastAPI) → probability
    └→ AI Services → explanation
```

**Key Flows:**
1. **Authentication:** Login → Firebase token → HTTP-only cookie → Every request verified
2. **Prediction:** Form → Backend → ML model → AI explanation → Save to DB → Display chart
3. **RBAC:** Token + role cookie → Middleware checks → Allows/denies access

---

## ❓ LIKELY INTERVIEW QUESTIONS & ANSWERS

### FRONTEND (React, TypeScript, Next.js)

**Q1: What's the role of middleware.ts in the frontend?**
A: Protects routes by checking:
- Does user have authentication token? If not → redirect to sign-in
- Does user's role match the route? If not → redirect to unauthorized
- Example: Only students can access /student routes

**Q2: How is authentication handled?**
A: Firebase generates JWT token → stored in HTTP-only cookie (secure from XSS) → sent automatically with requests → backend verifies token on each request → middleware checks role for RBAC

**Q3: Why use Redux instead of useState for this project?**
A: Predictions, user profile, and role need to be shared across multiple components. Redux centralizes state, avoids prop drilling, and makes debugging easier.

**Q4: How would you display a prediction history chart?**
A: Use Recharts library, fetch prediction history from API, store in Redux, render LineChart component with dates on X-axis, probability on Y-axis, add tooltips for details.

**Q5: How would you handle a file upload (resume)?**
A: Create form with file input, validate file type/size on frontend, use axios to POST to /api/resume/upload with FormData, show loading state, display results or error message.

### BACKEND (Express, Node.js, APIs)

**Q6: What's a middleware? Give examples from this project.**
A: Middleware are functions that process requests before reaching route handlers.
- Examples: `express.json()` (parse JSON), `verifyFirebaseToken` (check auth), `cors()` (allow cross-origin)
- Format: `app.use(middleware)` or `router.post('/path', middleware, handler)`

**Q7: Design a REST endpoint for creating predictions.**
A: 
```
POST /api/predict/create
Headers: Authorization: Bearer {token}
Body: { cgpa: 7.5, attendance: 90, backlogs: 0, aptitudeScore: 85 }
Response: { success: true, prediction: { id: 123, probability: 76.5, verdict: "Likely" } }
```

**Q8: How does the AI Orchestrator work?**
A: 
1. Try Gemini AI first (smarter, faster)
2. If rate-limited (free tier: 15 req/min), use Cloudflare Workers AI (10k/day)
3. If both fail, return cached result or error message
4. Purpose: Ensure service reliability even if primary service fails

**Q9: Explain error handling in a prediction endpoint.**
A: 
- Validate input (CGPA between 0-10, etc.)
- Check if user is student
- Call ML model, catch errors, fallback to AI
- Call AI, catch errors, use fallback
- Store in database with error handling
- Return meaningful error messages to frontend

**Q10: What's the purpose of HTTP-only cookies over localStorage?**
A: 
- HTTP-only: JavaScript can't access it (prevents XSS attacks)
- Still sent automatically with every request
- Server-side only: More secure than localStorage
- Secure flag: Only sent over HTTPS

### DATABASE (MongoDB, Mongoose)

**Q11: Design a User schema for this project.**
A:
```javascript
const userSchema = new Schema({
  clerkUserId: { type: String, required: true, unique: true, index: true },
  role: { type: String, enum: ['student', 'mentor', 'admin', 'tpo'], required: true },
  email: { type: String, unique: true, sparse: true },
  cgpa: { type: Number, min: 0, max: 10 },
  attendance: { type: Number, min: 0, max: 100 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});
```

**Q12: Design a Prediction schema.**
A:
```javascript
const predictionSchema = new Schema({
  studentId: { type: ObjectId, ref: 'User', required: true, index: true },
  probability: { type: Number, min: 0, max: 100 },
  factors: [String],
  analysis: { verdict: String, explanation: String },
  createdAt: { type: Date, default: Date.now, index: true }
});
```

**Q13: Write a query to find all students with CGPA > 7.5 placed in last month.**
A:
```javascript
db.predictions.aggregate([
  { $match: { createdAt: { $gte: new Date(Date.now() - 30*24*60*60*1000) } } },
  { $lookup: { from: 'users', localField: 'studentId', foreignField: '_id', as: 'student' } },
  { $unwind: '$student' },
  { $match: { 'student.cgpa': { $gt: 7.5 }, probability: { $gte: 70 } } },
  { $sort: { createdAt: -1 } }
])
```

**Q14: Why use indexes? How do you create them?**
A: Indexes speed up queries. Create with `schema.index({ field: 1 })`. Example: `studentId` and `createdAt` should be indexed since we query by them frequently. Trade-off: faster reads, slower writes.

**Q15: What's population in Mongoose?**
A: Automatically fetches referenced documents. Example:
```javascript
User.findById(id).populate('predictions') // Fetches all predictions for user
```
Much better than manually fetching each prediction (N+1 problem).

### FULL STACK & SYSTEM DESIGN

**Q16: Walk me through the prediction flow end-to-end.**
A:
1. Student fills form (CGPA, attendance, backlogs, scores)
2. Frontend validates and sends POST /api/predict/create
3. Backend validates, checks user role
4. Calls ML API → gets probability (e.g., 76.5%)
5. Calls AI (Gemini) to explain → gets verdict, factors, recommendations
6. Saves prediction to MongoDB
7. Returns response to frontend
8. Frontend displays: chart, explanation, recommendations, chat

**Q17: How would you scale this for 10K users?**
A:
- Load balancing: Multiple backend instances
- Database: Connection pooling, indexes on studentId/createdAt
- Caching: Redis for frequently accessed predictions
- Async: Queue system for long-running AI calls
- Read replicas: Scale read-heavy queries
- Monitor: Track performance, optimize slow queries

**Q18: Explain RBAC (Role-Based Access Control) implementation.**
A:
1. User logs in → Firebase returns JWT with user ID
2. Backend creates session with user's role
3. Middleware checks: `if (role !== 'student') return 403`
4. Route handler validates role before processing
5. Database queries filtered by user ID (student can only see own data)
6. Frontend middleware checks role before rendering page

**Q19: What happens if the ML model is slow or fails?**
A:
- Add timeout: Return error if > 5 seconds
- Retry logic: Try again with exponential backoff
- Fallback: Use simpler model or return cached prediction
- Queue: Process async in background, show pending status
- Cache: Store results to reuse for identical inputs

**Q20: How do you handle duplicate predictions?**
A:
- Add unique index: `schema.index({ studentId: 1, createdAt: 1 })`
- Check before insert: `Prediction.findOne({ studentId, createdDate: today })`
- Handle duplicate error gracefully
- Migration script to clean up existing duplicates

### COMMON FOLLOW-UPS

**Q21: Why both Firebase AND MongoDB?**
A: Firebase: Auth (fast, managed), file storage. MongoDB: Structured data queries, relationships, aggregations.

**Q22: What's a transaction? Why important?**
A: Ensures multiple operations succeed together or all fail. Example: Create prediction + update user progress = atomic operation (both or nothing).

**Q23: How would you debug a slow API endpoint?**
A: 
- Add timing logs
- Check database queries (use `explain()`)
- Monitor network calls
- Check if ML/AI service is slow
- Look for N+1 queries
- Add indexes

**Q24: Explain JWT tokens.**
A: 
- Encoded user data (payload)
- Signed with secret (can verify authenticity)
- Stateless (no server storage needed)
- Client sends with every request
- Server verifies signature and expiration

**Q25: How would you implement notifications for predictions?**
A:
- Database: Store notifications (userId, message, read status)
- API: /api/notifications endpoint to fetch
- Frontend: Redux store, show toast/banner
- Real-time: WebSocket or polling for live updates
- Email/SMS: Optional for important updates

---

## 📚 WHAT TO STUDY (2 min)

**MUST KNOW:**
- [ ] Authentication flow (6 steps)
- [ ] Prediction flow (8 steps)
- [ ] How RBAC works
- [ ] REST API design (HTTP methods, status codes)
- [ ] One MongoDB query (find, aggregate)
- [ ] One schema design

**GOOD TO KNOW:**
- [ ] System architecture (4-5 components)
- [ ] Scaling strategies
- [ ] Error handling approaches
- [ ] Why Firebase + MongoDB

**NICE TO KNOW:**
- [ ] Specific code patterns
- [ ] Performance optimization
- [ ] Testing strategies

---

## 🎤 INTERVIEW TIPS (1 min)

✅ **DO:**
- Explain your thinking process
- Give specific examples from the project
- Ask clarifying questions
- Mention trade-offs
- Show enthusiasm for learning

❌ **DON'T:**
- Memorize answers word-for-word
- Stay silent for too long
- Claim to know something you don't
- Criticize existing code
- Rush through answers

---

## 🚀 QUICK WINS TO MENTION

1. "The project uses MongoDB for flexibility and Firebase for auth"
2. "AI Orchestrator ensures reliability with primary + fallback"
3. "HTTP-only cookies prevent XSS attacks"
4. "Middleware checks authentication before route execution"
5. "Prediction involves ML model + AI explanation"
6. "Role-based access control protects data per user"
7. "Database indexes speed up queries on studentId, createdAt"

---

## ⏱️ TIMING

- Read this document: **15-18 minutes**
- Prepare 2-3 questions to ask: **2-3 minutes**
- **Total: 20 minutes** ✅

---

**Good luck! You've got this! 🎓**
