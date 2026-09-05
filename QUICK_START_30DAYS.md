# Quick Start: First 30 Days Implementation (For 5K Users)

## 🔥 Week 1: Critical Database & Infrastructure Changes

### Day 1-2: Database Connection Pooling
```javascript
// backend/src/config/db.js - UPDATE IMMEDIATELY
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 100,           // ← CHANGE from 5-10
      minPoolSize: 20,            // ← ADD
      maxIdleTimeMS: 30000,       // ← ADD
      socketTimeoutMS: 45000,     // ← ADD
      serverSelectionTimeoutMS: 5000, // ← ADD
      retryWrites: true,
      retryReads: true,
      readPreference: 'secondaryPreferred', // ← ADD if using replicas
    });
    console.log('✅ MongoDB connected with optimized pooling');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
```

**Files to modify:**
- `backend/src/config/db.js`
- `backend/src/server.js` (already set up)

### Day 3-4: Add Critical Database Indexes
Run this script:
```bash
cd backend
node scripts/create-indexes.js
```

```javascript
// backend/scripts/create-indexes.js
const mongoose = require('mongoose');
const Prediction = require('../src/models/Prediction');
const Student = require('../src/models/Student');
const MockResult = require('../src/models/MockResult');

(async () => {
  try {
    console.log('🔄 Creating indexes...');
    
    // Prediction indexes
    await Prediction.collection.createIndex({ clerkUserId: 1, createdAt: -1 });
    await Prediction.collection.createIndex({ result: 1, createdAt: -1 });
    await Prediction.collection.createIndex({ stream: 1, createdAt: -1 });
    await Prediction.collection.createIndex({ clerkUserId: 1, result: 1 });
    
    // Student indexes
    await Student.collection.createIndex({ clerkUserId: 1 });
    await Student.collection.createIndex({ email: 1 });
    await Student.collection.createIndex({ stream: 1 });
    await Student.collection.createIndex({ mentorId: 1 });
    
    // MockResult indexes
    await MockResult.collection.createIndex({ studentId: 1, createdAt: -1 });
    await MockResult.collection.createIndex({ stream: 1, createdAt: -1 });
    
    console.log('✅ All indexes created successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Index creation failed:', error);
    process.exit(1);
  }
})();
```

### Day 5: Add Health Checks
```javascript
// backend/src/routes/health.js (NEW FILE)
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

let isHealthy = true;

router.get('/health', (req, res) => {
  if (!isHealthy) {
    return res.status(503).json({ status: 'unhealthy' });
  }
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.get('/ready', async (req, res) => {
  try {
    // Check database
    await mongoose.connection.collection('students').findOne({});
    res.json({ status: 'ready', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ 
      status: 'not-ready', 
      error: error.message 
    });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('⚠️  SIGTERM received, shutting down gracefully');
  isHealthy = false;
  
  // Wait 30s for existing requests
  await new Promise(resolve => setTimeout(resolve, 30000));
  
  await mongoose.connection.close();
  process.exit(0);
});

module.exports = router;
```

Update `backend/src/app.js`:
```javascript
// Add at top of app.js
app.use('/api', require('./routes/health'));
```

---

## 🔥 Week 2: API Rate Limiting & Request Handling

### Day 1-2: Install & Configure Rate Limiter
```bash
cd backend
npm install express-rate-limit rate-limit-redis redis
```

```javascript
// backend/src/middleware/rateLimiter.js (NEW FILE)
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
});

redisClient.on('error', (err) => {
  console.error('Redis client error:', err);
  // Fallback to in-memory store if Redis unavailable
});

// Global API limiter
const globalLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:global:',
  }),
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 10000,                 // 10,000 requests per window
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter limiter for predictions (adjusted for 5K users)
const predictLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:predict:',
  }),
  windowMs: 1 * 60 * 1000,   // 1 minute
  max: 30,                    // 30 predictions per minute (for 5K users)
  skip: (req) => {
    // Skip rate limiting for admin
    return req.firebaseUID === process.env.ADMIN_UID;
  },
});

module.exports = { globalLimiter, predictLimiter };
```

Update `backend/src/app.js`:
```javascript
const { globalLimiter, predictLimiter } = require('./middleware/rateLimiter');

// Add rate limiting
app.use(globalLimiter);
app.use('/api/predict', predictLimiter);
```

### Day 3: Add Request Logging
```javascript
// backend/src/middleware/requestLogger.js (NEW FILE)
const winston = require('winston');

const logger = winston.createLogger({
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      userId: req.firebaseUID || 'anonymous',
      ip: req.ip,
    });
  });
  
  next();
};

module.exports = requestLogger;
```

Update `backend/src/app.js`:
```javascript
const requestLogger = require('./middleware/requestLogger');
app.use(requestLogger);
```

### Day 4-5: Node.js Clustering
```javascript
// backend/src/cluster.js (NEW FILE)
const cluster = require('cluster');
const os = require('os');
const app = require('./app');
const connectDB = require('./config/db');

if (cluster.isMaster) {
  const numCPUs = os.cpus().length;
  // For 5K users, use 3-4 worker processes (even if CPU count is higher)
  const workers = Math.min(numCPUs, 4);
  console.log(`🔄 Master process ${process.pid} starting ${workers} workers\n`);

  // Fork worker processes
  for (let i = 0; i < workers; i++) {
    cluster.fork();
  }

  // Handle worker exit and restart
  cluster.on('exit', (worker, code, signal) => {
    console.log(`⚠️  Worker ${worker.process.pid} died (${signal || code}). Restarting...`);
    cluster.fork();
  });
} else {
  // Worker process
  connectDB();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`✅ Worker ${process.pid} listening on port ${PORT}`);
  });
}

module.exports = app;
```

Update `backend/src/server.js`:
```javascript
require('dotenv').config();
require('./cluster');  // ← Use clustering instead of direct app
const { startAutoArchiveScheduler } = require('./services/scheduler');

startAutoArchiveScheduler();
```

---

## 🔥 Week 3: Frontend Optimization

### Day 1-2: Code Splitting
```typescript
// frontend/app/student/predictions/page.tsx - ADD
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const PredictionHistoryChart = dynamic(
  () => import('@/components/PredictionHistoryChart'),
  { 
    loading: () => <div className="h-80 bg-gray-200 animate-pulse rounded" />,
    ssr: false 
  }
);

const ResumeUploadModal = dynamic(
  () => import('@/components/ResumeUploadModal'),
  { 
    loading: () => <div>Loading upload...</div>,
    ssr: false 
  }
);

export default function PredictionsPage() {
  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <PredictionHistoryChart />
        <ResumeUploadModal />
      </Suspense>
    </div>
  );
}
```

### Day 3: Enable Image Optimization
```javascript
// frontend/next.config.ts - UPDATE
const config: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
  compress: true,
  swcMinify: true,
  productionBrowserSourceMaps: false,
};
```

### Day 4-5: Implement Service Worker
```typescript
// frontend/public/sw.js (NEW FILE)
const CACHE_NAME = 'student-predictor-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/api/profile',
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Cache-first for static assets
  if (event.request.url.includes('/_next/static/')) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
  
  // Network-first for API calls
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, response.clone());
          });
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  }
});
```

---

## 🔥 Week 4: Monitoring & Observability

### Day 1-2: Add Winston Logging to ML API
```python
# machineLearning/api.py - ADD logging
import logging
from datetime import datetime
import json

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/api.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

@app.post("/predict")
async def predict(data: StudentInput):
    try:
        start_time = datetime.now()
        logger.info(f"Prediction request received: {data}")
        
        result = academic_model.predict_proba([preprocess(data)])
        
        duration = (datetime.now() - start_time).total_seconds()
        logger.info(f"Prediction completed in {duration}s: {result}")
        
        return {"probability": float(result[0][1])}
    except Exception as e:
        logger.error(f"Prediction failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
```

### Day 3-4: Set Up Basic Metrics
```javascript
// backend/src/metrics.js (NEW FILE)
const promClient = require('prom-client');

// Default metrics
promClient.collectDefaultMetrics();

// Custom metrics
const predictionCounter = new promClient.Counter({
  name: 'predictions_total',
  help: 'Total number of predictions',
  labelNames: ['result'],
});

const predictionDuration = new promClient.Histogram({
  name: 'prediction_duration_seconds',
  help: 'Duration of prediction requests',
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

const dbQueryDuration = new promClient.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query duration',
  labelNames: ['operation'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5],
});

module.exports = {
  predictionCounter,
  predictionDuration,
  dbQueryDuration,
  register: promClient.register,
};
```

Update `backend/src/app.js`:
```javascript
const { register } = require('./metrics');

app.get('/metrics', (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
});
```

### Day 5: Create Docker Configuration
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

CMD ["node", "src/cluster.js"]
```

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

---

## 📊 30-Day Summary

| Week | Focus | Critical Tasks | Status |
|------|-------|-----------------|--------|
| 1 | Database | Connection pooling, indexes, health checks | 🔥 FIRST |
| 2 | Backend | Rate limiting, clustering (3-4 workers), logging | ⚡ SECOND |
| 3 | Frontend | Code splitting, service workers, images | 📱 THIRD |
| 4 | Observability | Monitoring, metrics, Docker | 📊 FOURTH |

---

## ✅ Pre-Launch Checklist

- [ ] Database connection pooling configured & tested
- [ ] All indexes created
- [ ] Health check endpoints working
- [ ] Rate limiting active
- [ ] Clustering enabled (test with 4+ processes)
- [ ] Frontend code splitting implemented
- [ ] Service worker registered
- [ ] Request logging operational
- [ ] Prometheus metrics accessible at `/metrics`
- [ ] Docker images building successfully
- [ ] Load test with 500 concurrent users (successful)

---

## 🚀 After 30 Days (For 5K users)

Once these are done, proceed to:
1. **Optional**: Kubernetes deployment (if you want advanced auto-scaling)
2. Advanced caching strategies (cache warm-up, smarter invalidation)
3. ML model optimization (batching tuning)
4. Advanced monitoring (ELK stack if needed)

**For 5K users, the 30-day plan is typically SUFFICIENT** - you won't need Kubernetes or advanced orchestration.

