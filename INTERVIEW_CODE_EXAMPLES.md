# 💻 Code Examples & Technical Deep Dives
## For Smart Student Predictor Interview

---

## 📌 KEY CODE PATTERNS IN THE PROJECT

### 1. AUTHENTICATION MIDDLEWARE (Backend)

**File:** `backend/src/middleware/firebaseAuth.js`

**How it works:**
```javascript
// Typical implementation
const verifyFirebaseToken = async (req, res, next) => {
  try {
    // Extract token from HTTP-only cookie or header
    const token = req.cookies.firebaseToken || 
                  req.headers.authorization?.split('Bearer ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    // Verify with Firebase
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Attach to request object
    req.firebaseUID = decodedToken.uid;
    req.userEmail = decodedToken.email;
    
    next(); // Continue to route handler
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

**Why HTTP-only cookies?**
- Token sent automatically with every request ✅
- JavaScript can't access it (XSS protection) ✅
- Secure flag ensures HTTPS only ✅
- Better than localStorage (prone to XSS) ✅

---

### 2. ROLE-BASED ACCESS CONTROL (RBAC)

**Pattern 1: Middleware-based**
```javascript
// Protect route by role
const requireRole = (allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.userRole)) {
    return res.status(403).json({ error: 'Access Denied' });
  }
  next();
};

// Usage
app.get('/api/admin/users', 
  verifyFirebaseToken,           // Step 1: Is authenticated?
  requireRole(['admin']),         // Step 2: Is admin?
  adminController.listUsers       // Step 3: Handle request
);
```

**Pattern 2: Route-level checking**
```javascript
router.post('/api/predict/create', async (req, res) => {
  const user = await User.findById(req.firebaseUID);
  
  // Check role and status
  if (user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can predict' });
  }
  if (user.status !== 'active') {
    return res.status(403).json({ error: 'Account deactivated' });
  }
  
  // Proceed with prediction logic
  // ...
});
```

**Pattern 3: Frontend protection (Next.js middleware)**
```typescript
// File: middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('firebaseToken')?.value;
  const userRole = request.cookies.get('userRole')?.value;
  const pathname = request.nextUrl.pathname;

  // Redirect to login if accessing protected route without token
  if (pathname.startsWith('/student') && !token) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  // Redirect to unauthorized if role doesn't match
  if (pathname.startsWith('/student') && userRole !== 'student') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/student/:path*', '/admin/:path*', '/mentor/:path*', '/tpo/:path*']
};
```

---

### 3. MONGOOSE SCHEMA DESIGN

**Pattern: User Schema with Validation**
```javascript
// File: backend/src/models/User.js
const userSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      unique: true,
      index: true  // Index for fast lookup by clerk ID
    },

    role: {
      type: String,
      enum: ["student", "tpo", "mentor", "admin"],
      required: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,  // Allows null values, but unique when present
      unique: true   // Prevent duplicate emails
    },

    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      validate: {
        validator: function(v) {
          return v === undefined || (v >= 0 && v <= 10);
        },
        message: 'CGPA must be between 0 and 10'
      }
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true  // Index for filtering active users
    },

    // Reference to predictions (one-to-many)
    predictions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prediction'
    }]
  },
  { 
    timestamps: true,  // Auto createdAt, updatedAt
    collection: 'users'
  }
);

// Create indexes
userSchema.index({ clerkUserId: 1 });
userSchema.index({ role: 1, status: 1 });  // Compound index

module.exports = mongoose.model('User', userSchema);
```

**Interview tip:** Know why each field is needed and why those validations exist.

---

### 4. PREDICTION CONTROLLER (Business Logic)

**Pattern: Express Route Handler**
```javascript
// File: backend/src/controllers/predict.controller.js

const createPrediction = async (req, res) => {
  try {
    // 1. Validate input
    const { cgpa, attendance, backlogs, aptitudeScore, mockScore } = req.body;
    
    if (!cgpa || cgpa < 0 || cgpa > 10) {
      return res.status(400).json({ error: 'Invalid CGPA' });
    }

    // 2. Get user (already extracted by middleware)
    const user = await User.findById(req.firebaseUID);
    if (!user || user.role !== 'student') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // 3. Call ML model
    const mlResult = await callMLModel({
      cgpa,
      attendance,
      backlogs,
      aptitudeScore,
      mockScore
    });
    
    const { probability, factors } = mlResult;

    // 4. Call AI for explanation (with fallback)
    let analysis;
    try {
      analysis = await aiOrchestrator.analyzeResult(
        probability,
        factors,
        { cgpa, attendance, backlogs }
      );
    } catch (aiError) {
      console.warn('AI analysis failed:', aiError);
      analysis = {
        verdict: probability > 70 ? 'Likely' : 'Unlikely',
        explanation: 'Analysis temporarily unavailable'
      };
    }

    // 5. Store prediction in database
    const prediction = new Prediction({
      studentId: req.firebaseUID,
      probability,
      factors,
      analysis,
      input: { cgpa, attendance, backlogs },
      createdAt: new Date()
    });

    await prediction.save();

    // 6. Emit notification to mentor (if assigned)
    await notificationService.notifyMentor(user._id, 'New prediction made');

    // 7. Return response
    res.status(201).json({
      success: true,
      prediction: {
        id: prediction._id,
        probability: prediction.probability,
        verdict: analysis.verdict,
        factors: prediction.factors,
        explanation: analysis.explanation,
        recommendations: analysis.recommendations
      }
    });

  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ 
      error: 'Failed to create prediction',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = { createPrediction };
```

**Interview tip:** Show you understand error handling, validation, business logic separation, and async operations.

---

### 5. AI ORCHESTRATOR WITH FALLBACK

**Pattern: Primary + Fallback Pattern**
```javascript
// File: backend/src/services/aiOrchestrator.js

const analyzeResult = async (probability, factors, studentData) => {
  try {
    // Check if rate limited
    const rateLimitStatus = isRateLimited();
    if (rateLimitStatus.isLimited) {
      console.warn('Gemini rate limited, using fallback');
      return await analyzeResumeWithCloudflare(probability, factors);
    }

    // Throttle request to avoid rate limits
    await throttleRequest();

    // Try primary: Gemini AI
    const analysis = await analyzeResumeWithGemini(
      probability,
      factors,
      studentData
    );

    // Reset rate limit on success
    RATE_LIMIT_CONFIG.geminiRequestCount = 0;
    return analysis;

  } catch (error) {
    // Detect rate limit error
    const rateLimitInfo = handleGeminiRateLimit(error);
    if (rateLimitInfo.success) {
      console.warn(`Gemini rate limited until ${rateLimitInfo.resetTime}`);
    }

    // Fallback to Cloudflare
    try {
      const fallbackAnalysis = await analyzeResumeWithCloudflare(
        probability,
        factors
      );
      console.log('Using Cloudflare fallback');
      return fallbackAnalysis;

    } catch (fallbackError) {
      console.error('Both AI services failed:', fallbackError);
      // Return cached or basic analysis
      return getBasicAnalysis(probability, factors);
    }
  }
};

// Cache management
const RESOURCE_CACHE = new Map();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

const getCachedAnalysis = (cacheKey) => {
  const cached = RESOURCE_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  RESOURCE_CACHE.delete(cacheKey);
  return null;
};

const setCachedAnalysis = (cacheKey, data) => {
  RESOURCE_CACHE.set(cacheKey, {
    data,
    timestamp: Date.now()
  });
};
```

**Interview tip:** Explain why primary/fallback pattern is important for reliability.

---

### 6. MONGODB AGGREGATION PIPELINE

**Use case: Get placement statistics by stream**

```javascript
// File: backend/src/controllers/bi.controller.js

const getPlacementStats = async (req, res) => {
  try {
    const stats = await Prediction.aggregate([
      // Stage 1: Match predictions from last month
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 30*24*60*60*1000)
          }
        }
      },

      // Stage 2: Lookup user info to get stream
      {
        $lookup: {
          from: 'users',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student'
        }
      },

      // Stage 3: Unwind array from lookup
      {
        $unwind: '$student'
      },

      // Stage 4: Group by stream
      {
        $group: {
          _id: '$student.stream',
          totalPredictions: { $sum: 1 },
          avgProbability: { $avg: '$probability' },
          likelyCount: {
            $sum: {
              $cond: [{ $gte: ['$probability', 70] }, 1, 0]
            }
          },
          placementRate: {
            $sum: {
              $cond: [{ $gte: ['$probability', 70] }, 1, 0]
            }
          }
        }
      },

      // Stage 5: Project with calculated fields
      {
        $project: {
          _id: 1,
          stream: '$_id',
          totalPredictions: 1,
          avgProbability: { $round: ['$avgProbability', 2] },
          placementRate: {
            $round: [
              {
                $multiply: [
                  { $divide: ['$likelyCount', '$totalPredictions'] },
                  100
                ]
              },
              2
            ]
          }
        }
      },

      // Stage 6: Sort by placement rate
      {
        $sort: { placementRate: -1 }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

**Interview tip:** Understand each stage of aggregation. $lookup is like SQL JOIN.

---

### 7. FRONTEND: REACT STATE MANAGEMENT

**Pattern: Redux Slice for Predictions**
```typescript
// File: frontend/redux/predictionSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunk for API call
export const fetchPredictionHistory = createAsyncThunk(
  'prediction/fetchHistory',
  async (studentId: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/predict/history/${studentId}`);
      return response.data.predictions;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch');
    }
  }
);

export const createPrediction = createAsyncThunk(
  'prediction/create',
  async (data: PredictionInput, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/predict/create', data);
      return response.data.prediction;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error);
    }
  }
);

interface PredictionState {
  predictions: Prediction[];
  currentPrediction: Prediction | null;
  loading: boolean;
  error: string | null;
}

const initialState: PredictionState = {
  predictions: [],
  currentPrediction: null,
  loading: false,
  error: null
};

const predictionSlice = createSlice({
  name: 'prediction',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    reset: (state) => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    // Handle fetchPredictionHistory
    builder
      .addCase(fetchPredictionHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPredictionHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.predictions = action.payload;
      })
      .addCase(fetchPredictionHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Handle createPrediction
    builder
      .addCase(createPrediction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPrediction.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPrediction = action.payload;
        state.predictions.push(action.payload);
      })
      .addCase(createPrediction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearError, reset } = predictionSlice.actions;
export default predictionSlice.reducer;
```

**Usage in component:**
```typescript
// File: frontend/app/student/dashboard.tsx

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchPredictionHistory, createPrediction } from '@/redux/predictionSlice';

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { predictions, loading, error } = useAppSelector(state => state.prediction);

  useEffect(() => {
    dispatch(fetchPredictionHistory(studentId));
  }, [studentId, dispatch]);

  const handleCreatePrediction = async (data) => {
    const result = await dispatch(createPrediction(data));
    if (result.meta.requestStatus === 'fulfilled') {
      // Success - chart will auto-update as Redux state changed
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {predictions.map(pred => (
        <PredictionCard key={pred.id} prediction={pred} />
      ))}
    </div>
  );
}
```

**Interview tip:** Show understanding of async thunks, loading states, and error handling.

---

### 8. NEXT.JS MIDDLEWARE WITH AUTHENTICATION

**Pattern: Role-Based Route Protection**
```typescript
// File: frontend/middleware.ts

import { NextResponse, type NextRequest } from 'next/server';

const protectedRoutes: Record<string, string> = {
  '/student': 'student',
  '/mentor': 'mentor',
  '/admin': 'admin',
  '/tpo': 'tpo',
};

export function middleware(request: NextRequest) {
  const token = request.cookies.get('firebaseToken')?.value;
  const userRole = request.cookies.get('userRole')?.value;
  const pathname = request.nextUrl.pathname;

  // Check if current route requires authentication
  const requiredRole = Object.entries(protectedRoutes).find(
    ([route]) => pathname.startsWith(route)
  )?.[1];

  if (requiredRole && !token) {
    // Redirect to login if no token
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  if (requiredRole && userRole !== requiredRole) {
    // Redirect to unauthorized if role doesn't match
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  // Allow request
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/student/:path*',
    '/mentor/:path*',
    '/admin/:path*',
    '/tpo/:path*',
    '/((?!.*\\.).*)'  // All routes except files
  ]
};
```

**Interview tip:** Explain why middleware is used and what it protects against.

---

## 🎯 COMMON CODING INTERVIEW QUESTIONS

### Question 1: Implement a Rate Limiter

```javascript
class RateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;      // e.g., 10 requests
    this.windowMs = windowMs;              // e.g., 60000 ms (1 min)
    this.requests = new Map();             // Map<userId, timestamps[]>
  }

  isAllowed(userId) {
    const now = Date.now();
    
    // Get user's request history
    const userRequests = this.requests.get(userId) || [];
    
    // Remove old requests outside window
    const validRequests = userRequests.filter(
      timestamp => now - timestamp < this.windowMs
    );
    
    // Check if limit exceeded
    if (validRequests.length >= this.maxRequests) {
      return false;
    }
    
    // Add current request
    validRequests.push(now);
    this.requests.set(userId, validRequests);
    
    return true;
  }
}

// Usage in Express middleware
const limiter = new RateLimiter(10, 60000); // 10 req/min

app.use((req, res, next) => {
  if (!limiter.isAllowed(req.firebaseUID)) {
    return res.status(429).json({ error: 'Too many requests' });
  }
  next();
});
```

---

### Question 2: Debounce Function

```typescript
// For search input - don't call API on every keystroke
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Usage
const handleSearch = debounce((query: string) => {
  axios.get(`/api/search?q=${query}`);
}, 500); // Wait 500ms after user stops typing

// In component
<input
  onChange={(e) => handleSearch(e.target.value)}
  placeholder="Search students..."
/>
```

---

### Question 3: Recursive Data Traversal (MongoDB Population)

```javascript
// Manual population of nested relationships
async function populatePredictions(userId) {
  // Get user with predictions (references)
  const user = await User.findById(userId);
  
  // Populate predictions
  user.predictions = await Promise.all(
    user.predictions.map(predId => Prediction.findById(predId))
  );

  // Populate mentor in each prediction
  user.predictions = await Promise.all(
    user.predictions.map(async (pred) => {
      pred.mentor = await User.findById(pred.mentorId);
      return pred;
    })
  );

  return user;
}

// Better way - use Mongoose populate()
async function getPredictionsOptimized(userId) {
  return User.findById(userId)
    .populate({
      path: 'predictions',
      select: 'probability factors analysis',
      populate: {
        path: 'mentorId',
        select: 'name email'
      }
    });
}
```

---

### Question 4: Error Handling in Async Operations

```javascript
// Bad - no error handling
const getPrediction = async (id) => {
  const result = await db.predictions.findById(id);
  return result;
};

// Good - proper error handling
const getPrediction = async (id) => {
  try {
    // Validate input
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid prediction ID');
    }

    // Make request with timeout
    const result = await Promise.race([
      db.predictions.findById(id),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Query timeout')), 5000)
      )
    ]);

    if (!result) {
      throw new Error('Prediction not found');
    }

    return result;

  } catch (error) {
    console.error('Error fetching prediction:', error);
    
    // Return meaningful error
    if (error.message === 'Prediction not found') {
      throw {
        status: 404,
        message: 'Prediction not found'
      };
    }
    
    throw {
      status: 500,
      message: 'Failed to fetch prediction'
    };
  }
};
```

---

## 🧪 DATA STRUCTURE INTERVIEW QUESTIONS

### Question: Design a Cache Structure

```javascript
class PredictionCache {
  constructor(maxSize = 100) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.accessOrder = [];  // LRU tracking
  }

  set(key, value, ttl = 3600000) {  // 1 hour default
    // Remove oldest if cache full
    if (this.cache.size >= this.maxSize) {
      const oldest = this.accessOrder.shift();
      this.cache.delete(oldest);
    }

    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl
    });
    this.accessOrder.push(key);
  }

  get(key) {
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    // Check expiration
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    // Move to end (most recently used)
    this.accessOrder = this.accessOrder.filter(k => k !== key);
    this.accessOrder.push(key);

    return item.value;
  }

  clear() {
    this.cache.clear();
    this.accessOrder = [];
  }
}

// Usage
const cache = new PredictionCache(100);
cache.set('pred_123', predictionData, 3600000);
const data = cache.get('pred_123');  // Returns data if not expired
```

---

## 🎓 SYSTEM DESIGN WHITEBOARD EXERCISE

**Question: Design a system to handle 100K concurrent prediction requests**

```
                    ┌─────────────────────────────────────────┐
                    │         CDN (Static Assets)              │
                    └────────────────┬────────────────────────┘
                                     │
                    ┌────────────────▼────────────────────────┐
                    │      Load Balancer (NGINX)               │
                    └─────────────┬──────┬──────┬──────────────┘
                                  │      │      │
                ┌─────────────┬───┴──┬───┴──┬───┴──┐
                │             │      │      │      │
          ┌─────▼────┐  ┌─────▼────┐ ... API Servers (Scaled)
          │ Server 1 │  │ Server 2 │
          └─────┬────┘  └─────┬────┘
                │             │
          ┌─────┴─────────────┴──────────────────┐
          │                                       │
       ┌──▼──┐                                ┌──▼──────┐
       │Queue│  (Bull/RabbitMQ)               │ Cache   │
       │     │                                 │(Redis)  │
       └──┬──┘                                └──┬──────┘
          │                                      │
       ┌──▼──────────────────────────────────────▼──────┐
       │  MongoDB (Sharded)                             │
       │  - Shard 1: Users A-M                          │
       │  - Shard 2: Users N-Z                          │
       │  - Replicas: Read scaling                      │
       └────────────────────────────────────────────────┘
          
Additional services:
- AI Orchestrator (Gemini + Cloudflare fallback)
- ML Model (FastAPI) - Multiple instances
- Firebase (Auth, Storage)
- Message Queue (Job processing)
- Metrics/Monitoring (Prometheus, DataDog)
```

**Scalability solutions:**
1. **Horizontal Scaling**: Add more API servers
2. **Database Scaling**: Sharding by studentId
3. **Caching**: Redis for frequently accessed data
4. **Async Processing**: Queue system for long-running tasks
5. **Load Balancing**: Distribute requests evenly
6. **Service Separation**: Microservices for different concerns

---

## 🎯 KEY ALGORITHMS TO KNOW

### Algorithm 1: Binary Search (Finding anomalies in predictions)
```javascript
// Find first anomalous prediction (probability jumps > 30%)
function findAnomaly(predictions) {
  let left = 0, right = predictions.length - 1;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    const jump = Math.abs(
      predictions[mid].probability - predictions[mid + 1].probability
    );

    if (jump > 30) {
      right = mid;  // Could be earlier
    } else {
      left = mid + 1;  // Need to look later
    }
  }

  return predictions[left];
}
```

### Algorithm 2: LRU Cache (for prediction caching)
```javascript
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();  // key -> value
  }

  get(key) {
    if (!this.cache.has(key)) {
      return null;
    }
    
    // Move to end (most recently used)
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }
    
    this.cache.set(key, value);
    
    // Remove least recently used if over capacity
    if (this.cache.size > this.capacity) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }
}
```

---

This covers most code patterns and interview scenarios! Practice explaining each pattern.

**Remember**: In interviews, explain your thinking process, not just the code. 💡
