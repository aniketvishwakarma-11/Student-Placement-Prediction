# 🎯 Full Stack Developer Intern - Interview Questions
## Based on Smart Student Predictor Project

---

## 📌 Quick Project Context
Your project is a **Student Placement Prediction System** that:
- Predicts placement probability using ML models
- Provides AI-powered analysis with fallback mechanisms
- Manages role-based dashboards (Student, Mentor, Admin, TPO)
- Handles resume uploads and ATS scoring
- Tracks prediction history with visualizations
- Integrates Firebase Auth, Gemini AI, and Cloudflare Workers

---

# 🎨 FRONTEND QUESTIONS (React + TypeScript + Next.js)

## Beginner Level

### 1. **React Fundamentals**
- **Q: Explain the difference between functional and class components. Which ones are used in this project?**
  - Expected answer: Functional components with React Hooks are used (React 19.2.3). Mention useState, useEffect, useContext for state management.

- **Q: What are React Hooks? Give examples of hooks used in a Next.js dashboard.**
  - Expected answer: useState (state), useEffect (side effects), useContext (auth context), useRef, useCallback, etc.

- **Q: How would you fetch data from an API in a React component? Explain the potential issues.**
  - Expected answer: Use useEffect + fetch/axios. Discuss cleanup functions, dependencies array, race conditions, loading states.

### 2. **State Management**
- **Q: Your project uses Redux (@reduxjs/toolkit). Why is state management important in a multi-role dashboard system?**
  - Expected answer: Centralized state for user auth, role, student data, predictions. Avoids prop drilling. Easy to share state across components.

- **Q: What's the difference between local state (useState) and global state (Redux)? When would you use each?**
  - Expected answer: Local for UI toggles, forms. Global for auth, user profile, prediction data that multiple components need.

### 3. **TypeScript Basics**
- **Q: Why use TypeScript instead of JavaScript? How does it improve the codebase?**
  - Expected answer: Type safety, catch errors at compile time, better IDE support, self-documenting code, refactoring confidence.

- **Q: Write a simple TypeScript interface for a Student's academic profile.**
  - Expected code:
  ```typescript
  interface StudentProfile {
    studentId: string;
    name: string;
    cgpa: number;
    attendance: number;
    backlogs: number;
    sscMarks: number;
    hscMarks: number;
  }
  ```

## Intermediate Level

### 4. **Next.js Architecture**
- **Q: What's the difference between Next.js App Router and Pages Router? Which version does this project use?**
  - Expected answer: App Router (newer, in the workspace - look at `/app` folder structure). App Router uses file-based routing with layout support, server/client components.

- **Q: Explain how the middleware.ts file works in this project. What's its purpose?**
  - Expected answer: Protects routes based on authentication tokens and user roles. Redirects unauthenticated users to sign-in. Enforces role-based access control (RBAC).

- **Q: How would you implement protected routes in Next.js for role-based access?**
  - Expected answer: Use middleware to check cookies (firebaseToken, userRole). Redirect to /unauthorized if role doesn't match. Verify server-side in API routes.

### 5. **Form Handling & Validation**
- **Q: This project has resume uploads. How would you handle file validation on the frontend?**
  - Expected answer: Check file type (.pdf, .docx), file size, validate before upload, show error messages to users, use multipart/form-data.

- **Q: How would you build a form with multiple steps (like student profile setup)?**
  - Expected answer: State management for form data, conditional rendering of form sections, validation per step, progress indicator, localStorage for draft saving.

### 6. **Performance & Optimization**
- **Q: The frontend loads charts (Recharts). How would you optimize rendering large datasets?**
  - Expected answer: Lazy loading, memoization (React.memo), pagination, limit data points, use key prop correctly, code splitting.

- **Q: What's the impact of large file uploads on UX? How would you improve it?**
  - Expected answer: Show progress bar, chunk uploads, disable button during upload, handle errors gracefully, provide feedback.

### 7. **Authentication Flow**
- **Q: Explain the Firebase authentication flow in this project. Why use HTTP-only cookies?**
  - Expected answer: User logs in → Firebase generates ID token → Store in HTTP-only cookie (secure from XSS) → Send with every request → Backend verifies token → Route to appropriate dashboard.

- **Q: What's the difference between JWT tokens and session cookies?**
  - Expected answer: JWT is stateless (token contains data), cookies need server storage. This project uses JWT via HTTP-only cookie for best of both.

## Advanced Level

### 8. **Complex State Management**
- **Q: How would you handle offline-first functionality in a placement prediction app?**
  - Expected answer: Cache predictions locally, use service workers, sync when online, handle merge conflicts, show sync status to user.

- **Q: Design a state management solution for handling multi-step prediction form with API calls and errors.**
  - Expected answer: Separate concerns - UI state (form visibility), form data, API state (loading, error, success), prediction results. Use Redux actions for each.

### 9. **Component Architecture**
- **Q: Design a reusable chart component that works for different prediction trends.**
  - Expected answer: Accept props for data, xAxis, yAxis, title, custom tooltip. Make it configurable and testable.

- **Q: How would you structure the folder hierarchy for better maintainability?**
  - Expected answer: By feature (student, admin, mentor, tpo), or by type (components, hooks, context, services). Show separation of concerns.

### 10. **Real-time Features**
- **Q: How would you implement real-time notifications for placement updates?**
  - Expected answer: WebSockets, Firebase Realtime DB, or polling. Use Redux to manage notification state. Show toast/banner to users.

---

# 🖥️ BACKEND QUESTIONS (Node.js + Express + APIs)

## Beginner Level

### 1. **Express Basics**
- **Q: What is middleware in Express.js? Give examples from this project.**
  - Expected answer: Functions that intercept requests. Examples: cors(), express.json(), verifyFirebaseToken (from app.js).

- **Q: Explain the request-response cycle in Express.**
  - Expected answer: Client sends request → Middleware processes → Route handler executes → Response sent. Can have multiple middleware in chain.

- **Q: What's the difference between app.get(), app.post(), app.put(), and app.delete()?**
  - Expected answer: HTTP methods for CRUD operations. GET (read), POST (create), PUT (update), DELETE (delete).

### 2. **Routing & Controllers**
- **Q: Why separate routes from controllers? Show an example from this project.**
  - Expected answer: Separation of concerns. Routes define endpoints, controllers contain business logic. Makes code modular, testable, and maintainable.
  - Example: `/api/auth` route → `authRoutes` → `auth.controller.js`

- **Q: How would you structure REST API endpoints for student predictions?**
  - Expected answer:
  ```
  POST   /api/predict/create
  GET    /api/predict/:studentId
  GET    /api/predict/history/:studentId
  PUT    /api/predict/:predictionId
  DELETE /api/predict/:predictionId
  ```

### 3. **Request/Response Handling**
- **Q: This project has file uploads (resumes). How do you handle multipart/form-data?**
  - Expected answer: Use Multer middleware (dependency: "multer": "^2.1.1"). Configure storage, file size limits, file filters.

- **Q: How would you handle errors in Express? Show a global error handler.**
  - Expected code:
  ```javascript
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal Server Error'
    });
  });
  ```

## Intermediate Level

### 4. **Authentication & Security**
- **Q: Explain the Firebase token verification middleware. Why is it important?**
  - Expected answer: Verifies JWT tokens from Firebase, extracts user info, protects routes from unauthorized access. Middleware checks token before route handler executes.

- **Q: What's CORS? Why is it enabled in this project?**
  - Expected answer: Cross-Origin Resource Sharing. Frontend (different port) needs to call backend APIs. CORS headers allow cross-domain requests.

- **Q: How would you secure an API endpoint that handles sensitive student data?**
  - Expected answer: Authentication (verify token), authorization (check role), input validation, rate limiting, encryption, logging.

### 5. **Database Operations**
- **Q: This project uses MongoDB with Mongoose. What's the benefit of Mongoose over raw MongoDB driver?**
  - Expected answer: Schema validation, type checking, middleware hooks, population, query building, indexes. Models define structure.

- **Q: How would you create a Prediction model with relationships to User and Result?**
  - Expected code:
  ```javascript
  const predictionSchema = new Schema({
    studentId: { type: ObjectId, ref: 'User', required: true },
    probability: Number,
    factors: [String],
    createdAt: Date,
    mockResults: [{ type: ObjectId, ref: 'MockResult' }]
  });
  ```

- **Q: Explain N+1 query problem and how to solve it in MongoDB.**
  - Expected answer: Making many queries when one could suffice. Solution: Use Mongoose `.populate()` to fetch related documents in single query. Use `.lean()` for read-only queries.

### 6. **API Design**
- **Q: Design a resume upload and analysis endpoint. What data would you return?**
  - Expected answer:
  ```json
  {
    "statusCode": 200,
    "success": true,
    "data": {
      "resumeId": "xyz",
      "skills": ["React", "Node.js"],
      "projects": [...],
      "atsScore": 75,
      "analysis": {...},
      "recommendations": [...]
    }
  }
  ```

- **Q: How would you handle pagination for listing student predictions?**
  - Expected answer: Accept `page` and `limit` query params. Calculate `skip = (page - 1) * limit`. Return total count and has-next flag.

### 7. **Asynchronous Operations**
- **Q: Explain async/await in Node.js. How would you handle errors?**
  - Expected answer: async function returns Promise. await pauses until resolved. Try/catch for error handling. Always handle rejections.

- **Q: This project calls external AI APIs (Gemini, Cloudflare). How would you handle API timeouts?**
  - Expected answer: Set timeout on axios calls, implement retry logic, use exponential backoff, fallback to alternative service (as done in aiOrchestrator.js).

## Advanced Level

### 8. **AI Integration & Fallback Logic**
- **Q: Explain the AI Orchestrator pattern in this project. Why have a primary + fallback service?**
  - Expected answer: 
    - Primary: Gemini AI (free tier: 15 RPM, 20 req/day)
    - Fallback: Cloudflare Workers AI (10k requests/day)
    - Prevents service failure if one API is rate-limited or down. Automatic fallback improves reliability.

- **Q: How would you implement rate limiting and request throttling for external APIs?**
  - Expected answer: Track request count and reset time. Detect rate limit headers. Implement exponential backoff. Queue requests if needed. Cache results.

- **Q: Design a caching strategy for AI analysis results.**
  - Expected answer: Cache by company (resource-based cache). TTL of 1 hour. Invalidate on updates. Use Map or Redis for distributed systems.

### 9. **Scalability & Performance**
- **Q: This project uploads Excel files for batch operations. How would you optimize this for 1000+ records?**
  - Expected answer: Stream processing, batch inserts (bulk write), background jobs (Queue), pagination, compression, partial uploads.

- **Q: How would you handle concurrent requests for prediction from multiple students?**
  - Expected answer: Connection pooling (MongoDB), load balancing, queue system, horizontal scaling, database indexing, caching layer.

### 10. **Testing & Debugging**
- **Q: How would you test an API endpoint that calls external AI services?**
  - Expected answer: Mock external APIs using libraries like `nock` or `jest.mock()`. Test success and error paths. Test rate limiting.

- **Q: How would you debug a slow API endpoint?**
  - Expected answer: Add timing logs, check database queries (slow queries), monitor network calls, use APM tools, profile code, check memory usage.

---

# 🗄️ DATABASE QUESTIONS (MongoDB + Firebase)

## Beginner Level

### 1. **MongoDB Basics**
- **Q: What's the difference between MongoDB and SQL databases like PostgreSQL?**
  - Expected answer: MongoDB is NoSQL (documents), flexible schema. PostgreSQL is relational, fixed schema. MongoDB better for rapid development, PostgreSQL for complex queries.

- **Q: Explain collections and documents in MongoDB.**
  - Expected answer: Collections are like tables. Documents are like rows, but can have nested structures (JSON). No fixed schema.

- **Q: Write a simple MongoDB query to find all students with CGPA > 7.5**
  - Expected code: `db.users.find({ cgpa: { $gt: 7.5 } })`

### 2. **Mongoose Schema Design**
- **Q: Design a schema for Student predictions with embedded mock results.**
  - Expected code:
  ```javascript
  const predictionSchema = new Schema({
    studentId: ObjectId,
    createdAt: Date,
    predictedProbability: Number,
    mockResults: [{
      testName: String,
      score: Number,
      date: Date
    }]
  });
  ```

- **Q: When would you use embedded documents vs. references in MongoDB?**
  - Expected answer: Embed if small, accessed together often (sub-documents < 5). Reference if large or updated independently (prevents duplication).

### 3. **Firebase Basics**
- **Q: What's Firebase? What services does this project use?**
  - Expected answer: Backend-as-a-Service. Used for: Authentication (user login), Firestore (database), Cloud Storage (file uploads), Realtime DB.

- **Q: Explain Firebase Authentication and why HTTP-only cookies are used for storage.**
  - Expected answer: Firebase generates JWT tokens. HTTP-only cookies prevent JavaScript access (XSS protection). Token sent automatically with requests.

## Intermediate Level

### 4. **Query Optimization**
- **Q: This project queries user predictions frequently. How would you optimize queries?**
  - Expected answer: Add indexes on frequently queried fields (studentId, createdAt). Use lean() for read-only. Limit fields returned. Cache results.

- **Q: Write a MongoDB query to find students with placement predictions in last 7 days, sorted by probability.**
  - Expected code:
  ```javascript
  db.predictions.find({
    createdAt: { $gte: new Date(Date.now() - 7*24*60*60*1000) }
  }).sort({ probability: -1 })
  ```

- **Q: What are MongoDB indexes? How do you create them?**
  - Expected answer: Speed up queries by pre-sorting data. Create with `.index()`. Single field index, compound index. Trade-off: slower writes.

### 5. **Data Validation & Integrity**
- **Q: How does Mongoose schema validation work? Show an example.**
  - Expected code:
  ```javascript
  const userSchema = new Schema({
    email: { type: String, required: true, unique: true },
    cgpa: { type: Number, min: 0, max: 10 },
    role: { type: String, enum: ['student', 'mentor', 'admin'] }
  });
  ```

- **Q: What's data integrity? How would you prevent duplicate student records?**
  - Expected answer: Use unique indexes on email/studentId. Validate data before insert. Handle duplicate key errors in try/catch.

### 6. **Relationships & Migrations**
- **Q: How would you migrate user data from Firebase to MongoDB (as mentioned in scripts)?**
  - Expected answer: Read from Firebase, transform data, validate, insert into MongoDB, verify counts, handle errors, log migration report.

- **Q: Design a many-to-many relationship between Students and Companies for eligibility.**
  - Expected answer: Create join collection: `StudentCompanyEligibility` with studentId, companyId, isEligible fields. Or embed array of company IDs in student doc.

## Advanced Level

### 7. **Aggregation Pipeline**
- **Q: Write a MongoDB aggregation to get average CGPA by stream for placement stats.**
  - Expected code:
  ```javascript
  db.users.aggregate([
    { $match: { role: 'student' } },
    { $group: { _id: '$stream', avgCGPA: { $avg: '$cgpa' }, count: { $sum: 1 } } },
    { $sort: { avgCGPA: -1 } }
  ])
  ```

- **Q: How would you calculate placement rate (placed students / total students) using aggregation?**
  - Expected answer: Group by placement status, count, calculate percentage, project result.

### 8. **Scaling & Sharding**
- **Q: This project may grow to 5K+ users. How would you scale MongoDB?**
  - Expected answer: Add indexes, connection pooling, read replicas, sharding by studentId, archive old data, use MongoDB Atlas for managed service.

- **Q: What's horizontal vs. vertical scaling? When to use each?**
  - Expected answer: Vertical: bigger server (limited). Horizontal: multiple servers (better for databases). Sharding enables horizontal scaling.

### 9. **Backup & Recovery**
- **Q: How would you backup MongoDB data for this system?**
  - Expected answer: `mongodump` for backups, scheduled backups, MongoDB Atlas automated backups, test restore procedures.

- **Q: What if a student's prediction history gets corrupted? How would you recover?**
  - Expected answer: Query from backup, validate data integrity, use transactions for multi-document updates, log all changes.

### 10. **Firebase Specifics**
- **Q: What's the 16MB document limit in Firebase? How would you handle large resume data?**
  - Expected answer: Store large files in Cloud Storage, reference in Firestore. Use collection subcollections for related data.

- **Q: Explain Firestore collections vs. Realtime Database. Which is better for this project?**
  - Expected answer: Firestore is newer, better querying, document-oriented (JSON). Realtime DB is tree-structured. This project uses both for different needs.

---

# 🔗 FULL STACK & PROJECT-SPECIFIC QUESTIONS

## System Design Level

### 1. **End-to-End Architecture**
- **Q: Walk me through how a student gets a placement prediction in this system.**
  - Expected answer:
    1. Student fills profile form (CGPA, attendance, backlogs)
    2. Frontend sends data to `/api/predict/create`
    3. Backend validates and stores in MongoDB
    4. Calls ML API with data
    5. Receives probability and factors
    6. AI analyzes result with Gemini (fallback to Cloudflare)
    7. Stores prediction with explanation
    8. Frontend displays result with chart, recommendations, chat

- **Q: How does the resume upload and AI analysis work?**
  - Expected answer:
    1. Frontend sends resume (file upload) to `/api/resume/upload`
    2. Backend parses PDF/DOCX with pdfplumber or python-docx
    3. Calls Affinda Resume Parser API
    4. Sends to Gemini AI for detailed analysis
    5. Extracts skills, projects, education, ATS score
    6. Returns structured data to frontend
    7. Stores in ResumeProfile collection

### 2. **Role-Based Access Control (RBAC)**
- **Q: Design the role-based access system. What can each role do?**
  - Expected answer:
    - **Student**: View own predictions, upload resume, chat about results, see recommendations
    - **Mentor**: View assigned students, add feedback, monitor progress
    - **Admin**: Create users, assign mentors, deactivate accounts
    - **TPO**: Upload mock results bulk, view analytics, manage companies

- **Q: How would you implement permissions checking in the backend?**
  - Expected code:
  ```javascript
  const checkRole = (allowedRoles) => (req, res, next) => {
    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
  ```

### 3. **Data Flow Between Services**
- **Q: Explain how the frontend (Next.js) communicates with backend (Express) and ML (FastAPI).**
  - Expected answer:
    - Frontend → Backend via REST API (/api/*)
    - Backend → ML via Python subprocess or HTTP call to FastAPI
    - Backend → Firebase for auth, storage, notifications
    - Backend → AI services (Gemini, Cloudflare) for analysis

### 4. **Error Handling & Resilience**
- **Q: What happens if the ML API is down? How does the system handle it?**
  - Expected answer: AI Orchestrator detects error, falls back to Cloudflare. If both fail, return cached result or error message. Implement retry logic with exponential backoff.

- **Q: Design a user-friendly error message flow for file upload failures.**
  - Expected answer: Validate file size/type on frontend (instant feedback). Try upload. If fails, show specific error (too large, unsupported format, network error) with instructions.

### 5. **Performance Optimization**
- **Q: How would you optimize load time for the prediction dashboard?**
  - Expected answer:
    - Code splitting in Next.js (lazy load charts, components)
    - Server-side rendering (SSR) for initial page load
    - Caching (Redis for API responses, browser cache)
    - Database indexes
    - CDN for static assets
    - Compress data (GZIP)

- **Q: The prediction history has many data points. How would you optimize the graph rendering?**
  - Expected answer: Aggregate data (hourly/daily), limit points shown, use virtual scrolling, memoize components, lazy load more data on scroll.

---

# 🧠 PROBLEM-SOLVING SCENARIOS

### Scenario 1: Slow Predictions
**Q: Student reports that getting a prediction takes 30 seconds. How would you diagnose and fix?**

Expected thought process:
1. Identify bottleneck: Frontend wait? Backend processing? AI API?
2. Add timing logs to each step
3. Check:
   - Database query performance (add indexes)
   - ML model inference time (optimize model)
   - AI API response time (implement caching)
   - Network latency
4. Solutions:
   - Cache predictions for same inputs
   - Async processing (background job)
   - Optimize ML model (simpler model, quantization)
   - Parallel API calls

---

### Scenario 2: Role Confusion Bug
**Q: A mentor can see student dashboards they shouldn't. How would you debug?**

Expected answer:
1. Check frontend middleware - role validation
2. Check API authentication middleware
3. Check individual route handlers - role checks
4. Check database query filtering
5. Verify role cookie is set correctly after login
6. Add authorization check before returning student data
7. Test with multiple roles
8. Add comprehensive logging

---

### Scenario 3: Duplicate Predictions
**Q: Some students have duplicate predictions for the same date. How would you prevent this?**

Expected answer:
1. Add unique index: `studentId + createdDate` (compound index)
2. Check before creating: `find({studentId, createdDate})` returns null
3. Handle duplicate key error gracefully
4. Write migration script to deduplicate existing data
5. Add data integrity checks

---

### Scenario 4: Resume Parser Failure
**Q: Resume parsing fails for some PDF formats. How would you make it more robust?**

Expected answer:
1. Implement fallback: Affinda → pdfplumber → Manual parsing template
2. Try multiple PDF libraries
3. Extract whatever data possible instead of failing completely
4. Allow user to manually enter data if parsing fails
5. Log failed parses for debugging
6. Support multiple formats (PDF, DOCX, TXT)

---

### Scenario 5: Rate Limiting
**Q: The app hits Gemini API rate limits during peak usage. Design a solution.**

Expected answer:
1. Implement queue system (Bull, RabbitMQ)
2. Batch requests
3. Use Cloudflare as fallback (10k/day)
4. Cache results
5. Implement request throttling (min 500ms between requests)
6. Show user "Your request is queued" message
7. Process queue asynchronously
8. Scale to multiple AI services

---

# 🎯 HYPOTHETICAL FOLLOW-UP QUESTIONS

### Q1: Feature Request - Multiple Predictions
**The company wants students to run multiple "what-if" predictions (e.g., "What if I improve my CGPA to 8?"). How would you implement this?**

Expected approach:
- Create separate prediction entries with `variant` field (original, what-if-1, what-if-2)
- Show side-by-side comparison
- Store parameters that differ
- Don't modify original prediction
- Store relationship between predictions

---

### Q2: Analytics Dashboard
**TPO wants to see: Total predictions made, Avg placement probability, Placement rate by stream. Design the API and database queries.**

Expected:
- API: `/api/bi/stats?startDate&endDate&stream`
- Aggregation pipeline with $match, $group, $project
- Cache results (refreshed daily)
- Show trends over time

---

### Q3: Batch Operations
**Admin wants to bulk upload 500 students and assign mentors. How would you handle this?**

Expected:
- Validate CSV structure
- Batch insert with error handling
- Queue for background processing
- Show progress UI
- Send notification when done
- Log results/errors

---

# 📋 TIPS FOR THE INTERVIEW

## Show Your Knowledge of the Project
- **Mention specific files/folders**: "Looking at `backend/src/models/User.js`, I see the schema uses..."
- **Reference tech stack**: "In `middleware.ts`, the frontend validates roles before..."
- **Discuss trade-offs**: "MongoDB was chosen for flexibility, though PostgreSQL would be better for complex queries..."

## When You Don't Know
- **Be honest**: "I haven't used that specific library, but I'd approach it like..."
- **Show problem-solving**: "I'd research it, check docs, test with a simple example..."
- **Connect to known concepts**: "That's similar to [something you know], so I'd..."

## Demonstrate Full Stack Understanding
- **Connect layers**: "The frontend sends data → backend validates → database stores → ML processes → results shown"
- **Discuss trade-offs**: Speed vs. accuracy, complexity vs. maintainability
- **Think about edge cases**: What if token expires? What if AI API fails? What if file is huge?

## Practice Explaining Code
- **Prepare explanations for**:
  - Why Firebase + MongoDB (different use cases)
  - Why Redux (centralized state)
  - Why Next.js middleware (security, authorization)
  - Why AI Orchestrator (reliability, fallback)

---

# 🚀 BONUS: QUESTIONS LIKELY TO COME UP

1. **"Tell me about a time you optimized code/database/frontend performance."**
   - Prepare example from this project (e.g., prediction caching, query indexing)

2. **"How do you handle production bugs?"**
   - Show systematic approach: reproduce → identify scope → check logs → fix → test → deploy

3. **"What's your approach to learning new technologies?"**
   - Show curiosity: "I'd read docs, find tutorials, build small projects first, then integrate."

4. **"How would you improve this system?"**
   - Suggest: Real-time notifications, mobile app, advanced ML models, analytics dashboard, A/B testing

5. **"What questions do you have for us?"**
   - Ask about: Team structure, code review process, learning opportunities, career growth, tech decisions

---

## 📖 Summary: Key Concepts to Master

### Frontend
- React/Next.js fundamentals
- TypeScript types and interfaces
- State management (Redux)
- Routing and middleware
- Authentication flow
- Form handling and validation

### Backend
- Express routing and middleware
- REST API design
- Authentication & RBAC
- Database operations (MongoDB, Mongoose)
- Error handling
- API integration (AI services)

### Database
- MongoDB queries and aggregations
- Schema design (embed vs. reference)
- Indexes and optimization
- Firebase services

### Full Stack
- End-to-end data flow
- Role-based access control
- Error handling across layers
- Performance optimization
- Scalability considerations

---

Good luck with your interview! 🎓
